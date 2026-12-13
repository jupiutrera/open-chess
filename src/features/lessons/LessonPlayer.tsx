import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Chess } from 'chess.js'
import { ArrowRight, ArrowUUpLeft, ArrowUUpRight, CaretLeft, CaretRight, CheckCircle, FastForward, GraduationCap, Lightbulb, MagnifyingGlass, Question, Star, Trophy, X } from '@phosphor-icons/react'
import { Board } from '../../board/Board'
import { BoardLayout } from '../../board/BoardLayout'
import { Panel, toast } from '../../ui/kit'
import { NotFound } from '../../ui/NotFound'
import { LESSONS, nextLessonAfter, type LessonStep } from './lessonData'
import { useSettings } from '../../settings'
import { fenTurn, parseUci, playUci } from '../../chess/util'
import { play, playMoveSound } from '../../chess/sounds'
import { sharedEngine } from '../../engine/engine'
import { db, put, type LessonProgressRow } from '../../db/db'
import { localize, localizeList } from '../../i18n/content'
import { usePuzzle, type PuzzleStatus } from '../puzzles/usePuzzle'
import { TrainerStatus } from '../puzzles/TrainerStatus'
import { ActionGrid, CompactNext, RetryButton } from '../puzzles/PuzzleBoard'
import { useUndoRedoInput } from '../../ui/useUndoRedoInput'
import { analyzeEndgameFailure, type FailureWhy, type TryMove } from '../endgames/failureWhy'
import { unlock } from '../achievements/achievements'
import { describeWhy } from '../review/Coach'
import { uciArrow } from '../../board/shapes'
import { hasDrill, partAvailable } from './systems/drill'
import { teachingSquares } from './visualAids'
import { shuffled } from './quizOrder'
import { MethodCard, ShowMe } from './ShowMe'
import { useWalk } from './useWalk'
import { useVariationCoach, VariationCoach } from './VariationCoach'
import { kvGet, kvSet } from '../../db/db'
import { lessonItems, markMissed } from './practice'
import { completionStepCount } from './completion'
import { AutoAdvanceBar, readDelay, useAutoAdvance } from './AutoAdvance'
import { BoardNote } from '../../board/BoardNote'
import { BoardNotesSwitch } from '../../board/BoardNotesSwitch'
import { LogicTrain, moveLabel, type LogicStep } from '../../board/LogicTrain'
import type { Arrow } from './lessonData'
import { TurnBadge } from '../../board/TurnBadge'
import { GlossaryText } from '../glossary/GlossaryText'

/**
 * Every progress write is a read-modify-write inside one IndexedDB transaction: Dexie runs
 * transactions on a table one after another, so a step save and a completion landing at the
 * same moment can never overwrite each other (the race that un-completed a skipped lesson).
 */
function updateProgress(lessonId: string, change: (row: LessonProgressRow | undefined) => Partial<LessonProgressRow> | null) {
  return db.transaction('rw', db.lessonProgress, async () => {
    const existing = await db.lessonProgress.where('lessonId').equals(lessonId).first()
    const patch = change(existing)
    if (!patch) return existing
    return put<LessonProgressRow>('lessonProgress', {
      stepsDone: 0,
      completed: false,
      ...existing,
      id: existing?.id ?? lessonId,
      lessonId,
      ...patch,
    })
  })
}

/**
 * A mistake made in this lesson: a whole step (a puzzle, a quiz) or one move of a walk. They are
 * kept per lesson (the Learn page counts them) and weigh the practice round that follows the
 * lesson, where they are repeated — shuffled among the rest — until right.
 */
interface FixItem {
  src: number
  fen?: string
  uci?: string
  ply?: number
}
const mistakesKey = (lessonId: string) => `lessonMistakes:${lessonId}`

type State = 'playing' | 'wrong' | 'frozen' | 'stepDone' | 'failed' | 'thinking'
/** teaching arrows in chessground's brushes: plans green, threats red, routes blue, the key idea yellow */
const BRUSH: Record<Arrow['tone'], string> = { plan: 'green', threat: 'red', route: 'blue', key: 'yellow' }
/** An engine score below this (centipawns, for the attacker) means a held draw is really held. */
const HOLD_MARGIN = 150

/** A puzzle step's progress in the lesson's terms: the reply on its way still counts as playing. */
function puzzleState(status: PuzzleStatus): State {
  if (status === 'wrong') return 'wrong'
  if (status === 'frozen') return 'frozen'
  if (status === 'solved' || status === 'failed') return 'stepDone'
  return 'playing'
}

