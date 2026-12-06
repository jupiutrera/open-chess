import { db, type EndgameRow } from '../../db/db'
import { masteryOf } from '../openings/drill'
import { answerQuality, sm2 } from '../openings/repertoire'
import { ELO_STEP, type EndgamePattern } from './patterns'

/**
 * SM-2 scheduling for endgame pattern cards: one card per pattern and side. The SM-2 core is the
 * repertoire's; what a pattern adds on top is the strength ramp (the defending engine plays
 * stronger after consecutive successes) and the position seed stream.
 */

export function endgameRowId(patternId: string, color: 'w' | 'b'): string {
  return `endgame:${patternId}:${color}`
}

/** A card nobody trained yet: due now, seed random — every user's positions are their own. */
export function freshEndgameRow(patternId: string, color: 'w' | 'b'): EndgameRow {
  return {
    id: endgameRowId(patternId, color),
    patternId,
    color,
    ease: 2.5,
    interval: 0,
    due: 0,
    reps: 0,
    streak: 0,
    seed: Math.floor(Math.random() * 2 ** 31),
  }
}

/** The stored card or a fresh in-memory one (nothing is written before the first answer). */
export async function loadEndgameRow(patternId: string, color: 'w' | 'b'): Promise<EndgameRow> {
  return (await db.endgames.get(endgameRowId(patternId, color))) ?? freshEndgameRow(patternId, color)
}

/**
 * The card after an answer: SM-2 reschedules it, a success grows the streak that drives engine
 * strength and a failure resets it. `seed` advances past the positions this card already served.
 */
export function gradeCard(row: EndgameRow, correct: boolean, ms: number, seedUsed: number, now = Date.now()): EndgameRow {
  const scheduled = sm2(row, answerQuality(correct, ms), now)
  return {
    ...row,
    ...scheduled,
    streak: correct ? row.streak + 1 : 0,
    seed: Math.max(row.seed, seedUsed + 1),
  }
}

export async function saveEndgameRow(row: EndgameRow): Promise<void> {
  await db.endgames.put(row)
}

/** Grades the freshest copy in the database: the session snapshot is stale after its first answer. */
export async function gradeEndgame(patternId: string, color: 'w' | 'b', correct: boolean, ms: number, seedUsed: number): Promise<void> {
  const row = await loadEndgameRow(patternId, color)
  await saveEndgameRow(gradeCard(row, correct, ms, seedUsed))
}

/**
 * Which side a session trains: the one with fewer repetitions, White on a tie. Both colors balance
 * themselves out through the schedule — after a session the trained side has more reps and the
 * other one gets its turn.
 */
export function sessionColor(white: EndgameRow | null, black: EndgameRow | null): 'w' | 'b' {
  const rw = white?.reps ?? 0
  const rb = black?.reps ?? 0
  return rw === rb ? 'w' : rw < rb ? 'w' : 'b'
}

/** The defending engine's strength: the pattern's base plus a step per consecutive success. */
export function eloForRow(pattern: EndgamePattern, row: Pick<EndgameRow, 'streak'> | null): number {
  const level = Math.min(row?.streak ?? 0, 6)
  return Math.min(2400, pattern.baseElo + level * ELO_STEP)
}

/**
 * A card is due once its SM-2 time has come. Untrained patterns are not "due": they are new —
 * the queue is for review, and every pattern is always available for free practice anyway.
 */
export function dueNow(row: EndgameRow | null | undefined, now = Date.now()): boolean {
  return !!row && row.due <= now
}

/** Mastery belt of a pattern across its two sides: the better-trained side speaks for it. */
export function patternMastery(rows: (EndgameRow | null)[]): 0 | 1 | 2 | 3 | 4 {
  let best: 0 | 1 | 2 | 3 | 4 = 0
  for (const row of rows) {
    if (row) best = Math.max(best, masteryOf(row)) as 0 | 1 | 2 | 3 | 4
  }
  return best
}
