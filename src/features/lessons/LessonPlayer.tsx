import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Chess } from 'chess.js'
import { ArrowRight, ArrowUUpLeft, ArrowUUpRight, CheckCircle, GraduationCap, Star } from '@phosphor-icons/react'
import { Board } from '../../board/Board'
import { BoardLayout } from '../../board/BoardLayout'
import { Panel, toast } from '../../ui/kit'
import { NotFound } from '../../ui/NotFound'
import { LESSONS, type LessonStep } from './lessonData'
import { useSettings } from '../../settings'
import { fenTurn, parseUci, playUci } from '../../chess/util'
import { play, playMoveSound } from '../../chess/sounds'
import { sharedEngine } from '../../engine/engine'
import { db, put, type LessonProgressRow } from '../../db/db'
import { localize } from '../../i18n/content'
import { usePuzzle, type PuzzleStatus } from '../puzzles/usePuzzle'
import { TrainerStatus } from '../puzzles/TrainerStatus'
import { ActionGrid, HintButton, NextButton, RetryButton } from '../puzzles/PuzzleBoard'
import { useUndoRedoInput } from '../../ui/useUndoRedoInput'
import { analyzeEndgameFailure, type FailureWhy, type TryMove } from '../endgames/failureWhy'
import { describeWhy } from '../review/Coach'

type State = 'playing' | 'wrong' | 'stepDone' | 'failed' | 'thinking'
/** An engine score below this (centipawns, for the attacker) means a held draw is really held. */
const HOLD_MARGIN = 150

/** A puzzle step's progress in the lesson's terms: the reply on its way still counts as playing. */
function puzzleState(status: PuzzleStatus): State {
  if (status === 'wrong') return 'wrong'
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
  const [finished, setFinished] = useState(false)
  const step: LessonStep | undefined = lesson?.steps[stepIdx]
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

  const solver = step ? fenTurn(step.fen) : 'w'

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
    setState('playing')
    setStacks({ canUndo: false, canRedo: false })
    if (step.kind === 'practice') void sharedEngine().newGame()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- redoStack/setStacks are stable refs
  }, [step, attempt])

  const saveProgress = useCallback(
    async (stepsDone: number, completed: boolean) => {
      if (!lesson) return
      const existing = await db.lessonProgress.where('lessonId').equals(lesson.id).first()
      await put<LessonProgressRow>('lessonProgress', {
        id: existing?.id ?? lesson.id,
        lessonId: lesson.id,
        stepsDone: Math.max(stepsDone, existing?.stepsDone ?? 0),
        completed: completed || !!existing?.completed,
        // the best run ever counts — a perfect replay always improves the record
        stars: completed ? Math.max(starsRef.current, existing?.stars ?? 0) : existing?.stars,
      })
    },
    [lesson],
  )

  const saveStep = () => void saveProgress(stepIdx + 1, stepIdx === lesson!.steps.length - 1)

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
  const pz = usePuzzle(line, { setupMove: false, onDone: saveStep })
  useEffect(() => {
    if (!line) return
    if (pz.status === 'wrong' && !wrongSeen.current) {
      wrongSeen.current = true
      penalty('mistakes')
    } else if (pz.status !== 'wrong') wrongSeen.current = false
    // eslint-disable-next-line react-hooks/exhaustive-deps -- penalty is stable scoring logic
  }, [pz.status, line])
  const state: State = line ? puzzleState(pz.status) : practiceState
  const board = line ? pz : { fen, lastMove, highlights }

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
  }, [step, solver, syncStacks])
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
  useUndoRedoInput(undo, redo)

  const onMove = (from: string, to: string, promotion?: string) => {
    if (!step || state !== 'playing') return
    if (step.kind === 'puzzle') return pz.onMove(from, to, promotion)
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
      pz.hint()
    } else {
      // a hint that arrives after the position moved on (the user played, the engine replied) is stale
      const asked = chess.current.fen()
      const mine = round.current
      void sharedEngine()
        .search(asked, { depth: 14 })
        .then((r) => {
          if (r.bestmove && mine === round.current && chess.current.fen() === asked) setHighlights(new Map([[parseUci(r.bestmove).from, 'hint-from']]))
        })
        .catch(() => undefined)
    }
  }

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
    if (stepIdx < lesson.steps.length - 1) setStepIdx((s) => s + 1)
    else setFinished(true)
  }
  const nextLesson = LESSONS[idx + 1]

  return (
    <BoardLayout
      board={
        <Board
          key={`${stepIdx}-${attempt}`}
          fen={board.fen}
          orientation={solver}
          lastMove={board.lastMove}
          highlights={board.highlights}
          movable={state === 'playing' && !finished ? solver : 'none'}
          onMove={boardMove}
        />
      }
      side={
        <Panel className="overflow-hidden">
          <div className="flex items-center gap-2 border-b border-line p-4">
            <GraduationCap size={22} weight="fill" className="text-[#3d8fd1]" />
            <h1 className="min-w-0 flex-1 truncate text-lg font-extrabold">{localize(lesson.title, lang, `lessons.${lesson.id}.title`)}</h1>
            <span className="tabular text-sm text-fg-3">{t('lessons.step', { n: stepIdx + 1, total: lesson.steps.length })}</span>
            <span className="flex shrink-0" aria-label={t('lessons.stars', { count: starsNow })}>
              {[1, 2, 3].map((i) => (
                <Star key={i} size={18} weight={i <= starsNow ? 'fill' : 'bold'} className={i <= starsNow ? 'text-warn' : 'text-fg-3 opacity-40'} />
              ))}
            </span>
          </div>
          <div className="flex gap-1 px-4 pt-3" aria-hidden>
            {lesson.steps.map((_, i) => (
              <span key={i} className={`h-1.5 flex-1 rounded-full ${i < stepIdx || (i === stepIdx && (state === 'stepDone' || finished)) ? 'bg-accent' : 'bg-raise'}`} />
            ))}
          </div>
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
                  {nextLesson && (
                    <button
                      className="btn btn-primary btn-lg"
                      onClick={() => {
                        setStepIdx(0)
                        setFinished(false)
                        nav(`/lessons/${nextLesson.id}`)
                      }}
                    >
                      {t('lessons.nextLesson')} <ArrowRight size={20} weight="bold" />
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
                <p className="text-lg font-bold">{localize(step.text, lang, `lessons.${lesson.id}.steps.${stepIdx}`)}</p>
                {step.kind === 'practice' && (
                  <p className="mt-1 text-sm text-fg-3">
                    {t('lessons.practice')} · {t('lessons.practiceGoal', { goal: t(`lessons.goal.${step.goal}`) })}
                  </p>
                )}
                <div className="mt-4 min-h-10">
                  {state === 'wrong' && <TrainerStatus size="sm" tone="wrong" title={t('lessons.tryAgain')} />}
                  {state === 'stepDone' && <TrainerStatus size="sm" tone="right" title={step.kind === 'practice' ? t('lessons.success') : t('lessons.wellDone')} />}
                  {state === 'failed' && <TrainerStatus size="sm" tone="wrong" title={t('lessons.failure')} />}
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
            <ActionGrid>
              {state === 'stepDone' ? (
                <NextButton onClick={next}>{t('common.next')}</NextButton>
              ) : (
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
                  <HintButton onClick={hint} disabled={state !== 'playing'} />
                  <RetryButton onClick={() => setAttempt((a) => a + 1)}>{t('common.retry')}</RetryButton>
                </>
              )}
            </ActionGrid>
          )}
        </Panel>
      }
    />
  )
}
