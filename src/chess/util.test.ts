import { describe, expect, it } from 'vitest'
import { Chess } from 'chess.js'
import { START_FEN, canMate, capturedPieces, fenTurn, gameResultText, isUciMove, moveNumbering, movesByOrigin, normalizeFen, parseUci, positionProblem, timeoutResult } from './util'

describe('timeoutResult', () => {
  it('is a loss when the opponent has mating material', () => {
    expect(timeoutResult(new Chess('4k3/8/8/8/8/8/8/R3K3 w - - 0 1'), 'b').result).toBe('1-0')
  })
  it('is a draw against a lone king', () => {
    expect(timeoutResult(new Chess('4k3/8/8/8/8/8/8/R3K3 w - - 0 1'), 'w')).toEqual({ result: '1/2-1/2', reason: 'timeoutVsInsufficient' })
  })
  it('is a draw against king and knight with nothing to help', () => {
    expect(timeoutResult(new Chess('4k3/8/8/8/8/8/8/1N2K3 w - - 0 1'), 'b').result).toBe('1/2-1/2')
  })
})

describe('canMate', () => {
  it('a lone minor can mate only with the other side’s pieces in the way', () => {
    expect(canMate(new Chess('4k3/4p3/8/8/8/8/8/1N2K3 w - - 0 1'), 'w')).toBe(true)
    expect(canMate(new Chess('4k3/8/8/8/8/8/8/1NB1K3 w - - 0 1'), 'w')).toBe(true)
    expect(canMate(new Chess('4k3/8/8/8/8/8/P7/4K3 w - - 0 1'), 'w')).toBe(true)
  })
})

describe('positionProblem', () => {
  it('accepts the start position', () => {
    expect(positionProblem('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1')).toBeNull()
  })
  it('rejects the side not to move in check', () => {
    expect(positionProblem('4k3/8/8/8/8/8/4R3/4K3 w - - 0 1')).toBe('check')
  })
  it('says which rule a board breaks', () => {
    expect(positionProblem('P3k3/8/8/8/8/8/8/4K3 w - - 0 1')).toBe('pawns')
    expect(positionProblem('4k3/8/8/8/8/8/8/p3K3 w - - 0 1')).toBe('pawns')
    expect(positionProblem('8/8/8/8/8/8/8/4K3 w - - 0 1')).toBe('kings')
    expect(positionProblem('8/8/8/8/8/8/8/8 w - - 0 1')).toBe('kings')
    expect(positionProblem('4k3/8/8/8/8/8/8/K3K3 w - - 0 1')).toBe('kings')
    // the kings come first: a board being filled has none yet
    expect(positionProblem('PPPPPPPP/8/8/8/8/8/8/8 w - - 0 1')).toBe('kings')
  })
  it('rejects what is not a position at all', () => {
    expect(positionProblem('garbage')).toBe('invalid')
    expect(positionProblem('4k3/8/8/8/8/8/8/4K3 x - - 0 1')).toBe('invalid')
    expect(positionProblem('4k3/9/8/8/8/8/8/4K3 w - - 0 1')).toBe('invalid')
  })
  it('accepts any amount of material', () => {
    const pawns = 'PPPPPPPP'
    // every square a pawn may stand on, and the kings where no pawn attacks them
    const full = `8/${pawns}/${pawns}/${pawns}/${pawns}/${pawns}/${pawns}/K6k`
    expect(positionProblem(`${full} w - - 0 1`)).toBeNull()
    expect(positionProblem(`${full} b - - 0 1`)).toBeNull()
    expect(positionProblem('4k3/8/8/8/8/8/PPPPPPPP/QQQQKQQQ w - - 0 1')).toBeNull()
    expect(positionProblem('qqqqkqqq/qqqqqqqq/8/8/8/8/QQQQQQQQ/QQQQKQQQ w - - 0 1')).toBeNull()
  })
  it('still rejects a king left in check on a crowded board', () => {
    const pawns = 'PPPPPPPP'
    // the pawns on the seventh rank attack the king behind them
    expect(positionProblem(`4k3/${pawns}/${pawns}/${pawns}/${pawns}/${pawns}/${pawns}/4K3 w - - 0 1`)).toBe('check')
  })
})

describe('normalizeFen', () => {
  it('keeps a valid FEN as is', () => {
    const start = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
    expect(normalizeFen(start)).toBe(start)
    const afterE4 = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1'
    expect(normalizeFen(afterE4)).toBe(afterE4)
  })
  it('drops castling rights without the king and rook at home', () => {
    expect(normalizeFen('r3k3/8/8/8/8/8/8/4K2R w KQkq - 0 1')).toBe('r3k3/8/8/8/8/8/8/4K2R w Kq - 0 1')
    expect(normalizeFen('4k3/8/8/8/8/8/8/R4K1R w KQ - 0 1')).toBe('4k3/8/8/8/8/8/8/R4K1R w - - 0 1')
  })
  it('drops an en-passant square no pawn could have skipped', () => {
    // no pawn on e4
    expect(normalizeFen('4k3/8/8/8/8/8/8/4K3 b - e3 0 1')).toBe('4k3/8/8/8/8/8/8/4K3 b - - 0 1')
    // wrong side to move for a rank-3 square
    expect(normalizeFen('4k3/8/8/8/4P3/8/8/4K3 w - e3 0 1')).toBe('4k3/8/8/8/4P3/8/8/4K3 w - - 0 1')
    // the square the pawn came from is occupied
    expect(normalizeFen('4k3/3p4/8/3p4/8/8/8/4K3 w - d6 0 1')).toBe('4k3/3p4/8/3p4/8/8/8/4K3 w - - 0 1')
    expect(normalizeFen('4k3/8/8/3p4/8/8/8/4K3 w - d6 0 1')).toBe('4k3/8/8/3p4/8/8/8/4K3 w - d6 0 1')
  })
  it('fills in missing trailing fields and trims whitespace', () => {
    expect(normalizeFen('  4k3/8/8/8/8/8/8/4K3 w  ')).toBe('4k3/8/8/8/8/8/8/4K3 w - - 0 1')
    expect(positionProblem(normalizeFen('4k3/8/8/8/8/8/8/4K3 b'))).toBeNull()
  })
  it('leaves unreadable input for positionProblem to reject', () => {
    expect(positionProblem(normalizeFen('hello'))).toBe('invalid')
  })
})

