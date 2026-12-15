/**
 * Thin UCI client around Stockfish running in a Web Worker.
 * Jobs are serialized: a new search stops the running one first.
 * Positions with material Stockfish refuses are searched by Fairy-Stockfish instead (see crowded.ts),
 * so every caller gets an answer for any position the board accepts.
 */

export interface Score {
  /** centipawns from White's point of view */
  cp?: number
  /** mate in N from White's point of view (negative: Black mates) */
  mate?: number
}

export interface PvLine {
  multipv: number
  depth: number
  score: Score
  pv: string[]
}

export interface SearchResult {
  bestmove: string | null
  lines: PvLine[]
  depth: number
  /**
   * Set when another search or `stop()` ended this one (or it never ran): its lines are partial. A search
   * that ends by itself short of its depth, because its time ran out, is not stopped.
   */
  stopped?: true
}

export interface SearchOptions {
  depth?: number
  movetime?: number
  multipv?: number
  /** UCI_Elo limiting (1320-3190) */
  elo?: number
  /** Skill Level 0-20 */
  skill?: number
  /**
   * How the game reached `fen` (UCI moves from `startFen`), sent so the engine sees repetitions.
   * `fen` must be the position after those moves.
   */
  history?: { startFen: string; moves: string[] }
  onInfo?: (lines: PvLine[], depth: number) => void
}

import { Chess } from 'chess.js'
import { CrowdedEngine } from './crowded'
import { bestmoveOf, lineCollector } from './info'
import { stockfishTakes } from './material'
import { UciWorker } from './uci'
import { fenTurn } from '../chess/util'

export { parseInfo } from './info'

/** A search that was superseded before it started. */
const NOT_RUN: SearchResult = { bestmove: null, lines: [], depth: 0, stopped: true }

/** The engine that searches `fen`, by its name. */
export function engineName(fen: string): string {
  return stockfishTakes(fen) ? 'Stockfish' : 'Fairy-Stockfish'
}

const ENGINE_URL = `${import.meta.env.BASE_URL}stockfish/stockfish-19-lite-single.js`

export class Engine {
  private uci = new UciWorker(ENGINE_URL, 'Stockfish')
  private ready: Promise<void>
  private queue: Promise<unknown> = Promise.resolve()
  private gen = 0
  private current: { multipv: number; elo?: number; skill?: number } = { multipv: 1 }
  /** made on the first position Stockfish does not take */
  private crowded: CrowdedEngine | null = null

  constructor() {
    this.ready = (async () => {
      this.send('uci')
      await this.uci.waitFor((l) => l === 'uciok')
      // phones with little memory get a smaller hash (several engines can be alive at once)
      const lowMemory = ((navigator as { deviceMemory?: number }).deviceMemory ?? 8) <= 4
      this.send(`setoption name Hash value ${lowMemory ? 16 : 32}`)
      await this.isReady()
    })()
    // callers see the failure through search(); this only keeps it from being reported as unhandled
    this.ready.catch(() => undefined)
  }

  /** Set once the worker has crashed or failed to load; every search rejects from then on. */
  get failed(): Error | null {
    return this.uci.failed
  }

  private send(cmd: string) {
    this.uci.post(cmd)
  }

  private async isReady() {
    this.send('isready')
    await this.uci.waitFor((l) => l === 'readyok')
  }

  /** Clears the hash for a new game; queued so it never lands in the middle of a search. */
  newGame(): Promise<void> {
    this.stop()
    const job = this.queue.then(async () => {
      this.crowded?.newGame()
      await this.ready
      this.send('ucinewgame')
      await this.isReady()
    })
    this.queue = job.catch(() => undefined)
    return job
  }

  /** Stops the running search (its promise resolves with partial results). */
  stop() {
    this.gen++
    this.send('stop')
    this.crowded?.cancel()
  }

  search(fen: string, opts: SearchOptions = {}): Promise<SearchResult> {
    this.stop()
    const gen = this.gen
    const job = this.queue.then(() => this.run(fen, opts, gen))
    this.queue = job.catch(() => undefined)
    return job
  }

