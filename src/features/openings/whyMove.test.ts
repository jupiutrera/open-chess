import { describe, expect, it } from 'vitest'
import { Chess } from 'chess.js'
import { whyMove } from './whyMove'
import { playUci } from '../../chess/util'

function fenAfterLine(sans: string[]): string {
  const c = new Chess()
  for (const san of sans) c.move(san)
  return c.fen()
}

describe('whyMove', () => {
  it('calls castling king safety', () => {
    const fen = fenAfterLine(['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5'])
    // white to move: O-O is a castle
    const c = new Chess(fen)
    const m = c.move('O-O')
    const why = whyMove(fen, m.from + m.to)
    expect(why[0].key).toBe('castleKing')
  })

  it('names central pawn occupation', () => {
    const fen = new Chess().fen()
    expect(whyMove(fen, 'e2e4').some((w) => w.key === 'centerPawn')).toBe(true)
  })

  it('names development for a knight leaving home', () => {
    const fen = new Chess().fen()
    expect(whyMove(fen, 'g1f3').some((w) => w.key === 'develops')).toBe(true)
  })

  it('names a capture', () => {
    const fen = fenAfterLine(['e4', 'd5'])
    expect(whyMove(fen, 'e4d5').some((w) => w.key === 'capture')).toBe(true)
  })

  it('names a direct attack on an enemy piece', () => {
    // after 1.e4 e5 2.Nf3, the knight attacks the e5 pawn
    const fen = fenAfterLine(['e4', 'e5'])
    const why = whyMove(fen, 'g1f3')
    expect(why.some((w) => w.key === 'attacks' && w.piece === 'p')).toBe(true)
  })

  it('never returns empty for a quiet move', () => {
    const fen = fenAfterLine(['e4', 'e5'])
    expect(whyMove(fen, 'h2h3').length).toBeGreaterThan(0)
  })

  it('respects uci parsing for promotion-like inputs safely', () => {
    const fen = new Chess().fen()
    expect(() => whyMove(fen, 'e2e4q')).not.toThrow()
    void playUci
  })
})
