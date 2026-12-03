import type { PuzzleAttemptRow } from '../../db/db'

/** new: never tried · due: to practise today · upcoming: solved, comes back later · mastered: past the last interval */
export type MemoryStatus = 'new' | 'due' | 'upcoming' | 'mastered'

export interface MemorySchedule {
  status: MemoryStatus
  /** local midnight of the day it comes back, or null when it was never tried */
  due: number | null
  /** correct days in a row */
  successes: number
}

/** Days until a position comes back after each correct day in a row. */
export const INTERVALS = [1, 3, 7, 14, 30]

// calendar days at local midnight, not 24-hour spans: a clock change must not move a review by a day
function day(timestamp: number): number {
  const d = new Date(timestamp)
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
}

function addDays(timestamp: number, days: number): number {
  const d = new Date(timestamp)
  d.setDate(d.getDate() + days)
  return d.getTime()
}

/**
 * When a puzzle from the user's own mistakes comes back, from its attempts alone: nothing else
 * is stored, so the schedule survives sync and backups for free. A miss brings it back the same
 * day; a correct answer counts once a day, and only once the position was due.
 */
export function mistakeSchedule(attempts: readonly PuzzleAttemptRow[], now = Date.now()): MemorySchedule {
  const valid = attempts
    .filter((a) => a.mode === 'mistakes' && !a.deleted && Number.isFinite(a.date) && a.date > 0 && a.date <= now)
    .sort((a, b) => a.date - b.date || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
  let successes = 0
  let due: number | null = null
  let lastCorrectDay: number | null = null
  for (const a of valid) {
    const attemptDay = day(a.date)
    if (!a.solved) {
      successes = 0
      due = attemptDay
      lastCorrectDay = null
    } else if (lastCorrectDay !== attemptDay && (due === null || attemptDay >= due)) {
      successes = Math.min(successes + 1, INTERVALS.length)
      due = addDays(attemptDay, INTERVALS[successes - 1])
      lastCorrectDay = attemptDay
    }
  }
  if (due === null) return { status: 'new', due: null, successes: 0 }
  return { status: due <= day(now) ? 'due' : successes >= INTERVALS.length ? 'mastered' : 'upcoming', due, successes }
}
