import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Chess } from 'chess.js'
import type { DrawShape } from '@lichess-org/chessground/draw'
import { parseUci, uciOf } from '../../chess/util'
import { play, playMoveSound } from '../../chess/sounds'
import { uciArrow } from '../../board/shapes'
import { REPLY_DELAY, SNAP_BACK_DELAY } from '../puzzles/usePuzzle'
import type { LessonStep } from './lessonData'

type WalkStep = Extract<LessonStep, { kind: 'walk' }>

/** A move the learner got wrong inside a walk: the position, the right move, and its reason. */
export interface WalkMiss {
  fen: string
  uci: string
  san: string
  /** the line's ply of the expected move — the key of its note */
  ply: number
}

export interface WalkBoard {
  fen: string
  lastMove: [string, string] | null
  highlights: Map<string, string> | undefined
  shapes: DrawShape[] | undefined
  /** the learner's move is awaited, the scripted reply is on its way, or the line is played out */
  phase: 'user' | 'reply' | 'done'
  /** the ply whose note to show: guided shows the coming move's reason, recall the one just played */
  notePly: number | null
  /** the ply of the opponent's last move — its idea is shown while the learner thinks */
  theirPly: number | null
  /** the ply of the last move on the board, either side — its note floats on the board */
  lastPly: number | null
  /** learner moves played / to play — the walk's own progress bar */
  progress: { done: number; total: number }
  /** which run this is: a run with any miss starts over from move one, until one is clean */
  run: number
  onMove: (from: string, to: string, promotion?: string) => void
  /** 0 = no hint, 1 = the moving piece marked, 2 = the whole move drawn — resets on every played move */
  hintLevel: number
  /** escalate one rung; the first rung counts as a miss, like a wrong try */
  hint: () => void
  /** watch mode only: play the next scripted ply, or take the last one back */
  stepForward?: () => void
  stepBack?: () => void
}

/**
 * Plays an opening line move by move from its start: the scripted side answers by itself, the
 * learner plays every move of `step.side`. Guided mode shows each move as an arrow before it is
 * played; recall asks for it from memory and only shows it after a miss. A miss never ends the
 * walk — the right move is drawn and the learner plays it, so the line is always completed by hand.
 */
