import { sharedEngine, type Score } from '../../engine/engine'
import { chessRetryScore } from './retry'
import type { Variant } from '../variants/catalog'
import type { Rules } from '../variants/rules'
import { chessAnalyst, parseGame, type Analyst, type ParsedGame } from './analyze'
import { repetitionDraws, terminalScore } from './classify'
import { CHESS_REVIEW, type ReviewRules } from './rules'

/**
 * A game as the review screen takes it, whatever it was played with: its moves, the rules to play
 * on from any of its positions, and the engine that analyses it. Standard games come from
 * `chessSource`, variant games from `variantSource` (src/features/variants/review.ts).
 */
export interface ReviewSource {
  parsed: ParsedGame
  rules: ReviewRules
  /** a variant game: what its own board needs */
  variant?: { variant: Variant; rules: Rules }
  /** the engine over this game, ready to evaluate its positions */
  analyst(depth: number): Promise<Analyst>
  /**
   * The score, from White's side, after `uci` is played instead of the game's move number `ply`
   * (`fenAfter` is where it leads). Rejects when the engine fails or is taken by a newer search.
   */
  retryScore(ply: number, uci: string, fenAfter: string): Promise<Score>
  /** stops whatever the engine is searching for this game */
  stop(): void
  /** the screen is gone: frees an engine that is this game's own */
  dispose(): void
}

/** A standard game from its PGN, on the Stockfish the whole app shares. */
export function chessSource(pgn: string): ReviewSource {
  const parsed = parseGame(pgn)
  return {
    parsed,
    rules: CHESS_REVIEW,
    analyst: (depth) => chessAnalyst(parsed, depth),
    retryScore: async (ply, uci, fenAfter) => {
      // a third repetition is a draw the position alone does not show
      if (!terminalScore(fenAfter) && repetitionDraws([...parsed.fens.slice(0, ply), fenAfter])[ply]) return { cp: 0 }
      const moves = [...parsed.moves.slice(0, ply - 1).map((m) => m.uci), uci]
      return chessRetryScore(fenAfter, { startFen: parsed.startFen, moves })
    },
    stop: () => sharedEngine().stop(),
    dispose: () => {},
  }
}
