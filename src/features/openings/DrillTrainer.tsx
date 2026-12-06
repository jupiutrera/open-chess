import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Brain, Fire, Lightning, Repeat, Trophy } from '@phosphor-icons/react'
import { Board } from '../../board/Board'
import { BoardLayout } from '../../board/BoardLayout'
import { Panel } from '../../ui/kit'
import { useDrill } from './useDrill'
import { whyMove, type Why } from './whyMove'
import { levelProgress } from './xp'
import { packNote } from './starterPacks'
import { accuracyByPosition } from './accuracy'
import { localize } from '../../i18n/content'
import type { Lang } from '../../settings'
import { xpTotal } from './xp'
import { latestOpening } from './openingsData'
import { ROLE_BY_LETTER } from '../../chess/pieces'
import { Lightbulb } from '@phosphor-icons/react'
import { sessionTarget } from './drill'
import { db, type RepertoireRow } from '../../db/db'
import { uciArrow } from '../../board/shapes'
import type { DrawShape } from '@lichess-org/chessground/draw'

/** XP gains float up next to the counter and fade — every correct move pays visibly. */
function XpPops({ pops }: { pops: { id: number; amount: number }[] }) {
  return (
    <span className="pointer-events-none relative inline-block">
      {pops.map((p) => (
        <span key={p.id} className="xp-pop absolute -top-1 left-0 text-sm font-extrabold text-accent">
          +{p.amount}
        </span>
      ))}
    </span>
  )
}

/** The move just recalled, explained in principle language: the why at the exact moment it lands. */
function whyText(w: Why, t: ReturnType<typeof useTranslation>['t']): string {
  const piece = (p: keyof typeof ROLE_BY_LETTER) => t(`common.piece.${ROLE_BY_LETTER[p]}`)
  switch (w.key) {
    case 'castleKing':
      return t('openings.why.castleKing')
    case 'castleQueen':
      return t('openings.why.castleQueen')
    case 'capture':
      return t('openings.why.capture', { piece: piece(w.piece) })
    case 'fork':
      return t('openings.why.fork')
    case 'pin':
      return t('openings.why.pin', { piece: piece(w.pinned.piece) })
    case 'attacks':
      return t('openings.why.attacks', { piece: piece(w.piece) })
    case 'develops':
      return t('openings.why.develops', { piece: piece(w.piece) })
    case 'centerPawn':
      return t('openings.why.centerPawn')
    case 'fianchetto':
      return t('openings.why.fianchetto')
    case 'fightsCenter':
      return t('openings.why.fightsCenter')
    default:
      return t('openings.why.solidMove')
  }
}

function WhyLine({ fenBefore, uci }: { fenBefore: string; uci: string }) {
  const { t, i18n } = useTranslation()
  // authored teaching notes win over mechanistic explanations: a human wrote them for this exact move
  const note = useMemo(() => packNote(fenBefore, uci), [fenBefore, uci])
  const reasons = useMemo(() => whyMove(fenBefore, uci), [fenBefore, uci])
  return (
    <div className="pop mt-3 flex items-start gap-2 rounded-xl bg-accent/10 p-3 text-sm">
      <Lightbulb size={18} weight="fill" className="mt-0.5 shrink-0 text-accent" />
      <p className="text-fg-2">{note ? localize(note, i18n.language as Lang, note.path) : reasons.map((w) => whyText(w, t)).join(' ')}</p>
    </div>
  )
}

/**
 * What the opponent's reply just did, in one quiet line: understanding their move is half of
 * countering it — the user's own words. Shown while they think, never in the celebratory accent.
 */
function OpponentLine({ fenBefore, uci }: { fenBefore: string; uci: string }) {
  const { t } = useTranslation()
  const reasons = useMemo(() => whyMove(fenBefore, uci), [fenBefore, uci])
  if (!reasons.length) return null
  return <p className="mt-1.5 text-xs italic text-fg-3">{t('openings.drill.oppDid', { what: reasons.map((w) => whyText(w, t)).join(' ') })}</p>
}

