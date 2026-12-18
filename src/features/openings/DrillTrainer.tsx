import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Book, Brain, CaretDown, CaretLeft, Fire, Lightning, Repeat, Trophy } from '@phosphor-icons/react'
import { Board } from '../../board/Board'
import { BoardLayout } from '../../board/BoardLayout'
import { CoinDrop, Panel } from '../../ui/kit'
import { useDrill } from './useDrill'
import { whyMove, whyText } from './whyMove'
import { levelProgress } from '../xp'
import { LevelChip } from '../LevelChip'
import { packTheory } from './theory'
import { packNote, packAtPosition } from './starterPacks'
import { accuracyByPosition } from './accuracy'
import { measureDeviation } from './evalCache'
import { localize, localizeList } from '../../i18n/content'
import type { Lang } from '../../settings'
import { xpTotal } from '../xp'
import { latestOpening } from './openingsData'
import { Lightbulb } from '@phosphor-icons/react'
import { sessionTarget } from './drill'
import { db, type RepertoireRow } from '../../db/db'
import { uciArrow } from '../../board/shapes'
import type { DrawShape } from '@lichess-org/chessground/draw'
import { SYSTEMS } from '../lessons/systems'
import { SPLIT, addMiss, clearMiss, countRep, loadMisses, markDrillDone, systemCards, type DrillPart } from '../lessons/systems/drill'
import { systemNote, whatFollows } from '../lessons/systems/notes'
import { BoardNote } from '../../board/BoardNote'
import { BoardNotesSwitch } from '../../board/BoardNotesSwitch'
import { LogicTrain, moveLabel, type LogicStep } from '../../board/LogicTrain'
import { Chess } from 'chess.js'
import { useSettings } from '../../settings'
import { useUndoRedoInput } from '../../ui/useUndoRedoInput'
import { TurnBadge } from '../../board/TurnBadge'
import { GlossaryText } from '../glossary/GlossaryText'
import { useVariationCoach, VariationCoach, resetVariationSeen } from '../lessons/VariationCoach'
import { pickSystem } from '../lessons/systems/variations/tree'

/** XP gains float up next to the counter and fade — every correct move pays visibly. */
function XpPops({ pops }: { pops: { id: number; amount: number }[] }) {
  return (
    <span className="pointer-events-none relative inline-block">
      {pops.map((p) => (
        <span key={p.id} className="xp-pop absolute -top-1 left-0 text-sm font-extrabold text-accent">
          +{p.amount}
          <CoinDrop silent />
        </span>
      ))}
    </span>
  )
}

/**
 * The plan is always in view while drilling pack lines: the final goal answers "why are we playing
 * this way" before any single move does. Collapsible because it becomes noise once learned — but
 * it starts open every session, exactly like a coach repeating the idea at the start of class.
 */
