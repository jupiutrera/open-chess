import type { PvLine, Score } from '../engine/engine'

/**
 * Move qualities and win percentages: what the board, the move list and the stored reviews share with the
 * review that grades the moves (src/features/review/classify.ts).
 */

export type Quality =
  | 'brilliant'
  | 'great'
  | 'best'
  | 'excellent'
  | 'good'
  | 'book'
  | 'inaccuracy'
  | 'mistake'
  | 'miss'
  | 'blunder'
  | 'forced'

export const QUALITY_ORDER: Quality[] = [
  'brilliant',
  'great',
  'best',
  'excellent',
  'good',
  'book',
  'inaccuracy',
  'mistake',
  'miss',
  'blunder',
]

/** The turning points of a game: great finds and errors. The graph, the summary and the video mark these. */
export const KEY_QUALITIES: Quality[] = ['brilliant', 'great', 'miss', 'mistake', 'blunder']

/** Errors: the coach explains them and the move can be retried. */
export const BAD_QUALITIES: Quality[] = ['inaccuracy', 'mistake', 'miss', 'blunder']

/** Moves as good as the engine's (or with nothing better to show), so no better move is offered. */
export const isBestLike = (q: Quality) => q === 'best' || q === 'book' || q === 'forced' || q === 'brilliant' || q === 'great'

/** Every quality, forced moves included (they are not listed in the summary). */
export const QUALITIES: Quality[] = [...QUALITY_ORDER, 'forced']

/** Text annotation for qualities that have one; the rest render as icons. */
export const QUALITY_SYMBOL: Partial<Record<Quality, string>> = {
  brilliant: '!!',
  great: '!',
  inaccuracy: '?!',
  mistake: '?',
  blunder: '??',
}

/** Inverse of winPercent, for positions whose score was only kept as a win%. */
export function scoreFromWin(win: number): Score {
  const w = Math.max(0.01, Math.min(99.99, win)) / 100
  return { cp: Math.round(-Math.log(1 / w - 1) / 0.00368208) }
}

/** Lichess win probability (0-100) from White's point of view. */
export function winPercent(s: Score): number {
  if (s.mate !== undefined) return s.mate > 0 || (s.mate === 0 && (s.cp ?? 0) > 0) ? 100 : 0
  const cp = Math.max(-1000, Math.min(1000, s.cp ?? 0))
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1)
}

export interface PositionEval {
  fen: string
  /** best lines from this position (multipv 2) */
  lines: PvLine[]
  /** final score from White's POV; for terminal positions set directly */
  score: Score
}

export interface MoveReview {
  ply: number
  san: string
  uci: string
  color: 'w' | 'b'
  quality: Quality
  /** win% loss for the mover (0-100) */
  loss: number
  accuracy: number
  bestUci: string | null
  bestSan: string | null
  scoreAfter: Score
}
