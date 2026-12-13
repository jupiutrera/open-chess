import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowCounterClockwise, ArrowRight, Eye, Lightbulb, MagnifyingGlass } from '@phosphor-icons/react'
import { Board } from '../../board/Board'
import { puzzleStartFen, type Puzzle } from './puzzlesData'
import type { PuzzleState } from './usePuzzle'

/** The board of a running puzzle, from the solver's side; give it a `key` to start it afresh. */
export function PuzzleBoard({ pz }: { pz: PuzzleState }) {
  const side = pz.solverColor
  return (
    <Board
      fen={pz.fen}
      orientation={side}
      lastMove={pz.lastMove}
      highlights={pz.highlights}
      movable={pz.status === 'playing' || pz.status === 'correct' ? side : 'none'}
      onMove={pz.onMove}
    />
  )
}

/** The two-column button row under a trainer's panel. */
export function ActionGrid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-2 gap-2 border-t border-line p-3">{children}</div>
}

export function NextButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button className="btn btn-primary col-span-2 btn-lg" onClick={onClick}>
      {children} <ArrowRight size={20} weight="bold" />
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

export function SolutionButton({ pz }: { pz: PuzzleState }) {
  const { t } = useTranslation()
  return (
    <button className="btn" onClick={pz.showSolution} disabled={pz.status === 'loading'}>
      <Eye size={20} weight="bold" /> {t('puzzles.solution')}
    </button>
  )
}

export function RetryButton({ onClick, children, className = '' }: { onClick: () => void; children?: ReactNode; className?: string }) {
  const { t } = useTranslation()
  return (
    <button className={`btn ${className}`} onClick={onClick}>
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
 * Hint and Solution while the puzzle runs; Next (when there is one), Retry and the screen's own
 * follow-up (`children`) once it is over.
 */
export function PuzzleActions({
  pz,
  onNext,
  nextLabel,
  onRetry,
  children,
}: {
  pz: PuzzleState
  onNext?: () => void
  /** what Next does when it is not "next puzzle" (the last of a run leads on to more puzzles) */
  nextLabel?: ReactNode
  onRetry: () => void
  children: ReactNode
}) {
  const { t } = useTranslation()
  const done = pz.status === 'solved' || pz.status === 'failed'
  return (
    <ActionGrid>
      {done ? (
        <>
          {onNext && <NextButton onClick={onNext}>{nextLabel ?? t('puzzles.next')}</NextButton>}
          <RetryButton onClick={onRetry} />
          {children}
        </>
      ) : (
        <>
          <HintButton onClick={pz.hint} disabled={pz.status !== 'playing'} />
          <SolutionButton pz={pz} />
        </>
      )}
    </ActionGrid>
  )
}
