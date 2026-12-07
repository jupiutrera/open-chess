import { useCallback, useEffect, useRef, useState } from 'react'
import { Chess, type Move } from 'chess.js'
import { fenTurn, parseUci, playUci, uciOf } from '../../chess/util'
import { play, playMoveSound } from '../../chess/sounds'
import { useSettings } from '../../settings'
import { pickPromotion } from './promotion'
import { solverColor as setupSolver } from './puzzlesData'

export type PuzzleStatus = 'loading' | 'playing' | 'correct' | 'wrong' | 'checking' | 'solved' | 'failed'

/** One line to find: a puzzle, a lesson exercise or a repertoire card. */
export interface PuzzleLine {
  fen: string
  /** UCI moves, alternating solver and opponent (with a setup move, the opponent's comes first) */
  moves: string[]
  /** other final moves that count as right */
  also?: string[]
  /** the move that led to `fen`, marked until the solver plays */
  before?: [string, string] | null
}

/** Shared pace, so puzzles, lessons and the opening trainer feel the same. */
export const SETUP_DELAY = 550
export const REPLY_DELAY = 380
export const SNAP_BACK_DELAY = 650
const STOP_DELAY = 450
const SOLUTION_STEP = 500

export interface PuzzleOptions {
  /** false when the solver moves first (lessons, opening cards); the default plays `moves[0]` for the opponent */
  setupMove?: boolean
  stopOnWrong?: boolean
  /** false: a mate on the final move counts only if it is the expected move (opening cards) */
  mateCounts?: boolean
  /** false: a line finished after a miss ends without the success chime (opening cards) */
  chimeAfterMiss?: boolean
  onDone?: (solved: boolean) => void
  /** the first wrong move (or hint) of the line */
  onMiss?: () => void
  /**
   * Asked when the final move isn't the expected one: resolves true to accept it anyway
   * (an engine finds it as good). `fen` is the position before the move.
   */
  acceptAlternative?: (fen: string, uci: string) => Promise<boolean>
}

/**
 * Drives one line: plays the opponent's setup move, validates the solver's
 * moves (any mate on the final move counts, unless `mateCounts` is false), replies automatically and
 * snaps a wrong move back.
 */
