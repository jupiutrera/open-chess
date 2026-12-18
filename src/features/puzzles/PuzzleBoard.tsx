import { useEffect, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowCounterClockwise, ArrowRight, CaretRight, Eye, EyeSlash, Fire, GraduationCap, Hash, Lightbulb, MagnifyingGlass, Lightning } from '@phosphor-icons/react'
import { Board } from '../../board/Board'
import { CoinDrop } from '../../ui/kit'
import { uciArrow } from '../../board/shapes'
import { puzzleStartFen, type Puzzle } from './puzzlesData'
import type { PuzzleGain, PuzzleState } from './usePuzzle'

/** Vision training overlay level, remembered across puzzles: 0 off, 1 heat, 2 heat + numbers. */
type VisionMode = 0 | 1 | 2

function readVisionMode(): VisionMode {
  try {
    const v = Number(localStorage.getItem('visionMode'))
    return v === 1 || v === 2 ? v : 0
  } catch {
    return 0
  }
}

/** Shared vision-overlay level for the puzzle screens: board and toggle stay in sync. */
export function useVisionMode(): [VisionMode, () => void] {
  const [vision, setVision] = useState<VisionMode>(readVisionMode)
  useEffect(() => {
    const sync = () => setVision(readVisionMode())
    window.addEventListener('vision-mode-change', sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener('vision-mode-change', sync)
      window.removeEventListener('storage', sync)
    }
  }, [])
  const cycle = () => {
    const next = ((vision + 1) % 3) as VisionMode
    try {
      localStorage.setItem('visionMode', String(next))
    } catch {
      // storage unavailable: the choice just lasts for this puzzle
    }
    setVision(next)
    window.dispatchEvent(new Event('vision-mode-change'))
  }
  return [vision, cycle]
}

/** Icon-only vision toggle: slashed eye off, flame for heat, hash for heat + numbers. */
export function VisionButton() {
  const { t } = useTranslation()
  const [vision, cycleVision] = useVisionMode()
  const key = vision === 0 ? 'puzzles.visionOff' : vision === 1 ? 'puzzles.visionHeat' : 'puzzles.visionNumbers'
  const Icon = vision === 0 ? EyeSlash : vision === 1 ? Fire : Hash
  return (
    <button
      type="button"
      data-testid="vision-toggle"
      aria-label={t(key)}
      title={t(key)}
      aria-pressed={vision > 0}
      className={`btn min-h-10 w-10 shrink-0 justify-center px-0 ${vision > 0 ? 'btn-primary' : ''}`}
      onClick={cycleVision}
    >
      <Icon size={20} weight="bold" />
    </button>
  )
}

/** The board of a running puzzle, from the solver's side; give it a `key` to start it afresh. */
export function PuzzleBoard({ pz }: { pz: PuzzleState }) {
  const side = pz.solverColor
  const [vision] = useVisionMode()
  return (
    <Board
      fen={pz.fen}
      orientation={side}
      lastMove={pz.lastMove}
      highlights={pz.tutorial && pz.shown ? new Map([[pz.shown.from, 'hint-from'], [pz.shown.to, 'hint-to']]) : pz.highlights}
      shapes={pz.shown ? [uciArrow(pz.shown.from + pz.shown.to, 'green')] : undefined}
      movable={pz.tutorial || !(pz.status === 'playing' || pz.status === 'correct') ? 'none' : side}
      onMove={pz.onMove}
      vision={vision}
    />
  )
}

/** The two-column button row under a trainer's panel. */
export function ActionGrid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-2 gap-2 border-t border-line p-3">{children}</div>
}

/**
 * Next, small, at the top of a trainer's panel: on a phone that is right under the board, so a
 * solved step moves on without scrolling to the bottom of the page.
 */
export function CompactNext({ onClick, testId }: { onClick: () => void; testId?: string }) {
  const { t } = useTranslation()
  return (
    <button className="btn btn-primary pop min-h-10 shrink-0 gap-1 px-4 text-sm font-extrabold" onClick={onClick} data-testid={testId ?? 'next'}>
      {t('common.next')} <ArrowRight size={16} weight="bold" />
    </button>
  )
}

export function HintButton({ onClick, disabled }: { onClick: () => void; disabled: boolean }) {
  const { t } = useTranslation()
  return (
    <button className="btn" onClick={onClick} disabled={disabled}>
      <Lightbulb size={20} weight="bold" /> {t('puzzles.hint')}
    </button>
  )
}

export function SolutionButton({ pz, disabled, onClick }: { pz: PuzzleState; disabled?: boolean; onClick?: () => void }) {
  const { t } = useTranslation()
  return (
    <button className="btn" onClick={onClick ?? pz.showSolution} disabled={pz.status === 'loading' || !!disabled}>
      <Eye size={20} weight="bold" /> {t('puzzles.solution')}
    </button>
  )
}

export function RetryButton({ onClick, children }: { onClick: () => void; children?: ReactNode }) {
  const { t } = useTranslation()
  return (
    <button className="btn" onClick={onClick}>
      <ArrowCounterClockwise size={20} weight="bold" /> {children ?? t('puzzles.retry')}
    </button>
  )
}

