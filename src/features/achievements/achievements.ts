import { kvGet, kvSet } from '../../db/db'

/**
 * Achievements — the celebration layer. Dr. Wolf's insight is that a named, animated, specific
 * achievement ("Won Without Hints or Undos") lands harder than any XP number: it tells the player
 * WHAT exactly they did well, so the celebration reinforces the behavior. Unlocks are permanent,
 * idempotent, and announced by a slide-down card wherever the user happens to be.
 *
 * Adding one: extend ACHIEVEMENTS, call unlock() at the moment it happens. Never gate one behind
 * a perfect performance chain — sparse unpredictable celebration is the ADHD weak spot (PRD §4b);
 * these fire for real, reachable accomplishments.
 */

export type AchievementId =
  | 'flawless-game'
  | 'no-hint-win'
  | 'no-undo-win'
  | 'first-win'
  | 'pawn-promotion'
  | 'underpromotion'
  | 'queen-promotions-10'
  | 'queen-promotions-50'
  | 'first-3star-lesson'
  | 'lessons-5'
  | 'first-endgame-convert'
  | 'endgame-combo-5'
  | 'puzzle-level-3'
  | 'perfect-walk'
  | 'first-mistake-mastered'
  | 'mistakes-5-mastered'
  | 'level-5'
  | 'gym-first-round'
  | 'gym-perfect-run'
  | 'gym-streak-15'
  | 'gym-score-20'
  | 'gym-days-3'
  | 'gym-days-7'
  | 'first-review'

export interface AchievementDef {
  id: AchievementId
  /** phosphor icon name resolved in the host component */
  icon: 'trophy' | 'lightbulb-off' | 'undo-off' | 'star' | 'target' | 'crown' | 'pawn' | 'medal' | 'fire' | 'brain' | 'book' | 'shield' | 'sword' | 'graduation' | 'rocket' | 'search' | 'knight'
}

/** the collection order: play first, then the three training pillars, then the meta grind */
export const ACHIEVEMENTS: Record<AchievementId, AchievementDef> = {
  'first-win': { id: 'first-win', icon: 'trophy' },
  'flawless-game': { id: 'flawless-game', icon: 'sword' },
  'no-hint-win': { id: 'no-hint-win', icon: 'lightbulb-off' },
  'no-undo-win': { id: 'no-undo-win', icon: 'undo-off' },
  'pawn-promotion': { id: 'pawn-promotion', icon: 'pawn' },
  'underpromotion': { id: 'underpromotion', icon: 'knight' },
  'queen-promotions-10': { id: 'queen-promotions-10', icon: 'crown' },
  'queen-promotions-50': { id: 'queen-promotions-50', icon: 'crown' },
  'first-review': { id: 'first-review', icon: 'search' },
  'first-3star-lesson': { id: 'first-3star-lesson', icon: 'star' },
  'lessons-5': { id: 'lessons-5', icon: 'graduation' },
  'perfect-walk': { id: 'perfect-walk', icon: 'book' },
  'first-endgame-convert': { id: 'first-endgame-convert', icon: 'crown' },
  'endgame-combo-5': { id: 'endgame-combo-5', icon: 'fire' },
  'puzzle-level-3': { id: 'puzzle-level-3', icon: 'brain' },
  'first-mistake-mastered': { id: 'first-mistake-mastered', icon: 'target' },
  'mistakes-5-mastered': { id: 'mistakes-5-mastered', icon: 'shield' },
  'level-5': { id: 'level-5', icon: 'medal' },
  'gym-first-round': { id: 'gym-first-round', icon: 'rocket' },
  'gym-perfect-run': { id: 'gym-perfect-run', icon: 'star' },
  'gym-streak-15': { id: 'gym-streak-15', icon: 'fire' },
  'gym-score-20': { id: 'gym-score-20', icon: 'target' },
  'gym-days-3': { id: 'gym-days-3', icon: 'medal' },
  'gym-days-7': { id: 'gym-days-7', icon: 'trophy' },
}

const KEY = 'achievements'
type Unlocked = Partial<Record<AchievementId, number>>

/** ids unlocked in this exact moment, queued for the popup host — storage is forever, the queue is now */
type Listener = (id: AchievementId) => void
const listeners = new Set<Listener>()
export function onAchievement(fn: Listener): () => void {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

/** in-memory guard: strict-mode double effects and eager triggers race the async write below */
const fired = new Set<AchievementId>()

/** Unlock an achievement once, forever. Returns true the single time it is new. */
export async function unlock(id: AchievementId): Promise<boolean> {
  if (fired.has(id)) return false
  fired.add(id)
  try {
    const all = await kvGet<Unlocked>(KEY, {})
    if (all[id]) return false
    await kvSet(KEY, { ...all, [id]: Date.now() })
    for (const fn of listeners) fn(id)
    return true
  } catch {
    return false
  }
}

/** Everything ever unlocked, for the profile/collection view. */
export async function unlockedAchievements(): Promise<Unlocked> {
  return kvGet<Unlocked>(KEY, {})
}

// --- promotion counters: every pawn the learner promotes, tallied for the collection page ---

export interface PromotionCounts {
  queen: number
  knight: number
  rook: number
  bishop: number
}

const PROMO_KEY = 'promotionCounts'
const PROMO_EMPTY: PromotionCounts = { queen: 0, knight: 0, rook: 0, bishop: 0 }

/** Every promotion ever played on a board, by resulting piece. */
export async function promotionCounts() {
  return { ...PROMO_EMPTY, ...(await kvGet(PROMO_KEY, PROMO_EMPTY)) }
}

/** Tallies one promotion the learner just played and unlocks the matching badges. */
export async function recordPromotion(piece: string) {
  const counts = await promotionCounts()
  const key = piece === 'q' ? 'queen' : piece === 'n' ? 'knight' : piece === 'r' ? 'rook' : piece === 'b' ? 'bishop' : null
  if (!key) return counts
  counts[key]++
  await kvSet(PROMO_KEY, counts)
  void unlock('pawn-promotion')
  if (key === 'queen') {
    if (counts.queen >= 10) void unlock('queen-promotions-10')
    if (counts.queen >= 50) void unlock('queen-promotions-50')
  } else void unlock('underpromotion')
  return counts
}
