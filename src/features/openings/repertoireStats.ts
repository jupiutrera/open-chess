import type { RepertoireRow } from '../../db/db'
import { masteryOf } from './drill'

/**
 * How shaky a position is: the SM-2 state is the evidence. Fresh or repeatedly-failed cards
 * (interval resets, low ease) are the weakest; positions that survive long intervals are solid.
 * Zero means untouched — always the first thing to work on.
 */
export function weaknessOf(card: Pick<RepertoireRow, 'reps' | 'interval' | 'ease'>): number {
  if (!card.reps) return 100
  const intervalScore = Math.min(40, (card.interval / 21) * 40)
  const repScore = Math.min(30, card.reps * 6)
  const easeScore = Math.min(30, ((card.ease - 1.3) / 1.2) * 30)
  return Math.max(0, Math.round(100 - intervalScore - repScore - easeScore))
}

/** The positions most in need of drilling, weakest first; ties broken towards the earliest due. */
export function weakest(rows: Pick<RepertoireRow, 'reps' | 'interval' | 'ease' | 'due'>[], limit: number): number[] {
  return rows
    .map((r, i) => ({ i, w: weaknessOf(r) }))
    .sort((a, b) => b.w - a.w || rows[a.i].due - rows[b.i].due)
    .slice(0, limit)
    .map((x) => x.i)
}

/** Average mastery belt of a line as a 0..4 float — drives the dots in the repertoire list. */
export function lineMastery(rows: Pick<RepertoireRow, 'reps' | 'interval'>[]): number {
  if (!rows.length) return 0
  return rows.reduce((s, r) => s + masteryOf(r), 0) / rows.length
}
