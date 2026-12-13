import { describe, expect, it } from 'vitest'
import { capturedPieces, castlingRook, materialDiff, parsePosition, pieceKind, toVariantMove } from './fen'
import { squareCoords, squareName } from '../../board/geometry'
import { movesByOrigin } from '../../chess/util'
import { strengthFor } from './catalog'

describe('parsePosition', () => {
  it('reads a small board', () => {
    const p = parsePosition('rnbqk/ppppp/5/PPPPP/RNBQK w - - 0 1')
    expect([p.width, p.height]).toEqual([5, 5])
    expect(p.turn).toBe('w')
    expect(p.pieces.get('a1')).toEqual({ letter: 'r', color: 'w' })
    expect(p.pieces.get('e5')).toEqual({ letter: 'k', color: 'b' })
    expect(p.pieces.size).toBe(20)
  })

  it('reads empty runs of two digits on a wide board', () => {
    const p = parsePosition('rnabqkbcnr/pppppppppp/10/10/10/10/PPPPPPPPPP/RNABQKBCNR b KQkq - 0 1')
    expect([p.width, p.height]).toEqual([10, 8])
    expect(p.turn).toBe('b')
    expect(p.pieces.get('j1')).toEqual({ letter: 'r', color: 'w' })
    expect(p.pieces.get('c8')).toEqual({ letter: 'a', color: 'b' })
    expect(p.pieces.has('e4')).toBe(false)
  })

  it('reads the checks left in three-check', () => {
    const p = parsePosition('rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 2+3 0 2')
    // the first number is what White may still give, so what Black may still receive
    expect(p.checksLeft).toEqual({ b: 2, w: 3 })
    expect(parsePosition('8/8/8/8/8/8/8/K1k5 w - - 0 1').checksLeft).toBeUndefined()
  })
})

describe('squares and moves', () => {
  it('names squares beyond the eighth file and rank', () => {
    expect(squareName(9, 9)).toBe('j10')
    expect(squareCoords('j10')).toEqual({ file: 9, rank: 9 })
    expect(squareCoords('a1')).toEqual({ file: 0, rank: 0 })
  })

  it('parses UCI moves with two-digit ranks and promotions', () => {
    expect(toVariantMove('e2e4')).toEqual({ uci: 'e2e4', from: 'e2', to: 'e4', promotion: undefined })
    expect(toVariantMove('a9a10')).toMatchObject({ from: 'a9', to: 'a10' })
    expect(toVariantMove('e7e8c')).toMatchObject({ from: 'e7', to: 'e8', promotion: 'c' })
    expect(toVariantMove('P@e4')).toBeNull()
  })

  it('groups moves by the square they start from', () => {
    const by = movesByOrigin(['e2e3', 'e2e4', 'g1f3'].map((u) => toVariantMove(u)!))
    expect(by.get('e2')!.map((m) => m.to)).toEqual(['e3', 'e4'])
    expect(by.get('g1')).toHaveLength(1)
  })
})

describe('pieces', () => {
  it('names standard letters and the variant’s own', () => {
    expect(pieceKind('n')).toBe('knight')
    expect(pieceKind('a', { a: 'archbishop' })).toBe('archbishop')
    // a variant may give a standard letter another piece (the royal knight of Knightmate)
    expect(pieceKind('k', { k: 'royalKnight' })).toBe('royalKnight')
  })

  it('counts material with the fairy pieces', () => {
    const even = parsePosition('rnbqk/ppppp/5/PPPPP/RNBQK w - - 0 1')
    expect(materialDiff(even)).toBe(0)
    const up = parsePosition('4k/5/5/5/A3K w - - 0 1')
    expect(materialDiff(up, { a: 'amazon' })).toBeGreaterThan(9)
  })

  it('lists what each side has taken, the least valuable first', () => {
    const start = parsePosition('rnbqk/ppppp/5/PPPPP/RNBQK w - - 0 1')
    // Black is missing a pawn and the queen, White a knight
    const now = parsePosition('rnb1k/pp1pp/5/PPPPP/R1BQK w - - 0 9')
    expect(capturedPieces(start, now)).toEqual({ byWhite: ['p', 'q'], byBlack: ['n'] })
  })

  it('does not count a promoted pawn as captured', () => {
    const start = parsePosition('4k/P4/5/5/4K w - - 0 1')
    const now = parsePosition('Q3k/5/5/5/4K b - - 0 1')
    expect(capturedPieces(start, now)).toEqual({ byWhite: [], byBlack: [] })
  })
})

describe('strengthFor', () => {
  it('leaves the strongest bot unlimited and hands the rest to the engine limiter', () => {
    expect(strengthFor(3200).elo).toBeUndefined()
    expect(strengthFor(1400)).toMatchObject({ elo: 1400, random: 0 })
  })

  it('weakens the bots below the limiter with moves at random', () => {
    const pip = strengthFor(250)
    expect(pip.elo).toBe(500)
    expect(pip.random).toBeGreaterThan(strengthFor(400).random)
    expect(strengthFor(400).random).toBeGreaterThan(0)
  })
})

describe('castlingRook', () => {
  const at = (fen: string) => parsePosition(fen)

  it('finds the rook of a short and of a long castling move', () => {
    const before = at('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1')
    expect(castlingRook(before, at('r3k2r/8/8/8/8/8/8/R4RK1 b kq - 1 1'), ['e1', 'g1'])).toEqual(['h1', 'f1'])
    expect(castlingRook(before, at('r3k2r/8/8/8/8/8/8/2KR3R b kq - 1 1'), ['e1', 'c1'])).toEqual(['a1', 'd1'])
  })

  it('finds it on a wider board too', () => {
    const before = at('r4k3r/10/10/10/10/10/10/R4K3R w KQkq - 0 1')
    expect(castlingRook(before, at('r4k3r/10/10/10/10/10/10/R6RK1 b kq - 1 1'), ['f1', 'i1'])).toEqual(['j1', 'h1'])
  })

  it('is null for moves that are not castling', () => {
    const before = at('r3k2r/8/8/8/8/8/P7/R3K2R w KQkq - 0 1')
    // a pawn step, a king step, a rook move and a capture
    expect(castlingRook(before, at('r3k2r/8/8/8/8/P7/8/R3K2R b KQkq - 0 1'), ['a2', 'a3'])).toBeNull()
    expect(castlingRook(before, at('r3k2r/8/8/8/8/8/P7/R4K1R b kq - 1 1'), ['e1', 'f1'])).toBeNull()
    expect(castlingRook(before, at('r3k2r/8/8/8/8/8/P7/R3K1R1 b Qkq - 1 1'), ['h1', 'g1'])).toBeNull()
    expect(castlingRook(before, at('R3k2r/8/8/8/8/8/P7/4K2R b Kk - 0 1'), ['a1', 'a8'])).toBeNull()
  })

  it('is null for a promotion and an explosion', () => {
    expect(castlingRook(at('4k3/P7/8/8/8/8/8/4K3 w - - 0 1'), at('Q3k3/8/8/8/8/8/8/4K3 b - - 0 1'), ['a7', 'a8'])).toBeNull()
    expect(castlingRook(at('4k3/8/8/8/8/8/1p6/R3K3 w - - 0 1'), at('4k3/8/8/8/8/8/8/4K3 b - - 0 1'), ['a1', 'b2'])).toBeNull()
  })
})
