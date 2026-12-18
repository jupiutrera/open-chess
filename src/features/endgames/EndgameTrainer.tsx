import { useMemo } from 'react'
import { teachingSquares } from '../lessons/visualAids'
import { TurnBadge } from '../../board/TurnBadge'
import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Crown, Fire, Lightning, Lightbulb, ArrowCounterClockwise, ArrowLeft, ArrowUUpLeft, ArrowUUpRight, Repeat, GraduationCap, CaretRight, X } from '@phosphor-icons/react'
import { Board } from '../../board/Board'
import { BoardLayout } from '../../board/BoardLayout'
import { CoinDrop, Panel } from '../../ui/kit'
import { NotFound } from '../../ui/NotFound'
import { ActionGrid } from '../puzzles/PuzzleBoard'
import { uciArrow } from '../../board/shapes'
import { TrainerStatus } from '../puzzles/TrainerStatus'
import { PATTERN_BY_ID, userRole, type EndgamePattern } from './patterns'
import { useEndgameDrill, type XpPop } from './useEndgameDrill'
import { endgameRowId } from './schedule'
import { LevelChip } from '../LevelChip'
import { describeWhy } from '../review/Coach'
import { useUndoRedoInput } from '../../ui/useUndoRedoInput'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../../db/db'

/** XP gains float up next to the counter and fade — every success pays visibly. */
function XpPops({ pops }: { pops: XpPop[] }) {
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

export default function EndgameTrainer() {
  const { patternId = '' } = useParams()
  const { t } = useTranslation()
  const pattern = PATTERN_BY_ID.get(patternId)
  return pattern ? <Trainer key={pattern.id} pattern={pattern} /> : <NotFound title={t('endgames.session.notFound')} action={<Link to="/endgames" className="btn btn-primary">{t('endgames.title')}</Link>} />
}


function Trainer({ pattern }: { pattern: EndgamePattern }) {
  const { t, i18n } = useTranslation()
  const drill = useEndgameDrill(pattern)
  // cmd/ctrl+z + swipe-left take back, shift or swipe-right replay — wired deep in the training surface
  useUndoRedoInput(drill.undo, drill.redo)
  // priming the technique helps before the very first attempt; afterwards it is noise —
  // the steps come back exactly when they are needed: at a failure
  const row = useLiveQuery(() => db.endgames.get(endgameRowId(pattern.id, drill.userColor)), [pattern.id, drill.userColor])
  const defending = userRole(pattern) === 'defender'
  const holdGoal = pattern.goal === 'hold' ? pattern.hold ?? 0 : 0

  const status = useMemo(() => {
    switch (drill.phase) {
      case 'preparing':
        return (
          <div className="flex items-center gap-3" aria-live="polite">
            <span className="h-8 w-8 animate-spin rounded-full border-4 border-raise border-t-accent motion-reduce:animate-none" aria-hidden />
            <span className="font-bold text-fg-2">{t('endgames.session.preparing')}</span>
          </div>
        )
      case 'success':
        return <TrainerStatus key="s" size="sm" tone="right" title={t('endgames.session.success')} />
      case 'failed':
        return <TrainerStatus key="f" size="sm" tone="wrong" title={t('endgames.session.failed')} />
      default:
        return null
    }
  }, [drill.phase, t])
  const tut = drill.tutorial
  const tutUci = tut && tut.ply < tut.script.length ? tut.script[tut.ply] : null

  return (
    <BoardLayout
      board={
        <Board
          premoves
          key={drill.cardNo}
          fen={drill.fen}
          orientation={drill.userColor}
          lastMove={drill.lastMove}
          highlights={withAids(tutUci ? new Map([[tutUci.slice(0, 2), 'hint-from'], [tutUci.slice(2, 4), 'hint-to']]) : drill.highlights, drill.fen)}
          shapes={tutUci ? [uciArrow(tutUci, 'green')] : drill.hintArrow?.fen === drill.fen ? [uciArrow(drill.hintArrow.uci, 'green')] : undefined}
          movable={drill.tutorial ? 'none' : drill.phase === 'playing' ? drill.userColor : 'none'}
          onMove={drill.onMove}
        />
      }
      side={
        <div data-endgame-phase={drill.phase} data-fen={drill.fen}>
          <Panel className="overflow-hidden">
            <div className="flex items-center gap-2 border-b border-line p-4">
              <Crown size={22} weight="fill" className="text-[#b07f3e]" />
              <h1 className="min-w-0 flex-1 truncate text-lg font-extrabold">{t(`endgames.patterns.${pattern.id}.name`)}</h1>
              <span className="ml-auto"><LevelChip refreshKey={drill.score.xp} /></span>
              {/* hint sits in the header, one tap from the board — not buried in the action grid */}
              <button
                className="btn btn-ghost -mr-1 min-h-11 shrink-0 px-2"
                onClick={drill.hint}
                disabled={drill.phase !== 'playing' || !!drill.tutorial}
                aria-label={t('puzzles.hint')}
                title={t('puzzles.hint')}
                data-testid="endgame-hint"
              >
                <Lightbulb size={22} weight="bold" className="text-warn" />
              </button>
              <span className="tabular flex items-center gap-1 text-sm font-bold text-accent">
                <Lightning size={16} weight="fill" /> {drill.score.xp} XP
                <XpPops pops={drill.pops} />
              </span>
              {drill.score.combo >= 2 && (
                <span className="tabular flex items-center gap-1 text-sm font-bold text-orange-500">
                  <Fire size={16} weight="fill" /> ×{drill.score.combo}
                </span>
              )}
            </div>
            <div className="flex items-center px-4 pt-3">
              <TurnBadge fen={drill.fen} />
              {drill.tutorial && (
                <span className="pop ml-auto flex items-center gap-2.5">
                  {tutUci && (
                    <button className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent text-white shadow-sm transition-transform active:scale-95" onClick={drill.nextTutorialStep} data-testid="tutorial-next" aria-label={t('endgames.tutorialNext')}>
                      <CaretRight size={22} weight="bold" />
                    </button>
                  )}
                  <button className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-line bg-panel-2 text-fg transition-transform active:scale-95" onClick={drill.exitTutorial} data-testid="tutorial-exit" aria-label={t('endgames.tutorialExit')}>
                    <X size={20} weight="bold" />
                  </button>
                </span>
              )}
            </div>

            <div className="border-b border-line px-4 py-2.5 text-sm text-fg-3">
              {pattern.goal === 'hold'
                ? t('endgames.goal.hold', { count: holdGoal })
                : t(`endgames.goal.${pattern.goal}`)}{' '}
              · <span className="tabular">{t('endgames.session.strength', { elo: drill.elo })}</span>
            </div>

            <div className="min-h-[120px] p-4">
              <p className="text-lg font-bold">{defending ? t('endgames.session.youDefend') : t('endgames.session.youAttack')}</p>
              {pattern.goal === 'hold' && drill.phase !== 'preparing' && (
                <p className="tabular mt-1 text-sm text-fg-3">{t('endgames.session.holdProgress', { done: drill.holdDone, total: holdGoal })}</p>
              )}
              <div className="mt-3">{status}</div>
              {drill.tutorial && (
                <div className="pop mt-3 rounded-xl border-2 border-accent/40 bg-accent/10 p-3" data-testid="tutorial-card">
                  <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-accent">
                    <GraduationCap size={14} weight="bold" /> {t('endgames.tutorial')}
                  </p>
                  {tutUci ? (
                    <>
                      <p className="mt-1 text-lg font-extrabold">{t('endgames.tutorialStep', { current: tut!.ply + 1, total: tut!.script.length, san: tut!.sans[tut!.ply] })}</p>
                      <p className="mt-0.5 text-sm text-fg-2">{t('endgames.tutorialWatch')}</p>
                    </>
                  ) : (
                    <p className="mt-1 text-lg font-extrabold">{t('endgames.tutorialDone')}</p>
                  )}
                </div>
              )}
              {drill.phase === 'failed' && drill.failureWhy && (
                <div className="pop mt-3 rounded-xl border border-danger/40 bg-danger/10 p-3">
                  <p className="text-ui font-semibold text-fg">{describeWhy(drill.failureWhy.explanation, t, i18n.language)}</p>
                  {drill.failureWhy.bestSan && <p className="mt-0.5 text-sm text-fg-3">{t('review.bestWas', { san: drill.failureWhy.bestSan })}</p>}
                </div>
              )}
              {drill.phase === 'failed' && (
                <p className="pop mt-3 rounded-xl bg-accent/10 p-3 text-ui text-fg-2">{t(`endgames.patterns.${pattern.id}.idea`)}</p>
              )}
              {/* the technique, step by step: primed before the first card, recalled after every failure —
                  muscle memory starts with knowing what you are even trying to do */}
              {(drill.tutorial || drill.phase === 'failed' || ((row === undefined || row.reps === 0) && drill.cardNo <= 1 && (drill.phase === 'playing' || drill.phase === 'preparing'))) && (
                <p className="pop mt-2 whitespace-pre-line rounded-xl border border-line p-3 text-sm text-fg-3">{t(`endgames.patterns.${pattern.id}.steps`)}</p>
              )}
            </div>

            <ActionGrid>
              {drill.phase === 'failed' ? (
                <button className="btn btn-primary col-span-2" onClick={drill.redoPosition} data-testid="redo-position">
                  <Repeat size={20} weight="bold" /> {t('endgames.session.redoPosition')}
                </button>
              ) : (
                <>
                  <button className="btn" onClick={drill.undo} disabled={!drill.canUndo || !!drill.tutorial} aria-label={t('common.undo')} title={t('common.undo')} data-testid="undo">
                    <ArrowUUpLeft size={18} weight="bold" /> {t('common.undo')}
                  </button>
                  <button className="btn" onClick={drill.redo} disabled={!drill.canRedo || !!drill.tutorial} aria-label={t('common.redo')} title={t('common.redo')} data-testid="redo">
                    <ArrowUUpRight size={18} weight="bold" /> {t('common.redo')}
                  </button>
                </>
              )}
              <button className="btn" onClick={drill.retry} disabled={!!drill.tutorial}>
                <ArrowCounterClockwise size={20} weight="bold" /> {t('endgames.session.retryFresh')}
              </button>
              <button className="btn col-span-2" onClick={drill.startTutorial} disabled={drill.phase !== 'playing' || !!drill.tutorial} data-testid="tutorial-start">
                <GraduationCap size={18} weight="bold" /> {t('endgames.tutorial')}
              </button>
              <Link to="/endgames" className="btn col-span-2 text-center">
                <ArrowLeft size={18} weight="bold" /> {t('endgames.session.backToHub')}
              </Link>
            </ActionGrid>
          </Panel>
        </div>
      }
    />
  )
}

/** the endgame's geometry tinted on the board: the queen's box, the pawn's square */
function withAids(highlights: Map<string, string> | undefined, fen: string): Map<string, string> | undefined {
  const aids = teachingSquares(fen)
  if (!aids) return highlights
  const out = new Map(highlights)
  for (const [sq, cls] of aids) out.set(sq, out.get(sq) ? `${out.get(sq)} ${cls}` : cls)
  return out
}
