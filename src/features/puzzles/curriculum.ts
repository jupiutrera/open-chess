import { db } from '../../db/db'

/**
 * The puzzle curriculum: an ordered path through the tactical motifs, with mastery levels per
 * theme and tiers that unlock as the fundamentals consolidate. It is a layer over the existing
 * theme trainer — attempts are already recorded with mode 'theme', so progress is derived, never
 * duplicated.
 *
 * Design rules (FEATURE-UPGRADE-PRD §4b): progress visible on everything (R2), locked tiers are
 * aspiration with the unlock progress always visible (R3), mistakes cost nothing — a failed
 * puzzle simply doesn't count toward the level, and lands in the mistakes trainer instead (R6).
 */

export interface CurriculumTheme {
  id: string
  tier: 1 | 2 | 3
}

/**
 * Motifs in pedagogical order: patterns you can see in one move first, then patterns that need
 * you to hold two ideas, then the ones that require reading ahead. Mates are woven through the
 * tactics that create them, the way they appear in games.
 */
export const CURRICULUM: CurriculumTheme[] = [
  // tier 1 — the one-move fundamentals: see it, take it
  { id: 'hangingPiece', tier: 1 },
  { id: 'mateIn1', tier: 1 },
  { id: 'fork', tier: 1 },
  { id: 'pin', tier: 1 },
  // tier 2 — patterns inside patterns: the motif appears once the board is read correctly
  { id: 'skewer', tier: 2 },
  { id: 'discoveredAttack', tier: 2 },
  { id: 'backRankMate', tier: 2 },
  { id: 'deflection', tier: 2 },
  { id: 'mateIn2', tier: 2 },
  { id: 'attraction', tier: 2 },
  // tier 3 — reading ahead: the idea only works because of what happens after the reply
  { id: 'sacrifice', tier: 3 },
  { id: 'intermezzo', tier: 3 },
  { id: 'clearance', tier: 3 },
  { id: 'interference', tier: 3 },
  { id: 'trappedPiece', tier: 3 },
  { id: 'xRayAttack', tier: 3 },
  { id: 'smotheredMate', tier: 3 },
  { id: 'doubleCheck', tier: 3 },
  { id: 'mateIn3', tier: 3 },
  { id: 'zugzwang', tier: 3 },
]

/** Cumulative solves in one theme for each mastery level: fast first wins, then real consolidation. */
export const LEVEL_THRESHOLDS = [5, 15, 30, 60, 100]
export const MAX_LEVEL = LEVEL_THRESHOLDS.length

export interface ThemeProgress {
  solved: number
  /** 0 means nothing solved yet; 1..MAX_LEVEL are the mastery levels */
  level: number
  /** solves inside the current level, and solves needed to finish it — the countable commitment */
  intoLevel: number
  neededForNext: number
  /** 0..1 fill of the progress bar; 1 when maxed */
  ratio: number
  maxed: boolean
}

export function themeProgress(solved: number): ThemeProgress {
  let level = 0
  let floor = 0
  for (const threshold of LEVEL_THRESHOLDS) {
    if (solved >= threshold) {
      level += 1
      floor = threshold
    } else break
  }
  const maxed = level >= MAX_LEVEL
  const neededForNext = maxed ? 0 : LEVEL_THRESHOLDS[level] - floor
  const intoLevel = maxed ? 0 : solved - floor
  return {
    solved,
    level,
    intoLevel,
    neededForNext,
    ratio: maxed ? 1 : neededForNext ? intoLevel / neededForNext : 0,
    maxed,
  }
}

/** How many themes of a tier must reach `level` for the next tier to open. */
export const UNLOCK_RULES: Record<2 | 3, { count: number; level: number }> = {
  2: { count: 2, level: 2 },
  3: { count: 3, level: 2 },
}

export type ProgressByTheme = Map<string, ThemeProgress>

export function tierUnlocked(tier: 1 | 2 | 3, progress: ProgressByTheme): boolean {
  if (tier === 1) return true
  const rule = UNLOCK_RULES[tier]
  const prevTier = CURRICULUM.filter((c) => c.tier === tier - 1)
  const qualified = prevTier.filter((c) => (progress.get(c.id)?.level ?? 0) >= rule.level).length
  return qualified >= rule.count
}

/** How many more qualifying themes the next tier needs — 0 means unlocked. For the lock caption. */
export function unlockGap(tier: 2 | 3, progress: ProgressByTheme): number {
  const rule = UNLOCK_RULES[tier]
  const prevTier = CURRICULUM.filter((c) => c.tier === tier - 1)
  const qualified = prevTier.filter((c) => (progress.get(c.id)?.level ?? 0) >= rule.level).length
  return Math.max(0, rule.count - qualified)
}

/**
 * The theme the path points at next: the first not-yet-mastered theme in walking order whose tier
 * is open. Null when everything is maxed — the home row hides then, the work is done.
 */
export function nextTheme(progress: ProgressByTheme): CurriculumTheme | null {
  for (const c of CURRICULUM) {
    if (!tierUnlocked(c.tier, progress)) continue
    if (!(progress.get(c.id)?.maxed ?? false)) return c
  }
  return null
}

/** Solved counts per theme across all time, derived from recorded attempts. */
export async function loadThemeProgress(): Promise<ProgressByTheme> {
  const rows = await db.puzzleAttempts.where('mode').equals('theme').toArray()
  const solved = new Map<string, number>()
  // one puzzle solved twice is still one puzzle — count distinct puzzles per theme
  const distinct = new Map<string, Set<string>>()
  for (const row of rows) {
    if (row.deleted || !row.solved || !row.theme) continue
    const set = distinct.get(row.theme) ?? new Set<string>()
    if (!set.has(row.puzzleId)) {
      set.add(row.puzzleId)
      distinct.set(row.theme, set)
      solved.set(row.theme, set.size)
    }
  }
  const out: ProgressByTheme = new Map()
  for (const [theme, count] of solved) out.set(theme, themeProgress(count))
  return out
}