export function usePuzzle(puzzle: PuzzleLine | null, opts: PuzzleOptions = {}) {
  const [fen, setFen] = useState(puzzle?.fen ?? '8/8/8/8/8/8/8/8 w - - 0 1')
  const [lastMove, setLastMove] = useState<[string, string] | null>(null)
  const [status, setStatus] = useState<PuzzleStatus>('loading')
  const [highlights, setHighlights] = useState<Map<string, string> | undefined>()
  const [failed, setFailed] = useState(false)
  /** the line the state above belongs to; until the reset effect runs, a new line shows its start */
  const [owner, setOwner] = useState<PuzzleLine | null>(null)
  const chess = useRef(new Chess())
  const step = useRef(0)
  const optsRef = useRef(opts)
  optsRef.current = opts
  const timers = useRef<number[]>([])
  /** bumped to drop an alternative-move check still running */
  const checkId = useRef(0)
  const setup = opts.setupMove !== false

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms))
  }
  const clearTimers = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }

  const sync = () => setFen(chess.current.fen())
  /** the last move really on the board, or the one that led to the start */
  const lastPlayed = useCallback((): [string, string] | null => {
    const prev = chess.current.history({ verbose: true }).at(-1)
    return prev ? [prev.from, prev.to] : (puzzle?.before ?? null)
  }, [puzzle])

  useEffect(() => {
    clearTimers()
    checkId.current++
    // nothing to solve: no marks left over from the last line
    if (!puzzle) {
      setHighlights(undefined)
      return
    }
    chess.current = new Chess(puzzle.fen)
    step.current = 0
    setOwner(puzzle)
    setFailed(false)
    setHighlights(undefined)
    setLastMove(puzzle.before ?? null)
    sync()
    if (optsRef.current.setupMove === false) {
      setStatus('playing')
      return clearTimers
    }
    setStatus('loading')
    later(() => {
      const m = playUci(chess.current, puzzle.moves[0])
      if (m) {
        playMoveSound(m)
        setLastMove([m.from, m.to])
      }
      step.current = 1
      sync()
      setStatus('playing')
    }, SETUP_DELAY)
    return clearTimers
  }, [puzzle])

  /** The solver's colour: the side to move once the setup move (if any) is played. */
  const solverColor: 'w' | 'b' = puzzle ? (setup ? setupSolver(puzzle) : fenTurn(puzzle.fen)) : 'w'

  const finish = useCallback((solved: boolean) => {
    setStatus(solved ? 'solved' : 'failed')
    optsRef.current.onDone?.(solved)
  }, [])

  const miss = useCallback(() => {
    setFailed(true)
    optsRef.current.onMiss?.()
  }, [])

  const onMove = useCallback(
    (from: string, to: string, promotion?: string) => {
      if (!puzzle || (status !== 'playing' && status !== 'correct' && status !== 'wrong')) return
      const expected = puzzle.moves[step.current]
      const trial = new Chess(chess.current.fen())
      const m = playUci(trial, from + to + pickPromotion(from, to, promotion, expected, useSettings.getState().autoQueen))
      if (!m) return
      const uci = uciOf(m)
      const isLast = step.current === puzzle.moves.length - 1

      const accept = (m: Move) => {
        chess.current = trial
        playMoveSound(m)
        setLastMove([m.from, m.to])
        setHighlights(new Map([[m.to, 'right']]))
        sync()
        step.current++
        if (step.current >= puzzle.moves.length) {
          if (!failed || optsRef.current.chimeAfterMiss !== false) play('correct')
          finish(!failed)
          return
        }
        setStatus('correct')
        later(() => {
          const reply = playUci(chess.current, puzzle.moves[step.current])
          if (reply) {
            playMoveSound(reply)
            setLastMove([reply.from, reply.to])
          }
          step.current++
          setHighlights(undefined)
          sync()
          // a line may end on the scripted reply (teaching sequences show the answer to the
          // answer) — waiting for another solver move that never comes would hang the step
          if (step.current >= puzzle.moves.length) {
            if (!failed || optsRef.current.chimeAfterMiss !== false) play('correct')
            finish(!failed)
            return
          }
          setStatus('playing')
        }, REPLY_DELAY)
      }

      const reject = (m: Move) => {
        play('wrong')
        setHighlights(new Map([[m.to, 'wrong']]))
        setFen(trial.fen())
        setLastMove([m.from, m.to])
        setStatus('wrong')
        if (!failed) {
          miss()
          if (optsRef.current.stopOnWrong) {
            later(() => finish(false), STOP_DELAY)
            return
          }
        }
        // snap back so the solver can keep trying
        later(() => {
          setHighlights(undefined)
          sync()
          setLastMove(lastPlayed())
          setStatus('playing')
        }, SNAP_BACK_DELAY)
      }

      const mates = optsRef.current.mateCounts !== false && trial.isCheckmate()
      if (uci === expected || (isLast && (mates || !!puzzle.also?.includes(uci)))) return accept(m)
      const alt = optsRef.current.acceptAlternative
      if (!isLast || !alt) return reject(m)
      // show the move while it is checked; the board stays locked until the answer
      const id = ++checkId.current
      setFen(trial.fen())
      setLastMove([m.from, m.to])
      setStatus('checking')
      void alt(chess.current.fen(), uci)
        .catch(() => false)
        .then((good) => {
          if (id !== checkId.current) return
          if (good) accept(m)
          else reject(m)
        })
    },
    [puzzle, status, failed, finish, miss, lastPlayed],
  )

  const hint = useCallback(() => {
    if (!puzzle || status !== 'playing') return
    const { from } = parseUci(puzzle.moves[step.current])
    setHighlights(new Map([[from, 'hint-from']]))
    if (!failed) miss()
  }, [puzzle, status, failed, miss])

  /** Plays out the rest of the solution move by move. */
  const showSolution = useCallback(() => {
    if (!puzzle) return
    // drop pending replies, snap-backs and checks: the replay below plays everything from the real
    // position, an opponent reply still waiting after a correct move included
    clearTimers()
    checkId.current++
    setFailed(true)
    if (status !== 'solved' && status !== 'failed') finish(false)
    setHighlights(undefined)
    sync()
    setLastMove(lastPlayed())
    const rest = puzzle.moves.slice(step.current)
    rest.forEach((u, i) =>
      later(() => {
        const m = playUci(chess.current, u)
        if (m) {
          playMoveSound(m)
          setLastMove([m.from, m.to])
        }
        step.current++
        sync()
      }, SOLUTION_STEP * (i + 1)),
    )
  }, [puzzle, status, finish, lastPlayed])

  const actions = { solverColor, onMove, hint, showSolution }
  if (puzzle && owner !== puzzle) return { fen: puzzle.fen, lastMove: puzzle.before ?? null, status: 'loading' as PuzzleStatus, highlights: undefined, failed: false, ...actions }
  return { fen, lastMove, status, highlights, failed, ...actions }
}

export type PuzzleState = ReturnType<typeof usePuzzle>
