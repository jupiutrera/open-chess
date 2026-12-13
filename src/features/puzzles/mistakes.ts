import { db, type GameRow, type PuzzleAttemptRow } from '../../db/db'
import { retryAccepted, type PositionEval, type Quality } from '../review/classify'
import { parseGame, type ParsedGame } from '../review/analyze'
import { evalBefore, gameRetryScore } from '../review/retry'
import type { Puzzle } from './puzzlesData'
import { Chess } from 'chess.js'
import { playUci } from '../../chess/util'
import { mistakeSchedule, type MemorySchedule } from './mistakeSchedule'
import { reviewedUserGames } from '../../db/games'

export interface MistakePuzzle extends Puzzle {
  gameId: string
  /** the ply of the move that was played instead, to open the game on it */
  ply: number
  /** the move that was played instead */
  san: string
  playedUci: string
  /** what the game's review knew of the position to solve: another answer is graded against it */
  reviewed: PositionEval
  /** the game it comes from (one object for all its puzzles): another answer is scored with its history */
  game: ParsedGame
  quality: Quality
  opponent: string
}

/** A mistake puzzle with the day it comes back for review. */
export interface ScheduledMistake extends MistakePuzzle {
  schedule: MemorySchedule
}

const BAD: Quality[] = ['blunder', 'miss', 'mistake']

/**
 * Exercises from the user's own reviewed games: the position after the opponent's move,
 * where the user went wrong, and the engine's best move as the answer.
 */
export function mistakesFromGame(game: GameRow): MistakePuzzle[] {
  const review = game.review
  if (!review || !game.userColor) return []
  let parsed: ReturnType<typeof parseGame>
  try {
    parsed = parseGame(game.pgn)
  } catch {
    return []
  }
  const out: MistakePuzzle[] = []
  for (const m of review.moves) {
    if (m.color !== game.userColor || !BAD.includes(m.quality) || !m.bestUci || m.ply < 2) continue
    // puzzles start one move earlier: the opponent's move is the setup, as in the Lichess set
    out.push({
      id: `m:${game.id}:${m.ply}`,
      fen: parsed.fens[m.ply - 2],
      moves: [parsed.moves[m.ply - 2].uci, m.bestUci],
      rating: 0,
      themes: [],
      gameId: game.id,
      ply: m.ply,
      san: m.san,
      playedUci: m.uci,
      reviewed: evalBefore(review, parsed.fens, m.ply),
      game: parsed,
      quality: m.quality,
      opponent: game.userColor === 'w' ? game.black : game.white,
    })
  }
  return out
}

/** Whether a puzzle is on today's list: due for review, or never tried. */
export const forToday = (p: ScheduledMistake) => p.schedule.status === 'due' || p.schedule.status === 'new'

const TURN: Record<MemorySchedule['status'], number> = { due: 0, new: 1, upcoming: 2, mastered: 2 }

/** All of them: the ones due for review first, then the new ones; within each, worst first. */
export async function mistakePuzzles(now = Date.now()): Promise<ScheduledMistake[]> {
  const [games, attempts] = await Promise.all([
    reviewedUserGames(),
    db.puzzleAttempts.where('mode').equals('mistakes').toArray(),
  ])
  const byPuzzle = new Map<string, PuzzleAttemptRow[]>()
  for (const a of attempts) byPuzzle.set(a.puzzleId, [...(byPuzzle.get(a.puzzleId) ?? []), a])
  const solved = new Set(attempts.filter((a) => a.solved && !a.deleted).map((a) => a.puzzleId))
  const rank = (q: Quality) => BAD.indexOf(q)
  return games
    .sort((a, b) => b.date - a.date)
    .flatMap(mistakesFromGame)
    .map((p) => ({ ...p, schedule: mistakeSchedule(byPuzzle.get(p.id) ?? [], now) }))
    .sort((a, b) => TURN[a.schedule.status] - TURN[b.schedule.status] || Number(solved.has(a.id)) - Number(solved.has(b.id)) || rank(a.quality) - rank(b.quality))
}

/**
 * Whether an answer that isn't the stored best move still solves a mistake puzzle. It is the verdict the game's
 * review gives a retried move (the same evaluation before, the same search after with the game so far, the
 * same bar), so a move passes here exactly when it passes there. Rejects when the engine gave no verdict.
 */
export async function isGoodAlternative(p: MistakePuzzle, uci: string): Promise<boolean> {
  // the game's own move is the mistake being practised
  if (uci === p.playedUci) return false
  const c = new Chess(p.reviewed.fen)
  if (!playUci(c, uci)) return false
  const after = await gameRetryScore(p.game, p.ply, uci, c.fen())
  return retryAccepted(p.reviewed, { fen: c.fen(), lines: [], score: after }, uci, p.playedUci)
}