export function useWalk(
  step: WalkStep | null,
  attempt: number,
  cb: { onMiss: (m: WalkMiss) => void; onDone: () => void },
  /** Lotus rule: a line played with any mistake is played again from move one, until it is clean */
  untilClean = true,
): WalkBoard {
  const cbRef = useRef(cb)
  cbRef.current = cb
  const sans = useMemo(() => step?.line.split(/\s+/).filter(Boolean) ?? [], [step])
  const chess = useRef(new Chess())
  const [ply, setPly] = useState(0)
  const [fen, setFen] = useState(step?.fen ?? '')
  const [lastMove, setLastMove] = useState<[string, string] | null>(null)
  const [highlights, setHighlights] = useState<Map<string, string> | undefined>()
  const [phase, setPhase] = useState<WalkBoard['phase']>('reply')
  const [missedHere, setMissedHere] = useState(false)
  const [hintLevel, setHintLevel] = useState(0)
  const [lastPlayed, setLastPlayed] = useState<number | null>(null)
  const [run, setRun] = useState(1)
  const [theirPly, setTheirPly] = useState<number | null>(null)
  const [lastPly, setLastPly] = useState<number | null>(null)
  const missedRun = useRef(false)
  const watchPly = useRef(0)
  const watchDone = useRef(false)
  const restart = useRef<() => void>(() => {})
  const timers = useRef<number[]>([])

  const mine = useCallback((i: number) => {
    if (!step) return false
    // the side to move at ply i follows from the start position's turn
    const first = new Chess(step.fen).turn()
    const mover = i % 2 === 0 ? first : first === 'w' ? 'b' : 'w'
    return mover === step.side
  }, [step])

  /** plays scripted replies until it is the learner's turn or the line ends */
  const advance = useCallback(
    (from: number) => {
      if (step?.mode === 'watch') return
      let i = from
      const next = () => {
        if (i >= sans.length) {
          // a run with a mistake does not count: the line starts again from move one
          if (untilClean && missedRun.current) {
            setPhase('reply')
            timers.current.push(window.setTimeout(() => restart.current(), 900))
            return
          }
          setPhase('done')
          cbRef.current.onDone()
          return
        }
        if (mine(i)) {
          setPly(i)
          setPhase('user')
          return
        }
        setPhase('reply')
        timers.current.push(
          window.setTimeout(() => {
            const m = chess.current.move(sans[i])
            setTheirPly(i)
            setLastPly(i)
            playMoveSound(m)
            setLastMove([m.from, m.to])
            setFen(chess.current.fen())
            i += 1
            next()
          }, REPLY_DELAY),
        )
      }
      next()
    },
    [sans, mine, untilClean],
  )

  const begin = useCallback(() => {
    if (!step) return
    missedRun.current = false
    chess.current = new Chess(step.fen)
    setFen(step.fen)
    setLastMove(null)
    setHighlights(undefined)
    setMissedHere(false)
    setHintLevel(0)
    setLastPlayed(null)
    setTheirPly(null)
    setLastPly(null)
    setPly(0)
    watchPly.current = 0
    watchDone.current = false
    if (step.mode === 'watch') {
      setPhase('reply')
      return
    }
    advance(0)
  }, [step, advance])
  /** watch mode: rebuild the board at ply `target` — forward and back at the learner's pace, notes included */
  const playWatch = useCallback(
    (target: number) => {
      if (!step || step.mode !== 'watch') return
      const c = new Chess(step.fen)
      let lastFrom = ''
      let lastTo = ''
      let lastMine: number | null = null
      let lastTheirs: number | null = null
      sans.slice(0, target).forEach((san, idx) => {
        const m = c.move(san)
        lastFrom = m.from
        lastTo = m.to
        if (mine(idx)) lastMine = idx
        else lastTheirs = idx
      })
      chess.current = c
      watchPly.current = target
      setFen(c.fen())
      setPly(target)
      setLastPlayed(lastMine)
      setTheirPly(lastTheirs)
      setLastPly(target > 0 ? target - 1 : null)
      setLastMove(target > 0 ? [lastFrom, lastTo] : null)
      setHighlights(target > 0 ? new Map([[lastTo, 'right']]) : undefined)
      if (target >= sans.length) {
        setPhase('done')
        if (!watchDone.current) {
          watchDone.current = true
          cbRef.current.onDone()
        }
      } else setPhase('reply')
    },
    [step, sans, mine],
  )
  const stepForward = () => playWatch(Math.min(watchPly.current + 1, sans.length))
  const stepBack = () => {
    if (watchPly.current > 0) {
      watchDone.current = false
      playWatch(watchPly.current - 1)
    }
  }

  restart.current = () => {
    setRun((r) => r + 1)
    begin()
  }

  useEffect(() => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    setRun(1)
    begin()
    return () => timers.current.forEach(clearTimeout)
  }, [step, attempt, begin])

  const expected = useMemo(() => {
    if (!step || phase !== 'user' || ply >= sans.length) return null
    try {
      const m = new Chess(fen).move(sans[ply])
      return { uci: uciOf(m), san: m.san }
    } catch {
      return null
    }
  }, [step, phase, ply, sans, fen])

  const onMove = useCallback(
    (from: string, to: string, promotion?: string) => {
      if (!step || phase !== 'user' || !expected) return
      let m
      try {
        m = new Chess(chess.current.fen()).move({ from, to, promotion: promotion ?? 'q' })
      } catch {
        return
      }
      if (uciOf(m) === expected.uci || m.san === expected.san) {
        const played = chess.current.move(expected.san)
        playMoveSound(played)
        setLastMove([played.from, played.to])
        setFen(chess.current.fen())
        setHighlights(new Map([[played.to, 'right']]))
        timers.current.push(window.setTimeout(() => setHighlights(undefined), 500))
        setMissedHere(false)
        setHintLevel(0)
        setLastPlayed(ply)
        setLastPly(ply)
        advance(ply + 1)
        return
      }
      // a miss: flash it, draw the right move, and wait for the learner to play it
      play('wrong')
      setHighlights(new Map([[to, 'wrong']]))
      timers.current.push(window.setTimeout(() => setHighlights(undefined), SNAP_BACK_DELAY))
      if (!missedHere) cbRef.current.onMiss({ fen: chess.current.fen(), uci: expected.uci, san: expected.san, ply })
      missedRun.current = true
      setMissedHere(true)
    },
    [step, phase, expected, ply, advance, missedHere],
  )

  const shapes = useMemo(() => {
    if (!expected || !step) return undefined
    return step.mode === 'guided' || missedHere || hintLevel >= 2 ? [uciArrow(expected.uci, missedHere ? 'red' : 'green')] : undefined
  }, [expected, step, missedHere, hintLevel])

  /** First rung marks the piece and counts as a miss; the second draws the whole move. */
  const hint = useCallback(() => {
    if (!step || phase !== 'user' || !expected) return
    if (hintLevel === 0) {
      if (!missedHere) cbRef.current.onMiss({ fen: chess.current.fen(), uci: expected.uci, san: expected.san, ply })
      setHighlights(new Map([[parseUci(expected.uci).from, 'hint-from']]))
    }
    setHintLevel((l) => Math.min(2, l + 1))
  }, [step, phase, expected, missedHere, hintLevel, ply])

  const total = useMemo(() => sans.filter((_, i) => mine(i)).length, [sans, mine])
  const done = useMemo(() => sans.slice(0, phase === 'done' ? sans.length : ply).filter((_, i) => mine(i)).length, [sans, ply, phase, mine])

  return {
    fen,
    lastMove,
    highlights,
    shapes,
    phase,
    notePly: step?.mode === 'guided' && phase === 'user' ? ply : lastPlayed,
    theirPly,
    lastPly,
    progress: { done, total },
    run,
    onMove,
    hintLevel,
    hint,
    stepForward: step?.mode === 'watch' ? stepForward : undefined,
    stepBack: step?.mode === 'watch' ? stepBack : undefined,
  }
}
