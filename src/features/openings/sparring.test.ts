import { describe, expect, it } from 'vitest'
import { Chess } from 'chess.js'
import { epd } from '../../chess/util'
import { pickSparring, sparringCandidates } from './sparring'

// a "repertoire" of exactly one user position: after 1.e4 e5 — the user trains black's ...Nc6 there hmm,
// simpler: the position after 1.e4 e5 where black-to-move is false — use positions where the USER moves.
// For tests the user is black: trained positions are black-to-move positions, e.g. after 1.e4.
const afterE4 = (() => {
  const c = new Chess()
  c.move('e4')
  return epd(c.fen())
})()
const afterD4 = (() => {
  const c = new Chess()
  c.move('d4')
  return epd(c.fen())
})()

describe('sparringCandidates', () => {
  it('finds the first-move steers at the root position', () => {
    // user trains the black side of 1.e4: white steering should offer e2e4
    const got = sparringCandidates(new Chess().fen(), new Set([afterE4]))
    expect(got).toContain('e2e4')
    expect(got).not.toContain('d2d4')
  })
  it('offers every trained hit, not just one', () => {
    const got = sparringCandidates(new Chess().fen(), new Set([afterE4, afterD4]))
    expect(got).toEqual(expect.arrayContaining(['e2e4', 'd2d4']))
  })
  it('is empty when nothing trained is reachable', () => {
    expect(sparringCandidates(new Chess().fen(), new Set())).toEqual([])
    expect(sparringCandidates(new Chess().fen(), new Set(['rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR b KQkq - 0 1']))).toEqual([])
  })
})

describe('pickSparring', () => {
  it('is null without candidates', () => {
    expect(pickSparring([], null)).toBeNull()
  })
  it('follows the book weights when they exist', () => {
    // e4 is played 4× as often: with a roll at 0.5 of the total it wins
    const pick = pickSparring(['e2e4', 'd2d4'], { e2e4: 80, d2d4: 20 }, () => 0.5)
    expect(pick).toBe('e2e4')
    const late = pickSparring(['e2e4', 'd2d4'], { e2e4: 80, d2d4: 20 }, () => 0.99)
    expect(late).toBe('d2d4')
  })
  it('falls back to uniform when the book is silent', () => {
    expect(pickSparring(['e2e4', 'd2d4'], null, () => 0.99)).toBe('d2d4')
  })
})
