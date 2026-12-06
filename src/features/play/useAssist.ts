import { useEffect, useRef, useState } from 'react'
import { Chess, type Move } from 'chess.js'
import { legalMoveCount, type Engine, type PvLine, type Score } from '../../engine/engine'
import { useOwnEngine } from '../../engine/useOwnEngine'
import { uciOf } from '../../chess/util'
import { classifyMoves, terminalScore, type MoveReview, type PositionEval, type Quality } from '../review/classify'
import { bookChecker } from '../openings/openingsData'
import { useSettings, type AssistSettings } from '../../settings'
import { getCachedEval, isCut, putCachedEval, reviewSearchOptions, toPositionEval } from '../review/positionEval'


/** The same position with the other side to move, for "what does my opponent threaten". */
function nullMoveFen(fen: string): string | null {
  const c = new Chess(fen)
  if (c.inCheck()) return null
  const parts = fen.split(' ')
  parts[1] = parts[1] === 'w' ? 'b' : 'w'
  parts[3] = '-'
  const flipped = parts.join(' ')
  try {
    const f = new Chess(flipped)
    // the side that just "passed" can't be left in check
    return f.moves().length ? flipped : null
  } catch {
    return null
  }
}

/** Lines searched elsewhere (e.g. the analysis board's engine) that stand in for our own search. */
export interface ExternalLines {
  fen: string
  lines: PvLine[]
  depth: number
  /** the search has finished, even if short of our depth */
  done: boolean
}

/** How long a position waits for outside lines before searching itself. */
const EXTERNAL_WAIT_MS = 8000

/** Whether outside lines are as good as our own search of `fen` to `depth` (the review's) would be. */
export function externalCovers(ext: ExternalLines | undefined, fen: string, depth: number): boolean {
  if (!ext || ext.fen !== fen || !ext.lines[0]) return false
  // the second line is what tells a "great" move apart
  return (ext.depth >= depth || ext.done) && ext.lines.length >= Math.min(2, legalMoveCount(fen))
}

const moveKey = (m: Move) => `${m.before}|${m.from}${m.to}${m.promotion ?? ''}`

/**
 * How far back a move's grading reaches when no move before it is graded yet (feedback turned
 * on mid-game): the moves that can change its grade are the last few, not the whole game.
 */
export const GRADE_WINDOW = 8

/**
 * Moves before the stretch graded for move `p` (1-based): back to the last graded move, whose
 * grade carries the context on, or to the start; never more than `window` moves.
 */
export function gradeStart(p: number, isGraded: (ply: number) => boolean, window: number): number {
  const floor = Math.max(0, p - window)
  for (let s = p - 1; s > floor; s--) if (isGraded(s)) return s
  return floor
}

/** Every position of a history: the start and the one after each move. */
export function historyFens(moves: readonly Pick<Move, 'before' | 'after'>[]): string[] {
  return moves.length ? [moves[0].before, ...moves.map((m) => m.after)] : []
}

/**
 * In-game assistance against bots: evaluation, engine lines, suggestion and
 * threat arrows, and live move feedback. Uses its own engine so the bot's
 * search isn't disturbed; jobs run one after another and are cached per FEN.
 */
