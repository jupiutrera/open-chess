import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Chess } from 'chess.js'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { DrawShape } from '@lichess-org/chessground/draw'
import { ArrowRight, ArrowUUpLeft, Brain, CaretLeft, CheckCircle, Fire, Lightbulb, MagnifyingGlass, Question, Repeat, Trophy } from '@phosphor-icons/react'
import { Board } from '../../board/Board'
import { BoardLayout } from '../../board/BoardLayout'
import { Panel } from '../../ui/kit'
import { NotFound } from '../../ui/NotFound'
import { fenTurn } from '../../chess/util'
import { play } from '../../chess/sounds'
import { localize, localizeList } from '../../i18n/content'
import { useSettings } from '../../settings'
import { kvGet, kvSet } from '../../db/db'
import { usePuzzle } from '../puzzles/usePuzzle'
import { sharedEngine } from '../../engine/engine'
import { AnalysePanel } from './AnalysePanel'
import { TrainerStatus } from '../puzzles/TrainerStatus'
import { teachingSquares } from './visualAids'
import { shuffled } from './quizOrder'
import { MethodCard, ShowMe } from './ShowMe'
import { useWalk } from './useWalk'
import { uciArrow } from '../../board/shapes'
import { nextLessonAfter, type Lesson } from './lessonData'
import { SYSTEMS } from './systems'
import { hasDrill } from './systems/drill'
import { useUndoRedoInput } from '../../ui/useUndoRedoInput'
import { CompactNext, XpGainChip } from '../puzzles/PuzzleBoard'
import { TurnBadge } from '../../board/TurnBadge'
import { GlossaryText } from '../glossary/GlossaryText'
import {
  LESSON_BY_ID,
  buildExam,
  buildRound,
  dueItems,
  gradeItem,
  isAskableItem,
  itemKey,
  itemStep,
  loadMemory,
  touchStreak,
  EXAM_PASS,
  type PracticeItem,
} from './practice'

export type PracticeKind = 'lesson' | 'exam' | 'review'
const examKey = (system: string) => `examBest:${system}`


/** The side a lesson is viewed from, fixed across its steps and drills: the board never rotates mid-lesson or mid-round. */
function lessonViewOf(l: Lesson | undefined, fallback: 'w' | 'b'): 'w' | 'b' {
  if (!l) return fallback
  if (l.side) return l.side
  for (const s of l.steps) {
    if (s.kind === 'walk') return s.side
    if (s.kind === 'puzzle' || s.kind === 'practice') return fenTurn(s.fen)
  }
  return fallback
}
interface Outcome {
  item: PracticeItem
  rightFirstTime: boolean
}

/**
 * Practice rounds, final exams and the daily review — one runner. Items come shuffled and are
 * asked once (a miss is put right on the spot to move on; the spaced schedule brings it back
 * another day); the first answer to each item feeds that schedule. An exam also scores it.
 */
