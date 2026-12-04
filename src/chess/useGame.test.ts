import { describe, expect, it } from 'vitest'
import { Chess } from 'chess.js'
import { ChessRules, nextRecordedMove } from './useGame'
import { START_FEN } from './util'

describe('nextRecordedMove', () => {
  const c = new Chess()
  for (const san of ['e4', 'e5', 'Nf3']) c.move(san)
  const hist = c.history({ verbose: true })

  it('matches the next recorded move', () => {
    expect(nextRecordedMove(hist, 1, 'e7', 'e5')?.san).toBe('e5')
    expect(nextRecordedMove(hist, 0, 'e2', 'e4')?.san).toBe('e4')
  })

  it('rejects a different move, or nothing after the end', () => {
    expect(nextRecordedMove(hist, 1, 'e7', 'e6')).toBeNull()
    expect(nextRecordedMove(hist, 3, 'e2', 'e4')).toBeNull()
  })

  it('compares the promotion piece', () => {
    const p = new Chess('8/P7/8/8/8/8/8/k6K w - - 0 1')
    p.move('a8=Q')
    const h = p.history({ verbose: true })
    expect(nextRecordedMove(h, 0, 'a7', 'a8', 'q')).not.toBeNull()
    expect(nextRecordedMove(h, 0, 'a7', 'a8', 'n')).toBeNull()
  })
})

describe('ChessRules', () => {
  it('records UCI moves, SANs and positions as it plays', () => {
    const g = ChessRules.from()
    expect(g.push('e2e4')).toBe(true)
    expect(g.pushSan('e5')).toBe(true)
    expect(g.moves).toEqual(['e2e4', 'e7e5'])
    expect(g.sans).toEqual(['e4', 'e5'])
    expect(g.fens).toHaveLength(3)
    expect(g.fen).toBe(g.chess.fen())
    expect(g.turn).toBe('w')
  })

  it('rejects an illegal move without changing anything', () => {
    const g = ChessRules.from()
    expect(g.push('e2e5')).toBe(false)
    expect(g.pushSan('Ke2')).toBe(false)
    expect(g.moves).toEqual([])
    expect(g.fens).toEqual([START_FEN])
  })

  it('undoes plies, never past the start', () => {
    const g = ChessRules.from()
    for (const uci of ['e2e4', 'e7e5', 'g1f3']) g.push(uci)
    g.undo(2)
    expect(g.sans).toEqual(['e4'])
    expect(g.history).toHaveLength(1)
    g.undo(5)
    expect(g.moves).toEqual([])
    expect(g.fen).toBe(START_FEN)
  })

  it('keeps the start position of a loaded game and reads its end', () => {
    const c = new Chess()
    c.loadPgn('1. f3 e5 2. g4 Qh4#')
    const g = new ChessRules(c)
    expect(g.startFen).toBe(START_FEN)
    expect(g.moves).toEqual(['f2f3', 'e7e5', 'g2g4', 'd8h4'])
    expect(g.end()).toEqual({ result: '0-1', reason: 'checkmate' })
    expect(g.legalMoves()).toEqual([])
  })

  it('writes the promotion piece in UCI', () => {
    const g = ChessRules.from('8/P7/8/8/8/8/8/k6K w - - 0 1')
    expect(g.push('a7a8n')).toBe(true)
    expect(g.moves).toEqual(['a7a8n'])
    expect(g.sans[0]).toBe('a8=N')
  })
})
