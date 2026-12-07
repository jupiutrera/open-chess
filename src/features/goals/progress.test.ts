import { describe, expect, it } from 'vitest'
import type { GameRow, PuzzleAttemptRow } from '../../db/db'
import { GOALS, goalProgress } from './progress'

const now = new Date(2026, 2, 30, 12).getTime()
/** A time `offset` days from today, at ten in the morning. */
const at = (offset: number, hour = 10) => new Date(2026, 2, 30 + offset, hour).getTime()
const attempt = (id: string, date = at(0), more: Partial<PuzzleAttemptRow> = {}): PuzzleAttemptRow => ({ id, puzzleId: id, date, updatedAt: date, rating: 1000, mode: 'rated', solved: true, ...more })
const game = (id: string, date = at(0), more: Partial<GameRow> = {}): GameRow => ({ id, date, updatedAt: date, source: 'bot', result: '1-0', pgn: '', white: '', black: '', ...more })
const badge = (p: ReturnType<typeof goalProgress>, id: string) => p.badges.find((b) => b.id === id)

describe('daily goals', () => {
  it('start empty', () => {
    const p = goalProgress([], [], [], now)
    expect(p.today).toMatchObject({ day: '2026-03-30', counts: { puzzles: 0, mistakes: 0, games: 0 }, met: 0 })
    expect(p.week.map((d) => d.day)).toEqual(['2026-03-24', '2026-03-25', '2026-03-26', '2026-03-27', '2026-03-28', '2026-03-29', '2026-03-30'])
    expect(p.streak).toBe(0)
    expect(p.longestStreak).toBe(0)
    expect(p.badges.every((b) => !b.earned && b.have === 0)).toBe(true)
  })

  it('count solved puzzles once a day each, the ones from the own mistakes in both goals', () => {
    const rows = [
      attempt('a'),
      attempt('again', at(0), { puzzleId: 'a' }),
      attempt('fail', at(0), { solved: false }),
      attempt('m1', at(0), { mode: 'mistakes' }),
      attempt('m2', at(0), { mode: 'mistakes' }),
      attempt('b'),
      attempt('c'),
    ]
    const p = goalProgress(rows, [], [], now)
    expect(p.today.counts).toEqual({ puzzles: GOALS.puzzles, mistakes: GOALS.mistakes, games: 0, cards: 0, endgames: 0 })
    expect(p.today.met).toBe(2)
  })

  it('count a finished bot game, and nothing deleted, unfinished, of another kind or still to come', () => {
    const games = [game('deleted', at(0), { deleted: true }), game('unfinished', at(0), { result: '*' }), game('local', at(0), { source: 'local' }), game('future', at(1)), game('real')]
    const p = goalProgress([attempt('deleted', at(0), { deleted: true }), attempt('future', at(1)), attempt('undated', NaN)], games, [], now)
    expect(p.today.counts).toEqual({ puzzles: 0, mistakes: 0, games: 1, cards: 0, endgames: 0 })
    expect(p.today.met).toBe(1)
    expect(badge(p, 'firstGame')).toMatchObject({ have: 1, need: 1, earned: true })
  })

  it('split the days at local midnight, and let the same puzzle count again another day', () => {
    const p = goalProgress([attempt('x', new Date(2026, 2, 29, 23, 59).getTime()), attempt('again', new Date(2026, 2, 30, 0, 1).getTime(), { puzzleId: 'x' })], [], [], now)
    expect(p.week.slice(-2).map((d) => d.counts.puzzles)).toEqual([1, 1])
    // one puzzle of all time, though: badges count different puzzles
    expect(badge(p, 'puzzles25')).toMatchObject({ have: 1, earned: false })
  })

  it('keep a streak alive through yesterday, and remember the longest one', () => {
    const four = goalProgress([attempt('a', at(-4)), attempt('b', at(-3)), attempt('c', at(-2)), attempt('d', at(-1))], [], [], now)
    expect(four.streak).toBe(4)
    expect(four.longestStreak).toBe(4)
    const broken = goalProgress([attempt('a', at(-4)), attempt('b', at(-3)), attempt('c', at(-2))], [], [], now)
    expect(broken.streak).toBe(0)
    expect(broken.longestStreak).toBe(3)
    expect(badge(broken, 'streak3')?.earned).toBe(true)
    expect(badge(broken, 'streak7')).toMatchObject({ have: 3, need: 7, earned: false })
    expect(goalProgress([attempt('a', at(-1))], [game('g')], [], now).streak).toBe(2)
  })

  it('count a streak across a month end and a clock change', () => {
    const old = process.env.TZ
    process.env.TZ = 'Europe/Madrid'
    try {
      // the clocks go forward on March 29, 2026; the run goes on into April
      const day = (d: number) => new Date(2026, 2, d, 10).getTime()
      const rows = [27, 28, 29, 30, 31, 32, 33].map((d) => attempt(`p${d}`, day(d)))
      const p = goalProgress(rows, [], [], new Date(2026, 3, 2, 12).getTime())
      expect(p.streak).toBe(7)
      expect(p.longestStreak).toBe(7)
      expect(badge(p, 'streak7')?.earned).toBe(true)
    } finally {
      if (old === undefined) delete process.env.TZ
      else process.env.TZ = old
    }
  })

  it('cap what a badge shows at what it needs', () => {
    const p = goalProgress([attempt('a'), attempt('b'), attempt('c')], [], [], now)
    expect(badge(p, 'firstPuzzle')).toEqual({ id: 'firstPuzzle', have: 1, need: 1, earned: true })
  })
})

describe('training goals', () => {
  const drill = (epd: string, atTime = at(0), more: Partial<import('../../db/db').DrillAttemptRow> = {}): import('../../db/db').DrillAttemptRow => ({ epd, color: 'w', correct: 1, ms: 1000, at: atTime, ...more })

  it('count correct opening recalls by distinct position, and endgame successes apart', () => {
    const drills = [
      drill('epd-a'),
      drill('epd-a'), // same position twice is still one card
      drill('epd-b'),
      drill('epd-c'),
      drill('epd-fail', at(0), { correct: 0 }),
      drill('epd-endgame', at(0), { kind: 'endgame' }),
    ]
    const p = goalProgress([], [], drills, now)
    expect(p.today.counts.cards).toBe(3)
    expect(p.today.counts.endgames).toBe(1)
    expect(p.today.met).toBe(2)
  })

  it('a training-only day keeps the streak alive — any practice counts', () => {
    const p = goalProgress([], [], [drill('epd-x', at(-1))], now)
    expect(p.streak).toBe(1)
  })

  it('failed attempts never feed the goals', () => {
    const p = goalProgress([], [], [drill('epd-x', at(0), { correct: 0 })], now)
    expect(p.today.counts.cards).toBe(0)
    expect(p.streak).toBe(0)
  })
})