export default function DrillTrainer() {
  const { color = 'w' } = useParams()
  const side = color === 'b' ? 'b' : 'w'
  const { t } = useTranslation()
  // one snapshot per session: grading writes rows on every answer, and a live query would
  // rebuild the tree and restart the walk each time
  const [cards, setCards] = useState<RepertoireRow[] | null>(null)
  useEffect(() => {
    setCards(null)
    let live = true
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
  }, [side])
  const drill = useDrill(cards ?? null, side, useMemo(() => (cards?.length ? sessionTarget(cards.length) : 3), [cards]))
  const [openingName, setOpeningName] = useState<string | null>(null)
  const [hintFor, setHintFor] = useState<string | null>(null)
  const [lifetimeXp, setLifetimeXp] = useState(0)
  const sessionStartXp = useRef<number | null>(null)
  useEffect(() => {
    void xpTotal().then((xp) => {
      if (sessionStartXp.current === null) sessionStartXp.current = xp
      setLifetimeXp(xp)
    })
  }, [drill.score.xp])
  const [lifetimeAccuracy, setLifetimeAccuracy] = useState<number | null>(null)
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

  const shapes: DrawShape[] | undefined = useMemo(() => {
    if (!drill.correctArrow || drill.phase !== 'missed') return undefined
    return [uciArrow(drill.correctArrow, 'green')]
  }, [drill.correctArrow, drill.phase])

  const canMove = drill.phase === 'user'
  const { score } = drill
  const accuracy = score.corrects + score.misses ? Math.round((score.corrects / (score.corrects + score.misses)) * 100) : 100

  return (
    <BoardLayout
      board={
        <Board
          fen={drill.fen}
          orientation={side}
          lastMove={drill.lastMove}
          highlights={drill.highlights}
          shapes={shapes}
          movable={canMove ? side : 'none'}
          onMove={drill.onMove}
        />
      }
      side={
        <div data-drill-phase={drill.phase}>
        <Panel className="overflow-hidden">
          <div className="flex items-center gap-2 border-b border-line p-4">
            <Brain size={22} weight="fill" className="text-[var(--q-book)]" />
            <div className="min-w-0">
              <h1 className="truncate text-lg font-extrabold">{openingName ?? t('openings.drill.title')}</h1>
              {openingName && <p className="text-xs text-fg-3">{t('openings.drill.title')}</p>}
            </div>
            <span className="ml-auto flex items-center gap-1 rounded-full bg-accent/15 px-2 py-0.5 text-xs font-extrabold text-accent" title={t('openings.drill.level', { level: levelProgress(lifetimeXp).level })}>
              Lv.{levelProgress(lifetimeXp).level}
            </span>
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
          </div>

          <div className="min-h-[120px] p-4">
            {drill.phase === 'user' && (
              <div className="pop">
                <div className="flex items-center gap-2">
                  <p className="text-lg font-bold">{t('openings.yourMove')}</p>
                  {drill.armed && hintFor !== drill.armed.uci && (
                    <button className="btn btn-ghost flex items-center gap-1 text-sm text-accent" onClick={() => setHintFor(drill.armed!.uci)}>
                      <Lightbulb size={16} weight="bold" /> {t('openings.drill.hint')}
                    </button>
                  )}
                </div>
                {drill.armed && hintFor === drill.armed.uci && <WhyLine fenBefore={drill.armed.fen} uci={drill.armed.uci} />}
              </div>
            )}
            {drill.phase === 'missed' && (
              <div className="pop rounded-xl bg-accent/10 p-3">
                <p className="flex items-center gap-2 font-bold text-accent">
                  <Repeat size={20} weight="bold" /> {t('openings.drill.repetition')}
                </p>
              </div>
            )}
            {drill.phase === 'walk-done' && (
              <div className="pop">
                <p className="text-lg font-extrabold text-accent">{t('openings.drill.walkDone')}</p>
              </div>
            )}
            {drill.lastCorrect && drill.phase !== 'session-done' && <WhyLine fenBefore={drill.lastCorrect.fenBefore} uci={drill.lastCorrect.uci} />}
            {drill.lastOpponent && drill.phase !== 'session-done' && <OpponentLine fenBefore={drill.lastOpponent.fenBefore} uci={drill.lastOpponent.uci} />}
            {drill.phase === 'session-done' && (
              <div className="pop">
                <p className="mb-3 flex items-center gap-2 text-lg font-extrabold text-accent">
                  <Trophy size={24} weight="fill" /> {t('openings.drill.sessionDone')}
                </p>
                {levelProgress(lifetimeXp).level > levelProgress(sessionStartXp.current ?? 0).level && (
                  <p className="pop mb-3 rounded-lg bg-accent/15 px-3 py-2 text-center text-base font-extrabold text-accent">
                    {t('openings.drill.levelUp', { level: levelProgress(lifetimeXp).level })}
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
                <button className="btn btn-primary btn-lg mb-2 w-full" onClick={drill.keepGoing}>
                  {t('openings.drill.keepGoing')}
                </button>
                <Link to="/openings" className="btn w-full">
                  {t('common.back')}
                </Link>
              </div>
            )}
          </div>

          {cards && !cards.length && (
            <div className="border-t border-line p-4">
              <p className="mb-3 text-sm text-fg-2">{t('openings.drill.empty')}</p>
              <Link to="/openings" className="btn btn-primary w-full">
              </Link>
            </div>
          )}
        </Panel>
        </div>
      }
    />
  )
}
