/**
 * The engine for the standard-chess positions Stockfish refuses (see material.ts): a board set up by hand with
 * nine pawns, four queens or sixty pieces. Fairy-Stockfish, which the variants already ship, plays plain chess
 * with no such limits. Its build is single-threaded, so a search cannot be interrupted: cancelling terminates
 * the worker, and the next search starts a fresh one.
 */
import { fenTurn } from '../chess/util'
import { bestmoveOf, lineCollector } from './info'
import { UciWorker } from './uci'
import type { SearchOptions, SearchResult } from './engine'

const ENGINE_URL = `${import.meta.env.BASE_URL}fairy/fairy-stockfish.js`
/** Downloading and compiling the engine, before its first search. */
const LOAD_MS = 20_000
/**
 * A search given only a depth still has to end by itself: it cannot be stopped. On a heavy board it ends
 * short of the depth asked for, with the lines of the depth it reached.
 */
const DEPTH_ONLY_MS = 4000
/**
 * How far past its time a search may run before it is cut and answers with what it has. A board full of
 * queens overruns every limit the engine is given, by many seconds.
 */
const OVERRUN_MS = 2500
/**
 * UCI_Elo goes from 500 to 2850 here and from 1320 to 3190 in Stockfish. Stockfish's floor is kept: the
 * bots below it weaken themselves, counting on the engine not to.
 */
const ELO_MIN = 1320
const ELO_MAX = 2850

export class CrowdedEngine {
  private worker: UciWorker | null = null
  private loaded: Promise<unknown> | null = null
  /** ends the running search: it answers with what it has */
  private abort: (() => void) | null = null

  private start(): UciWorker {
    const w = new UciWorker(ENGINE_URL, 'Fairy-Stockfish')
    w.post('uci')
    this.loaded = w.waitFor((l) => l === 'uciok', LOAD_MS, 'Fairy-Stockfish did not load')
    // the search awaiting it reports the failure; this only keeps it from being unhandled when none is
    this.loaded.catch(() => undefined)
    return w
  }

  private drop(w: UciWorker) {
    w.terminate()
    if (this.worker !== w) return
    this.worker = null
    this.loaded = null
  }

  /**
   * Searches `fen` as Stockfish would have: the same options in, the same result out. `multipv` is already
   * capped to the legal moves. A newer search, or `cancel`, ends this one with the lines it has so far and
   * the move of the best one, as a stopped Stockfish names its move.
   */
  async search(fen: string, opts: SearchOptions, multipv: number): Promise<SearchResult> {
    this.cancel()
    const w = (this.worker ??= this.start())
    const loaded = this.loaded
    const found = lineCollector(fenTurn(fen) === 'w', multipv, opts.onInfo)
    // whether the search was ended on purpose, and whether by a caller (stopped) rather than its own time
    // running out (an object: the catch below reads what a callback wrote)
    const state = { ended: false, stopped: false }
    const end = (stopped: boolean) => {
      state.ended = true
      state.stopped = stopped
      this.drop(w)
    }
    const abort = () => end(true)
    this.abort = abort
    let timer: ReturnType<typeof setTimeout> | undefined
    try {
      await loaded
      w.post(`setoption name MultiPV value ${multipv}`)
      // a rating or a time of 0 is none, as for Stockfish
      w.post(`setoption name UCI_LimitStrength value ${!!opts.elo}`)
      if (opts.elo) w.post(`setoption name UCI_Elo value ${Math.max(ELO_MIN, Math.min(ELO_MAX, Math.round(opts.elo)))}`)
      w.post(`setoption name Skill Level value ${opts.skill ?? 20}`)
      const h = opts.history
      w.post(h?.moves.length ? `position fen ${h.startFen} moves ${h.moves.join(' ')}` : `position fen ${fen}`)
      // every search gets a time limit: this build has no `stop`
      const limit = Math.max(1, Math.round(opts.movetime || DEPTH_ONLY_MS))
      w.post(`go movetime ${limit}${opts.depth ? ` depth ${opts.depth}` : ''}`)
      timer = setTimeout(() => end(false), limit + OVERRUN_MS)
      return found.result(bestmoveOf(await w.waitFor(found.take)))
    } catch (err) {
      // ending the worker rejects the wait above: a search ended on purpose still has an answer
      if (state.ended) {
        const r = found.result(found.topMove())
        return state.stopped ? { ...r, stopped: true } : r
      }
      // a crash or a failed load: the next search starts a new worker
      this.drop(w)
      throw err
    } finally {
      clearTimeout(timer)
      if (this.abort === abort) this.abort = null
    }
  }

  /** Ends the running search, if any. */
  cancel() {
    const abort = this.abort
    this.abort = null
    abort?.()
  }

  /** Clears what the engine keeps from the last game. A running search is ended: its worker goes with it. */
  newGame() {
    this.cancel()
    this.worker?.post('ucinewgame')
  }

  destroy() {
    this.cancel()
    if (this.worker) this.drop(this.worker)
  }
}