export function useAssist({
  assist,
  fen,
  moves,
  ply,
  rate,
  rateAll = false,
  userTurn,
  external,
  paused = false,
}: {
  assist: AssistSettings
  /** position being viewed */
  fen: string
  /** full history */
  moves: Move[]
  /** ply being viewed; its move and the last move get rated */
  ply: number
  /** which side's moves get feedback */
  rate: 'w' | 'b' | 'both'
  /** rate the whole history too (after the viewed and last moves) */
  rateAll?: boolean
  /** it's the user's move at the live position (threat arrows) */
  userTurn: boolean
  /**
   * Lines another engine is already searching for the viewed position. While given, that
   * position waits for them instead of being searched a second time; positions left before
   * they were deep enough fall back to our own search.
   */
  external?: ExternalLines
  /** holds back new searches (e.g. while a bot is thinking); a running one still finishes */
  paused?: boolean
}) {
  const enabled = assist.eval || assist.engine || assist.suggest || assist.threats || assist.feedback
  // the review's depth: feedback during the game is the same search as the review
  const depth = useSettings((s) => s.reviewDepth)
  const getEngine = useOwnEngine(enabled)
  const queue = useRef<Promise<unknown>>(Promise.resolve())
  // the review's search (two lines), per FEN; what move qualities are computed from
  const evals = useRef(new Map<string, Promise<PositionEval>>())
  // a third line for the engine panel, viewed positions only
  const wide = useRef(new Map<string, Promise<PositionEval>>())
  const threatCache = useRef(new Map<string, Promise<string | null>>())
  const [current, setCurrent] = useState<{ fen: string; lines: PvLine[]; score: Score } | null>(null)
  const [threat, setThreat] = useState<{ fen: string; uci: string } | null>(null)
  // keyed by move (position before + uci) so it survives takebacks and new branches
  const [feedback, setFeedback] = useState<Record<string, Quality>>({})
  const multipv = assist.engine ? 3 : 2
  // positions waiting for outside lines, with the search to fall back on
  const waiting = useRef(new Map<string, { resolve: (e: PositionEval) => void; fallback: () => void }>())
  const externalRef = useRef(external)
  externalRef.current = external
  // closed while paused: jobs wait on it before starting
  const gate = useRef<Promise<void> | null>(null)

  // another depth needs fresh results
  useEffect(() => {
    evals.current.clear()
    wide.current.clear()
  }, [depth])

  useEffect(() => {
    if (!paused) return
    let open = () => {}
    gate.current = new Promise<void>((r) => (open = r))
    return () => {
      gate.current = null
      open()
    }
  }, [paused])

  const run = <T,>(job: (e: Engine) => Promise<T>): Promise<T> => {
    const p = queue.current.then(async () => {
      while (gate.current) await gate.current
      // a crashed worker is replaced instead of failing every later job
      const engine = getEngine()
      if (!engine) throw new Error('engine gone')
      return job(engine)
    })
    queue.current = p.catch(() => undefined)
    return p
  }

  /**
   * How the game reached the position at `ply` (it must be `f`), so the engine sees repetitions
   * as the review does; none when `f` is not on this history.
   */
  const historyAt = (f: string, ply: number | undefined) => {
    if (ply === undefined || !moves.length) return undefined
    if (historyFens(moves)[ply] !== f) return undefined
    return { startFen: moves[0].before, moves: moves.slice(0, ply).map(uciOf) }
  }

  const search = (f: string, ply: number | undefined, lines: number): Promise<PositionEval> => {
    const history = historyAt(f, ply)
    return run(async (e) => {
      const t0 = Date.now()
      const r = await e.search(f, { ...reviewSearchOptions(depth, history), multipv: lines })
      return { r, ms: Date.now() - t0 }
    }).then(({ r, ms }) => {
      if (!r.lines[0]) throw new Error('search interrupted')
      if (lines > 2) return { fen: f, lines: r.lines, score: r.lines[0].score }
      const pos = toPositionEval(f, r)
      // the review takes it from here instead of searching again
      if (!isCut(r, depth, ms)) putCachedEval(depth, pos, history)
      return pos
    })
  }

  /** The review's evaluation of `f`, the position at `ply` of the history when known. */
  const evaluate = (f: string, ply?: number): Promise<PositionEval> => {
    let p = evals.current.get(f)
    if (!p) {
      const term = terminalScore(f)
      const cached = getCachedEval(depth, f, historyAt(f, ply))
      const ext = externalRef.current
      if (term) p = Promise.resolve({ fen: f, lines: [], score: term })
      else if (cached) p = Promise.resolve(cached)
      else if (ext && externalCovers(ext, f, depth)) p = Promise.resolve({ fen: f, lines: ext.lines, score: ext.lines[0].score })
      else if (ext?.fen === f)
        p = new Promise<PositionEval>((resolve, reject) => {
          const w = { resolve, fallback: () => search(f, ply, 2).then(resolve, reject) }
          waiting.current.set(f, w)
          // the outside search may stall (hidden tab) or end without lines: don't wait on it forever
          setTimeout(() => {
            if (waiting.current.get(f) !== w) return
            waiting.current.delete(f)
            w.fallback()
          }, EXTERNAL_WAIT_MS)
        })
      else p = search(f, ply, 2)
      evals.current.set(f, p)
      // failures are not cached, so the position is evaluated again next time
      p.catch(() => evals.current.get(f) === p && evals.current.delete(f))
    }
    return p
  }

  /** `f` with three lines for the engine panel; outside lines are used as they are. */
  const evaluateWide = (f: string, ply: number): Promise<PositionEval> => {
    if (externalRef.current?.fen === f || terminalScore(f)) return evaluate(f, ply)
    let p = wide.current.get(f)
    if (!p) {
      const job = search(f, ply, 3)
      wide.current.set(f, job)
      job.catch(() => wide.current.get(f) === job && wide.current.delete(f))
      p = job
    }
    return p
  }

  // hand outside lines to the position waiting for them; positions no longer covered search themselves
  useEffect(() => {
    for (const [f, w] of waiting.current) {
      if (external && externalCovers(external, f, depth)) w.resolve({ fen: f, lines: external.lines, score: external.lines[0].score })
      else if (external?.fen === f && !external.done) continue
      else w.fallback()
      waiting.current.delete(f)
    }
  }, [external, depth])

  // evaluation of the viewed position
  useEffect(() => {
    if (!enabled) return
    let alive = true
    void (multipv > 2 ? evaluateWide(fen, ply) : evaluate(fen, ply))
      .then((r) => alive && setCurrent({ fen, lines: r.lines, score: r.score }))
      .catch(() => {})
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fen, enabled, multipv, depth])

  // opponent's threat: their best move if it were their turn
  useEffect(() => {
    if (!assist.threats || !userTurn) return
    const nf = nullMoveFen(fen)
    if (!nf) return
    let p = threatCache.current.get(nf)
    if (!p) {
      const job = run((e) => e.search(nf, { depth: 10 })).then((r) => r.bestmove)
      threatCache.current.set(nf, job)
      job.catch(() => threatCache.current.get(nf) === job && threatCache.current.delete(nf))
      p = job
    }
    let alive = true
    void p.then((uci) => alive && uci && setThreat({ fen, uci })).catch(() => {})
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fen, assist.threats, userTurn])

  // rate the last move and the one being viewed, as they appear
  const targets = [...new Set([ply, moves.length, ...(rateAll ? moves.map((_, i) => i + 1) : [])])].filter((p) => p > 0 && p <= moves.length)
  const targetKey = targets.map((p) => moveKey(moves[p - 1])).join(';')
  // Results are keyed by move, so one that lands after the bot has already replied is still
  // stored: dropping it left the user's move unrated, as it is no longer the last move.
  // The depth is part of the key: grades of another depth are not the review's.
  const gradeKey = (m: Move) => `${depth}|${moveKey(m)}`
  const rating = useRef(new Set<string>())
  // every graded move, the opponent's too: its grade is the context of the next one
  const grades = useRef(new Map<string, Quality>())
  /** full grading context per move, for the live coach's explanations */
  const reviews = useRef(new Map<string, { review: MoveReview; fenBefore: string; before: Score | undefined; line: string[] | undefined }>())
  useEffect(() => {
    if (!assist.feedback) return
    const rated = (m: Move) => rate === 'both' || m.color === rate
    const waiting = (m: Move) => rated(m) && !feedback[gradeKey(m)] && !rating.current.has(gradeKey(m))
    for (const p of targets) {
      if (!waiting(moves[p - 1])) continue
      // A move is graded with the game before it, as the review does: the opening book ends at
      // the first move out of it, and a missed chance follows the opponent's mistake. The stretch
      // starts after the last graded move, whose grade carries that context on.
      const s = gradeStart(p, (n) => grades.current.has(gradeKey(moves[n - 1])), rateAll ? Infinity : GRADE_WINDOW)
      const stretch = moves.slice(s, p)
      const seed = s > 0 ? grades.current.get(gradeKey(moves[s - 1])) : undefined
      const keys = new Set(stretch.filter(waiting).map(gradeKey))
      for (const k of keys) rating.current.add(k)
      void (async () => {
        const fens = historyFens(stretch)
        const [positions, isBook] = await Promise.all([Promise.all(fens.map((f, i) => evaluate(f, s + i))), bookChecker()])
        const inBook = (f: string, n: number) => n <= 30 && isBook(f)
        // still in the book: the move before says so, or every move before was theory
        const book = seed !== undefined ? seed === 'book' : moves.slice(0, s).every((m, i) => inBook(m.after, i + 1))
        const results = classifyMoves(
          positions,
          stretch.map((m) => ({ san: m.san, uci: uciOf(m) })),
          inBook,
          { ply: s, prev: seed, book },
        )
        const graded: Record<string, Quality> = {}
        stretch.forEach((m, i) => {
          const k = gradeKey(m)
          grades.current.set(k, results[i].quality)
          // the coach reads the full review: the explanation of a mistake needs the best line after it
          reviews.current.set(k, {
            review: results[i],
            fenBefore: fens[i],
            before: positions[i].score,
            line: positions[i + 1]?.lines[0]?.pv,
          })
          if (keys.has(k)) graded[k] = results[i].quality
        })
        setFeedback((fb) => ({ ...fb, ...graded }))
      })()
        .catch(() => {})
        // a failed rating is tried again the next time its move is a target
        .finally(() => keys.forEach((k) => rating.current.delete(k)))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetKey, assist.feedback, rate, depth])

  const fresh = current?.fen === fen ? current : null
  return {
    enabled,
    score: fresh?.score,
    lines: fresh?.lines ?? [],
    threat: threat?.fen === fen ? threat.uci : null,
    /** feedback for a move, once rated */
    quality: (m: Move | undefined): Quality | undefined => (m ? feedback[gradeKey(m)] : undefined),
    /** the full grading context of a move, for the coach's explanation; undefined until rated */
    reviewOf: (m: Move | undefined) => (m ? reviews.current.get(gradeKey(m)) : undefined),
  }
}
