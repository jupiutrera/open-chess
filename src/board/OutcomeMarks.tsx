import { Crown, Flag, Timer, Hash } from '@phosphor-icons/react'
import type { GameEnd, Side } from '../chess/types'
import { cornerPercent } from './geometry'

type Kind = 'win' | 'mate' | 'resign' | 'timeout' | 'loss' | 'draw'

/**
 * Outcome badges on the corner of each king's square once a game is over. Works on a board of
 * any size: `kings` says where each king stands.
 */
export function OutcomeMarks({
  kings,
  outcome,
  orientation,
  width = 8,
  height = 8,
}: {
  kings: Partial<Record<Side, string>>
  outcome: GameEnd<string>
  orientation: Side
  width?: number
  height?: number
}) {
  const kind = (c: Side): Kind => {
    if (outcome.result === '1/2-1/2') return 'draw'
    const won = (outcome.result === '1-0') === (c === 'w')
    if (won) return 'win'
    return outcome.reason === 'checkmate' ? 'mate' : outcome.reason === 'resign' ? 'resign' : outcome.reason === 'timeout' ? 'timeout' : 'loss'
  }
  return (
    <>
      {(['w', 'b'] as const).map((c, i) => {
        const square = kings[c]
        return square ? <Mark key={c} kind={kind(c)} delay={i * 70} at={cornerPercent(square, orientation, 2, width, height)} /> : null
      })}
    </>
  )
}

function Mark({ kind, delay, at }: { kind: Kind; delay: number; at: { left: string; top: string } }) {
  const bg = kind === 'win' ? 'var(--accent)' : kind === 'draw' ? 'var(--side-draw)' : 'var(--danger)'
  const glyph =
    kind === 'win' ? (
      <Crown weight="fill" />
    ) : kind === 'mate' ? (
      <Hash weight="bold" />
    ) : kind === 'resign' ? (
      <Flag weight="fill" />
    ) : kind === 'timeout' ? (
      <Timer weight="fill" />
    ) : kind === 'draw' ? (
      <span className="text-[0.8em] font-extrabold leading-none">½</span>
    ) : (
      <Flag weight="fill" />
    )
  return (
    <span
      className="outcome-mark"
      style={{
        ...at,
        background: bg,
        animationDelay: `${delay}ms`,
      }}
      aria-hidden
    >
      {glyph}
    </span>
  )
}
