import { describe, expect, it } from 'vitest'
import { buildTree, chooseOpponent, freshScore, masteryOf, scoreCorrect, scoreMiss, scoreWalk, sessionTarget, xpForCorrect } from './drill'
import type { RepertoireRow } from '../../db/db'

function card(epd: string, san: string, uci: string, line: string, color: 'w' | 'b' = 'w'): RepertoireRow {
  return {
    id: `rep:${color}:${epd}`,
    color,
    epd,
    fen: epd + ' 0 1',
    san,
    uci,
    ease: 2.5,
    interval: 0,
    due: 0,
    reps: 0,
    line,
    updatedAt: 0,
  }
}

// the Italian line as white: 1.e4 e5 2.Nf3 Nc6 3.Bc4 — user moves at e4, Nf3, Bc4 positions
const ITALIAN = 'e4 e5 Nf3 Nc6 Bc4'
// a second line branching after 1.e4 e5 2.Nf3: 2...Nf6 (Petrov) 3.Nxe5
const PETROV = 'e4 e5 Nf3 Nf6 Nxe5'

function italianCards(): RepertoireRow[] {
  // epds are positions before each white move; only their identity matters here
  return [
    card('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -', 'e4', 'e2e4', ITALIAN),
    card('rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq -', 'Nf3', 'g1f3', ITALIAN),
    card('r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq -', 'Bc4', 'f1c4', ITALIAN),
  ]
}

describe('buildTree', () => {
  it('registers one user move per card position', () => {
    const tree = buildTree(italianCards(), 'w')
    expect(tree.userMoves.size).toBe(3)
    expect(tree.userMoves.get('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -')?.san).toBe('e4')
  })

  it('collects opponent continuations with branching counts', () => {
    const cards = [
      ...italianCards(),
      card('rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq -', 'Nf3', 'g1f3', PETROV),
      card('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -', 'e4', 'e2e4', PETROV),
      card('rnbqkbnr/pppp1ppp/8/4p3/2B1P3/8/PPPP1PPP/RNBQKBNR w KQkq -', 'x', 'x', PETROV), // placeholder, overwritten below
    ].filter((c) => c.uci !== 'x')
    const tree = buildTree(cards, 'w')
    // after 1.e4 e5 2.Nf3 black holds two replies in the repertoire: Nc6 and Nf6
    const after2Nf3 = 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq -'
    void after2Nf3
    // the branching node is the black-to-move position after 2.Nf3
    const branch = [...tree.oppMoves.values()].find((choices) => choices.size === 2)
    expect(branch).toBeTruthy()
    expect(branch!.get('b8c6')?.count).toBe(1)
    expect(branch!.get('g8f6')?.count).toBe(1)
  })

  it('keeps cards whose line text does not parse', () => {
    const orphan = card('8/8/8/8/8/8/8/8 w - -', 'Ke1', 'e1e1', '')
    const tree = buildTree([orphan], 'w')
    expect(tree.userMoves.get(orphan.epd)?.san).toBe('Ke1')
  })
})

describe('chooseOpponent', () => {
  const choices = new Map([
    ['b8c6', { san: 'Nc6', count: 5 }],
    ['g8f6', { san: 'Nf6', count: 1 }],
  ])

  it('returns null without choices', () => {
    expect(chooseOpponent(undefined, null)).toBeNull()
    expect(chooseOpponent(new Map(), null)).toBeNull()
  })

  it('weights by human frequency when given', () => {
    // Nf6 is played 100x more by humans: a roll anywhere except the tail picks it
    const freq = { b8c6: 1, g8f6: 100 }
    expect(chooseOpponent(choices, freq, () => 0.5)).toBe('g8f6')
  })

  it('falls back to repertoire counts without frequency data', () => {
    expect(chooseOpponent(choices, null, () => 0.1)).toBe('b8c6')
    expect(chooseOpponent(choices, null, () => 0.99)).toBe('g8f6')
  })

  it('keeps unplayed repertoire moves reachable with a base weight', () => {
    const freq = { b8c6: 99 } // Nf6 absent from the book: weight 1 of 100, the top centile
    expect(chooseOpponent(choices, freq, () => 0.995)).toBe('g8f6')
    expect(chooseOpponent(choices, freq, () => 0.5)).toBe('b8c6')
  })
})

describe('scoring', () => {
  it('pays more XP for fast answers and grows with combo', () => {
    expect(xpForCorrect(1000, 0)).toBeGreaterThan(xpForCorrect(9000, 0))
    expect(xpForCorrect(1000, 10)).toBeGreaterThan(xpForCorrect(1000, 0))
  })

  it('misses reset the combo but never take XP away', () => {
    let s = freshScore()
    s = scoreCorrect(s, 1500).score
    s = scoreCorrect(s, 1500).score
    const xpBefore = s.xp
    s = scoreMiss(s)
    expect(s.combo).toBe(0)
    expect(s.xp).toBe(xpBefore)
    expect(s.misses).toBe(1)
  })

  it('tracks best combo across misses', () => {
    let s = freshScore()
    s = scoreCorrect(s, 1500).score
    s = scoreCorrect(s, 1500).score
    s = scoreMiss(s)
    s = scoreCorrect(s, 1500).score
    expect(s.bestCombo).toBe(2)
    expect(s.combo).toBe(1)
  })

  it('counts clean walks separately from total walks', () => {
    let s = freshScore()
    s = scoreWalk(s, false)
    s = scoreWalk(s, true)
    expect(s.walks).toBe(2)
    expect(s.cleanWalks).toBe(1)
  })
})

describe('sessionTarget', () => {
  it('scales with repertoire size', () => {
    expect(sessionTarget(3)).toBe(3)
    expect(sessionTarget(15)).toBe(4)
    expect(sessionTarget(50)).toBe(5)
  })
})

describe('masteryOf', () => {
  it('belts up with reps and long intervals', () => {
    expect(masteryOf({ reps: 0, interval: 0 })).toBe(0)
    expect(masteryOf({ reps: 1, interval: 1 })).toBe(1)
    expect(masteryOf({ reps: 2, interval: 3 })).toBe(2)
    expect(masteryOf({ reps: 4, interval: 6 })).toBe(3)
    expect(masteryOf({ reps: 5, interval: 21 })).toBe(4)
  })
})
