import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Chess } from 'chess.js'
import { START_FEN, epd, fenTurn, playUci, uciOf } from '../../chess/util'
import { play, playMoveSound } from '../../chess/sounds'
import { useSettings } from '../../settings'
import type { RepertoireRow } from '../../db/db'
import { answerQuality, grade } from './repertoire'
import { xpAdd } from '../xp'
import { recordAttempt } from './accuracy'
import { db } from '../../db/db'
import { buildTree, chooseOpponent, freshScore, scoreCorrect, scoreMiss, scoreWalk, type DrillScore, type DrillTree } from './drill'
import { bookMoves, prefetchBook, warmBook } from './bookCache'
import { REPLY_DELAY, SETUP_DELAY, SNAP_BACK_DELAY } from '../puzzles/usePuzzle'
import { pickPromotion } from '../puzzles/promotion'

export type DrillPhase = 'starting' | 'user' | 'opponent' | 'missed' | 'walk-done' | 'session-done'

export interface XpPop {
  id: number
  amount: number
}

/** Pacing of the repetition loop: long enough to see the right move, short enough to keep flow. */
const MISS_SHOW_MS = Math.max(SNAP_BACK_DELAY, 900)
const WALK_CELEBRATE_MS = 750

export interface DrillBoard {
  tree: DrillTree | null
  fen: string
  lastMove: [string, string] | null
  highlights: Map<string, string> | undefined
  correctArrow: string | null
  /** positions of the current walk, for naming the opening being drilled */
  walkFens: string[]
  /** the last correct recall, for explaining why it is the move */
  lastCorrect: { fenBefore: string; uci: string } | null
  /** the opponent's last reply, for explaining what their move does */
  lastOpponent: { fenBefore: string; uci: string } | null
  /** the armed user position, for hinting before the move */
  armed: { fen: string; uci: string } | null
  phase: DrillPhase
  score: DrillScore
  pops: XpPop[]
  onMove: (from: string, to: string, promotion?: string) => void
  keepGoing: () => void
  userColor: 'w' | 'b'
  target: number
}

/**
 * Drives repetition drilling of a repertoire tree: the user recalls every one of their moves from
 * the root down, the opponent answers frequency-weighted, a miss flashes the right move and
 * restarts the walk at once. XP, combos and clean walks are the score; SM-2 grading underneath.
 */
/** Grades the freshest copy of the card: the session snapshot is stale after its first answer. */
function gradeFresh(card: RepertoireRow, quality: number): void {
  void db.repertoire.get(card.id).then((row) => {
    if (row) void grade(row, quality)
  })
}

