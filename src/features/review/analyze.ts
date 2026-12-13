import { Chess } from 'chess.js'
import { sharedEngine } from '../../engine/engine'
import { getCachedEval, isCut, putCachedEval, reviewSearchOptions, toPositionEval } from './positionEval'
import { classifyMoves, gameAccuracy, repetitionDraws, terminalScore, winPercent, type GradeRules, type PositionEval } from './classify'
import { bookChecker } from '../openings/openingsData'
import { db, put, type GameRow } from '../../db/db'
import { clearPartial, loadPartial, savePartial } from './partial'
import { fenTurn, uciOf } from '../../chess/util'

export interface ParsedGame {
  startFen: string
  fens: string[]
  moves: { san: string; uci: string; from: string; to: string }[]
  headers: Record<string, string>
}

export function parseGame(pgn: string): ParsedGame {
  const c = new Chess()
  c.loadPgn(pgn)
  const hist = c.history({ verbose: true })
  const startFen = hist[0]?.before ?? c.fen()
  return {
    startFen,
    fens: [startFen, ...hist.map((m) => m.after)],
    moves: hist.map((m) => ({ san: m.san, uci: uciOf(m), from: m.from, to: m.to })),
    headers: c.getHeaders() as Record<string, string>,
  }
}

export { isCut }

const SAVE_EVERY = 8
const MAX_RETRIES = 3
const RETRY_DELAY_MS = 300

type Signal = { cancelled: boolean }

/**
 * The engine and the rules a game is analysed with: Stockfish and chess (`chessAnalyst`), or
 * Fairy-Stockfish and a variant's rules (src/features/variants/review.ts). The rest of the
 * analysis (resuming, grading, accuracy, storing) is the same for both.
 */
export interface Analyst {
  /**
   * The evaluation of the game's position `i`: the score of a game that is over there, a search
   * kept from before or a new one. Null when it was cancelled.
   */
  evaluate(i: number, signal?: Signal): Promise<PositionEval | null>
  /** whether the position after a move is still in the opening book; rules without a book leave it out */
  isBook?(fenAfter: string, ply: number): boolean
  /** what the grading asks of the rules; chess when left out */
  grade?: GradeRules
}

/** Stockfish over a chess game, sharing its searches with the feedback given during the game. */
export async function chessAnalyst(parsed: ParsedGame, depth: number): Promise<Analyst> {
  const engine = sharedEngine()
  await engine.newGame()
  const isBook = await bookChecker()
  const total = parsed.fens.length
  const repeated = repetitionDraws(parsed.fens)
  const ucis = parsed.moves.map((m) => m.uci)
  return {
    isBook: (fen, ply) => ply <= 30 && isBook(fen),
    async evaluate(i, signal) {
      const fen = parsed.fens[i]
      // a third repetition that ends the game is a draw however the engine would play on;
      // one the players went past (the draw has to be claimed) is searched like any other
      const term = terminalScore(fen) ?? (repeated[i] && i === total - 1 ? { cp: 0 } : null)
      if (term) return { fen, lines: [], score: term }
      // the moves so far let the engine see a repetition coming
      const history = { startFen: parsed.startFen, moves: ucis.slice(0, i) }
      // searched already, e.g. for the feedback during the game: the same numbers give the same labels
      const cached = getCachedEval(depth, fen, history)
      if (cached) return cached
      const run = async () => {
        const t0 = Date.now()
        const res = await engine.search(fen, reviewSearchOptions(depth, history))
        return { res, ms: Date.now() - t0 }
      }
      let { res: r, ms } = await run()
      // another user of the shared engine can cut this search short: redo it instead of storing junk.
      // Hitting the time cap legitimately ends below `depth`, so only an early stop counts as cut
      for (let retry = 0; retry < MAX_RETRIES && !signal?.cancelled && isCut(r, depth, ms); retry++) {
        await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS))
        if (signal?.cancelled) break
        ;({ res: r, ms } = await run())
      }
      if (signal?.cancelled) return null
      // short PVs are all the review keeps, and they keep the resume save small
      const pos = toPositionEval(fen, r)
      if (!isCut(r, depth, ms)) putCachedEval(depth, pos, history)
      return pos
    },
  }
}

/** Runs the analyst's engine over every position and stores the review on the game row. */
export async function analyzeGame(
  game: GameRow,
  parsed: ParsedGame,
  depth: number,
  analyst: Analyst,
  onProgress: (done: number, total: number) => void,
  signal?: Signal,
): Promise<GameRow['review'] | null> {
  // resume where an interrupted review of this game stopped
  const positions: PositionEval[] = loadPartial(game.id, depth, game.pgn, parsed.fens)
  const total = parsed.fens.length
  if (positions.length) onProgress(positions.length, total)
  const stop = () => {
    savePartial(game.id, depth, game.pgn, positions)
    return null
  }
  for (let i = positions.length; i < total; i++) {
    if (signal?.cancelled) return stop()
    const pos = await analyst.evaluate(i, signal)
    if (!pos || signal?.cancelled) return stop()
    positions.push(pos)
    // every few positions: the whole array is rewritten each time, and at most a few get redone
    if (positions.length % SAVE_EVERY === 0) savePartial(game.id, depth, game.pgn, positions)
    onProgress(i + 1, total)
  }
  const moves = classifyMoves(positions, parsed.moves, (fen, ply) => !!analyst.isBook?.(fen, ply), undefined, analyst.grade)
  const curve = positions.map((p) => winPercent(p.score))
  // short PVs are all the lines panel shows, and keep the synced row small
  const lines = positions.map((p) => p.lines)
  const review = { depth, accuracy: gameAccuracy(curve, fenTurn(parsed.startFen)), moves, curve, lines }
  await put<GameRow>('games', { ...game, review })
  clearPartial(game.id)
  return review
}

export async function getGame(id: string): Promise<GameRow | undefined> {
  const g = await db.games.get(id)
  return g && !g.deleted ? g : undefined
}
