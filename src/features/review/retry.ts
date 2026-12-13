import { sharedEngine, type Score } from '../../engine/engine'
import type { ParsedGame } from './analyze'
import { repetitionDraws, terminalScore, type PositionEval } from './classify'
import { positionScore, type StoredReview } from './explain'

/** How deep a retried move is looked at: enough to tell a good move from the one played. */
export const RETRY_DEPTH = 12

/**
 * What the review knows of the position before move `ply` (1-based): its score and the engine's lines, or just
 * the best move for reviews made before lines were kept. A retried move is graded against it, in the review
 * and in the mistake puzzles alike, so the same answer gets the same verdict in both.
 */
export function evalBefore(review: StoredReview, fens: readonly string[], ply: number): PositionEval {
  const i = ply - 1
  const score = positionScore(review, i)
  const stored = review.lines?.[i]
  const best = review.moves[i]?.bestUci
  const lines = stored?.length ? stored : best ? [{ multipv: 1, depth: review.depth, score, pv: [best] }] : []
  return { fen: fens[i], score, lines }
}

/**
 * The score, from White's side, of the standard position a retried move led to. Rejects when the engine
 * gave no verdict: it failed, or a newer search took it.
 */
export async function chessRetryScore(fenAfter: string, history?: { startFen: string; moves: string[] }): Promise<Score> {
  // a mating or stalemating move ends the game, so the engine has no lines to score it
  const over = terminalScore(fenAfter)
  if (over) return over
  const r = await sharedEngine().search(fenAfter, { depth: RETRY_DEPTH, history })
  const line = r.lines[0]
  // a search cut short by another one is no verdict (a forced mate may be all found well before the depth)
  if (!line || (r.depth < RETRY_DEPTH - 4 && line.score.mate === undefined)) throw new Error('retry: no verdict')
  return line.score
}

/**
 * The score, from White's side, after `uci` is played instead of move `ply` of a standard game (`fenAfter`
 * is where it leads): the game so far counts, so a third repetition is the draw it would be on the board.
 */
export function gameRetryScore(game: Pick<ParsedGame, 'startFen' | 'fens' | 'moves'>, ply: number, uci: string, fenAfter: string): Promise<Score> {
  // a repetition is a draw the position alone does not show
  if (!terminalScore(fenAfter) && repetitionDraws([...game.fens.slice(0, ply), fenAfter])[ply]) return Promise.resolve({ cp: 0 })
  const moves = [...game.moves.slice(0, ply - 1).map((m) => m.uci), uci]
  return chessRetryScore(fenAfter, { startFen: game.startFen, moves })
}
