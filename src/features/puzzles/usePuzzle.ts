import { useCallback, useEffect, useRef, useState } from 'react'
import { Chess, type Move } from 'chess.js'
import { fenTurn, parseUci, playUci, uciOf } from '../../chess/util'
import { play, playMoveSound } from '../../chess/sounds'
import { useSettings } from '../../settings'
import { pickPromotion } from './promotion'
import { solverColor as setupSolver } from './puzzlesData'
import { puzzleSolveXp, xpAdd } from '../xp'

export type PuzzleStatus = 'loading' | 'playing' | 'correct' | 'wrong' | 'checking' | 'frozen' | 'solved' | 'failed'

/** One line to find: a puzzle, a lesson exercise or a repertoire card. */
export interface PuzzleLine {
  fen: string
  /** UCI moves, alternating solver and opponent (with a setup move, the opponent's comes first) */
  moves: string[]
  /** other final moves that count as right */
  also?: string[]
  /** the move that led to `fen`, marked until the solver plays */
  before?: [string, string] | null
  /** pool rating when the line comes from the puzzle pool: scales the XP base (see `puzzleBaseXp`) */
  rating?: number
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
  /** `solved` is clean; `completed` means the line was played to its end even after help or mistakes */
  onDone?: (solved: boolean, completed?: boolean) => void
  /** the first wrong move (or hint) of the line */
  onMiss?: () => void
  /**
   * Asked when a move isn't the expected one: resolves true to accept it anyway
   * (an engine finds it as good) and finish the line there — the position has diverged
   * from the scripted continuation, so no scripted reply follows. `fen` is the position
   * before the move.
   */
  acceptAlternative?: (fen: string, uci: string) => Promise<boolean>
  /** learning mode: a wrong move reveals the right one (`shown`), which must then be played */
  showAnswerOnMiss?: boolean
  /** award XP on completion (clean solves earn a speed multiplier); off by default */
  xp?: boolean
}

/** The move the solver should play now, as drawn on the board and named in the text. */
export interface ShownMove {
  from: string
  to: string
  san: string
}

/**
 * Drives one line: plays the opponent's setup move, validates the solver's
 * moves (any mate on the final move counts, unless `mateCounts` is false), replies automatically and
 * snaps a wrong move back.
 */
/** XP paid when the line finished (see `puzzleSolveXp`); `mult` is the speed multiplier earned. */
export interface PuzzleGain {
  amount: number
  mult: number
}