export default function PracticeRunner({ kind }: { kind: PracticeKind }) {
  const { id = '' } = useParams()
  const { t } = useTranslation()
  const nav = useNavigate()
  const lang = useSettings((s) => s.lang)
  const lesson = kind === 'lesson' ? LESSON_BY_ID.get(id) : undefined
  const system = kind === 'exam' ? SYSTEMS.find((s) => s.id === id) : undefined

  const [queue, setQueue] = useState<PracticeItem[] | null>(null)
  const [total, setTotal] = useState(0)
  const outcomes = useRef(new Map<string, Outcome>())
  const [summary, setSummary] = useState<{ right: number; asked: number; streak: number; best?: number } | null>(null)
  /** bumped to build a fresh, reshuffled session in place */
  const [session, setSession] = useState(0)
  const again = () => {
    outcomes.current = new Map()
    setSummary(null)
    setQueue(null)
    setSession((n) => n + 1)
    resetItem()
  }

  // build the session once
  useEffect(() => {
    let live = true
    void (async () => {
      const memory = await loadMemory()
      let items: PracticeItem[] = []
      if (kind === 'lesson' && lesson) {
        const stored = await kvGet<Omit<PracticeItem, 'lessonId'>[]>(`lessonMistakes:${lesson.id}`, [])
        const wrongNow = new Set(stored.map((m) => itemKey({ ...m, lessonId: lesson.id })))
        items = buildRound(lesson, memory, wrongNow)
      } else if (kind === 'exam' && system) items = buildExam(system.id)
      else if (kind === 'review') items = dueItems(memory)
      if (!live) return
      // never show an item the runner cannot ask (a concept left over from an edited lesson):
      // it would lock the board with no way onward
      items = items.filter(isAskableItem)
      setQueue(items)
      setTotal(items.length)
    })()
    return () => {
      live = false
    }
  }, [kind, lesson, system, session])

  const item = queue?.[0] ?? null
  const step = useMemo(() => (item ? itemStep(item) : undefined), [item])
  const itemLesson = item ? LESSON_BY_ID.get(item.lessonId) : undefined
  // a peer drill teaches its own lesson's idea: the method card must state that idea, not the
  // round's lesson (a cage-sacrifice rule over a knight-fork position marks sound moves wrong).
  // Principle clarity first: the origin lesson's concept step states the rule to apply; the
  // intro is only the fallback for lessons without one.
  const methodLesson = item?.drill ? LESSON_BY_ID.get(item.drill.origin) : itemLesson
  const methodConceptIdx = methodLesson?.steps.findIndex((s) => s.kind === 'concept') ?? -1
  const methodText = methodLesson ? (methodConceptIdx >= 0 ? methodLesson.steps[methodConceptIdx].text : methodLesson.intro) : null
  const methodKey = methodLesson ? (methodConceptIdx >= 0 ? `lessons.${methodLesson.id}.steps.${methodConceptIdx}` : `lessons.${methodLesson.id}.intro`) : ''
  const [attempt, setAttempt] = useState(0)
  const [wrong, setWrong] = useState(false)
  const [done, setDone] = useState(false)
  const [picks, setPicks] = useState<number[]>([])

  const resetItem = () => {
    setWrong(false)
    setDone(false)
    setPicks([])
    setAttempt((a) => a + 1)
  }

  // puzzles (and single walk moves): any miss marks the item; it is still solved before going on
  // eslint-disable-next-line react-hooks/exhaustive-deps -- a fresh line per item and per attempt
  const line = useMemo(() => (step?.kind === 'puzzle' ? { ...step } : null), [step, attempt])
  // drills accept any move the engine rates as good as the intended one (within 50cp of its
  // best): following the lesson's principle with a different-but-sound move is right, not wrong
  const judgeAlternative = useCallback(async (fen: string, uci: string) => {
    try {
      const toCp = (line: { score: { cp?: number; mate?: number } }) =>
        line.score.mate !== undefined ? Math.sign(line.score.mate) * (100000 - Math.abs(line.score.mate) * 100) : (line.score.cp ?? 0)
      const within = async <T,>(promise: Promise<T>): Promise<T> =>
        Promise.race([promise, new Promise<never>((_, reject) => setTimeout(() => reject(new Error('engine timeout')), 20000))])
      const engine = sharedEngine()
      const root = await within(engine.search(fen, { depth: 14, multipv: 5 }))
      if (!root.lines[0]) return false
      const best = toCp(root.lines[0])
      const mine = root.lines.find((l) => l.pv[0] === uci)
      if (mine) return Math.abs(toCp(mine) - best) <= 50
      // outside the top lines (a sound principle move can rank below fifth): score the move
      // itself — the position after it, still White-to-move POV like the root search
      const board = new Chess(fen)
      const played = board.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), ...(uci[4] ? { promotion: uci[4] } : {}) })
      if (!played) return false
      if (board.isCheckmate()) return true
      if (board.isStalemate()) return Math.abs(best) <= 50
      const after = await within(engine.search(board.fen(), { depth: 13, multipv: 1 }))
      if (!after.lines[0]) return false
      return Math.abs(toCp(after.lines[0]) - best) <= 50
    } catch {
      return false
    }
  }, [])
  const pz = usePuzzle(line, { setupMove: false, xp: kind !== 'exam', onMiss: () => setWrong(true), onDone: () => setDone(true), showAnswerOnMiss: kind !== 'exam', acceptAlternative: kind === 'exam' ? undefined : judgeAlternative })
  // whole walks (exams): one run, scored — a miss draws the right move, the line goes on
  const walkStep = step?.kind === 'walk' ? step : null
  const wk = useWalk(walkStep, attempt, { onMiss: () => setWrong(true), onDone: () => setDone(true) }, false)

  const answerQuiz = (i: number) => {
    if (!step || step.kind !== 'quiz' || done || picks.includes(i)) return
    setPicks((p) => [...p, i])
    if (i === step.answer) {
      play('correct')
      setDone(true)
    } else {
      // wrong stays wrong: the option is struck out and the right one must still be found
      play('wrong')
      setWrong(true)
    }
  }

  // exam quiz hint: strike one wrong option — costs the first-try point, like a wrong pick
  const hintQuiz = () => {
    if (!step || step.kind !== 'quiz' || done) return
    const wrongIdx = step.options.findIndex((_, i) => i !== step.answer && !picks.includes(i))
    if (wrongIdx < 0) return
    setPicks((p) => [...p, wrongIdx])
    setWrong(true)
  }

  const finish = async (results: Map<string, Outcome>) => {
    const streak = await touchStreak()
    const right = [...results.values()].filter((r) => r.rightFirstTime).length
    let best: number | undefined
    if (kind === 'exam' && system) {
      const score = results.size ? right / results.size : 0
      best = Math.max(score, await kvGet<number>(examKey(system.id), 0))
      await kvSet(examKey(system.id), best)
    }
    // a finished round has made every one of the lesson's mistakes right
    if (kind === 'lesson' && lesson) await kvSet(`lessonMistakes:${lesson.id}`, [])
    play('correct')
    setSummary({ right, asked: results.size, streak: streak.count, best })
  }

  const next = () => {
    if (!queue || !item) return
    const key = itemKey(item)
    if (!outcomes.current.has(key)) {
      outcomes.current.set(key, { item, rightFirstTime: !wrong })
      // persist each first answer as it happens: leaving mid-session keeps the reviews done
      void gradeItem(item, !wrong)
    }
    const rest = queue.slice(1)
    // each item is asked once: a miss still has to be put right on the board to move on, and the
    // spaced schedule brings it back tomorrow — never again in this same round
    if (!rest.length) {
      setQueue([])
      void finish(outcomes.current)
      return
    }
    setQueue(rest)
    resetItem()
  }

  // every answered item moves on by itself — no Next to press; a reason gets time to be read
  // right first time moves straight on; the reason is held up to read only after a miss
  const whyPath = item?.drill
    ? item.drill.ply === undefined
      ? `lessons.${item.drill.origin}.why.${item.drill.src}`
      : `lessons.${item.drill.origin}.notes.${item.drill.src}.${item.drill.ply}`
    : item?.fen
      ? `lessons.${item.lessonId}.notes.${item.src}.${item.ply}`
      : item
        ? `lessons.${item.lessonId}.why.${item.src}`
        : ''

  const title =
    kind === 'lesson' && lesson
      ? `${t('practice.round')} · ${localize(lesson.title, lang, `lessons.${lesson.id}.title`)}`
      : kind === 'exam' && system
        ? `${t('practice.exam')} · ${localize(system.name, lang, `systems.${system.id}.name`)}`
        : t('practice.review')

  const board = step?.kind === 'walk' ? { fen: wk.fen, lastMove: wk.lastMove, highlights: wk.highlights } : step?.kind === 'puzzle' ? pz : { fen: step?.fen ?? '', lastMove: null, highlights: undefined }
  const orientation = step?.kind === 'walk' ? step.side : step?.kind === 'puzzle' ? fenTurn(step.fen) : step ? lessonViewOf(itemLesson, fenTurn(step.fen)) : 'w'
  const movable = done ? 'none' : step?.kind === 'walk' ? (wk.phase === 'user' ? step.side : 'none') : step?.kind === 'puzzle' && pz.status === 'playing' ? fenTurn(step.fen) : 'none'
  const shapes: DrawShape[] | undefined = step?.kind === 'walk' ? wk.shapes : step?.kind === 'puzzle' && pz.frozen ? [uciArrow(pz.frozen.wrong, 'red')] : step?.kind === 'puzzle' && pz.shown ? [uciArrow(pz.shown.from + pz.shown.to, 'green')] : undefined
  const onMove = (from: string, to: string, promotion?: string) => (step?.kind === 'walk' ? wk.onMove(from, to, promotion) : pz.onMove(from, to, promotion))
  const left = queue?.length ?? 0
  const progress = total ? Math.min(1, (outcomes.current.size + (done ? 1 : 0)) / total) : 0

  // Cmd/Ctrl+Z takes back a frozen mistake
  useUndoRedoInput(
    () => pz.frozen && pz.undoFrozen(),
    () => undefined,
  )
  const boxedHighlights = useMemo(() => {
    const aids = board.fen ? teachingSquares(board.fen) : null
    if (!aids) return board.highlights
    const out = new Map(board.highlights)
    for (const [sq, cls] of aids) out.set(sq, out.get(sq) ? `${out.get(sq)} ${cls}` : cls)
    return out
  }, [board.highlights, board.fen])

  if ((kind === 'lesson' && !lesson) || (kind === 'exam' && !system))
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

  const textKey = item ? `lessons.${item.lessonId}` : ''
  const prompt = !step || !item
    ? ''
    : item.drill
      ? t('practice.similar')
      : item.fen
        ? t('practice.findMove')
        : item.whole
          ? t('practice.playLine')
          : localize(step.text, lang, `${textKey}.steps.${item.src}`)
  const why =
    step && item && (step.kind === 'puzzle' || step.kind === 'quiz') && step.why ? localize(step.why, lang, whyPath) : null

  const nextLesson = lesson ? nextLessonAfter(lesson) : undefined
  // a walk position: the opponent's move that led here, and their idea — the line from both chairs
  const walkSrc = item?.fen ? LESSON_BY_ID.get(item.lessonId)?.steps[item.src] : undefined
  const itemSide = walkSrc?.kind === 'walk' ? walkSrc.side : 'w'
  const theirIdea =
    item?.fen && walkSrc?.kind === 'walk' && item.ply !== undefined && walkSrc.theirNotes?.[item.ply - 1]
      ? localize(walkSrc.theirNotes[item.ply - 1], lang, `lessons.${item.lessonId}.theirNotes.${item.src}.${item.ply - 1}`)
      : null

  return (
    <BoardLayout
      board={
        <Board
          key={`${item ? itemKey(item) : 'none'}-${attempt}`}
          fen={board.fen || 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'}
          orientation={orientation}
          lastMove={board.lastMove}
          highlights={boxedHighlights}
          shapes={shapes}
          movable={summary ? 'none' : movable}
          premoves
          onMove={onMove}
        />
      }
      side={
        <Panel className="overflow-hidden" data-testid="practice">
          <div className="flex items-center gap-2 border-b border-line p-4">
            <Link to="/lessons" className="btn btn-ghost -ml-2 min-h-11 shrink-0 px-2" aria-label={t('lessons.toList')} title={t('lessons.toList')}>
              <CaretLeft size={22} weight="bold" />
            </Link>
            {kind === 'exam' ? <Trophy size={22} weight="fill" className="shrink-0 text-warn" /> : <Brain size={22} weight="fill" className="shrink-0 text-accent" />}
            <h1 className="min-w-0 flex-1 text-lg font-extrabold leading-tight">{title}</h1>
            {/* an answered item's Next sits here, under the board on a phone */}
            {done && !summary && <CompactNext onClick={next} testId="practice-next" />}
          </div>
          <div className="px-4 pt-3">
            <div className="h-2 overflow-hidden rounded-full bg-raise">
              <div className="h-full rounded-full bg-accent transition-all duration-300" style={{ width: `${(summary ? 1 : progress) * 100}%` }} />
            </div>
            {!summary && queue && (
              <p className="tabular mt-1 text-xs font-bold text-fg-3" data-testid="practice-left" data-item={item ? `${itemKey(item)}#${attempt}` : ''}>
                {t('practice.left', { count: left })}
              </p>
            )}
          </div>

          <div className="p-4">
            {queue === null && <p className="text-fg-3">{t('common.loading')}</p>}
            {queue && !queue.length && !summary && total === 0 && <p className="text-fg-2" data-testid="practice-empty">{t('practice.nothingDue')}</p>}

            {summary && (
              <div className="pop text-center" data-testid="practice-summary">
                <CheckCircle size={44} weight="fill" className="mx-auto text-accent" />
                <p className="mt-2 text-xl font-extrabold">{kind === 'exam' ? t('practice.examDone') : t('practice.done')}</p>
                <p className="tabular mt-1 text-fg-2">{t('practice.firstTry', { right: summary.right, asked: summary.asked })}</p>
                {kind === 'exam' && (
                  <p className={`mt-2 text-lg font-extrabold ${summary.asked && summary.right / summary.asked >= EXAM_PASS ? 'text-success-strong' : 'text-danger'}`} data-testid="exam-verdict">
                    {summary.asked && summary.right / summary.asked >= EXAM_PASS ? t('practice.passed') : t('practice.notYet', { pass: Math.round(EXAM_PASS * 100) })}
                  </p>
                )}
                <p className="mt-2 flex items-center justify-center gap-1 font-bold text-orange-500">
                  <Fire size={20} weight="fill" /> {t('practice.streak', { count: summary.streak })}
                </p>
                <p className="mt-1 text-sm text-fg-3">{t('practice.comesBack')}</p>
                <div className="mt-4 grid gap-2">
                  {kind === 'lesson' && nextLesson && (
                    <button className="btn btn-primary btn-lg" onClick={() => nav(`/lessons/${nextLesson.id}`)}>
                      {t('lessons.nextLesson')} <ArrowRight size={20} weight="bold" />
                    </button>
                  )}
                  {kind === 'lesson' && lesson?.system && hasDrill(lesson.system) && (
                    <button className="btn btn-lg" onClick={() => nav(`/openings/trainer/${lesson.side}?system=${lesson.system}&part=full`)}>
                      {t('lessons.drill.cta')}
                    </button>
                  )}
                  {kind === 'lesson' && lesson?.system && (
                    <button className="btn" onClick={() => nav(`/practice/exam/${lesson.system}`)}>
                      <Trophy size={18} weight="bold" /> {t('practice.takeExam')}
                    </button>
                  )}
                  <button className={`btn ${kind === 'exam' ? 'btn-primary btn-lg' : ''}`} onClick={again} data-testid="practice-again">
                    <Repeat size={18} weight="bold" /> {kind === 'exam' ? t('practice.retake') : t('practice.again2')}
                  </button>
                  <button className="btn" onClick={() => nav('/lessons')}>
                    {t('lessons.title')}
                  </button>
                </div>
              </div>
            )}

            {!summary && step && item && (
              <>
                {itemLesson && <p className="mb-1 text-xs font-bold uppercase tracking-wide text-fg-3">{localize(itemLesson.title, lang, `lessons.${itemLesson.id}.title`)}</p>}
                {step.kind === 'quiz' && (
                  <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-warn/20 px-2.5 py-1 text-xs font-extrabold uppercase tracking-wide text-fg">
                    <Question size={16} weight="bold" /> {t('lessons.question')}
                  </span>
                )}
                {board.fen && !done && (
                  <div className="mb-2 flex items-center">
                    <TurnBadge fen={board.fen} />
                    {pz.frozen && step.kind === 'puzzle' && (
                      <span className="pop ml-auto flex items-center gap-2.5">
                        <button className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent text-white shadow-sm transition-transform active:scale-95" onClick={() => pz.undoFrozen()} data-testid="frozen-undo" aria-label={t('lessons.frozen.undo')}>
                          <ArrowUUpLeft size={20} weight="bold" />
                        </button>
                        <button
                          className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-line bg-panel-2 text-fg transition-transform active:scale-95"
                          onClick={() => {
                            pz.undoFrozen()
                            pz.show()
                          }}
                          data-testid="frozen-show"
                          aria-label={t('practice.showMe')}
                        >
                          <MagnifyingGlass size={20} weight="bold" />
                        </button>
                      </span>
                    )}
                    {!pz.frozen && step.kind === 'puzzle' && kind !== 'exam' && pz.status === 'playing' && !pz.shown && (
                      <span className="pop ml-auto flex items-center gap-2.5 lg:hidden">
                        <button className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-line bg-panel-2 text-fg transition-transform active:scale-95" onClick={() => pz.show()} data-testid="show-me-top" aria-label={t('practice.showMe')}>
                          <MagnifyingGlass size={20} weight="bold" />
                        </button>
                      </span>
                    )}
                  </div>
                )}
                <p className="text-lg font-bold">
                  <GlossaryText text={prompt} />
                </p>
                  {done && why && (
                    <div className="pop mt-2 rounded-xl border border-accent/50 bg-panel-2 px-3.5 py-2.5" data-testid="practice-why">
                      <p className="text-ui font-semibold leading-snug text-fg">
                        <GlossaryText text={why} />
                      </p>
                                        <AnalysePanel fen={step.kind === 'puzzle' ? step.fen : ''} userUci={step.kind === 'puzzle' ? step.moves[0] : undefined} mode="solution" />
                  </div>
                  )}
                  {pz.frozen && step.kind === 'puzzle' && (
                    <div className="pop mt-2 rounded-xl border-2 border-danger/60 bg-danger/10 px-3.5 py-3" data-testid="frozen-mistake">
                      <p className="text-base font-extrabold text-danger">{t('lessons.frozen.title')}</p>
                      {why && (
                        <p className="mt-1 text-ui font-semibold leading-snug text-fg">
                          <GlossaryText text={why} />
                        </p>
                      )}
                                        <AnalysePanel fen={step.fen} userUci={pz.frozen.wrong} mode="yours" />
                  </div>
                  )}
                {theirIdea && (
                  <div className="mt-2 rounded-xl border border-warn/60 bg-warn/10 px-3 py-2" data-testid="practice-their-idea">
                    <p className="text-xs font-extrabold uppercase tracking-wide text-fg-3">{t(itemSide === 'w' ? 'lessons.walk.theirIdeaBlack' : 'lessons.walk.theirIdeaWhite')}</p>
                    <p className="text-sm font-semibold leading-snug text-fg">
                      <GlossaryText text={theirIdea} />
                    </p>
                  </div>
                )}
                {methodLesson && methodText && kind !== 'exam' && <MethodCard text={localize(methodText, lang, methodKey)} />}
                {step.kind === 'walk' && (
                  <p className="tabular mt-1 text-xs font-bold text-fg-3">{t('lessons.walk.progress', { done: wk.progress.done, total: wk.progress.total })}</p>
                )}
                {step.kind === 'quiz' && (
                  <div className="mt-3 grid gap-2" data-testid="quiz-options">
                    {shuffled(localizeList({ en: step.options.map((o) => o.en), es: step.options.map((o) => o.es) }, lang, `${textKey}.options.${item.src}`), `${itemKey(item)}|${attempt}`).map(([label, i], pos) => {
                      const struck = picks.includes(i) && i !== step.answer
                      const right = done && i === step.answer
                      const tone = right ? 'border-success-strong bg-success-strong/15' : struck ? 'border-danger bg-danger/10 opacity-70' : 'border-line bg-panel-2 hover:bg-raise'
                      return (
                        <button key={i} className={`flex items-center gap-3 rounded-ui-lg border-2 px-3 py-2.5 text-left text-ui font-semibold ${tone}`} onClick={() => answerQuiz(i)} disabled={done || struck}>
                          <span className="tabular grid h-8 w-8 shrink-0 place-items-center rounded-full bg-raise-2 text-base font-extrabold">{pos + 1}</span>
                          <span className="min-w-0">{label}</span>
                        </button>
                      )
                    })}
                  </div>
                )}
                <div className="mt-3 min-h-10">
                  {wrong && !done && !pz.frozen && <TrainerStatus size="sm" tone="wrong" title={t('practice.again')} />}
                  {step.kind === 'puzzle' && !done && !pz.frozen && kind !== 'exam' && <ShowMe buttonClassName="max-lg:hidden" shown={pz.shown} logic={why} onShow={pz.status === 'playing' ? pz.show : undefined} />}
                  {/* the exam hides the method and the answer, but a stuck learner still gets a hint: first the piece, then the move — either rung costs the first-try point, like a miss */}
                  {kind === 'exam' && step.kind === 'puzzle' && !done && !pz.frozen && (pz.shown ? <ShowMe shown={pz.shown} logic={why} /> : (
                    <button className="btn mt-2 min-h-11 w-full justify-start gap-2 text-sm font-bold" onClick={() => pz.hintOrShow()} disabled={pz.status !== 'playing'} data-testid="exam-hint">
                      <Lightbulb size={18} weight="bold" className="text-warn" /> {t('puzzles.hint')}
                    </button>
                  ))}
                  {kind === 'exam' && step.kind === 'walk' && !done && wk.phase === 'user' && wk.hintLevel < 2 && (
                    <button className="btn mt-2 min-h-11 w-full justify-start gap-2 text-sm font-bold" onClick={wk.hint} data-testid="exam-hint">
                      <Lightbulb size={18} weight="bold" className="text-warn" /> {t('puzzles.hint')}
                    </button>
                  )}
                  {kind === 'exam' && step.kind === 'quiz' && !done && step.options.some((_, i) => i !== step.answer && !picks.includes(i)) && (
                    <button className="btn mt-2 min-h-11 w-full justify-start gap-2 text-sm font-bold" onClick={hintQuiz} data-testid="exam-hint">
                      <Lightbulb size={18} weight="bold" className="text-warn" /> {t('puzzles.hint')}
                    </button>
                  )}
                  {done && <TrainerStatus size="sm" tone={wrong ? 'wrong' : 'right'} title={wrong ? t('practice.comesAgain') : t('lessons.quizRight')} />}
                  {done && <XpGainChip gain={pz.gain} />}
                </div>
              </>
            )}
          </div>
        </Panel>
      }
    />
  )
}
