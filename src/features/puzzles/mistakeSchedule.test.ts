import { describe, expect, it } from 'vitest'
import type { PuzzleAttemptRow } from '../../db/db'
import { mistakeSchedule } from './mistakeSchedule'

const at = (y: number, m: number, d: number, h = 12) => new Date(y, m - 1, d, h).getTime()
const row = (date: number, solved = true, extra: Partial<PuzzleAttemptRow> = {}): PuzzleAttemptRow => ({
  id: String(date),
  puzzleId: 'm:g:2',
  mode: 'mistakes',
  rating: 0,
  updatedAt: date,
  date,
  solved,
  ...extra,
})
const now = at(2026, 3, 1)
/** Correct answers on the days a position comes back: March 1, 2, 5, 12 and 26. */
const streak = [row(now), row(at(2026, 3, 2)), row(at(2026, 3, 5)), row(at(2026, 3, 12)), row(at(2026, 3, 26))]

describe('when a mistake puzzle comes back', () => {
  it('is new until it is tried', () => {
    expect(mistakeSchedule([], now)).toEqual({ status: 'new', due: null, successes: 0 })
  })

  it('comes back the next day after the first correct answer, at local midnight', () => {
    expect(mistakeSchedule([row(now)], now)).toEqual({ status: 'upcoming', due: at(2026, 3, 2, 0), successes: 1 })
    expect(mistakeSchedule([row(now)], at(2026, 3, 2, 0)).status).toBe('due')
  })

  it('stays due after a miss, that day and the following ones', () => {
    expect(mistakeSchedule([row(now, false)], now).status).toBe('due')
    expect(mistakeSchedule([row(now, false)], at(2026, 3, 2)).status).toBe('due')
  })

  it('starts over after a miss', () => {
    expect(mistakeSchedule([row(now), row(at(2026, 3, 2), false)], at(2026, 3, 2))).toMatchObject({ status: 'due', successes: 0 })
    expect(mistakeSchedule([row(now, false), row(now + 1)], now + 1)).toMatchObject({ successes: 1, due: at(2026, 3, 2, 0) })
  })

  it('spaces the reviews 1, 3, 7, 14 and 30 days apart', () => {
    const dues = [at(2026, 3, 2, 0), at(2026, 3, 5, 0), at(2026, 3, 12, 0), at(2026, 3, 26, 0), at(2026, 4, 25, 0)]
    dues.forEach((due, i) => expect(mistakeSchedule(streak.slice(0, i + 1), streak[i].date).due, `after ${i + 1}`).toBe(due))
  })

  it('is mastered after the fifth, and due again a month later', () => {
    expect(mistakeSchedule(streak, at(2026, 3, 26)).status).toBe('mastered')
    expect(mistakeSchedule(streak, at(2026, 4, 25)).status).toBe('due')
  })

  it('counts one correct answer a day, and none before the position was due', () => {
    expect(mistakeSchedule([row(now), row(now + 1)], now + 1).successes).toBe(1)
    // March 3 is a day early for the review due on March 5
    expect(mistakeSchedule([row(now), row(at(2026, 3, 2)), row(at(2026, 3, 3))], at(2026, 3, 3)).successes).toBe(2)
  })

  it('reads the attempts in order, whatever order they arrive in', () => {
    expect(mistakeSchedule([row(at(2026, 3, 2)), row(now)], at(2026, 3, 2)).successes).toBe(2)
  })

  it('ignores deleted attempts, other modes and impossible dates', () => {
    expect(mistakeSchedule([row(now, true, { deleted: true })], now).status).toBe('new')
    expect(mistakeSchedule([row(now, true, { mode: 'rated' })], now).status).toBe('new')
    expect(mistakeSchedule([row(0), row(-1), row(NaN), row(now + 1)], now).status).toBe('new')
  })

  it('counts calendar days across a clock change', () => {
    const old = process.env.TZ
    process.env.TZ = 'Europe/Madrid'
    try {
      // the clocks go forward on March 29, 2026 and back on October 25
      expect(mistakeSchedule([row(at(2026, 3, 28))], at(2026, 3, 28)).due).toBe(at(2026, 3, 29, 0))
      expect(mistakeSchedule([row(at(2026, 3, 29))], at(2026, 3, 29)).due).toBe(at(2026, 3, 30, 0))
      expect(mistakeSchedule([row(at(2026, 10, 25))], at(2026, 10, 25)).due).toBe(at(2026, 10, 26, 0))
    } finally {
      if (old === undefined) delete process.env.TZ
      else process.env.TZ = old
    }
  })
})