export function usePuzzle(puzzle: PuzzleLine | null, opts: PuzzleOptions = {}) {
  const [fen, setFen] = useState(puzzle?.fen ?? '8/8/8/8/8/8/8/8 w - - 0 1')
  const [lastMove, setLastMove] = useState<[string, string] | null>(null)
  const [status, setStatus] = useState<PuzzleStatus>('loading')
  const [highlights, setHighlights] = useState<Map<string, string> | undefined>()
  const [failed, setFailed] = useState(false)
  const [shown, setShown] = useState<ShownMove | null>(null)
  const [tutorial, setTutorial] = useState<{ ply: number; total: number; san: string; startFen: string; startStep: number; failed: boolean } | null>(null)
  const tutorialRef = useRef(tutorial)
  tutorialRef.current = tutorial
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
  /** the frozen wrong move the board shows while `chess` is already back one ply */
  const frozen = useRef<{ fen: string; wrong: string } | null>(null)
  /** when this attempt went on the clock (set on reset); the speed bonus reads it in `finish` */
  const startedAtRef = useRef(0)
  /** one award per attempt, however often `finish` fires */
  const awardedRef = useRef(false)
  /** the tutorial was watched this attempt: a later clean finish counts as helped for XP */
  const assistedRef = useRef(false)
  /** rating of the line on the clock, read by `finish` (which closes over the first line) */
  const ratingRef = useRef(1000)
  const [gain, setGain] = useState<PuzzleGain | null>(null)

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms))
  }
  const clearTimers = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }

  const sync = () => setFen(chess.current.fen())
  /** the solver's expected move from the real position */
  const answer = (): ShownMove | null => {
    const m = puzzle ? playUci(new Chess(chess.current.fen()), puzzle.moves[step.current]) : null
    return m ? { from: m.from, to: m.to, san: m.san } : null
  }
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
    frozen.current = null
    step.current = 0
    startedAtRef.current = Date.now()
    awardedRef.current = false
    assistedRef.current = false
    ratingRef.current = puzzle.rating ?? 1000
    setGain(null)
    setOwner(puzzle)
    setFailed(false)
    setShown(null)
    setTutorial(null)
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

  const finish = useCallback((solved: boolean, completed = false) => {
    setStatus(solved ? 'solved' : 'failed')
    optsRef.current.onDone?.(solved, completed)
    if (!optsRef.current.xp || awardedRef.current) return
    awardedRef.current = true
    const clean = solved && !assistedRef.current
    const { amount, mult } = puzzleSolveXp(Date.now() - startedAtRef.current, clean, completed, ratingRef.current)
    if (amount > 0) {
      // the payout moment: the gain chip's coin drops (and sounds) as the chip appears
      setGain({ amount, mult })
      void xpAdd(amount)
    }
  }, [])

  const miss = useCallback(() => {
    setFailed(true)
    optsRef.current.onMiss?.()
  }, [])

  const onMove = useCallback(
    (from: string, to: string, promotion?: string) => {
      if (!puzzle || tutorialRef.current || (status !== 'playing' && status !== 'correct' && status !== 'wrong') || frozen.current) return
      const expected = puzzle.moves[step.current]
      const trial = new Chess(chess.current.fen())
      const m = playUci(trial, from + to + pickPromotion(from, to, promotion, expected, useSettings.getState().autoQueen))
      if (!m) return
      const uci = uciOf(m)
      const isLast = step.current === puzzle.moves.length - 1

      const accept = (m: Move, finishNow = false) => {
        chess.current = trial
        setShown(null)
        playMoveSound(m)
        setLastMove([m.from, m.to])
        setHighlights(new Map([[m.to, 'right']]))
        sync()
        step.current++
        if (finishNow || step.current >= puzzle.moves.length) {
          if (!failed || optsRef.current.chimeAfterMiss !== false) play('correct')
          finish(!failed, true)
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
            finish(!failed, true)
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
        if (!failed) {
          miss()
          if (optsRef.current.stopOnWrong) {
            setStatus('wrong')
            later(() => finish(false), STOP_DELAY)
            return
          }
        }
        if (optsRef.current.showAnswerOnMiss) {
          // learning mode: freeze on the mistake — the wrong move stays on the board, the position
          // can be studied, and only the learner's undo moves on. `chess` never committed it.
          frozen.current = { fen: trial.fen(), wrong: uci }
          setStatus('frozen')
        } else {
          setStatus('wrong')
          // snap back so the solver can keep trying
          later(() => {
            setHighlights(undefined)
            sync()
            setLastMove(lastPlayed())
            setStatus('playing')
          }, SNAP_BACK_DELAY)
        }
      }

      const mates = optsRef.current.mateCounts !== false && trial.isCheckmate()
      if (uci === expected || (isLast && (mates || !!puzzle.also?.includes(uci)))) return accept(m)
      const alt = optsRef.current.acceptAlternative
      if (!alt) return reject(m)
      // show the move while it is checked; the board stays locked until the answer
      const id = ++checkId.current
      setFen(trial.fen())
      setLastMove([m.from, m.to])
      setStatus('checking')
      void alt(chess.current.fen(), uci)
        .catch(() => false)
        .then((good) => {
          if (id !== checkId.current) return
          if (good) accept(m, !isLast)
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

  /** Take back the frozen mistake: the board returns to the position that had to be solved. */
  const undoFrozen = useCallback(() => {
    if (!frozen.current) return
    frozen.current = null
    setHighlights(undefined)
    sync()
    setLastMove(lastPlayed())
    setStatus('playing')
  }, [lastPlayed])

  /** Reviewing a step already solved: the answer drawn again — never a miss, never a penalty. */
  const reveal = useCallback(() => {
    if (!puzzle || status === 'loading') return
    setShown(answer())
    // eslint-disable-next-line react-hooks/exhaustive-deps -- answer reads refs only
  }, [puzzle, status])

  /** Learning mode's "show me": the right move drawn and named — a miss, then it must be played. */
  const show = useCallback(() => {
    if (!puzzle || (status !== 'playing' && !frozen.current)) return
    // from a frozen mistake the shown answer replaces the freeze (chess was never committed)
    if (frozen.current) {
      frozen.current = null
      sync()
      setLastMove(lastPlayed())
      setStatus('playing')
    }
    setShown(answer())
    if (!failed) miss()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- answer reads refs only
  }, [puzzle, status, failed, miss, lastPlayed])

  /** The second hint in a row shows the whole move: first the square, then the answer. */
  const hintOrShow = useCallback(() => {
    if (!puzzle || status !== 'playing') return
    const expected = puzzle.moves[step.current]
    const firstFrom = parseUci(expected).from
    if (highlights?.get(firstFrom) === 'hint-from') show()
    else hint()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- show/hint read the same refs
  }, [puzzle, status, highlights, hint, show])

  /** Plays out the rest of the solution move by move. */
  const showSolution = useCallback(() => {
    if (!puzzle || tutorialRef.current) return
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

  /**
   * The step-by-step tutorial: the rest of the solution walked one ply at a time — the arrow
   * draws each move (via `shown`), Next plays it. Exiting rewinds to the exact position and
   * step the tutorial started from: watch first, then solve it yourself, for real this time.
   * Unlike showSolution it never finishes the puzzle or marks a miss.
   */
  const startTutorial = useCallback(() => {
    if (!puzzle || status !== 'playing' || frozen.current || tutorialRef.current) return
    assistedRef.current = true
    const startFen = chess.current.fen()
    const startStep = step.current
    const first = playUci(new Chess(startFen), puzzle.moves[startStep])
    if (!first) return
    clearTimers()
    checkId.current++
    setHighlights(undefined)
    setShown({ from: first.from, to: first.to, san: first.san })
    setTutorial({ ply: 0, total: puzzle.moves.length - startStep, san: first.san, startFen, startStep, failed })
  }, [puzzle, status, failed])

  const exitTutorial = useCallback(() => {
    const t = tutorialRef.current
    if (!t) return
    setTutorial(null)
    chess.current = new Chess(t.startFen)
    step.current = t.startStep
    setFailed(t.failed)
    setShown(null)
    setHighlights(undefined)
    setFen(t.startFen)
    setLastMove(lastPlayed())
    setStatus('playing')
  }, [lastPlayed])

  const nextTutorialStep = useCallback(() => {
    const t = tutorialRef.current
    if (!t || !puzzle) return
    const m = playUci(chess.current, puzzle.moves[t.startStep + t.ply])
    if (!m) return exitTutorial()
    playMoveSound(m)
    setLastMove([m.from, m.to])
    sync()
    const ply = t.ply + 1
    if (ply >= t.total) {
      setTutorial({ ...t, ply, san: '' })
      later(() => exitTutorial(), 1400)
      return
    }
    const nx = playUci(new Chess(chess.current.fen()), puzzle.moves[t.startStep + ply])
    if (!nx) return exitTutorial()
    setShown({ from: nx.from, to: nx.to, san: nx.san })
    setTutorial({ ...t, ply, san: nx.san })
  }, [puzzle, exitTutorial])

  /** one ply back inside the tutorial: the position is scratch state anyway, so replay from its start */
  const prevTutorialStep = useCallback(() => {
    const t = tutorialRef.current
    if (!t || !puzzle || t.ply === 0) return
    const target = t.ply - 1
    const c = new Chess(t.startFen)
    let last: [string, string] | null = null
    for (let i = 0; i < target; i++) {
      const m = playUci(c, puzzle.moves[t.startStep + i])
      if (!m) return exitTutorial()
      last = [m.from, m.to]
    }
    chess.current = c
    sync()
    setLastMove(last)
    const nx = playUci(new Chess(c.fen()), puzzle.moves[t.startStep + target])
    if (!nx) return exitTutorial()
    setShown({ from: nx.from, to: nx.to, san: nx.san })
    setTutorial({ ...t, ply: target, san: nx.san })
  }, [puzzle, exitTutorial])

  const actions = { solverColor, onMove, hint, show, showSolution, undoFrozen, hintOrShow, reveal, tutorial, startTutorial, nextTutorialStep, prevTutorialStep, exitTutorial }
  if (puzzle && owner !== puzzle) return { fen: puzzle.fen, lastMove: puzzle.before ?? null, status: 'loading' as PuzzleStatus, highlights: undefined, failed: false, shown: null, frozen: null, gain: null, ...actions, tutorial: null }
  return { fen, lastMove, status, highlights, failed, shown, frozen: frozen.current, gain, ...actions }
}

export type PuzzleState = ReturnType<typeof usePuzzle>
