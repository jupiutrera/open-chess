/**
 * The variants' opponent: Fairy-Stockfish in a Web Worker (see engines/fairy-stockfish).
 * The build is single-threaded, so a search cannot be interrupted: cancelling terminates
 * the worker, and the next search starts a fresh one.
 */
import { UciWorker } from '../../engine/uci'
import type { Score } from '../../engine/engine'
import { VARIANTS_INI, type Strength, type Variant } from './catalog'

const ENGINE_URL = `${import.meta.env.BASE_URL}fairy/fairy-stockfish.js`
/** On top of the thinking time: a first search also downloads and compiles the engine. */
const ANSWER_MARGIN_MS = 20_000

/** The engine's answer: its move and how it sees the position, from White's point of view. */
export interface FairyResult {
  move: string | null
  score?: Score
}

interface Waiting {
  resolve: (r: FairyResult | null) => void
  reject: (e: Error) => void
}

/** The score of an `info` line, from the side to move's point of view as UCI gives it. */
export function infoScore(line: string): Score | undefined {
  const m = / score (cp|mate) (-?\d+)/.exec(line)
  if (!m) return undefined
  return m[1] === 'cp' ? { cp: Number(m[2]) } : { mate: Number(m[2]) }
}

/** A score from the side to move's point of view, turned to White's. */
export function whiteScore(s: Score, turn: 'w' | 'b'): Score {
  if (turn === 'w') return s
  return s.mate !== undefined ? { mate: -s.mate } : { cp: -(s.cp ?? 0) }
}

export class FairyEngine {
  private worker: UciWorker | null = null
  private waiting: Waiting | null = null
  private variant: string | null = null

  private start(): UciWorker {
    const w: UciWorker = new UciWorker(ENGINE_URL, 'Fairy-Stockfish', (err) => {
      // a worker that was replaced has nothing to say to the search of the new one
      if (this.worker === w) this.fail(err.message)
    })
    w.post({ variants: VARIANTS_INI })
    w.post('uci')
    this.variant = null
    return w
  }

  private drop() {
    this.worker?.terminate()
    this.worker = null
  }

  private settle(how: (waiting: Waiting) => void) {
    const waiting = this.waiting
    this.waiting = null
    if (waiting) how(waiting)
  }

  private fail(message: string) {
    this.settle((waiting) => waiting.reject(new Error(message)))
    this.drop()
  }

  /** The engine's move in the position after `moves`, or null when there is none. A newer call cancels this one. */
  async bestMove(v: Variant, startFen: string, moves: string[], strength: Strength): Promise<string | null> {
    return (await this.search(v, startFen, moves, strength))?.move ?? null
  }

  /**
   * The engine's move and its score in the position after `moves`; null when cancelled. `turn` is the
   * side to move there, to read the score from White's side. A newer call cancels this one.
   */
  search(v: Variant, startFen: string, moves: string[], strength: Strength, turn: 'w' | 'b' = 'w'): Promise<FairyResult | null> {
    this.cancel()
    const w = (this.worker ??= this.start())
    if (this.variant !== v.engine) {
      w.post(`setoption name UCI_Variant value ${v.engine}`)
      w.post('ucinewgame')
      this.variant = v.engine
    }
    w.post(`setoption name UCI_LimitStrength value ${strength.elo !== undefined}`)
    if (strength.elo !== undefined) w.post(`setoption name UCI_Elo value ${strength.elo}`)
    w.post(`position fen ${startFen}${moves.length ? ` moves ${moves.join(' ')}` : ''}`)
    w.post(`go movetime ${strength.movetime}`)
    return new Promise((resolve, reject) => {
      const waiting: Waiting = { resolve, reject }
      this.waiting = waiting
      let score: Score | undefined
      // a worker that dies while loading (out of memory, a failed download) may never say so
      w.waitFor(
        (l) => {
          if (l.startsWith('info')) score = infoScore(l) ?? score
          return l.startsWith('bestmove')
        },
        strength.movetime + ANSWER_MARGIN_MS,
        'Fairy-Stockfish did not answer',
      ).then(
        (line) => {
          if (this.waiting !== waiting) return
          const move = line.split(' ')[1]
          this.settle((x) => x.resolve({ move: move && move !== '(none)' ? move : null, score: score && whiteScore(score, turn) }))
        },
        // a cancelled search has already been answered; anything else ends this worker
        (err: Error) => this.waiting === waiting && this.fail(err.message),
      )
    })
  }

  /** Abandons the running search; its promise resolves with null. */
  cancel() {
    if (!this.waiting) return
    this.settle((waiting) => waiting.resolve(null))
    this.drop()
  }

  destroy() {
    this.cancel()
    this.drop()
  }
}