function PlanPanel({ fen }: { fen: string }) {
  const { t, i18n } = useTranslation()
  const [open, setOpen] = useState(true)
  const theory = useMemo(() => {
    const packId = packAtPosition(fen)
    return packId ? packTheory(packId) : null
  }, [fen])
  if (!theory) return null
  const lang = i18n.language as Lang
  return (
    <div className="border-b border-line" data-testid="plan-panel">
      <button className="flex w-full items-center gap-2 px-4 py-2 text-left" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <Book size={17} weight="fill" className="shrink-0 text-accent" />
        <span className="text-sm font-bold">{t('openings.drill.thePlan')}</span>
        <CaretDown size={15} weight="bold" className={`ml-auto transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="px-4 pb-3 text-sm leading-relaxed text-fg-2">
          <p>{localize(theory.goal, lang, `theory.${packAtPosition(fen)}.goal`)}</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-fg-3">
            {localizeList(theory.plans, lang, `theory.${packAtPosition(fen)}.plans`).slice(0, 3).map((plan, i) => (
              <li key={i}>{plan}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

/**
 * Teach before the move, test after it — Dr. Wolf's order. While a card is young (fresh, or
 * lapsed back to zero reps by a miss) its authored note is visible during the decision, so the
 * first exposures are teaching, not testing. Once the card is trained the note moves behind the
 * move and becomes reinforcement in WhyLine.
 */
/** The written note for a move: the system's own lesson note in a system drill, else a starter-pack note. */
function noteFor(system: string | null, fen: string, uci: string) {
  return (system ? systemNote(system, fen, uci) : null) ?? packNote(fen, uci)
}

function PreMoveTeaching({ fen, uci, system }: { fen: string; uci: string; system: string | null }) {
  const { i18n } = useTranslation()
  const note = useMemo(() => noteFor(system, fen, uci), [fen, uci, system])
  if (!note) return null
  return (
    <div className="pop mt-2 flex items-start gap-2 rounded-xl border border-accent/40 bg-accent/5 p-3 text-base lg:text-lg" data-testid="pre-move-teaching">
      <Book size={20} weight="fill" className="mt-1 shrink-0 text-accent" />
      <p className="leading-snug text-fg">
        <GlossaryText text={localize(note, i18n.language as Lang, note.path)} />
      </p>
    </div>
  )
}

function WhyLine({ fenBefore, uci, system }: { fenBefore: string; uci: string; system: string | null }) {
  const { t, i18n } = useTranslation()
  // authored teaching notes win over mechanistic explanations: a human wrote them for this exact move
  const note = useMemo(() => noteFor(system, fenBefore, uci), [fenBefore, uci, system])
  const reasons = useMemo(() => whyMove(fenBefore, uci), [fenBefore, uci])
  return (
    <div className="pop mt-3 flex items-start gap-2 rounded-xl bg-accent/10 p-3 text-base lg:text-lg" data-testid="why-line">
      <Lightbulb size={20} weight="fill" className="mt-1 shrink-0 text-accent" />
      <p className="font-semibold leading-snug text-fg">
        <GlossaryText text={note ? localize(note, i18n.language as Lang, note.path) : reasons.map((w) => whyText(w, t)).join(' ')} />
      </p>
    </div>
  )
}

/**
 * What comes next in the system's line from here — "we play this because this may follow": the
 * next moves as on a score sheet, and the reason for your next one.
 */
function WhatFollows({ system, fen }: { system: string; fen: string }) {
  const { t, i18n } = useTranslation()
  const ahead = useMemo(() => whatFollows(system, fen), [system, fen])
  if (!ahead) return null
  return (
    <div className="pop mt-1.5 rounded-xl border border-line bg-panel-2 p-3 text-sm lg:text-base" data-testid="what-follows">
      <p className="text-xs font-extrabold uppercase tracking-wide text-fg-3">{t('openings.drill.whatFollows')}</p>
      <p className="tabular mt-0.5 font-mono text-base font-bold text-fg lg:text-lg">{ahead.moves}</p>
      {ahead.next && (
        <p className="mt-0.5 leading-snug text-fg">
          <GlossaryText text={localize(ahead.next, i18n.language as Lang, ahead.next.path)} />
        </p>
      )}
    </div>
  )
}

/**
 * The engine verdict on the opponent's move, framed as the student's next question: a measurable
 * concession means the right reply is worth more than any memorized line. Silent when the cached
 * evals do not cover the position or the move is fine — never a verdict the data cannot back.
 */
function DeviationVerdict({ fenBefore, uci }: { fenBefore: string; uci: string }) {
  const { t } = useTranslation()
  const deviation = useMemo(() => measureDeviation(fenBefore, uci), [fenBefore, uci])
  if (!deviation || deviation.evalDrop < 80) return null
  const mistake = deviation.evalDrop >= 150
  return (
    <p className="pop mt-1.5 flex items-center gap-1.5 text-xs font-bold text-warn" data-testid="deviation-verdict">
      <Lightning size={14} weight="fill" className="shrink-0" />
      {t(mistake ? 'openings.drill.oppMistake' : 'openings.drill.oppConcession')}
    </p>
  )
}

export default function DrillTrainer() {
  const { color = 'w' } = useParams()
  const [params] = useSearchParams()
  // a system drill: only that system's lesson lines, in one of two halves or whole
  const system = params.get('system')
  const part = (params.get('part') ?? 'full') as DrillPart
  const systemInfo = system ? SYSTEMS.find((s) => s.id === system) : undefined
  const side = systemInfo?.side ?? (color === 'b' ? 'b' : 'w')
  const { t } = useTranslation()
  const lang = useSettings((s) => s.lang)
  const [replay, setReplay] = useState<string[][] | null>(null)
  // one snapshot per session: grading writes rows on every answer, and a live query would
  // rebuild the tree and restart the walk each time
  const [cards, setCards] = useState<RepertoireRow[] | null>(null)
  useEffect(() => {
    setCards(null)
    let live = true
    if (system) {
      void Promise.all([systemCards(system), loadMisses(system)]).then(([{ cards }, misses]) => {
        if (!live) return
        setReplay(misses)
        setCards(cards)
      })
      return () => {
        live = false
      }
    }
    void db.repertoire
      .where('color')
      .equals(side)
      .filter((r) => !r.deleted && !r.inactive)
      .toArray()
      .then((rows) => {
        if (live) setCards(rows)
      })
    return () => {
      live = false
    }
  }, [side, system])
  const drill = useDrill(
    cards ?? null,
    side,
    useMemo(() => (cards?.length ? sessionTarget(cards.length) : 3), [cards]),
    system
      ? {
          endPly: part === '1' ? SPLIT : undefined,
          startPly: part === '2' ? SPLIT : undefined,
          onlyReplay: part === 'mistakes',
          replay: replay ?? [],
          onMissPath: (path) => void addMiss(system, path),
          onReplayCleared: (path) => void clearMiss(system, path),
          onAnswer: (card, correct) => void countRep(system, card, correct),
        }
      : undefined,
  )
  const [openingName, setOpeningName] = useState<string | null>(null)
  const [hintFor, setHintFor] = useState<string | null>(null)
  const [hintArrowFor, setHintArrowFor] = useState<string | null>(null)
  const [lifetimeXp, setLifetimeXp] = useState(0)
  const sessionStartXp = useRef<number | null>(null)
  useEffect(() => {
    void xpTotal().then((xp) => {
      if (sessionStartXp.current === null) sessionStartXp.current = xp
      setLifetimeXp(xp)
    })
  }, [drill.score.xp])
  const [lifetimeAccuracy, setLifetimeAccuracy] = useState<number | null>(null)
  // a finished system session is recorded so its Learn chip can show completed
  useEffect(() => {
    if (system && drill.phase === 'session-done') void markDrillDone(system, part)
  }, [system, part, drill.phase])
  useEffect(() => {
    if (drill.phase !== 'session-done') return
    void db.drillAttempts.toArray().then((rows) => {
      const { total } = accuracyByPosition(rows)
      if (total.rate !== undefined) setLifetimeAccuracy(total.rate)
    })
  }, [drill.phase])
  useEffect(() => {
    let live = true
    void latestOpening(drill.walkFens).then((o) => {
      if (live) setOpeningName(o?.name ?? null)
    })
    return () => {
      live = false
    }
  }, [drill.walkFens])

  // Cmd/Ctrl+Z takes back a frozen mistake
  useUndoRedoInput(
    () => drill.frozen && drill.undoMiss(),
    () => undefined,
  )
  // the variation coach watches the same positions the drill walks; in a repertoire drill it
  // recognizes the system from the learner's own moves
  const coachSystem = system ?? pickSystem(drill.walkFens, side)
  const vc = useVariationCoach(coachSystem, drill.walkFens)
  const shapes: DrawShape[] | undefined = useMemo(() => {
    const own: DrawShape[] = []
    if (drill.correctArrow && drill.phase === 'missed') {
      own.push(uciArrow(drill.correctArrow, 'green'))
      if (drill.frozen) own.push(uciArrow(drill.frozen.wrong, 'red'))
    }
    // second hint press: the armed move drawn whole — arrow to its destination square
    if (hintArrowFor && drill.armed?.uci === hintArrowFor) own.push(uciArrow(hintArrowFor, 'green'))
    // an empty array, never undefined: chessground only wipes drawn shapes when it is told to
    return [...own, ...(vc?.shapes ?? [])]
  }, [drill.correctArrow, drill.phase, drill.frozen, vc?.shapes, hintArrowFor, drill.armed?.uci])

  // a miss inside a variation brings its teaching back next time
  useEffect(() => {
    if (!drill.frozen || !coachSystem || !vc?.node) return
    void resetVariationSeen(coachSystem, vc.node.id)
  }, [drill.frozen, coachSystem, vc?.node])

  // undoing or restarting from deep in the panel must bring the board back into view: the
  // learner clicked a button far below it, and the move they owe is up there
  const scrollToBoard = () => {
    setTimeout(() => document.querySelector('cg-board')?.scrollIntoView({ block: 'start' }), 60)
  }
  const undoAndScroll = () => {
    drill.undoMiss()
    scrollToBoard()
  }
  const retryAndScroll = () => {
    drill.retryWalk()
    scrollToBoard()
  }

  // the written note of the move just played floats beside it — theirs after their reply, yours after yours
  const boardNote = useMemo(() => {
    const to = drill.lastMove?.[1]
    if (!to) return null
    const pick = (m: { fenBefore: string; uci: string } | null, tone: 'mine' | 'theirs') => {
      if (!m || m.uci.slice(2, 4) !== to) return null
      const n = noteFor(system, m.fenBefore, m.uci)
      return n ? { square: to, text: localize(n, lang as Lang, n.path), tone } : null
    }
    return pick(drill.lastOpponent, 'theirs') ?? pick(drill.lastCorrect, 'mine')
  }, [drill.lastMove, drill.lastOpponent, drill.lastCorrect, system, lang])
  // the logic train of this walk: every move played with its reason, yours and theirs, from move one
  const [train, setTrain] = useState<LogicStep[]>([])
  const walkStart = drill.walkFens.length <= 1
  useEffect(() => {
    if (walkStart) setTrain([])
  }, [walkStart])
  const addToTrain = (m: { fenBefore: string; uci: string } | null, tone: 'mine' | 'theirs') => {
    if (!m) return
    const key = `${m.fenBefore}|${m.uci}`
    let san: string
    try {
      san = new Chess(m.fenBefore).move({ from: m.uci.slice(0, 2), to: m.uci.slice(2, 4), promotion: m.uci[4] }).san
    } catch {
      return
    }
    const note = noteFor(system, m.fenBefore, m.uci)
    const text = note ? localize(note, lang as Lang, note.path) : whyMove(m.fenBefore, m.uci).map((w) => whyText(w, t)).join(' ')
    if (!text) return
    setTrain((cur) => (cur.some((x) => x.key === key) ? cur : [...cur, { key, label: moveLabel(m.fenBefore, san), text, tone }]))
  }
  useEffect(() => addToTrain(drill.lastCorrect, 'mine'), [drill.lastCorrect]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => addToTrain(drill.lastOpponent, 'theirs'), [drill.lastOpponent]) // eslint-disable-line react-hooks/exhaustive-deps
  const canMove = drill.phase === 'user'
  const { score } = drill
  const accuracy = score.corrects + score.misses ? Math.round((score.corrects / (score.corrects + score.misses)) * 100) : 100

  return (
    <BoardLayout
      board={
        <div className="relative">
          <Board
            premoves
            fen={drill.fen}
            orientation={side}
            lastMove={drill.lastMove}
            highlights={hintArrowFor && drill.armed?.uci === hintArrowFor ? new Map([...(drill.highlights ?? []), [drill.armed.uci.slice(0, 2), 'hint-from'], [drill.armed.uci.slice(2, 4), 'hint-to']]) : drill.highlights}
            shapes={shapes}
            movable={canMove ? side : 'none'}
            onMove={drill.onMove}
          />
          <BoardNote square={boardNote?.square ?? null} orientation={side} text={boardNote?.text ?? null} tone={boardNote?.tone} />
        </div>
      }
      side={
        <div data-drill-phase={drill.phase}>
        <Panel className="overflow-hidden">
          <div className="flex items-center gap-2 border-b border-line p-4">
            {system && (
              <Link to="/lessons" className="btn btn-ghost -ml-2 min-h-11 shrink-0 px-2" aria-label={t('lessons.toList')} title={t('lessons.toList')}>
                <CaretLeft size={22} weight="bold" />
              </Link>
            )}
            <Brain size={22} weight="fill" className="text-[var(--q-book)]" />
            <div className="min-w-0">
              <h1 className="text-lg font-extrabold leading-tight">
                {systemInfo ? localize(systemInfo.name, lang, `systems.${systemInfo.id}.name`) : (openingName ?? t('openings.drill.title'))}
              </h1>
              <p className="text-xs text-fg-3">
                {systemInfo ? t(`lessons.drill.part.${part}`) : openingName && t('openings.drill.title')}
              </p>
            </div>
            <span className="ml-auto"><LevelChip refreshKey={drill.score.xp} /></span>
            <span className="tabular flex items-center gap-1 text-sm font-bold text-accent">
              <Lightning size={16} weight="fill" /> {score.xp} XP
              <XpPops pops={drill.pops} />
            </span>
            {score.combo >= 2 && (
              <span className="tabular flex items-center gap-1 text-sm font-bold text-orange-500">
                <Fire size={16} weight="fill" /> ×{score.combo}
              </span>
            )}
          </div>

          {/* the Lotus bar: clean walks towards the session target, always visible */}
          <div className="border-b border-line px-4 py-3">
            <div className="h-2 overflow-hidden rounded-full bg-raise">
              <div
                className="h-full rounded-full bg-accent transition-all duration-200"
                style={{ width: `${Math.min(100, (score.cleanWalks / Math.max(1, drill.target ?? 3)) * 100)}%` }}
              />
            </div>
            <p className="tabular mt-1 text-xs text-fg-3">{t('openings.drill.walkProgress', { done: score.cleanWalks, target: drill.target })}</p>
            {drill.phase !== 'session-done' && drill.phase !== 'missed' && <TurnBadge fen={drill.fen} className="mt-2" />}
          </div>

          {/* the interactive prompt comes first: on mobile it must sit next to the board without
              scrolling — the plan panel hangs below, there when the student scrolls for it */}
          <div className="min-h-[120px] p-4">
            {vc && <VariationCoach coach={vc} side={side} />}
            {drill.phase === 'user' && (
              <div className="pop">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-lg font-bold">{t('openings.yourMove')}</p>
                  {drill.armed && (
                    <button className="btn btn-ghost flex items-center gap-1 text-sm text-accent" onClick={() => (hintFor === drill.armed!.uci ? setHintArrowFor(drill.armed!.uci) : setHintFor(drill.armed!.uci))}>
                      <Lightbulb size={16} weight="bold" /> {t('openings.drill.hint')}
                    </button>
                  )}
                </div>
                <div className="mt-1.5">
                  <BoardNotesSwitch />
                </div>
                {drill.armed && hintFor === drill.armed.uci && <WhyLine fenBefore={drill.armed.fen} uci={drill.armed.uci} system={system} />}
                {drill.armed && drill.armed.reps < 2 && hintFor !== drill.armed.uci && !vc?.open && (
                  <PreMoveTeaching fen={drill.armed.fen} uci={drill.armed.uci} system={system} />
                )}
              </div>
            )}
            {drill.phase === 'missed' && drill.frozen && (
              <div className="pop rounded-xl border-2 border-danger/60 bg-danger/10 p-3" data-testid="frozen-mistake">
                <p className="text-base font-extrabold text-danger">{t('lessons.frozen.title')}</p>
                <div className="mt-2">
                  <WhyLine fenBefore={drill.frozen.fenBefore} uci={drill.frozen.correct} system={system} />
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button className="btn btn-primary min-h-11 flex-1 font-bold" onClick={undoAndScroll} data-testid="frozen-undo">
                    {t('lessons.frozen.undo')}
                  </button>
                  <button className="btn min-h-11 flex-1 font-bold" onClick={retryAndScroll} data-testid="frozen-retry">
                    <Repeat size={18} weight="bold" /> {t('openings.drill.restartWalk')}
                  </button>
                </div>
              </div>
            )}
            {drill.phase === 'walk-done' && (
              <div className="pop">
                <p className="text-lg font-extrabold text-accent">{t('openings.drill.walkDone')}</p>
              </div>
            )}
            {drill.lastOpponent && drill.phase !== 'session-done' && <DeviationVerdict fenBefore={drill.lastOpponent.fenBefore} uci={drill.lastOpponent.uci} />}
            {/* every reason of this walk, yours and theirs, from move one — the newest stands out */}
            <LogicTrain steps={train} />
            {system && drill.phase !== 'session-done' && drill.lastCorrect && !vc?.open && <WhatFollows system={system} fen={drill.fen} />}
            {drill.phase === 'session-done' && (
              <div className="pop">
                <p className="mb-3 flex items-center gap-2 text-lg font-extrabold text-accent">
                  <Trophy size={24} weight="fill" /> {t('openings.drill.sessionDone')}
                </p>
                {levelProgress(lifetimeXp).level > levelProgress(sessionStartXp.current ?? 0).level && (
                  <p className="pop mb-3 rounded-lg bg-accent/15 px-3 py-2 text-center text-base font-extrabold text-accent">
                    {t('common.levelUp', { level: levelProgress(lifetimeXp).level })}
                  </p>
                )}
                <dl className="tabular mb-4 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                  <dt className="text-fg-3">{t('openings.drill.sumXp')}</dt>
                  <dd className="text-right font-bold">{score.xp}</dd>
                  <dt className="text-fg-3">{t('openings.drill.sumAccuracy')}</dt>
                  <dd className="text-right font-bold">{accuracy}%</dd>
                  <dt className="text-fg-3">{t('openings.drill.sumCombo')}</dt>
                  <dd className="text-right font-bold">×{score.bestCombo}</dd>
                  {lifetimeAccuracy !== null && (
                    <>
                      <dt className="text-fg-3">{t('openings.drill.sumLifetime')}</dt>
                      <dd className="text-right font-bold text-accent">{Math.round(lifetimeAccuracy * 100)}%</dd>
                    </>
                  )}
                  <dt className="text-fg-3">{t('openings.drill.sumWalks')}</dt>
                  <dd className="text-right font-bold">{score.walks}</dd>
                </dl>
                {part === 'mistakes' ? (
                  <p className="pop mb-3 rounded-lg bg-accent/15 px-3 py-2 text-center font-extrabold text-accent">{t('lessons.drill.mistakesDone')}</p>
                ) : (
                  <button className="btn btn-primary btn-lg mb-2 w-full" onClick={drill.keepGoing}>
                    {t('openings.drill.keepGoing')}
                  </button>
                )}
                <Link to={system ? '/lessons' : '/openings'} className="btn w-full">
                  {t('common.back')}
                </Link>
              </div>
            )}
          </div>
          {/* a system drill's plan is its lessons; the repertoire plan panel would guess another opening */}
          {!system && <PlanPanel fen={drill.fen} />}

          {cards && !cards.length && (
            <div className="border-t border-line p-4">
              <p className="mb-3 text-sm text-fg-2">{t('openings.drill.empty')}</p>
              <Link to="/openings" className="btn btn-primary w-full">
                {t('openings.drill.openExplorer')}
              </Link>
            </div>
          )}
        </Panel>
        </div>
      }
    />
  )
}
