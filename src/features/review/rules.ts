import { Chess } from 'chess.js'
import type { Score } from '../../engine/engine'
import { playUci } from '../../chess/util'
import { terminalScore, type GradeRules } from './classify'

/** A move played from a position: where it leads and how it is written. */
export interface PlayedMove {
  fen: string
  san: string
  from: string
  to: string
}

/**
 * The rules the review screen plays by: chess.js for chess (`CHESS_REVIEW`), the variant's own rules
 * library for a variant (src/features/variants/review.ts). Everything the screen does off the game's
 * own moves (the best move, an engine line, a retry) goes through here, so both look the same.
 */
export interface ReviewRules {
  /** `uci` played in `fen`; null when it is not legal there */
  play(fen: string, uci: string): PlayedMove | null
  /** the score of a position the game is over in, null while there are moves to search */
  terminalScore(fen: string): Score | null
  /** whether the side to move in `fen` is mated */
  isCheckmate(fen: string): boolean
  /** what the move grading asks of the rules; chess when left out */
  grade?: GradeRules
}

export const CHESS_REVIEW: ReviewRules = {
  play: (fen, uci) => {
    const c = new Chess(fen)
    const m = playUci(c, uci)
    return m ? { fen: c.fen(), san: m.san, from: m.from, to: m.to } : null
  },
  terminalScore,
  isCheckmate: (fen) => new Chess(fen).isCheckmate(),
}

/**
 * The position `steps` moves into an engine line, and the move that led there.
 * Stops early at a move that isn't legal (a stored PV should never have one).
 */
export function playLine(rules: ReviewRules, fen: string, pv: string[], steps: number): { fen: string; last: PlayedMove | null; played: number } {
  let last: PlayedMove | null = null
  let played = 0
  for (const u of pv.slice(0, steps)) {
    const m = rules.play(last?.fen ?? fen, u)
    if (!m) break
    last = m
    played++
  }
  return { fen: last?.fen ?? fen, last, played }
}

/** An engine line in SAN, up to `max` moves; it ends at the first move that isn't legal. */
export function lineSans(rules: ReviewRules, fen: string, pv: string[], max = 99): string[] {
  const out: string[] = []
  let at = fen
  for (const u of pv.slice(0, max)) {
    const m = rules.play(at, u)
    if (!m) break
    out.push(m.san)
    at = m.fen
  }
  return out
}
