import { kvGet, kvSet } from '../../db/db'

/**
 * Persistent XP across sessions: the gamification backbone. Levels grow on a square-root curve —
 * fast early wins, long tail later, no cap. ADHD design rule: XP is only ever added, nothing
 * decays, nothing punishes a missed day.
 */
const KEY = 'xp:total'

export async function xpTotal(): Promise<number> {
  return kvGet(KEY, 0)
}

export async function xpAdd(amount: number): Promise<number> {
  const next = (await xpTotal()) + amount
  await kvSet(KEY, next)
  return next
}

/** Level from lifetime XP: L1 at 0, L2 at 100, L3 at 400, L4 at 900 — n² × 100 per level. */
export function levelOf(xp: number): number {
  return Math.floor(Math.sqrt(xp / 100)) + 1
}

/** XP into the current level and its size, for the progress fill. */
export function levelProgress(xp: number): { into: number; span: number; level: number } {
  const level = levelOf(xp)
  const base = (level - 1) ** 2 * 100
  const span = level ** 2 * 100 - base
  return { into: xp - base, span, level }
}
