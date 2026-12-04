import { useEffect, useRef, useState } from 'react'
import type { GameEnd, Side } from '../../chess/types'
import { fenTurn } from '../../chess/util'
import type { Score } from '../../engine/engine'
import { GRADE_WINDOW, gradeStart } from '../play/useAssist'
import { classifyMoves, type GradeRules, type PositionEval, type Quality } from '../review/classify'
import { PV_KEEP } from '../review/positionEval'
import type { AssistSettings } from '../../settings'
import type { Strength, Variant } from './catalog'
import { FairyEngine } from './fairyEngine'
import type { Rules } from './rules'

/** A short look at full strength: the helps must keep up with the game. */
const LOOK: Strength = { movetime: 1000, random: 0 }
/** Two lines: the second is what tells a "great" move apart. */
const MULTIPV = 2
const NO_LINES: PositionEval['lines'] = []
const MAX_TRIES = 3
const RETRY_MS = 1000

/** The score of the position a game ended in, from White's side, as the review scores a mate or a draw. */
export function endScore(end: GameEnd): Score {
  if (end.result === '1-0') return { mate: 0, cp: 1 }
  if (end.result === '0-1') return { mate: 0, cp: -1 }
  return { cp: 0 }
}

/** The variant's rules as the move grading asks for them; no variant has an opening book or "brilliant" sacrifices. */
export function variantGradeRules(rules: Rules, variant: Variant): GradeRules {
  return {
    legalCount: (fen) => rules.inspect(variant, fen).legalCount,
    san: (fen, uci) => rules.inspect(variant, fen, uci).san,
    isSacrifice: () => false,
  }
}

/**
 * The helps of a game against a bot, in a variant: evaluation, the engine's suggestion and
 * move feedback, from a Fairy-Stockfish of its own (the bot's search can't be shared: a single-threaded
 * worker is only stopped by ending it). Jobs run one after another and are kept per position.
 */
