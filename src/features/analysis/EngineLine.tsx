import { ScoreChip } from '../../board/EvalBar'
import type { Score } from '../../engine/engine'

/** How many moves of a line are written out before it is opened: the same on every screen that lists lines. */
export const LINE_MOVES = 8

/**
 * One engine line: its score and its moves in SAN, as a button (Analysis plays its first move,
 * Review draws it). An `open` line wraps all its moves and shows move `step` in bold.
 */
export function EngineLine({
  score,
  sans,
  open = false,
  step = 0,
  pressed,
  disabled,
  onClick,
}: {
  score?: Score
  sans: string[]
  open?: boolean
  step?: number
  pressed?: boolean
  disabled?: boolean
  onClick: () => void
}) {
  return (
    <button
      className="flex w-full items-baseline gap-2 px-3 py-1.5 text-left text-sm hover:bg-raise disabled:hover:bg-transparent"
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onClick}
    >
      <ScoreChip score={score} />
      <span className={open ? 'min-w-0 text-fg-2' : 'truncate text-fg-2'}>
        {open
          ? sans.map((san, j) => (
              <span key={j} className={j === step - 1 ? 'font-bold text-fg' : ''}>
                {j ? ' ' : ''}
                {san}
              </span>
            ))
          : sans.join(' ')}
      </span>
    </button>
  )
}