/** Opens the position the solver started from in the analysis board. */
export function AnalyzeButton({ puzzle }: { puzzle: Puzzle | null }) {
  const { t } = useTranslation()
  const nav = useNavigate()
  return (
    <button className="btn" onClick={() => nav(`/analysis?fen=${encodeURIComponent(puzzle ? puzzleStartFen(puzzle) : '')}`)}>
      <MagnifyingGlass size={20} weight="bold" /> {t('puzzles.analyze')}
    </button>
  )
}

/**
 * The XP a just-finished puzzle paid, with its speed multiplier when the solve beat the clock.
 * Renders nothing when the line paid nothing (failed, or XP not enabled on this screen).
 */
export function XpGainChip({ gain }: { gain: PuzzleGain | null }) {
  const { t, i18n } = useTranslation()
  if (!gain) return null
  return (
    <p className="xp-land pop flex items-center gap-1.5 text-sm font-extrabold text-accent" data-testid="xp-gain">
      <span className="relative inline-flex">
        <Lightning size={16} weight="fill" />
        <CoinDrop />
        <span className="xp-float" aria-hidden="true">
          +{gain.amount}
        </span>
      </span>{' '}
      {t('puzzles.xpGain', { amount: gain.amount })}
      {gain.mult > 1 && (
        <span className="font-bold text-fg-2">
          · {t('puzzles.speedBonus', { mult: new Intl.NumberFormat(i18n.language, { maximumFractionDigits: 1 }).format(gain.mult) })}
        </span>
      )}
    </p>
  )
}

/**
 * Hint and Solution while the puzzle runs; Retry and the screen's own follow-up (`children`) once
 * it is over. Next is a CompactNext in the panel's header, where a phone shows it without scrolling.
 */
export function PuzzleActions({
  pz,
  onRetry,
  children,
  /** learning screens: the solution button draws the answer (arrow + name) and the solver still plays it, instead of autoplaying past it */
  solutionShows = false,
}: {
  pz: PuzzleState
  onRetry: () => void
  children: ReactNode
  solutionShows?: boolean
}) {
  const { t } = useTranslation()
  const done = pz.status === 'solved' || pz.status === 'failed'
  const tut = pz.tutorial
  return (
    <>
      {tut && (
        <div className="border-t border-line px-4 py-3" data-testid="tutorial-card">
          <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-accent">
            <GraduationCap size={14} weight="bold" /> {t('puzzles.tutorial')}
          </p>
          {tut.ply < tut.total ? (
            <>
              <p className="mt-1 text-lg font-extrabold">{t('puzzles.tutorialStep', { current: tut.ply + 1, total: tut.total, san: tut.san })}</p>
              <p className="mt-0.5 text-sm text-fg-2">{t('puzzles.tutorialWatch')}</p>
            </>
          ) : (
            <p className="mt-1 text-lg font-extrabold">{t('puzzles.tutorialDone')}</p>
          )}
          <div className="mt-2 flex flex-col gap-2 lg:flex-row">
            {tut.ply < tut.total && (
              <button className="btn btn-primary min-h-11 flex-1" onClick={pz.nextTutorialStep} data-testid="tutorial-next">
                {t('puzzles.tutorialNext')} <CaretRight size={18} weight="bold" />
              </button>
            )}
            <button className="btn min-h-11" onClick={pz.exitTutorial} data-testid="tutorial-exit">
              {t('puzzles.tutorialExit')}
            </button>
          </div>
        </div>
      )}
      {pz.frozen && !done && !tut && (
        <div className="pop flex items-center gap-2 border-t border-line px-3 py-3" data-testid="frozen-actions">
          <button className="btn flex-1" onClick={pz.undoFrozen}>
            <ArrowCounterClockwise size={18} weight="bold" /> {t('lessons.frozen.undo')}
          </button>
          <button className="btn btn-primary flex-1" onClick={() => pz.show()}>
            <Eye size={18} weight="bold" /> {t('practice.showMe')}
          </button>
        </div>
      )}
      <ActionGrid>
        {done ? (
          <>
            {pz.gain && (
              <div className="col-span-2">
                <XpGainChip gain={pz.gain} />
              </div>
            )}
            <RetryButton onClick={onRetry} />
            {children}
          </>
        ) : (
          <>
            <HintButton onClick={pz.hintOrShow} disabled={pz.status !== 'playing' || !!tut} />
            <SolutionButton
              pz={pz}
              disabled={!!tut || pz.status === 'frozen'}
              onClick={solutionShows ? () => pz.show() : undefined}
            />
            <button className="btn col-span-2" onClick={pz.startTutorial} disabled={pz.status !== 'playing' || !!tut} data-testid="tutorial-start">
              <GraduationCap size={18} weight="bold" /> {t('puzzles.tutorial')}
            </button>
          </>
        )}
      </ActionGrid>
    </>
  )
}