export default function LessonPlayer() {
  const { id } = useParams()
  const { t, i18n } = useTranslation()
  const nav = useNavigate()
  const lang = useSettings((s) => s.lang)
  const idx = LESSONS.findIndex((l) => l.id === id)
  const lesson = LESSONS[idx]
  const [stepIdx, setStepIdx] = useState(0)
  // stepsDone is already written after every step — reading it back is what makes a reload,
  // a phone call or a week away cost nothing: an unfinished lesson resumes at its step
  // which lesson's saved step has been read back: tied to the id, so moving to the next lesson
  // can never save step 0 over that lesson's place before its own read lands
  const [resumedId, setResumedId] = useState<string | null>(null)
  const resumed = !!lesson && resumedId === lesson.id
  useEffect(() => {
    if (!lesson) return
    let live = true
    void db.lessonProgress
      .where('lessonId')
      .equals(lesson.id)
      .first()
      .then((row) => {
        if (!live) return
        // the step you were on, wherever that was — forward or back, finished lesson or not
        const at = row?.currentStep ?? (row && !row.completed ? row.stepsDone : 0)
        setStepIdx(at >= 0 && at < lesson.steps.length ? at : 0)
        setResumedId(lesson.id)
      })
    return () => {
      live = false
    }
  }, [lesson])
  const [finished, setFinished] = useState(false)
  // the undo shortcut is bound once; it reads the lesson's position through these
  const goToRef = useRef<(i: number) => void>(() => undefined)
  const finishedRef = useRef(false)
  const stepIdxRef = useRef(0)
  const lessonLenRef = useRef(0)
  const [mistakes, setMistakes] = useState<FixItem[]>([])
  const step: LessonStep | undefined = lesson?.steps[stepIdx]
  /** the index the step's texts are keyed by */
  const keyIdx = stepIdx

  // stored mistakes of this lesson: those that still match its steps
  useEffect(() => {
    setMistakes([])
    if (!lesson) return
    let live = true
    void kvGet<FixItem[]>(mistakesKey(lesson.id), []).then((items) => {
      if (!live) return
      setMistakes(
        items.filter((it) => {
          const st = lesson.steps[it.src]
          if (!st) return false
          if (!it.fen) return st.kind === 'puzzle' || st.kind === 'quiz'
          if (st.kind !== 'walk' || !it.uci) return false
          return !!playUci(new Chess(it.fen), it.uci)
        }),
      )
    })
    return () => {
      live = false
    }
  }, [lesson])
  const sameItem = (a: FixItem, b: FixItem) => a.src === b.src && (a.fen ?? '') === (b.fen ?? '')
  /** a mistake is kept for the badges and the round, and due again tomorrow in the spaced schedule */
  const addMistake = (item: FixItem) => {
    if (!lesson) return
    void markMissed([{ ...item, lessonId: lesson.id }])
    setMistakes((cur) => {
      const next = cur.some((m) => sameItem(m, item)) ? cur : [...cur, item]
      if (next !== cur) void kvSet(mistakesKey(lesson.id), next)
      return next
    })
  }
  const [attempt, setAttempt] = useState(0)
  /** bumped with each try, so an engine reply still on its way is dropped */
  const round = useRef(0)
  useEffect(() => () => {
    round.current++
  }, [stepIdx, attempt])
  // practice steps play against the engine here; puzzle steps run through usePuzzle below
  const chess = useRef(new Chess())
  const [fen, setFen] = useState(step?.fen ?? '')
  const [lastMove, setLastMove] = useState<[string, string] | null>(null)
  const [practiceState, setState] = useState<State>('playing')
  const [highlights, setHighlights] = useState<Map<string, string> | undefined>()
  /** continuation after a solved puzzle, encoded as fen + '|||' + last move uci, '' = none */
  const [cont, setCont] = useState('')

  const solver = step ? fenTurn(step.fen) : 'w'
  // the learner's side for this lesson, fixed across its explanation steps: the board must not
  // flip just because the last teaching move handed the turn to the other side
  let lessonView = lesson?.side ?? solver
  if (!lesson?.side && lesson) {
    for (const s of lesson.steps) {
      if (s.kind === 'walk') { lessonView = s.side; break }
      if (s.kind === 'puzzle' || s.kind === 'practice') { lessonView = fenTurn(s.fen); break }
    }
  }

  // scoring: mistakes and hints cost stars, undo never does — taking a move back is how learning works
  const errors = useRef({ mistakes: 0, hints: 0 })
  const [starsNow, setStarsNow] = useState(3)
  const starsRef = useRef(3)
  starsRef.current = starsNow
  const penalty = (kind: 'mistakes' | 'hints') => {
    errors.current[kind]++
    const lost = errors.current.mistakes * 2 + errors.current.hints
    setStarsNow(lost === 0 ? 3 : lost <= 2 ? 2 : 1)
  }
  useEffect(() => {
    errors.current = { mistakes: 0, hints: 0 }
    setStarsNow(3)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a fresh lesson is a fresh scorecard
  }, [lesson?.id])

  useEffect(() => {
    if (!step) return
    chess.current = new Chess(step.fen)
    redoStack.current = []
    tryMoves.current = []
    setFailureWhy(null)
    setFen(step.fen)
    setLastMove(null)
    setHighlights(undefined)
    setCont('')
    // a concept is read, not solved: it opens finished, with Next waiting
    setState(step.kind === 'concept' ? 'stepDone' : 'playing')
    setQuizPicks([])
    setStacks({ canUndo: false, canRedo: false })
    if (step.kind === 'practice') void sharedEngine().newGame()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- redoStack/setStacks are stable refs
  }, [step, attempt])

  const saveProgress = useCallback(
    async (stepsDone: number, completed: boolean, skipped = false) => {
      if (!lesson) return
      await updateProgress(lesson.id, (existing) => ({
        stepsDone: Math.max(stepsDone, existing?.stepsDone ?? 0),
        completed: completed || !!existing?.completed,
        // the best run ever counts — a perfect replay always improves the record; a skip earns none
        stars: completed && !skipped ? Math.max(starsRef.current, existing?.stars ?? 0) : existing?.stars,
        // a finished lesson reopens at its start, for review
        ...(completed ? { currentStep: 0 } : {}),
      }))
      if (completed && !skipped) {
        if (starsRef.current >= 3) void unlock('first-3star-lesson')
        const doneCount = await db.lessonProgress.filter((l) => !l.deleted && l.completed).count()
        if (doneCount >= 5) void unlock('lessons-5')
      }
    },
    [lesson],
  )

  // steps solved this session: going back to one re-shows the answer instead of a blank board —
  // the review the finish used to whisk away
  const solvedSteps = useRef(new Set<number>())
  const saveStep = () => {
    solvedSteps.current.add(stepIdx)
    const done = stepIdx + 1 >= completionStepCount(lesson!)
    void saveProgress(done ? lesson!.steps.length : stepIdx + 1, done)
  }

  // where the learner is, saved on every step change: leaving, reloading or switching screens
  // returns you to this exact step. A finished lesson reopens at its start, for review.
  useEffect(() => {
    if (!lesson || !resumed) return
    const at = finished ? 0 : stepIdx
    void updateProgress(lesson.id, (existing) => (existing?.currentStep === at ? null : { currentStep: at }))
  }, [lesson, resumed, stepIdx, finished])

  const stepComplete = () => {
    play('correct')
    setState('stepDone')
    saveStep()
  }

  // puzzle mistakes count once per wrong flash — the status flaps through it on every miss
  const wrongSeen = useRef(false)
  // a fresh line per try: Retry restarts it
  // eslint-disable-next-line react-hooks/exhaustive-deps -- `attempt` is the retry counter
  const line = useMemo(() => (step?.kind === 'puzzle' ? { ...step } : null), [step, attempt])
  // usePuzzle plays the success sound itself
  const pz = usePuzzle(line, { setupMove: false, onDone: saveStep, showAnswerOnMiss: true })
  useEffect(() => {
    if (!line) return
    if (pz.status === 'wrong' && !wrongSeen.current) {
      wrongSeen.current = true
      penalty('mistakes')
      addMistake({ src: stepIdx })
    } else if (pz.status !== 'wrong') wrongSeen.current = false
    // eslint-disable-next-line react-hooks/exhaustive-deps -- penalty is stable scoring logic
  }, [pz.status, line])
  // after the teaching move lands, play the next few moves out so the explanation ends on a
  // position that makes sense — a promotion nobody can simply take, the forced reply, the point proved.
  // From a real game these are the moves that were played (`cont`); otherwise the engine's best.
  useEffect(() => {
    if (!line || pz.status !== 'solved') return
    let live = true
    const mine = round.current
    void (async () => {
      const c = new Chess(pz.fen)
      for (let ply = 0; ply !== 3; ply++) {
        if (c.isGameOver()) break
        let u: string | undefined = line.cont?.[ply]
        if (!u) {
          const r = await sharedEngine().search(c.fen(), { movetime: 500 })
          if (!live || mine !== round.current) return
          u = r.bestmove ?? r.lines[0]?.pv[0]
        }
        if (!u) break
        const m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), ...(u[4] ? { promotion: u[4] } : {}) })
        if (!m) break
        setCont(c.fen() + '|||' + m.from + m.to)
        await new Promise((res) => setTimeout(res, 650))
        if (!live || mine !== round.current) return
      }
    })()
    return () => {
      live = false
    }
  }, [line, pz.status, pz.fen])
  const walkStep = step?.kind === 'walk' ? step : null
  const wk = useWalk(walkStep, attempt, {
    onMiss: (m) => {
      penalty('mistakes')
      addMistake({ src: stepIdx, fen: m.fen, uci: m.uci, ply: m.ply })
    },
    onDone: () => stepComplete(),
  })
  const state: State = line ? puzzleState(pz.status) : practiceState
  // the variation coach follows the walk: the positions the line has reached so far, matched
  // against the system's tree. Passive here — the walk itself is already the teacher — but the
  // chip names the variation and its plan is one tap away
  const walkFens = useMemo(() => {
    if (!walkStep) return []
    try {
      const c = new Chess(walkStep.fen)
      const out = [c.fen()]
      for (const san of walkStep.line.split(/\s+/).filter(Boolean).slice(0, (wk.lastPly ?? -1) + 1)) {
        c.move(san)
        out.push(c.fen())
      }
      return out
    } catch {
      return []
    }
  }, [walkStep, wk.lastPly])
  const variationCoach = useVariationCoach(walkStep && lesson.system ? lesson.system : null, walkFens, { passive: true })

  const board = line
    ? cont && state === 'stepDone'
      ? { fen: cont.split('|||')[0], lastMove: cont.split('|||')[1] ? ([cont.split('|||')[1].slice(0, 2), cont.split('|||')[1].slice(2, 4)] as [string, string]) : pz.lastMove, highlights: pz.highlights }
      : pz
    : walkStep
      ? { fen: wk.fen, lastMove: wk.lastMove, highlights: wk.highlights }
      : { fen, lastMove: step && (step.kind === 'concept' || step.kind === 'quiz') && step.before ? step.before : lastMove, highlights }

  // quiz: one tap answers; right or wrong, the reason is shown — a wrong pick costs a star, never the lesson
  // a wrong pick is struck out and stays wrong; the step is done only once the right answer is chosen
  const [quizPicks, setQuizPicks] = useState<number[]>([])
  const quizPick = quizPicks.length ? quizPicks[quizPicks.length - 1] : null
  const quizSolved = !!step && step.kind === 'quiz' && quizPicks.includes(step.answer)
  const quizMissed = !!step && step.kind === 'quiz' && quizPicks.some((p) => p !== step.answer)
  const answerQuiz = (i: number) => {
    if (!step || step.kind !== 'quiz' || quizSolved || quizPicks.includes(i)) return
    setQuizPicks((p) => [...p, i])
    if (i === step.answer) {
      play('correct')
      setState('stepDone')
      saveStep()
    } else {
      play('wrong')
      if (!quizMissed) {
        penalty('mistakes')
        addMistake({ src: stepIdx })
      }
    }
  }

  // the first hint marks the piece; the second draws the whole move, green, with the method beside it
  const [practiceArrow, setPracticeArrow] = useState<{ uci: string; fen: string } | null>(null)
  // the board's teaching layer: concept and quiz steps draw at once, a puzzle once its move is found
  // a quiz asks on a plain board — its arrows would give the answer away — and explains only after a wrong pick
  const drawn = step && (step.kind === 'concept' || (step.kind === 'quiz' && quizMissed) || (step.kind === 'puzzle' && state === 'stepDone')) ? step : null
  const shapes = useMemo(
    () => {
      const own = practiceArrow
        ? [uciArrow(practiceArrow.uci, 'green')]
        : walkStep
          ? wk.shapes
          : line && pz.frozen
            ? [uciArrow(pz.frozen.wrong, 'red')]
            : line && pz.shown
              ? [uciArrow(pz.shown.from + pz.shown.to, 'green')]
              : drawn?.arrows?.map((a) => uciArrow(a.uci, BRUSH[a.tone]))
      const all = [...(own ?? []), ...(variationCoach?.shapes ?? [])]
      return all.length ? all : undefined
    },
    [walkStep, wk.shapes, drawn, line, pz.shown, pz.frozen, practiceArrow, variationCoach?.shapes],
  )
  const boardHighlights = useMemo(() => {
    // endgame geometry drawn on the board: the queen's box, the pawn's square
    const aids = teachingSquares(board.fen)
    const out = new Map(board.highlights)
    if (aids) for (const [sq, cls] of aids) out.set(sq, out.get(sq) ? `${out.get(sq)} ${cls}` : cls)
    if (!drawn?.marks?.length) return out.size ? out : board.highlights
    for (const m of drawn.marks) out.set(m.square, m.tone === 'key' ? 'mark-key' : 'mark-weak')
    return out
  }, [drawn, board.highlights, board.fen])

  const engineReply = async () => {
    if (!step || step.kind !== 'practice') return
    setState('thinking')
    const mine = round.current
    try {
      await engineMove(step, mine)
    } catch {
      // a crashed engine must not leave the board waiting: fail the try so Retry restarts the step
      if (mine !== round.current) return
      toast(t('common.error'), 'error')
      setState('failed')
    }
  }

  const engineMove = async (step: Extract<LessonStep, { kind: 'practice' }>, mine: number) => {
    const r = await sharedEngine().search(chess.current.fen(), { movetime: 350, elo: step.elo })
    if (!r.bestmove || mine !== round.current) return
    const m = playUci(chess.current, r.bestmove)
    if (m) {
      playMoveSound(m)
      setLastMove([m.from, m.to])
      setFen(chess.current.fen())
      syncStacks()
    }
    if (chess.current.isGameOver()) {
      // a draw the engine's move forces still meets a draw goal; being mated never does
      if (step.goal === 'draw' && !chess.current.isCheckmate()) return stepComplete()
      play('wrong')
      setState('failed')
      return
    }
    // a promote goal with no pawn left (captured, or promoted somewhere it does not count) cannot be met
    if (step.goal === 'promote' && !chess.current.board().some((row) => row.some((sq) => sq?.type === 'p' && sq.color === solver))) {
      play('wrong')
      setState('failed')
      return
    }
    // a drawn ending rarely ends by itself: after holding long enough, ask the engine whether it still sees a win
    if (step.goal === 'draw' && step.hold && Math.ceil(chess.current.history().length / 2) >= step.hold) {
      const check = await sharedEngine().search(chess.current.fen(), { depth: 16 })
      if (mine !== round.current) return
      const score = check.lines[0]?.score
      const sign = solver === 'w' ? -1 : 1
      const attackerWins = score && (score.mate !== undefined ? score.mate * sign > 0 : (score.cp ?? 0) * sign > HOLD_MARGIN)
      if (score && !attackerWins) return stepComplete()
    }
    setState('playing')
  }

  // a failed practice try is a mistake on the scorecard — but only once per try, not per render.
  // and the post-mortem starts at once: the worst move of the try, re-scored at full strength,
  // so going over it happens while the position is still warm — exactly the repetition loop
  const failedSeen = useRef(false)
  useEffect(() => {
    if (practiceState === 'failed' && !line && !failedSeen.current) {
      failedSeen.current = true
      penalty('mistakes')
      const mine = round.current
      void analyzeEndgameFailure(sharedEngine(), tryMoves.current, solver, () => mine === round.current)
        .then((why) => {
          if (mine === round.current) setFailureWhy(why)
        })
        .catch(() => undefined)
    } else if (practiceState !== 'failed') {
      failedSeen.current = false
      setFailureWhy(null)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- penalty is stable scoring logic
  }, [practiceState, line, solver])

  // undo/redo: take back the last user move plus the engine's answer — free, always. The popped
  // moves wait on the redo stack and replay exactly, engine answer included, without re-searching.
  const redoStack = useRef<{ uci: string; san: string; fenBefore: string; userMove: boolean }[]>([])
  /** the practice try's user moves in order — the failure post-mortem re-scores them */
  const tryMoves = useRef<TryMove[]>([])
  const [failureWhy, setFailureWhy] = useState<FailureWhy | null>(null)
  const [stacks, setStacks] = useState({ canUndo: false, canRedo: false })
  const syncStacks = useCallback(() => {
    setStacks({ canUndo: chess.current.history().length > 0, canRedo: redoStack.current.length > 0 })
  }, [])
  const undo = useCallback(() => {
    if (step?.kind === 'puzzle' && pz.frozen) {
      pz.undoFrozen()
      return
    }
    // Cmd/Ctrl+Z outside a game: back through the lesson — the finish screen returns to the last
    // step, any other step to the one before, each re-showing its answer
    if (finishedRef.current) {
      goToRef.current(lessonLenRef.current - 1)
      return
    }
    if (step && step.kind !== 'practice' && step.kind !== 'walk') {
      if (stepIdxRef.current > 0) goToRef.current(stepIdxRef.current - 1)
      return
    }
    if (!step || step.kind !== 'practice') return
    if (!chess.current.history().length) return
    // drop any reply still on its way, then rewind to the player's own decision point
    round.current++
    const popped: { uci: string; san: string; fenBefore: string; userMove: boolean }[] = []
    const pack = (mv: ReturnType<Chess['undo']>) => {
      if (mv) popped.unshift({ uci: mv.from + mv.to + (mv.promotion ?? ''), san: mv.san, fenBefore: mv.before, userMove: mv.color === solver })
    }
    pack(chess.current.undo())
    // when the engine already answered, its move went first — the user undoes their own choice too
    if (chess.current.turn() !== solver && chess.current.history().length > 0) pack(chess.current.undo())
    if (!popped.length) return
    redoStack.current = popped
    // the undone user move leaves the post-mortem record — it never happened now
    tryMoves.current.pop()
    setFen(chess.current.fen())
    setLastMove(null)
    setHighlights(undefined)
    setState('playing')
    syncStacks()
  }, [step, solver, syncStacks, pz])
  const redo = useCallback(() => {
    if (!step || step.kind !== 'practice' || !redoStack.current.length) return
    let last: ReturnType<typeof playUci> = null
    for (const mv of redoStack.current) {
      const m = playUci(chess.current, mv.uci)
      if (!m) break
      if (mv.userMove) tryMoves.current.push({ fenBefore: mv.fenBefore, uci: mv.uci, san: mv.san })
      last = m
    }
    redoStack.current = []
    if (last) {
      playMoveSound(last)
      setLastMove([last.from, last.to])
    }
    setFen(chess.current.fen())
    setState('playing')
    syncStacks()
    // an undo taken while the engine was still thinking leaves it to move after the replay
    if (chess.current.turn() !== solver && !chess.current.isGameOver()) void engineReply()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- engineReply is re-created per step, this uses the live one
  }, [step, solver, syncStacks])
  const canUndo = !line && stacks.canUndo && (practiceState === 'playing' || practiceState === 'failed')
  const canRedo = !line && stacks.canRedo && practiceState === 'playing'
  // one swipe idiom everywhere: left goes backwards, right forwards. In a tutorial it steps
  // the walkthrough ply by ply; in practice it takes back / replays moves; anywhere else it
  // walks the lesson's steps — no hunting for the small buttons mid-flow.
  const swipeBack = () => {
    if (pz.tutorial) return pz.prevTutorialStep()
    if (step?.kind === 'practice') return undo()
    if (stepIdx > 0) goTo(stepIdx - 1)
  }
  const swipeFwd = () => {
    if (pz.tutorial) return pz.nextTutorialStep()
    if (step?.kind === 'practice') return redo()
    skip()
  }
  useUndoRedoInput(swipeBack, swipeFwd)

  const onMove = (from: string, to: string, promotion?: string) => {
    if (!step || state !== 'playing') return
    if (step.kind === 'puzzle') return pz.onMove(from, to, promotion)
    if (step.kind === 'walk') return wk.onMove(from, to, promotion)
    if (step.kind !== 'practice') return
    // practice against the engine
    const fenBefore = chess.current.fen()
    const m = playUci(chess.current, from + to + (promotion ?? ''))
    if (!m) return
    tryMoves.current.push({ fenBefore, uci: from + to + (promotion ?? ''), san: m.san })
    // a real move buries the redo stack — the future undo kept no longer exists
    redoStack.current = []
    syncStacks()
    setHighlights(undefined)
    playMoveSound(m)
    setLastMove([m.from, m.to])
    setFen(chess.current.fen())
    if (chess.current.isCheckmate()) return stepComplete()
    if (chess.current.isGameOver()) {
      if (step.goal === 'draw') return stepComplete()
      play('wrong')
      return setState('failed')
    }
    // a promotion the defender cannot capture at once is the point of a promote goal
    if (step.goal === 'promote' && m.promotion === 'q' && !chess.current.moves({ verbose: true }).some((x) => x.to === m.to)) return stepComplete()
    void engineReply()
  }
  // Board keeps the handler from its last render; a puzzle step starts with identical board props
  // before and after usePuzzle's reset, so the call goes through a ref to reach the current one
  const onMoveRef = useRef(onMove)
  onMoveRef.current = onMove
  const boardMove = useCallback((from: string, to: string, promotion?: string) => onMoveRef.current(from, to, promotion), [])

  const hint = () => {
    if (!step || state !== 'playing') return
    penalty('hints')
    if (step.kind === 'puzzle') {
      pz.hintOrShow()
    } else {
      const asked = chess.current.fen()
      const mine = round.current
      const escalate = practiceArrow?.fen === asked || [...(highlights?.keys() ?? [])].length > 0
      void sharedEngine()
        .search(asked, { depth: 14 })
        .then((r) => {
          if (!r.bestmove || mine !== round.current || chess.current.fen() !== asked) return
          if (escalate) setPracticeArrow({ uci: r.bestmove, fen: asked })
          else setHighlights(new Map([[parseUci(r.bestmove).from, 'hint-from']]))
        })
        .catch(() => undefined)
    }
  }

  useEffect(() => {
    if (practiceArrow && chess.current.fen() !== practiceArrow.fen) setPracticeArrow(null)
  }, [fen, practiceArrow])
  useEffect(() => {
    if (step?.kind === 'puzzle' && solvedSteps.current.has(stepIdx)) {
      const id = window.setTimeout(() => pz.reveal(), 500)
      return () => window.clearTimeout(id)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fires once per step entry
  }, [stepIdx, attempt])
  // the resume read is one IndexedDB hop; rendering step one before it lands would flash and re-initialize
  // a right answer moves on by itself: a beat, or long enough to read its reason. Concepts are read
  // at your own pace (Next), and a wrong answer waits until it is right.
  // the logic train: every played move of the walk with its reason, from move one
  const walkPlayed = wk.lastPly === null ? 0 : wk.lastPly + 1
  const train = useMemo<LogicStep[]>(() => {
    if (!step || step.kind !== 'walk' || !lesson) return []
    const out: LogicStep[] = []
    const c = new Chess(step.fen)
    for (const [ply, san] of step.line.split(/\s+/).filter(Boolean).slice(0, walkPlayed).entries()) {
      const fen = c.fen()
      const m = c.move(san)
      const mine = step.notes?.[ply]
      const theirs = step.theirNotes?.[ply]
      const note = mine ?? theirs
      if (!note) continue
      const kind = mine ? 'notes' : 'theirNotes'
      out.push({ key: `${ply}`, label: moveLabel(fen, m.san), text: localize(note, lang, `lessons.${lesson.id}.${kind}.${stepIdx}.${ply}`), tone: m.color === step.side ? 'mine' : 'theirs' })
    }
    return out
  }, [step, lesson, walkPlayed, lang, stepIdx])
  const nextRef = useRef<() => void>(() => {})
  // right first time moves straight on; the reason is held up to read only after a miss
  const missed = quizMissed || (step?.kind === 'puzzle' && pz.failed)
  const autoWhy = missed && step && lesson && (step.kind === 'puzzle' || step.kind === 'quiz') && step.why ? localize(step.why, lang, `lessons.${lesson.id}.why.${stepIdx}`) : null
  const autoOn = !!step && !finished && state === 'stepDone' && step.kind !== 'concept'
  const autoMs = readDelay(autoWhy)
  useAutoAdvance(autoOn, autoMs, () => nextRef.current(), `${stepIdx}-${attempt}`)

  if (lesson && !resumed) return null

  if (!lesson || !step) {
    return (
      <NotFound
        title={t('lessons.notFound')}
        action={
          <Link to="/lessons" className="btn btn-primary">
            {t('nav.learn')}
          </Link>
        }
      />
    )
  }

  const next = () => {
    // a concept has no move to complete it: reading it and moving on is the completion
    if (step.kind === 'concept') saveStep()
    if (stepIdx < lesson.steps.length - 1) setStepIdx((s) => s + 1)
    // every stage ends in practice: the lesson's items shuffled, mistakes weighted, repeated until right
    else if (lessonItems(lesson).length) nav(`/practice/lesson/${lesson.id}`)
    else setFinished(true)
  }
  nextRef.current = next
  const nextLesson = nextLessonAfter(lesson)
  /** jump to any step, forward or back — no gate: progress lives on one device, so knowing it is enough */
  const goTo = (i: number) => {
    setFinished(false)
    setStepIdx(Math.max(0, Math.min(i, lesson.steps.length - 1)))
  }
  goToRef.current = goTo
  finishedRef.current = finished
  stepIdxRef.current = stepIdx
  lessonLenRef.current = lesson.steps.length
  const skip = () => {
    if (stepIdx < lesson.steps.length - 1) goTo(stepIdx + 1)
    else {
      void saveProgress(lesson.steps.length, true, true)
      setFinished(true)
    }
  }
  /** "I know this one": the lesson counts as done (without stars) and the next one opens */
  const skipLesson = () => {
    void saveProgress(lesson.steps.length, true, true)
    if (nextLesson) {
      setFinished(false)
      nav(`/lessons/${nextLesson.id}`)
    } else nav('/lessons')
  }

  return (
    <BoardLayout
      board={
        <div className="relative">
          <Board
            key={`${stepIdx}-${attempt}`}
            fen={board.fen}
            orientation={step.kind === 'walk' ? step.side : step.kind === 'concept' || step.kind === 'quiz' ? lessonView : solver}
            lastMove={board.lastMove}
            highlights={boardHighlights}
            shapes={shapes}
            premoves
            movable={
              finished || state !== 'playing' || pz.tutorial
                ? 'none'
                : step.kind === 'walk'
                  ? wk.phase === 'user'
                    ? step.side
                    : 'none'
                  : step.kind === 'puzzle' || step.kind === 'practice'
                    ? solver
                    : 'none'
            }
            onMove={boardMove}
          />
          {step.kind === 'walk' && wk.lastPly !== null && (
            <BoardNote
              square={wk.lastMove?.[1] ?? null}
              orientation={step.side}
              tone={step.notes?.[wk.lastPly] ? 'mine' : 'theirs'}
              text={(() => {
                const n = step.notes?.[wk.lastPly] ?? step.theirNotes?.[wk.lastPly]
                const kind = step.notes?.[wk.lastPly] ? 'notes' : 'theirNotes'
                return n ? localize(n, lang, `lessons.${lesson.id}.${kind}.${keyIdx}.${wk.lastPly}`) : null
              })()}
            />
          )}
        </div>
      }
      side={
        <Panel className="overflow-hidden">
          <div className="border-b border-line px-4 pt-3 pb-2 sm:p-4">
            <div className="flex items-start gap-2">
              <Link to="/lessons" className="btn btn-ghost -ml-2 min-h-10 shrink-0 px-2 sm:min-h-11" aria-label={t('lessons.toList')} title={t('lessons.toList')} data-testid="lesson-back">
                <CaretLeft size={22} weight="bold" />
              </Link>
              <GraduationCap size={22} weight="fill" className="mt-1 shrink-0 text-[#3d8fd1]" />
              <h1 className="min-w-0 flex-1 text-lg font-extrabold leading-tight">{localize(lesson.title, lang, `lessons.${lesson.id}.title`)}</h1>
            </div>
            <div className="flex items-start gap-2 pl-[68px] lg:items-center">
              <span className="tabular text-sm text-fg-3">{t('lessons.step', { n: stepIdx + 1, total: lesson.steps.length })}</span>
              <span className="ml-auto flex items-center gap-2">
                {/* hint lives up here, next to the step you are stuck on — no scrolling for help */}
                {(step.kind === 'puzzle' || step.kind === 'practice') && !finished && (
                  <button
                    className="btn btn-ghost min-h-9 shrink-0 px-2 sm:min-h-11"
                    onClick={hint}
                    disabled={state !== 'playing'}
                    aria-label={t('puzzles.hint')}
                    title={t('puzzles.hint')}
                    data-testid="lesson-hint"
                  >
                    <Lightbulb size={22} weight="bold" className="text-warn" />
                  </button>
                )}
                {/* a finished step's Next sits here, under the board on a phone: no scrolling to move on */}
                {!finished && state === 'stepDone' ? (
                  <CompactNext onClick={next} testId="lesson-next" />
                ) : (
                  <span className="flex shrink-0" aria-label={t('lessons.stars', { count: starsNow })}>
                    {[1, 2, 3].map((i) => (
                      <Star key={i} size={18} weight={i <= starsNow ? 'fill' : 'bold'} className={i <= starsNow ? 'text-warn' : 'text-fg-3 opacity-40'} />
                    ))}
                  </span>
                )}
              </span>
            </div>
          </div>
          {/* each bar is a button: jump to any step, back to re-read or ahead to skip */}
          <div className="flex gap-1 px-4 pt-1">
            {lesson.steps.map((_, i) => (
              <button key={i} className="flex-1 py-2" onClick={() => goTo(i)} aria-label={t('lessons.goToStep', { n: i + 1 })} aria-current={i === stepIdx ? 'step' : undefined}>
                <span
                  className={`block h-1.5 rounded-full ${i === stepIdx && !finished ? 'outline-2 outline-offset-1 outline-accent' : ''} ${i < stepIdx || (i === stepIdx && (state === 'stepDone' || finished)) ? 'bg-accent' : 'bg-raise'}`}
                />
              </button>
            ))}
          </div>
          {/* the countdown only when there is a reason to read; otherwise it simply moves on */}
          {autoOn && autoWhy && (
            <div className="px-4">
              <AutoAdvanceBar ms={autoMs} runKey={`${stepIdx}-${attempt}`} />
            </div>
          )}
          <div className="p-4">
            {finished ? (
              <div className="pop text-center">
                <CheckCircle size={44} weight="fill" className="mx-auto text-accent" />
                <p className="mt-2 text-xl font-extrabold">{t('lessons.finished')}</p>
                <div className="mt-2 flex justify-center gap-1" aria-label={t('lessons.stars', { count: starsNow })}>
                  {[1, 2, 3].map((i) => (
                    <Star key={i} size={30} weight={i <= starsNow ? 'fill' : 'bold'} className={i <= starsNow ? 'text-warn' : 'text-fg-3 opacity-40'} />
                  ))}
                </div>
                <div className="mt-4 grid gap-2">
                  {lessonItems(lesson).length > 0 && (
                    <button className="btn btn-primary btn-lg" onClick={() => nav(`/practice/lesson/${lesson.id}`)} data-testid="finished-drills">
                      {t('lessons.drillsNow')} <ArrowRight size={20} weight="bold" />
                    </button>
                  )}
                  <button className="btn btn-lg" onClick={() => goTo(lesson.steps.length - 1)} data-testid="review-last">
                    <ArrowUUpLeft size={20} weight="bold" /> {t('lessons.reviewLast')}
                  </button>
                  {nextLesson && (
                    <button
                      className="btn btn-lg"
                      onClick={() => {
                        setStepIdx(0)
                        setFinished(false)
                        nav(`/lessons/${nextLesson.id}`)
                      }}
                    >
                      {t('lessons.nextLesson')} <ArrowRight size={20} weight="bold" />
                    </button>
                  )}
                  {lesson.system && hasDrill(lesson.system) && (
                    <button
                      className="btn btn-lg"
                      onClick={() => {
                        // the setup and the first ideas drill the opening moves; the plans level the rest; traps the whole line
                        const lv = lesson.level ?? 1
                        const part = lv <= 2 && partAvailable(lesson.system!, '1') ? '1' : lv === 3 && partAvailable(lesson.system!, '2') ? '2' : 'full'
                        nav(`/openings/trainer/${lesson.side}?system=${lesson.system}&part=${part}`)
                      }}
                      data-testid="drill-system"
                    >
                      {t('lessons.drill.cta')} <ArrowRight size={20} weight="bold" />
                    </button>
                  )}
                  {lesson.drill && (
                    <button className="btn col-span-2 border border-accent/40 bg-accent/10 font-bold text-accent" onClick={() => nav(`/endgames/train/${lesson.drill}`)}>
                      {t('lessons.drillNow')} <ArrowRight size={20} weight="bold" />
                    </button>
                  )}
                  <button className="btn" onClick={() => nav('/lessons')}>
                    {t('lessons.title')}
                  </button>
                </div>
              </div>
            ) : (
              <>
                {stepIdx === 0 && <p className="mb-3 max-w-[60ch] text-ui text-fg-2">{localize(lesson.intro, lang, `lessons.${lesson.id}.intro`)}</p>}
                {step.kind === 'quiz' && (
                  <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-warn/20 px-2.5 py-1 text-xs font-extrabold uppercase tracking-wide text-fg" data-testid="quiz-badge">
                    <Question size={16} weight="bold" />
                    {t('lessons.question')}
                  </span>
                )}
                {mistakes.length > 0 && stepIdx === 0 && (
                  <div className="mb-3 flex flex-wrap items-center gap-2 rounded-xl border border-warn/50 bg-warn/10 px-3 py-2" data-testid="fix-offer">
                    <p className="min-w-0 flex-1 text-sm font-bold">{t('lessons.fix.waiting', { count: mistakes.length })}</p>
                    <button className="btn btn-primary min-h-10 px-3 text-sm" onClick={() => nav(`/practice/lesson/${lesson.id}`)}>
                      {t('lessons.fix.start')}
                    </button>
                  </div>
                )}
                {step.kind !== 'concept' && state !== 'stepDone' && (
                  <div className="mb-2 flex items-center">
                    <TurnBadge fen={board.fen} />
                    {state === 'frozen' && step.kind === 'puzzle' && (
                      <span className="pop ml-auto flex items-center gap-2.5">
                        <button className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent text-white shadow-sm transition-transform active:scale-95" onClick={() => pz.undoFrozen()} data-testid="frozen-undo" aria-label={t('lessons.frozen.undo')}>
                          <ArrowUUpLeft size={20} weight="bold" />
                        </button>
                        <button
                          className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-line bg-panel-2 text-fg transition-transform active:scale-95"
                          onClick={() => {
                            pz.undoFrozen()
                            penalty('hints')
                            pz.show()
                          }}
                          data-testid="frozen-show"
                          aria-label={t('practice.showMe')}
                        >
                          <MagnifyingGlass size={20} weight="bold" />
                        </button>
                      </span>
                    )}
                    {pz.tutorial && state !== 'frozen' && (
                      <span className="pop ml-auto flex items-center gap-2.5">
                        {pz.tutorial.ply < pz.tutorial.total && (
                          <button className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent text-white shadow-sm transition-transform active:scale-95" onClick={() => pz.nextTutorialStep()} data-testid="tutorial-next" aria-label={t('puzzles.tutorialNext')}>
                            <CaretRight size={22} weight="bold" />
                          </button>
                        )}
                        <button className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-line bg-panel-2 text-fg transition-transform active:scale-95" onClick={() => pz.exitTutorial()} data-testid="tutorial-exit" aria-label={t('puzzles.tutorialExit')}>
                          <X size={20} weight="bold" />
                        </button>
                      </span>
                    )}
                    {step.kind === 'puzzle' && state === 'playing' && !pz.tutorial && (
                      <span className="pop ml-auto flex items-center gap-2.5 lg:hidden">
                        {!pz.shown && (
                          <button className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-line bg-panel-2 text-fg transition-transform active:scale-95" onClick={() => (penalty('hints'), pz.show())} data-testid="show-me-top" aria-label={t('practice.showMe')}>
                            <MagnifyingGlass size={20} weight="bold" />
                          </button>
                        )}
                        <button className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-line bg-panel-2 text-fg transition-transform active:scale-95" onClick={() => pz.startTutorial()} data-testid="tutorial-top" aria-label={t('puzzles.tutorial')}>
                          <GraduationCap size={20} weight="bold" className="text-accent" />
                        </button>
                      </span>
                    )}
                  </div>
                )}
                <p className="text-lg font-bold">
                  <GlossaryText text={localize(step.text, lang, `lessons.${lesson.id}.steps.${keyIdx}`)} />
                </p>
                {step.kind === 'walk' && (
                  <div className="mt-2" data-testid="walk-panel">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                      <span className="rounded-full bg-accent/15 px-2.5 py-1 uppercase tracking-wide text-accent">{t(`lessons.walk.${step.mode}`)}</span>
                      <span className="tabular text-fg-3">{t('lessons.walk.progress', { done: wk.progress.done, total: wk.progress.total })}</span>
                      <span className="ml-auto">
                        <BoardNotesSwitch />
                      </span>
                    </div>
                    {variationCoach && (
                      <div className="mt-2">
                        <VariationCoach coach={variationCoach} side={step.side} />
                      </div>
                    )}
                    {wk.run > 1 && (
                      <p className="pop mt-2 rounded-lg bg-danger/10 px-3 py-1.5 text-sm font-bold text-fg" data-testid="walk-again">
                        {t('lessons.walk.again', { run: wk.run })}
                      </p>
                    )}
                    {wk.theirPly !== null && step.theirNotes?.[wk.theirPly] && (
                      <div key={`their-${wk.theirPly}`} className="pop mt-2 rounded-xl border border-warn/60 bg-warn/10 px-3.5 py-2.5" data-testid="walk-their-note">
                        <p className="text-xs font-extrabold uppercase tracking-wide text-fg-3">{t(step.side === 'w' ? 'lessons.walk.theirIdeaBlack' : 'lessons.walk.theirIdeaWhite')}</p>
                        <p className="text-base font-semibold leading-snug text-fg lg:text-lg">
                          <GlossaryText text={localize(step.theirNotes[wk.theirPly], lang, `lessons.${lesson.id}.theirNotes.${keyIdx}.${wk.theirPly}`)} />
                        </p>
                      </div>
                    )}
                    <LogicTrain steps={train} />
                    {wk.notePly !== null && step.notes?.[wk.notePly] && (
                      <div key={wk.notePly} className="pop mt-2 rounded-xl border border-accent/50 bg-panel-2 px-3.5 py-2.5" data-testid="walk-note">
                        <p className="text-base font-semibold leading-snug text-fg lg:text-lg"><GlossaryText text={localize(step.notes[wk.notePly], lang, `lessons.${lesson.id}.notes.${keyIdx}.${wk.notePly}`)} /></p>
                      </div>
                    )}
                  </div>
                )}
                {step.kind === 'practice' && (
                  <>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-warn/60 bg-warn/15 px-3 py-1 text-sm font-extrabold" data-testid="goal-chip">
                        <Trophy size={16} weight="fill" className="text-warn" /> {t('lessons.practiceGoal', { goal: t(`lessons.goal.${step.goal}`) })}
                      </span>
                      <span className="text-sm text-fg-3">{t('lessons.practice')}</span>
                    </div>
                    {practiceArrow && (
                      <div className="pop mt-2 rounded-xl border-2 border-success-strong/60 bg-success-strong/10 px-3.5 py-2.5" data-testid="practice-theory">
                        <p className="text-ui font-semibold leading-snug text-fg">
                          <GlossaryText text={localize(step.text, lang, `lessons.${lesson.id}.steps.${keyIdx}`)} />
                        </p>
                      </div>
                    )}
                    <div className="mt-2">
                      <MethodCard text={localize(lesson.intro, lang, `lessons.${lesson.id}.intro`)} />
                    </div>
                  </>
                )}
                {step.kind === 'quiz' && (
                  <>
                    {!quizSolved && (
                      <p className="mt-2 text-sm font-bold text-fg-2" data-testid="quiz-choose">
                        {t('lessons.quizChoose', {
                          options: new Intl.ListFormat(i18n.language, { type: 'disjunction' }).format(step.options.map((_, i) => String(i + 1))),
                        })}
                      </p>
                    )}
                    <div className="mt-2 grid gap-2" data-testid="quiz-options">
                      {shuffled(localizeList({ en: step.options.map((o) => o.en), es: step.options.map((o) => o.es) }, lang, `lessons.${lesson.id}.options.${keyIdx}`), `${lesson.id}|${stepIdx}|${attempt}`).map(([label, i], pos) => {
                        const struck = quizPicks.includes(i) && i !== step.answer
                        const right = quizSolved && i === step.answer
                        const tone = right ? 'border-success-strong bg-success-strong/15' : struck ? 'border-danger bg-danger/10 opacity-70' : quizSolved ? 'border-line bg-panel-2 opacity-60' : 'border-line bg-panel-2 hover:bg-raise'
                        const badge = right ? 'bg-success-strong text-white' : struck ? 'bg-danger text-white' : 'bg-raise-2 text-fg'
                        return (
                          <button key={i} className={`flex items-center gap-3 rounded-ui-lg border-2 px-3 py-2.5 text-left text-ui font-semibold transition-colors duration-150 ${tone}`} onClick={() => answerQuiz(i)} disabled={quizSolved || struck}>
                            {/* the number is how the question is answered: "choose 1, 2 or 3" */}
                            <span className={`tabular grid h-8 w-8 shrink-0 place-items-center rounded-full text-base font-extrabold ${badge}`} aria-hidden>
                              {pos + 1}
                            </span>
                            <span className="min-w-0">{label}</span>
                          </button>
                        )
                      })}
                    </div>
                  </>
                )}
                <div className="mt-4 min-h-10">
                  {state === 'wrong' && <TrainerStatus size="sm" tone="wrong" title={t('lessons.tryAgain')} />}
                  {step.kind === 'quiz' && quizPick !== null && quizPick !== step.answer && <TrainerStatus size="sm" tone="wrong" title={t('lessons.quizTryAgain')} />}
                  {state === 'stepDone' && step.kind === 'quiz' && quizSolved && (
                    <TrainerStatus size="sm" tone={quizMissed ? 'wrong' : 'right'} title={quizMissed ? t('practice.comesAgain') : t('lessons.quizRight')} />
                  )}
                  {state === 'stepDone' && (step.kind === 'puzzle' || step.kind === 'practice' || step.kind === 'walk') && (
                    <TrainerStatus size="sm" tone="right" title={step.kind === 'practice' ? t('lessons.success') : t('lessons.wellDone')} />
                  )}
                  {state === 'failed' && <TrainerStatus size="sm" tone="wrong" title={t('lessons.failure')} />}
                  {state === 'frozen' && step.kind === 'puzzle' && (
                    <div className="pop mt-2 rounded-xl border-2 border-danger/60 bg-danger/10 px-3.5 py-3" data-testid="frozen-mistake">
                      <p className="text-base font-extrabold text-danger">{t('lessons.frozen.title')}</p>
                      {step.why ? (
                        <p className="mt-1 text-ui font-semibold leading-snug text-fg">
                          <GlossaryText text={localize(step.why, lang, `lessons.${lesson.id}.why.${keyIdx}`)} />
                        </p>
                      ) : null}
                    </div>
                  )}
                  {step.kind === 'puzzle' && state !== 'stepDone' && state !== 'frozen' && (
                    <>
                    {pz.tutorial ? (
                      <div className="pop mt-2 rounded-xl border-2 border-accent/40 bg-accent/10 p-3" data-testid="tutorial-card">
                        <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-accent">
                          <GraduationCap size={14} weight="bold" /> {t('puzzles.tutorial')}
                        </p>
                        {pz.tutorial.ply < pz.tutorial.total ? (
                          <>
                            <p className="mt-1 text-lg font-extrabold">{t('puzzles.tutorialStep', { current: pz.tutorial.ply + 1, total: pz.tutorial.total, san: pz.tutorial.san })}</p>
                            {step.why && (
                              <p className="mt-0.5 text-ui font-semibold leading-snug text-fg">
                                <GlossaryText text={localize(step.why, lang, `lessons.${lesson.id}.why.${keyIdx}`)} />
                              </p>
                            )}
                          </>
                        ) : (
                          <p className="mt-1 text-lg font-extrabold">{t('puzzles.tutorialDone')}</p>
                        )}
                      </div>
                    ) : (
                      <ShowMe
                        buttonClassName="max-lg:hidden"
                        shown={pz.shown}
                        logic={step.why ? localize(step.why, lang, `lessons.${lesson.id}.why.${keyIdx}`) : null}
                        onShow={state === 'playing' ? () => (penalty('hints'), pz.show()) : undefined}
                      />
                    )}
                    {step.kind === 'puzzle' && state === 'playing' && !pz.tutorial && (
                      <button className="btn mt-2 min-h-11 w-full justify-start gap-2 text-sm font-bold max-lg:hidden" onClick={() => pz.startTutorial()} data-testid="tutorial-start">
                        <GraduationCap size={18} weight="bold" className="text-accent" /> {t('puzzles.tutorial')}
                      </button>
                    )}
                    </>
                  )}
                  {state === 'stepDone' && (step.kind === 'quiz' || (step.kind === 'puzzle' && step.why)) && (
                    <div className="pop mt-2 rounded-xl border border-accent/50 bg-panel-2 px-3.5 py-2.5" data-testid="lesson-why">
                      <p className="text-ui font-semibold leading-snug text-fg">
                        <GlossaryText text={localize(step.why!, lang, `lessons.${lesson.id}.why.${keyIdx}`)} />
                      </p>
                    </div>
                  )}
                  {state === 'failed' && failureWhy && (
                    <div className="pop mt-2 rounded-xl border border-danger/40 bg-danger/10 p-3">
                      <p className="text-ui font-semibold text-fg">{describeWhy(failureWhy.explanation, t, i18n.language)}</p>
                      {failureWhy.bestSan && <p className="mt-0.5 text-sm text-fg-3">{t('review.bestWas', { san: failureWhy.bestSan })}</p>}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
          {!finished && (
            <div className="flex items-center gap-2 px-4 pb-3" data-testid="lesson-nav">
              <button className="btn min-h-11 px-3" onClick={() => goTo(stepIdx - 1)} disabled={stepIdx === 0}>
                <CaretLeft size={18} weight="bold" /> {t('lessons.prevStep')}
              </button>
              <button className="btn min-h-11 px-3" onClick={skip}>
                {t('lessons.skip')} <CaretRight size={18} weight="bold" />
              </button>
              <button className="btn btn-ghost ml-auto min-h-11 px-3 text-sm text-fg-2" onClick={skipLesson}>
                <FastForward size={18} weight="bold" /> {t('lessons.skipLesson')}
              </button>
            </div>
          )}
          {!finished && state !== 'stepDone' && (step.kind === 'puzzle' || step.kind === 'practice') && (
            <ActionGrid>
              <>
                {!line && (
                  <>
                    <button className="btn" onClick={undo} disabled={!canUndo} aria-label={t('lessons.undo')} title={t('lessons.undo')} data-testid="undo">
                      <ArrowUUpLeft size={18} weight="bold" /> {t('lessons.undo')}
                    </button>
                    <button className="btn" onClick={redo} disabled={!canRedo} aria-label={t('lessons.redo')} title={t('lessons.redo')} data-testid="redo">
                      <ArrowUUpRight size={18} weight="bold" /> {t('lessons.redo')}
                    </button>
                  </>
                )}
                <RetryButton onClick={() => setAttempt((a) => a + 1)}>{t('common.retry')}</RetryButton>
              </>
            </ActionGrid>
          )}
        </Panel>
      }
    />
  )
}
