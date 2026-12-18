import { db, type GameRow, type PuzzleAttemptRow } from '../../db/db'
import type { Quality } from '../review/classify'
import { parseGame } from '../review/analyze'
import type { Puzzle } from './puzzlesData'
import { Chess } from 'chess.js'
import { sharedEngine, type Score } from '../../engine/engine'
import { playUci } from '../../chess/util'
import { mistakeSchedule, type MemorySchedule } from './mistakeSchedule'
import { themeOfPly, type MistakeTheme } from './mistakeThemes'
import { reviewedUserGames } from '../../db/games'

export interface MistakePuzzle extends Puzzle {
  gameId: string
  /** the move that was played instead */
  san: string
  /** SAN of the correct move (`moves[1]`), computed from the position so the trainer can name it */
  bestSan: string
  /** the played move as UCI, so the label can be re-verified before the puzzle is offered */
  playedUci: string
  /** the recurring-mistake theme this puzzle trains */
  theme: MistakeTheme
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
      san: m.san,
      bestSan: playUci(new Chess(parsed.fens[m.ply - 1]), m.bestUci)?.san ?? m.bestSan ?? '',
      playedUci: parsed.moves[m.ply - 1].uci,
      theme: themeOfPly(review, parsed.fens, m.ply),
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

/** How much worse than the engine's move another answer may be and still count. */
export const ALT_MARGIN = 50
/** An answer that keeps at least this edge counts even when the best move wins more. */
export const ALT_WINNING = 300

/** A score as centipawns for `color`, mates folded in as huge values (nearer mates higher). */
export function cpFor(score: Score, color: 'w' | 'b'): number {
  const sign = color === 'w' ? 1 : -1
  if (score.mate !== undefined) return sign * (score.mate >= 0 ? 100_000 - score.mate : -100_000 - score.mate)
  return sign * (score.cp ?? 0)
}

/** From here up a score is a forced mate (see cpFor). */
const MATE = 90_000

/** Whether an answer scored `alt` is as good as the best one scored `best` (both for the solver). */
export function goodEnough(best: number, alt: number): boolean {
  // the exercise was a mate: winning material instead is the mistake being practised
  if (best >= MATE && alt < MATE) return false
  return alt >= best - ALT_MARGIN || alt >= ALT_WINNING
}

const DEPTH = 14

/** Score (for `color`, who plays `uci`) of the position after it, or null when the engine gave none. */
async function scoreAfter(fen: string, uci: string, color: 'w' | 'b'): Promise<number | null> {
  const c = new Chess(fen)
  if (!playUci(c, uci)) return null
  if (c.isCheckmate()) return 100_000
  if (c.isDraw()) return 0
  const r = await sharedEngine().search(c.fen(), { depth: DEPTH })
  const line = r.lines[0]
  // a search cut short by another one is no verdict
  if (!line || r.depth < DEPTH - 4) return null
  return cpFor(line.score, color)
}

/**
 * Engine check for a mistake puzzle answer that isn't the stored best move: accepted when it is
 * within ALT_MARGIN of the best move at a quick depth, or still clearly winning and no mate was missed.
 */
export async function isGoodAlternative(fen: string, uci: string, bestUci: string): Promise<boolean> {
  const color = new Chess(fen).turn()
  const alt = await scoreAfter(fen, uci, color)
  if (alt === null) return false
  // the best move is scored even for a winning answer: it may be a forced mate
  const best = await scoreAfter(fen, bestUci, color)
  return best !== null && goodEnough(best, alt)
}

/**
 * Drops blunder-labelled puzzles whose played move checks out at search depth after all:
 * a review cut short can brand a winning move a blunder and store a weaker "best" move,
 * so the strongest claim is re-verified before it is offered as a lesson.
 */
export async function verifyMistakePuzzles(list: ScheduledMistake[]): Promise<ScheduledMistake[]> {
  const out: ScheduledMistake[] = []
  for (const p of list) {
    if (p.quality !== 'blunder' || !p.playedUci) {
      out.push(p)
      continue
    }
    if (!(await isGoodAlternative(p.fen, p.playedUci, p.moves[1]))) out.push(p)
  }
  return out
}
