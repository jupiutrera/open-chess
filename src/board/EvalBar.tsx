import { useTranslation } from 'react-i18next'
import { formatScore, type Score } from '../engine/engine'
import { winPercent } from '../features/review/classify'
import { toSide, type BoardSide } from './geometry'

/**
 * A 1px ring outlines the bar: in the light theme White's share is as pale as the page, and
 * without it the bar would look half as tall. The light ring is the field border, which reaches 3:1.
 */
const RING = 'ring-1 ring-line [[data-theme=light]_&]:ring-line-strong'

/** Vertical evaluation bar; White's share grows from White's side of the board. */
export function EvalBar({ score, orientation = 'w', className = '' }: { score?: Score; orientation?: BoardSide; className?: string }) {
  const { t } = useTranslation()
  const white = score ? winPercent(score) : 50
  const whiteAhead = white >= 50
  const label = formatScore(score).replace('+', '')
  const flipped = toSide(orientation) === 'b'
  // the white fill is anchored to the bottom (white's side) unless flipped
  const shift = flipped ? -(100 - white) : 100 - white
  return (
    <div
      className={`relative w-6 shrink-0 overflow-hidden rounded-ui bg-eval-track ${RING} ${className}`}
      role="meter"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(white)}
      aria-label={t('common.evaluation', { score: label })}
    >
      <div
        className="absolute inset-0 bg-side-white"
        style={{
          transform: `translateY(${shift}%)`,
          transition: 'transform 250ms var(--ease-out)',
        }}
      />
      <span
        className={`tabular absolute left-0 right-0 text-center text-xs font-bold ${whiteAhead ? 'text-eval-track' : 'text-side-white'}`}
        style={whiteAhead !== flipped ? { bottom: 4 } : { top: 4 }}
      >
        {label}
      </span>
    </div>
  )
}

/** Horizontal variant for narrow screens, placed above the board. */
export function EvalStrip({ score, orientation = 'w' }: { score?: Score; orientation?: BoardSide }) {
  const white = score ? winPercent(score) : 50
  const flipped = toSide(orientation) === 'b'
  return (
    <div className={`relative h-2.5 w-full overflow-hidden rounded-sm bg-eval-track ${RING}`} aria-hidden>
      <div
        className="absolute inset-0 bg-side-white"
        style={{
          transform: `translateX(${flipped ? 100 - white : -(100 - white)}%)`,
          transition: 'transform 250ms var(--ease-out)',
        }}
      />
    </div>
  )
}

/** An engine score on the colour of the side it favours; '…' while there is none yet. */
export function ScoreChip({ score }: { score?: Score }) {
  const whiteAhead = !!score && winPercent(score) >= 50
  return (
    <span
      className={`tabular w-14 shrink-0 rounded px-1 py-0.5 text-center font-mono font-bold ${
        whiteAhead ? `bg-side-white text-side-white-fg ${RING}` : 'bg-side-black text-side-black-fg'
      }`}
    >
      {score ? formatScore(score) : '…'}
    </span>
  )
}