  private async run(fen: string, opts: SearchOptions, gen: number): Promise<SearchResult> {
    // Stockfish never reports more lines than there are legal moves
    const multipv = Math.max(1, Math.min(opts.multipv ?? 1, legalMoveCount(fen)))
    // a game keeps the engine it started with: Stockfish would refuse the first position of its history
    if (!stockfishTakes(opts.history?.startFen ?? fen)) {
      if (gen !== this.gen) return NOT_RUN
      return (this.crowded ??= new CrowdedEngine()).search(fen, opts, multipv)
    }
    await this.ready
    if (gen !== this.gen) return NOT_RUN
    if (multipv !== this.current.multipv) {
      this.send(`setoption name MultiPV value ${multipv}`)
      this.current.multipv = multipv
    }
    if (opts.elo !== this.current.elo) {
      if (opts.elo) {
        this.send('setoption name UCI_LimitStrength value true')
        this.send(`setoption name UCI_Elo value ${Math.max(1320, Math.min(3190, opts.elo))}`)
      } else {
        this.send('setoption name UCI_LimitStrength value false')
      }
      this.current.elo = opts.elo
    }
    const skill = opts.skill ?? 20
    if (skill !== this.current.skill) {
      this.send(`setoption name Skill Level value ${skill}`)
      this.current.skill = skill
    }
    await this.isReady()

    // a newer search may have arrived while waiting for readyok
    if (gen !== this.gen) return NOT_RUN

    const found = lineCollector(fenTurn(fen) === 'w', multipv, opts.onInfo)
    // stop() moves the generation on: a bestmove that comes after it answers a stopped search
    const done = this.uci.waitFor(found.take).then((l) => {
      const r = found.result(bestmoveOf(l))
      return gen === this.gen ? r : { ...r, stopped: true as const }
    })

    const h = opts.history
    this.send(h?.moves.length ? `position fen ${h.startFen} moves ${h.moves.join(' ')}` : `position fen ${fen}`)
    if (opts.movetime) this.send(`go movetime ${opts.movetime}${opts.depth ? ` depth ${opts.depth}` : ''}`)
    else if (opts.depth) this.send(`go depth ${opts.depth}`)
    else this.send('go infinite')
    return done
  }

  /** Terminates the worker; anything still waiting on it rejects instead of hanging. */
  destroy() {
    this.uci.terminate(new Error('Engine destroyed'))
    this.crowded?.destroy()
  }
}

/** Legal moves in `fen`; unknown (Infinity) when chess.js can't read it. */
export function legalMoveCount(fen: string): number {
  try {
    return new Chess(fen).moves().length
  } catch {
    return Infinity
  }
}

/** `engine`, or a new one in its place when its worker has crashed. */
export function healthyEngine(engine: Engine | null): Engine {
  if (engine && !engine.failed) return engine
  // a crashed worker may still be alive (e.g. a load error): don't leave it running
  engine?.destroy()
  return new Engine()
}

let shared: Engine | null = null
/** One engine instance for background work (bots, review). A crashed worker is replaced. */
export function sharedEngine(): Engine {
  shared = healthyEngine(shared)
  return shared
}

export function formatScore(s: Score | undefined): string {
  if (!s) return '0.0'
  if (s.mate !== undefined) return s.mate === 0 ? '#' : `${s.mate > 0 ? '' : '-'}M${Math.abs(s.mate)}`
  const v = (s.cp ?? 0) / 100
  // decide the precision on the rounded value, so 9.96 prints "+10", not "+10.0"
  const digits = Math.abs(v) >= 9.95 ? 0 : 1
  const text = Math.abs(v).toFixed(digits)
  // anything that rounds to zero is plain "0.0", never "-0.0" or "+0.0"
  if (Number(text) === 0) return '0.0'
  return `${v > 0 ? '+' : '-'}${text}`
}