export function useDrill(cards: RepertoireRow[] | null, color: 'w' | 'b', target: number): DrillBoard {
  const band = useSettings((s) => s.opponentBand)
  const tree: DrillTree | null = useMemo(() => (cards?.length ? buildTree(cards, color) : null), [cards, color])
  const [fen, setFen] = useState(START_FEN)
  const [lastMove, setLastMove] = useState<[string, string] | null>(null)
  const [highlights, setHighlights] = useState<Map<string, string> | undefined>()
  const [correctArrow, setCorrectArrow] = useState<string | null>(null)
  const [lastCorrect, setLastCorrect] = useState<{ fenBefore: string; uci: string } | null>(null)
  const [lastOpponent, setLastOpponent] = useState<{ fenBefore: string; uci: string } | null>(null)
  const [armed, setArmed] = useState<{ fen: string; uci: string } | null>(null)
  const [walkFens, setWalkFens] = useState<string[]>([])
  const [phase, setPhase] = useState<DrillPhase>('starting')
  const [score, setScore] = useState<DrillScore>(freshScore)
  const [pops, setPops] = useState<XpPop[]>([])
  const [endless, setEndless] = useState(false)

  const chess = useRef(new Chess())
  const timers = useRef<number[]>([])
  const popId = useRef(0)
  const shownAt = useRef(0)
  const expected = useRef<{ san: string; uci: string; card: RepertoireRow } | null>(null)
  const walkHadMiss = useRef(false)
  const scoreRef = useRef(score)
  scoreRef.current = score

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms))
  }, [])
  const clearTimers = useCallback(() => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }, [])

  const sync = useCallback(() => {
    const fen = chess.current.fen()
    setFen(fen)
    setWalkFens((w) => (w[w.length - 1] === fen ? w : [...w, fen]))
  }, [])

  const pop = useCallback((amount: number) => {
    const id = ++popId.current
    setPops((p) => [...p, { id, amount }])
    window.setTimeout(() => setPops((p) => p.filter((x) => x.id !== id)), 1100)
  }, [])

  const finishWalk = useCallback(() => {
    const clean = !walkHadMiss.current
    setScore((s) => scoreWalk(s, walkHadMiss.current))
    setPhase('walk-done')
    if (clean) play('correct')
    // the session-done effect cancels this restart once the target is reached
    later(() => startWalkRef.current?.(), WALK_CELEBRATE_MS)
  }, [later])

  /** The user side is to move: arm the expected repertoire move and wait for input. */
  const userTurn = useCallback(() => {
    const key = epd(chess.current.fen())
    const exp = tree?.userMoves.get(key) ?? null
    expected.current = exp
    if (!exp) {
      finishWalk()
      return
    }
    shownAt.current = performance.now()
    setArmed({ fen: chess.current.fen(), uci: exp.uci })
    setPhase('user')
  }, [tree, finishWalk])

  /** The opponent answers frequency-weighted, or the walk ends where the repertoire does. */
  const opponentTurn = useCallback(() => {
    setPhase('opponent')
    later(() => {
      const key = epd(chess.current.fen())
      const uci = chooseOpponent(tree?.oppMoves.get(key), bookMoves(key, band))
      const fenBeforeOpp = chess.current.fen()
      const m = uci ? playUci(chess.current, uci) : null
      if (m && uci) setLastOpponent({ fenBefore: fenBeforeOpp, uci })
      if (!m) {
        finishWalk()
        return
      }
      playMoveSound(m)
      setLastMove([m.from, m.to])
      sync()
      userTurn()
    }, REPLY_DELAY)
  }, [tree, band, later, sync, userTurn, finishWalk])

  const startWalk = useCallback(() => {
    walkHadMiss.current = false
    chess.current = new Chess()
    setWalkFens([])
    setLastMove(null)
    setLastOpponent(null)
    setHighlights(undefined)
    setCorrectArrow(null)
    sync()
    if (fenTurn(START_FEN) === color) {
      later(() => userTurn(), SETUP_DELAY / 2)
    } else {
      opponentTurn()
    }
  }, [color, sync, later, userTurn, opponentTurn])
  const startWalkRef = useRef(startWalk)
  startWalkRef.current = startWalk

  // prefetch the masters book for every opponent position once the tree is known
  useEffect(() => {
    if (!tree) return
    void warmBook().then(() => prefetchBook([...tree.oppMoves.keys()].slice(0, 60), band))
  }, [tree, band])

  // kick off the first walk
  useEffect(() => {
    if (!tree) return
    setPhase('starting')
    const id = window.setTimeout(() => startWalkRef.current(), 300)
    return () => window.clearTimeout(id)
  }, [tree])

  // timers die with the component
  useEffect(() => clearTimers, [clearTimers])

  // target reached: the session offers its summary unless the user chose to keep going
  useEffect(() => {
    if (!endless && score.cleanWalks >= target && target > 0 && phase !== 'session-done') {
      clearTimers()
      setPhase('session-done')
    }
  }, [score, target, endless, phase, clearTimers])

  const onMove = useCallback(
    (from: string, to: string, promotion?: string) => {
      if (phase !== 'user' || !expected.current) return
      const exp = expected.current
      const trial = new Chess(chess.current.fen())
      const m = playUci(trial, from + to + pickPromotion(from, to, promotion, exp.uci, useSettings.getState().autoQueen))
      if (!m) return
      const uci = uciOf(m)
      const ms = performance.now() - shownAt.current

      if (uci === exp.uci) {
        setArmed(null)
        setLastCorrect({ fenBefore: chess.current.fen(), uci })
        chess.current = trial
        playMoveSound(m)
        setLastMove([m.from, m.to])
        setHighlights(new Map([[m.to, 'right']]))
        sync()
        // input is closed the moment a move lands: 'user' strictly means the drill awaits one
        setPhase('opponent')
        const next = scoreCorrect(scoreRef.current, ms)
        setScore(next.score)
        pop(next.gained)
        void xpAdd(next.gained)
        recordAttempt(epd(chess.current.fen()), color, true, ms)
        gradeFresh(exp.card, answerQuality(true, ms))
        later(() => {
          setHighlights(undefined)
          opponentTurn()
        }, REPLY_DELAY)
        return
      }

      // a miss: the combo resets, the right move is shown as an arrow, the walk restarts at once
      play('wrong')
      setHighlights(new Map([[m.to, 'wrong']]))
      setFen(trial.fen())
      setLastMove([m.from, m.to])
      setPhase('missed')
      setArmed(null)
      walkHadMiss.current = true
      recordAttempt(epd(chess.current.fen()), color, false, Date.now() - shownAt.current)
      setScore((s) => scoreMiss(s))
      gradeFresh(exp.card, answerQuality(false, 0))
      setCorrectArrow(exp.uci)
      later(() => {
        setHighlights(undefined)
        startWalkRef.current?.()
      }, MISS_SHOW_MS)
    },
    [phase, sync, later, opponentTurn, pop],
  )

  const keepGoing = useCallback(() => {
    setEndless(true)
    startWalkRef.current?.()
  }, [])

  return { tree, fen, lastMove, highlights, correctArrow, walkFens, lastCorrect, lastOpponent, armed, phase, score, pops, onMove, keepGoing, userColor: color, target }
}
