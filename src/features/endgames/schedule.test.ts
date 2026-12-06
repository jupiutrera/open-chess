import { describe, expect, it } from 'vitest'
import { dueNow, eloForRow, gradeCard, endgameRowId, sessionColor, patternMastery } from './schedule'
import { PATTERN_BY_ID } from './patterns'
import type { EndgameRow } from '../../db/db'

const DAY = 86_400_000

function row(over: Partial<EndgameRow> = {}): EndgameRow {
  return {
    id: endgameRowId('kqk', 'w'),
    patternId: 'kqk',
    color: 'w',
    ease: 2.5,
    interval: 0,
    due: 0,
    reps: 0,
    streak: 0,
    seed: 100,
    ...over,
  }
}

describe('endgame SM-2 scheduling', () => {
  it('schedules a first success for the next day and grows the streak', () => {
    const g = gradeCard(row(), true, 30_000, 105, 0)
    expect(g).toMatchObject({ reps: 1, interval: 1, due: DAY, streak: 1 })
  })

  it('a failure resets reps and streak and re-asks in ten minutes', () => {
    const g = gradeCard(row({ streak: 4, reps: 3, interval: 6 }), false, 0, 105, 0)
    expect(g).toMatchObject({ reps: 0, interval: 0, streak: 0, due: 10 * 60_000 })
  })

  it('advances the seed past the positions the card already served', () => {
    const g = gradeCard(row({ seed: 100 }), true, 1000, 107, 0)
    expect(g.seed).toBe(108)
    // a retry that consumed fewer seeds never moves the stream backwards
    const h = gradeCard({ ...g, seed: 108 }, true, 1000, 103, 0)
    expect(h.seed).toBe(108)
  })

  it('the streak ramps the defending engine up to the cap', () => {
    const kqk = PATTERN_BY_ID.get('kqk')!
    expect(eloForRow(kqk, null)).toBe(kqk.baseElo)
    expect(eloForRow(kqk, { streak: 1 })).toBe(kqk.baseElo + 150)
    expect(eloForRow(kqk, { streak: 6 })).toBe(kqk.baseElo + 900)
    expect(eloForRow(kqk, { streak: 20 })).toBeLessThanOrEqual(2400)
  })

  it('untrained cards are new rather than due; trained past-due cards are due', () => {
    expect(dueNow(null, 1000)).toBe(false)
    expect(dueNow(row({ due: 500 }), 1000)).toBe(true)
    expect(dueNow(row({ due: 2000 }), 1000)).toBe(false)
  })

  it('the session trains the side with fewer repetitions, white on a tie', () => {
    expect(sessionColor(null, null)).toBe('w')
    expect(sessionColor(row({ reps: 2 }), null)).toBe('b')
    expect(sessionColor(row({ reps: 1 }), row({ reps: 3, color: 'b' }))).toBe('w')
    expect(sessionColor(row({ reps: 3 }), row({ reps: 1, color: 'b' }))).toBe('b')
  })

  it('the belt speaks for the better-trained side', () => {
    expect(patternMastery([null, null])).toBe(0)
    expect(patternMastery([row({ reps: 1, interval: 1 }), null])).toBe(1)
    expect(patternMastery([row({ reps: 1, interval: 1 }), row({ reps: 2, interval: 3 })])).toBe(2)
    expect(patternMastery([row({ reps: 5, interval: 21 }), null])).toBe(4)
  })
})
