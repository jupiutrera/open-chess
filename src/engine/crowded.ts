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
/** A search given only a depth still has to end by itself: it cannot be stopped. */
const DEPTH_ONLY_MS = 4000
/**
 * How far past its time a search may run before it is cut and answers with what it has. A board full of
 * queens overruns every limit the engine is given, by many seconds.
 */
const OVERRUN_MS = 2500
/** Fairy-Stockfish's range for UCI_Elo; Stockfish's goes from 1320 to 3190. */
const ELO_MIN = 500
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
   * capped to the legal moves. A newer search, or `cancel`, ends this one with the lines it has so far.
   */
  async search(fen: string, opts: SearchOptions, multipv: number): Promise<SearchResult> {
    this.cancel()
    const w = (this.worker ??= this.start())
    const loaded = this.loaded
    const found = lineCollector(fenTurn(fen) === 'w', multipv, opts.onInfo)
    // how the search was ended on purpose, if it was (an object: the catch below reads what a callback wrote)
    const state: { ended: 'cancelled' | 'overrun' | null } = { ended: null }
    const end = (how: 'cancelled' | 'overrun') => {
      state.ended = how
      this.drop(w)
    }
    const abort = () => end('cancelled')
    this.abort = abort
    let timer: ReturnType<typeof setTimeout> | undefined
    try {
      await loaded
      w.post(`setoption name MultiPV value ${multipv}`)
      w.post(`setoption name UCI_LimitStrength value ${opts.elo !== undefined}`)
      if (opts.elo !== undefined) w.post(`setoption name UCI_Elo value ${Math.max(ELO_MIN, Math.min(ELO_MAX, Math.round(opts.elo)))}`)
      w.post(`setoption name Skill Level value ${opts.skill ?? 20}`)
      const h = opts.history
      w.post(h?.moves.length ? `position fen ${h.startFen} moves ${h.moves.join(' ')}` : `position fen ${fen}`)
      // every search gets a time limit: this build has no `stop`
      const limit = Math.round(opts.movetime ?? DEPTH_ONLY_MS)
      w.post(`go movetime ${limit}${opts.depth ? ` depth ${opts.depth}` : ''}`)
      timer = setTimeout(() => end('overrun'), limit + OVERRUN_MS)
      return found.result(bestmoveOf(await w.waitFor(found.take)))
    } catch (err) {
      // ending the worker rejects the wait above: a search ended on purpose still has an answer
      if (state.ended === 'cancelled') return found.result(null)
      if (state.ended === 'overrun') return found.result(found.topMove())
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

  destroy() {
    this.cancel()
    if (this.worker) this.drop(this.worker)
  }
}
