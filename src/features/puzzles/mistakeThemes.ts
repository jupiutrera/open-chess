import { explainPly, explanationTheme, type Theme } from '../review/explain'
import { BAD_QUALITIES, type MoveReview } from '../review/classify'
import { parseGame } from '../review/analyze'
import { reviewedUserGames } from '../../db/games'
import type { GameRow } from '../../db/db'

/**
 * The recurring-mistake themes behind a learner's reviewed games: the puzzle theme each bad
 * move belongs to, plus two buckets with no puzzle theme — calculation (a bad move no concrete
 * tactic explains: judgement) and pawnStructure (structural damage).
 */
export type MistakeTheme = Theme | 'calculation' | 'pawnStructure'

type StoredReview = NonNullable<GameRow['review']>

/** The theme of the move that led to position `ply` (1-based, as in explainPly). */
export function themeOfPly(review: StoredReview, fens: string[], ply: number): MistakeTheme {
  const e = explainPly(review, fens, ply)
  const t = e ? explanationTheme(e) : null
  if (t) return t
  if (e?.key === 'weakensPawns') return 'pawnStructure'
  return 'calculation'
}

export interface MistakeThemeCount {
  theme: MistakeTheme
  count: number
}

/** Pure aggregation over reviewed games (fork continuations never enter: reviewedUserGames excludes them). */
export function countMistakeThemes(games: GameRow[]): MistakeThemeCount[] {
  const counts = new Map<MistakeTheme, number>()
  for (const g of games) {
    if (!g.review || !g.userColor || g.forkOf) continue
    let parsed: ReturnType<typeof parseGame>
    try {
      parsed = parseGame(g.pgn)
    } catch {
      continue
    }
    for (const m of g.review.moves as MoveReview[]) {
      if (m.color !== g.userColor || !BAD_QUALITIES.includes(m.quality)) continue
      const theme = themeOfPly(g.review, parsed.fens, m.ply)
      counts.set(theme, (counts.get(theme) ?? 0) + 1)
    }
  }
  return [...counts.entries()].map(([theme, count]) => ({ theme, count })).sort((a, b) => b.count - a.count)
}

/** The learner's most common mistake themes across all reviewed games, worst first. */
export async function mistakeThemeCounts(): Promise<MistakeThemeCount[]> {
  return countMistakeThemes(await reviewedUserGames())
}