describe('gameResultText', () => {
  const fifty = '4k3/8/8/8/8/8/8/R3K3 w - - 100 80'
  it('ends on the 50-move rule unless asked not to', () => {
    expect(gameResultText(new Chess(fifty))?.reason).toBe('fifty')
    expect(gameResultText(new Chess(fifty), { fiftyMoves: false })).toBeNull()
  })
  it('still reports checkmate without the 50-move rule', () => {
    expect(gameResultText(new Chess('R3k3/8/4K3/8/8/8/8/8 b - - 100 80'), { fiftyMoves: false })?.reason).toBe('checkmate')
  })
})

describe('moveNumbering', () => {
  it('reads the move number and side to move', () => {
    expect(moveNumbering(START_FEN)).toEqual({ startNumber: 1, blackFirst: false })
    expect(moveNumbering('4k3/8/8/8/8/8/8/R3K3 b - - 0 34')).toEqual({ startNumber: 34, blackFirst: true })
  })
  it('falls back to move 1 without counters', () => {
    expect(moveNumbering('4k3/8/8/8/8/8/8/R3K3 w - -')).toEqual({ startNumber: 1, blackFirst: false })
  })
  it('reads it past a variant counter (three-check) before the clocks', () => {
    expect(moveNumbering('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR b KQkq - 3+2 0 12')).toEqual({ startNumber: 12, blackFirst: true })
  })
})

describe('capturedPieces', () => {
  it('shows nothing captured at the start', () => {
    expect(capturedPieces(START_FEN)).toEqual({ byWhite: [], byBlack: [], diff: 0 })
  })
  it('lists what is missing from the standard set', () => {
    // white lost a knight and a pawn, black lost its queen
    const c = capturedPieces('rnb1kbnr/pppppppp/8/8/8/8/PPPPPPP1/R1BQKBNR w KQkq - 0 1')
    expect(c.byBlack).toEqual(['n', 'p'])
    expect(c.byWhite).toEqual(['q'])
    expect(c.diff).toBe(5)
  })
  it('counts against the start position given, not the full set', () => {
    // a queen-less start: nothing has been captured yet
    const queenless = 'rnb1kbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
    expect(capturedPieces(queenless).byWhite).toEqual(['q'])
    expect(capturedPieces(queenless, queenless)).toEqual({ byWhite: [], byBlack: [], diff: 9 })
    const endgame = '4k3/8/8/8/8/8/PPPP4/4K2R w - - 0 1'
    expect(capturedPieces(endgame, endgame)).toEqual({ byWhite: [], byBlack: [], diff: 9 })
  })
  it('does not report a promoted pawn as captured', () => {
    // a white pawn became a second queen: it was not captured
    const fen = '4k3/8/8/8/8/8/PPPPPPP1/Q2QK3 w - - 0 1'
    const c = capturedPieces(fen)
    expect(c.byBlack).not.toContain('p')
    expect(c.byBlack).toEqual(['r', 'r', 'b', 'b', 'n', 'n'])
  })
  it('still reports a pawn captured next to a promotion', () => {
    // two white pawns gone, one of them promoted to a queen: one pawn was captured
    const fen = '4k3/8/8/8/8/8/PPPPPP2/Q2QK3 w - - 0 1'
    expect(capturedPieces(fen).byBlack.filter((p) => p === 'p')).toHaveLength(1)
  })
  it('keeps diff as the on-board material difference', () => {
    expect(capturedPieces('4k3/8/8/8/8/8/8/4K2R w - - 0 1').diff).toBe(5)
  })
})

describe('parseUci', () => {
  it('reads standard and large-board moves', () => {
    expect(parseUci('e7e8q')).toEqual({ from: 'e7', to: 'e8', promotion: 'q' })
    expect(parseUci('a9a10')).toMatchObject({ from: 'a9', to: 'a10', promotion: undefined })
  })

  it('gives empty squares for anything that is not a move', () => {
    expect(parseUci('P@e4')).toMatchObject({ from: '', to: '' })
    expect(isUciMove('P@e4')).toBe(false)
    expect(isUciMove('e2e4')).toBe(true)
  })
})

describe('movesByOrigin', () => {
  it('groups moves by their origin in order', () => {
    const by = movesByOrigin([{ from: 'e2', to: 'e3' }, { from: 'g1', to: 'f3' }, { from: 'e2', to: 'e4' }])
    expect([...by.keys()]).toEqual(['e2', 'g1'])
    expect(by.get('e2')!.map((m) => m.to)).toEqual(['e3', 'e4'])
  })
})

describe('fenTurn', () => {
  it('reads the side to move', () => {
    expect(fenTurn(START_FEN)).toBe('w')
    expect(fenTurn('4k3/8/8/8/8/8/8/4K3 b - - 0 1')).toBe('b')
  })
})