export function useVariantAssist({
  assist,
  on,
  variant,
  rules,
  startFen,
  moves,
  fens,
  sans,
  ply,
  over,
  rate,
  paused,
}: {
  assist: AssistSettings
  /** false in games without a bot to help against */
  on: boolean
  variant: Variant
  rules: Rules
  startFen: string
  /** UCI moves from the start */
  moves: readonly string[]
  /** positions; fens[0] is the start */
  fens: readonly string[]
  sans: readonly string[]
  /** ply being viewed */
  ply: number
  /** how the rules ended the game, when they have */
  over: GameEnd | null
  /** whose moves get feedback */
  rate: Side
  /** holds back new searches while the bot thinks; a running one still finishes */
  paused: boolean
}) {
  const enabled = on && (assist.eval || assist.suggest || assist.feedback)
  const engine = useRef<FairyEngine | null>(null)
  // once the screen is gone, searches still queued must not start a new worker
  const gone = useRef(false)
  useEffect(() => {
    gone.current = false
    return () => {
      gone.current = true
      engine.current?.destroy()
      engine.current = null
    }
  }, [])
  const queue = useRef<Promise<unknown>>(Promise.resolve())
  const evals = useRef(new Map<string, Promise<PositionEval>>())
  const [current, setCurrent] = useState<PositionEval | null>(null)
  const [feedback, setFeedback] = useState<Record<string, Quality>>({})
  const grades = useRef(new Map<string, Quality>())
  const rating = useRef(new Set<string>())
  const gate = useRef<Promise<void> | null>(null)

  useEffect(() => {
    if (!paused) return
    let open = () => {}
    gate.current = new Promise<void>((r) => (open = r))
    return () => {
      gate.current = null
      open()
    }
  }, [paused])

  const run = <T,>(job: (e: FairyEngine) => Promise<T>): Promise<T> => {
    const p = queue.current.then(async () => {
      while (gate.current) await gate.current
      if (gone.current) throw new Error('assist gone')
      return job((engine.current ??= new FairyEngine()))
    })
    queue.current = p.catch(() => undefined)
    return p
  }

  /** The position after `i` moves of this game. */
  const evaluate = (i: number): Promise<PositionEval> => {
    const fen = fens[i]
    let p = evals.current.get(fen)
    if (!p) {
      if (over && i === fens.length - 1) p = Promise.resolve({ fen, lines: [], score: endScore(over) })
      else {
        // Fairy-Stockfish needs the moves, not a bare position: repetitions and the variants' counters
        const played = moves.slice(0, i)
        p = run((e) => e.search(variant, startFen, [...played], LOOK, fenTurn(fen), MULTIPV)).then((r) => {
          if (!r?.lines[0]) throw new Error('search interrupted')
          const lines = r.lines.map((l) => ({ ...l, pv: l.pv.slice(0, PV_KEEP) }))
          return { fen, lines, score: lines[0].score }
        })
      }
      evals.current.set(fen, p)
      // failures are not kept, so the position is evaluated again next time
      p.catch(() => evals.current.get(fen) === p && evals.current.delete(fen))
    }
    return p
  }

  // the viewed position
  const viewed = fens[ply]
  // a failed search (a worker that crashed) is tried again a few times, or the bar would stay empty
  const [attempt, setAttempt] = useState({ fen: '', n: 0 })
  const tries = attempt.fen === viewed ? attempt.n : 0
  useEffect(() => {
    if (!enabled || viewed === undefined) return
    let alive = true
    let timer: ReturnType<typeof setTimeout> | undefined
    void evaluate(ply)
      .then((r) => alive && setCurrent(r))
      .catch(() => {
        if (alive && tries < MAX_TRIES) timer = setTimeout(() => setAttempt({ fen: viewed, n: tries + 1 }), RETRY_MS)
      })
    return () => {
      alive = false
      clearTimeout(timer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewed, enabled, over, tries])

  // feedback for the last move and the one viewed, graded with the moves before them as the review does
  const keyAt = (p: number) => `${fens[p - 1]}|${moves[p - 1]}`
  const colorAt = (p: number) => fenTurn(fens[p - 1])
  const targets = [...new Set([ply, moves.length])].filter((p) => p > 0 && p <= moves.length)
  const targetKey = targets.map(keyAt).join(';')
  useEffect(() => {
    if (!on || !assist.feedback) return
    const waiting = (p: number) => colorAt(p) === rate && !feedback[keyAt(p)] && !rating.current.has(keyAt(p))
    const gradeRules = variantGradeRules(rules, variant)
    for (const p of targets) {
      if (!waiting(p)) continue
      const s = gradeStart(p, (n) => grades.current.has(keyAt(n)), GRADE_WINDOW)
      const seed = s > 0 ? grades.current.get(keyAt(s)) : undefined
      const plies = Array.from({ length: p - s }, (_, i) => s + i + 1)
      const keys = new Set(plies.filter(waiting).map(keyAt))
      const stretchKeys = plies.map(keyAt)
      const stretch = plies.map((n) => ({ san: sans[n - 1], uci: moves[n - 1] }))
      for (const k of keys) rating.current.add(k)
      void (async () => {
        const positions = await Promise.all([s, ...plies].map((n) => evaluate(n)))
        const results = classifyMoves(positions, stretch, () => false, { ply: s, prev: seed, book: false }, gradeRules)
        const graded: Record<string, Quality> = {}
        stretchKeys.forEach((k, i) => {
          grades.current.set(k, results[i].quality)
          if (keys.has(k)) graded[k] = results[i].quality
        })
        setFeedback((fb) => ({ ...fb, ...graded }))
      })()
        .catch(() => {})
        // a failed grading is tried again the next time its move is a target
        .finally(() => keys.forEach((k) => rating.current.delete(k)))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetKey, on, assist.feedback, rate, over])

  const fresh = enabled && current?.fen === viewed ? current : null
  return {
    score: fresh?.score,
    lines: fresh?.lines ?? NO_LINES,
    /** feedback for the move that led to `p` plies, once graded */
    quality: (p: number): Quality | undefined => (p > 0 && p <= moves.length ? feedback[keyAt(p)] : undefined),
  }
}
