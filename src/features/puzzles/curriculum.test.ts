import { describe, expect, it } from 'vitest'
import { CURRICULUM, LEVEL_THRESHOLDS, themeProgress, tierUnlocked, unlockGap, MAX_LEVEL, type ProgressByTheme } from './curriculum'
import { THEMES } from './puzzlesData'

function progress(entries: [string, number][]): ProgressByTheme {
  return new Map(entries.map(([id, solved]) => [id, themeProgress(solved)]))
}

describe('themeProgress', () => {
  it('starts at level zero with the first threshold as the commitment', () => {
    const p = themeProgress(0)
    expect(p.level).toBe(0)
    expect(p.intoLevel).toBe(0)
    expect(p.neededForNext).toBe(LEVEL_THRESHOLDS[0])
    expect(p.ratio).toBe(0)
    expect(p.maxed).toBe(false)
  })

  it('levels exactly at thresholds and fills the bar within the level', () => {
    expect(themeProgress(5).level).toBe(1)
    const mid = themeProgress(10) // level 1: floor 5, next 15
    expect(mid.level).toBe(1)
    expect(mid.intoLevel).toBe(5)
    expect(mid.neededForNext).toBe(10)
    expect(mid.ratio).toBeCloseTo(0.5)
  })

  it('maxes at the top threshold with a full bar', () => {
    const p = themeProgress(LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1])
    expect(p.level).toBe(MAX_LEVEL)
    expect(p.maxed).toBe(true)
    expect(p.ratio).toBe(1)
  })

  it('never skips a level regardless of the count', () => {
    for (const n of [4, 5, 14, 15, 29, 30, 59, 60, 99, 100, 500]) {
      expect(themeProgress(n).level).toBeGreaterThanOrEqual(0)
      expect(themeProgress(n).level).toBeLessThanOrEqual(MAX_LEVEL)
    }
    expect(themeProgress(500).maxed).toBe(true)
  })
})

describe('tier unlocking', () => {
  it('tier 1 is always open', () => {
    expect(tierUnlocked(1, new Map())).toBe(true)
  })

  it('tier 2 needs two tier-1 themes at level 2', () => {
    expect(tierUnlocked(2, progress([['hangingPiece', 15]]))).toBe(false)
    expect(unlockGap(2, progress([['hangingPiece', 15]]))).toBe(1)
    const open = progress([
      ['hangingPiece', 15],
      ['fork', 20],
    ])
    expect(tierUnlocked(2, open)).toBe(true)
    expect(unlockGap(2, open)).toBe(0)
  })

  it('level 1 in a tier-1 theme does not count toward the unlock', () => {
    const almost = progress([
      ['hangingPiece', 14], // level 1 — one solve short of level 2
      ['fork', 30],
    ])
    expect(tierUnlocked(2, almost)).toBe(false)
  })

  it('tier 3 needs three tier-2 themes at level 2 and ignores tier-1 progress', () => {
    const tier1Only = progress([
      ['hangingPiece', 100],
      ['mateIn1', 100],
      ['fork', 100],
      ['pin', 100],
    ])
    expect(tierUnlocked(3, tier1Only)).toBe(false)
    const open = progress([
      ['skewer', 15],
      ['backRankMate', 15],
      ['mateIn2', 15],
    ])
    expect(tierUnlocked(3, open)).toBe(true)
  })
})

describe('curriculum content', () => {
  it('only trains themes the puzzle data actually carries', () => {
    for (const c of CURRICULUM) expect(THEMES, c.id).toContain(c.id)
  })

  it('has no duplicates and covers all three tiers', () => {
    expect(new Set(CURRICULUM.map((c) => c.id)).size).toBe(CURRICULUM.length)
    for (const tier of [1, 2, 3]) expect(CURRICULUM.some((c) => c.tier === tier)).toBe(true)
  })
})

describe('nextTheme', () => {
  it('points at the first theme when nothing is solved', async () => {
    const { nextTheme, CURRICULUM } = await import('./curriculum')
    expect(nextTheme(new Map())?.id).toBe(CURRICULUM[0].id)
  })

  it('skips mastered themes but never locked tiers', async () => {
    const { nextTheme } = await import('./curriculum')
    // hangingPiece maxed (100+), fork at level 2 — tier 2 open but hangingPiece done first means mateIn1 next
    const p = progress([
      ['hangingPiece', 100],
      ['fork', 20],
    ])
    expect(nextTheme(p)?.id).toBe('mateIn1')
    // everything in tier 1 maxed: the pointer walks into tier 2
    const p2 = progress([
      ['hangingPiece', 100],
      ['mateIn1', 100],
      ['fork', 100],
      ['pin', 100],
    ])
    expect(nextTheme(p2)?.id).toBe('skewer')
  })

  it('is null when the whole path is mastered', async () => {
    const { nextTheme, CURRICULUM } = await import('./curriculum')
    const p = progress(CURRICULUM.map((c) => [c.id, 100]))
    expect(nextTheme(p)).toBeNull()
  })
})
