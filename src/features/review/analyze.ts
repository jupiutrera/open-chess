import { Chess } from 'chess.js'
import { sharedEngine } from '../../engine/engine'
import { getCachedEval, isCut, putCachedEval, reviewSearchOptions, toPositionEval } from './positionEval'
import { classifyMoves, gameAccuracy, repetitionDraws, terminalScore, winPercent, type PositionEval } from './classify'
import { bookChecker } from '../openings/openingsData'
import { db, put, type GameRow } from '../../db/db'
import { clearPartial, loadPartial, savePartial } from './partial'
import { creditGameRepertoire } from './repertoireCheck'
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

/** Runs Stockfish over every position and stores the review on the game row. */
export async function analyzeGame(
  game: GameRow,
  depth: number,
  onProgress: (done: number, total: number) => void,
  signal?: { cancelled: boolean },
): Promise<GameRow['review'] | null> {
  // variant games are written in Fairy-Stockfish notation that chess.js can't read
  if (game.variant) return null
  const parsed = parseGame(game.pgn)
  const engine = sharedEngine()
  await engine.newGame()
  const isBook = await bookChecker()
  // resume where an interrupted review of this game stopped
  const positions: PositionEval[] = loadPartial(game.id, depth, game.pgn, parsed.fens)
  const total = parsed.fens.length
  const repeated = repetitionDraws(parsed.fens)
  const ucis = parsed.moves.map((m) => m.uci)
  if (positions.length) onProgress(positions.length, total)
  const stop = () => {
    savePartial(game.id, depth, game.pgn, positions)
    return null
  }
  for (let i = positions.length; i < total; i++) {
    if (signal?.cancelled) return stop()
    const fen = parsed.fens[i]
    // a third repetition that ends the game is a draw however the engine would play on;
    // one the players went past (the draw has to be claimed) is searched like any other
    const term = terminalScore(fen) ?? (repeated[i] && i === total - 1 ? { cp: 0 } : null)
    // the moves so far let the engine see a repetition coming
    const history = { startFen: parsed.startFen, moves: ucis.slice(0, i) }
    const cached = term ? undefined : getCachedEval(depth, fen, history)
    if (term) {
      positions.push({ fen, lines: [], score: term })
    } else if (cached) {
      // searched already, e.g. for the feedback during the game: the same numbers give the same labels
      positions.push(cached)
    } else {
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
      if (signal?.cancelled) return stop()
      // short PVs are all the review keeps, and they keep the resume save small
      const pos = toPositionEval(fen, r)
      if (!isCut(r, depth, ms)) putCachedEval(depth, pos, history)
      positions.push(pos)
      // every few positions: the whole array is rewritten each time, and at most a few get redone
      if (positions.length % SAVE_EVERY === 0) savePartial(game.id, depth, game.pgn, positions)
    }
    onProgress(i + 1, total)
  }
  const moves = classifyMoves(positions, parsed.moves, (fen, ply) => ply <= 30 && isBook(fen))
  const curve = positions.map((p) => winPercent(p.score))
  // short PVs are all the lines panel shows, and keep the synced row small
  const lines = positions.map((p) => p.lines)
  const review = { depth, accuracy: gameAccuracy(curve, fenTurn(parsed.startFen)), moves, curve, lines }
  // a game played in book is the review of those cards — grade them before anyone drills cold
  const credited = game.userColor && !game.repCredited ? await creditGameRepertoire(game, parsed) : 0
  await put<GameRow>('games', { ...game, review, ...(credited > 0 ? { repCredited: Date.now() } : {}) })
  clearPartial(game.id)
  return review
}

export async function getGame(id: string): Promise<GameRow | undefined> {
  const g = await db.games.get(id)
  return g && !g.deleted ? g : undefined
}
