import { kvGet, kvSet } from '../../db/db'
import { mulberry32 } from '../endgames/generate'
import { xpAdd } from '../xp'
import { play } from '../../chess/sounds'

/**
 * Daily quests: three small missions a day, picked deterministically from the date so every
 * device agrees on today's set without storing it. Progress is derived from the same dated
 * records the daily goals use — nothing extra to lose. Completing a quest pays XP once; the
 * claim record is written before the XP lands, so a reload can never double-pay.
 */
export type QuestKind =
  | 'puzzles'
  | 'cleanPuzzles'
  | 'mistakes'
  | 'cards'
  | 'endgames'
  | 'games'
  | 'lessons'
  | 'practice'
  | 'gym'

export interface QuestDef {
  id: string
  kind: QuestKind
  need: number
  reward: number
}

export const QUEST_POOL: QuestDef[] = [
  { id: 'puzzles3', kind: 'puzzles', need: 3, reward: 20 },
  { id: 'puzzles5', kind: 'puzzles', need: 5, reward: 30 },
  { id: 'clean2', kind: 'cleanPuzzles', need: 2, reward: 25 },
  { id: 'mistakes2', kind: 'mistakes', need: 2, reward: 25 },
  { id: 'cards5', kind: 'cards', need: 5, reward: 20 },
  { id: 'endgame1', kind: 'endgames', need: 1, reward: 25 },
  { id: 'game1', kind: 'games', need: 1, reward: 30 },
  { id: 'lesson1', kind: 'lessons', need: 1, reward: 20 },
  { id: 'practice1', kind: 'practice', need: 1, reward: 20 },
  { id: 'gym1', kind: 'gym', need: 1, reward: 20 },
]

/** The 3 quests for a local day (YYYY-MM-DD): same date, same quests, on every device. */
export function questsForDay(dayKey: string): QuestDef[] {
  let h = 2166136261
  for (let i = 0; i < dayKey.length; i++) {
    h ^= dayKey.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  const rng = mulberry32(h >>> 0)
  const pool = [...QUEST_POOL]
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    const tmp = pool[i]
    pool[i] = pool[j]
    pool[j] = tmp
  }
  return pool.slice(0, 3)
}

export interface QuestProgress {
  def: QuestDef
  have: number
  done: boolean
}

export function questProgress(defs: readonly QuestDef[], counts: Record<QuestKind, number>): QuestProgress[] {
  return defs.map((def) => {
    const have = Math.max(0, counts[def.kind] ?? 0)
    return { def, have, done: have >= def.need }
  })
}

const CLAIMS_KEY = 'questClaims'

let claimChain: Promise<unknown> = Promise.resolve()

/** Pays XP for quests completed today that were not claimed yet; returns the newly paid ones.
 * Serialized: two overlapping calls can never both read the pre-claim record and double-pay. */
export function claimCompletedQuests(dayKey: string, progress: readonly QuestProgress[]): Promise<QuestDef[]> {
  const run = claimChain.then(() => claimOnce(dayKey, progress))
  claimChain = run.catch(() => undefined)
  return run
}

async function claimOnce(dayKey: string, progress: readonly QuestProgress[]): Promise<QuestDef[]> {
  const ready = progress.filter((p) => p.done)
  if (!ready.length) return []
  const claims = await kvGet<Record<string, string[]>>(CLAIMS_KEY, {})
  const claimed = new Set(claims[dayKey] ?? [])
  const fresh = ready.filter((p) => !claimed.has(p.def.id))
  if (!fresh.length) return []
  // record first: if the app dies between the two writes the reward is lost once,
  // but a reload can never pay the same quest twice
  await kvSet(CLAIMS_KEY, { ...claims, [dayKey]: [...claimed, ...fresh.map((p) => p.def.id)] })
  const reward = fresh.reduce((sum, p) => sum + p.def.reward, 0)
  if (reward > 0) play('coin')
  await xpAdd(reward)
  return fresh.map((p) => p.def)
}
