import type { DrillAttemptRow, GameRow, PuzzleAttemptRow } from '../../db/db'
import { dayFromKey, localDay } from '../../i18n/format'

/**
 * Daily goals, streak and badges, worked out from the puzzle attempts and the games alone:
 * nothing is stored for them, so they follow the history through sync, backups and deletions.
 */

/**
 * What a day asks for: different puzzles solved, some of them from the user's own mistakes, and bot
 * games finished. The texts of `goals.goal` decline their nouns for these numbers (Polish does).
 */
export const GOALS = { puzzles: 5, mistakes: 2, games: 1, cards: 3, endgames: 1 } as const
export type GoalId = keyof typeof GOALS
export const GOAL_IDS = Object.keys(GOALS) as GoalId[]

export interface DayProgress {
  /** local date, YYYY-MM-DD */
  day: string
  /** noon of that day, to format it */
  date: number
  counts: Record<GoalId, number>
  /** goals reached, 0 to 3 */
  met: number
}

/** `have` out of `need`, of all time; streak badges count the longest run of days. */
const BADGE_RULES = {
  firstPuzzle: ['puzzles', 1],
  puzzles25: ['puzzles', 25],
  mistakes2: ['mistakes', 2],
  firstGame: ['games', 1],
  games10: ['games', 10],
  streak3: ['streak', 3],
  streak7: ['streak', 7],
} as const
export type BadgeId = keyof typeof BADGE_RULES

export interface Badge {
  id: BadgeId
  have: number
  need: number
  earned: boolean
}

export interface GoalProgress {
  today: DayProgress
  /** the last seven days, today last */
  week: DayProgress[]
  /** days in a row with a puzzle solved or a bot game finished; yesterday keeps it alive until today ends */
  streak: number
  longestStreak: number
  badges: Badge[]
}

type Sets = Record<GoalId, Set<string>>
const sets = (): Sets => ({ puzzles: new Set(), mistakes: new Set(), games: new Set(), cards: new Set(), endgames: new Set() })

/** Noon of the local day `offset` days from `timestamp`: clear of the hour a clock change moves. */
function noon(timestamp: number, offset = 0): number {
  const d = new Date(timestamp)
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + offset, 12).getTime()
}

export function goalProgress(attempts: readonly PuzzleAttemptRow[], games: readonly GameRow[], drills: readonly DrillAttemptRow[] = [], now = Date.now()): GoalProgress {
  const days = new Map<string, Sets>()
  const totals = sets()
  // a date that is missing or still to come (a clock set wrong, a bad import) belongs to no day
  const valid = (date: number) => Number.isFinite(date) && date > 0 && date <= now
  const add = (date: number, goal: GoalId, id: string) => {
    const key = localDay(date)
    let day = days.get(key)
    if (!day) days.set(key, (day = sets()))
    // a set: the same puzzle solved twice in a day is one puzzle
    day[goal].add(id)
    totals[goal].add(id)
  }
  for (const a of attempts) {
    if (a.deleted || !a.solved || !a.puzzleId || !valid(a.date)) continue
    add(a.date, 'puzzles', a.puzzleId)
    if (a.mode === 'mistakes') add(a.date, 'mistakes', a.puzzleId)
  }
  for (const g of games) {
    if (g.deleted || g.source !== 'bot' || g.result === '*' || !valid(g.date)) continue
    add(g.date, 'games', g.id)
  }
  // drill and endgame successes count by distinct position — repeating the same card is still one
  for (const d of drills) {
    if (!d.correct || !valid(d.at)) continue
    add(d.at, d.kind === 'endgame' ? 'endgames' : 'cards', d.epd)
  }

  const progressOn = (date: number): DayProgress => {
    const day = localDay(date)
    const found = days.get(day)
    const counts = Object.fromEntries(GOAL_IDS.map((id) => [id, found?.[id].size ?? 0])) as Record<GoalId, number>
    return { day, date, counts, met: GOAL_IDS.filter((id) => counts[id] >= GOALS[id]).length }
  }

  let streak = 0
  for (let back = days.has(localDay(now)) ? 0 : -1; days.has(localDay(noon(now, back))); back--) streak++

  let longestStreak = 0
  let run = 0
  let previous = ''
  for (const key of [...days.keys()].sort()) {
    run = previous === localDay(noon(dayFromKey(key).getTime(), -1)) ? run + 1 : 1
    longestStreak = Math.max(longestStreak, run)
    previous = key
  }

  const badges = (Object.keys(BADGE_RULES) as BadgeId[]).map((id) => {
    const [what, need] = BADGE_RULES[id]
    const have = Math.min(need, what === 'streak' ? longestStreak : totals[what].size)
    return { id, have, need, earned: have >= need }
  })

  return {
    today: progressOn(noon(now)),
    week: Array.from({ length: 7 }, (_, i) => progressOn(noon(now, i - 6))),
    streak,
    longestStreak,
    badges,
  }
}
