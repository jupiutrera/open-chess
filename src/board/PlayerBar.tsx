import { useEffect, useState, type ReactNode } from 'react'
import { PieceIcon } from './PieceIcon'
import type { Side } from '../chess/types'

/** The avatar hue of each side in a saved two-player game (the review); live games use SideAvatar. */
export const SIDE_HUE: Record<Side, number> = { w: 40, b: 230 }

/**
 * The props of one side's bar that follow from the game: the pieces it has taken, its material
 * edge (`diff` is White's) and its clock, when the game has one.
 */
export function sideBar(
  side: Side,
  material: { byWhite: string[]; byBlack: string[]; diff: number },
  clock?: { enabled: boolean; time: Record<Side, number>; active: Side | null },
) {
  return {
    color: side,
    captured: side === 'w' ? material.byWhite : material.byBlack,
    advantage: side === 'w' ? material.diff : -material.diff,
    clock: clock?.enabled ? clock.time[side] : undefined,
    clockActive: clock ? clock.active === side : undefined,
  }
}

/** A player's initial on a gradient of their hue; the base every avatar without a portrait uses (bots' clones too). */
export function Avatar({ label, hue, size = 40, className = '', children }: { label: string; hue?: number; size?: number; className?: string; children?: ReactNode }) {
  return (
    <span
      className={`inline-grid shrink-0 place-items-center rounded-md font-extrabold text-white/95 ${className}`}
      style={{
        width: size,
        height: size,
        fontSize: size * 0.46,
        background: hue === undefined ? 'var(--raise-2)' : `linear-gradient(160deg, hsl(${hue} 42% 48%), hsl(${hue} 46% 32%))`,
      }}
      aria-hidden
    >
      {children ?? label.slice(0, 1).toUpperCase()}
    </span>
  )
}

/** A side's own avatar when both players sit at one screen: its king, so the picture says which pieces it has. */
export function SideAvatar({ side, size = 40 }: { side: Side; size?: number }) {
  return (
    <Avatar label="" size={size}>
      <PieceIcon piece="k" color={side} size={Math.round(size * 0.8)} />
    </Avatar>
  )
}

export function formatClock(ms: number): string {
  const total = Math.max(0, ms)
  const s = Math.floor(total / 1000)
  const m = Math.floor(s / 60)
  const sec = s % 60
  if (total < 20_000) return `${m}:${String(sec).padStart(2, '0')}.${Math.floor((total % 1000) / 100)}`
  if (m >= 60) return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
  return `${m}:${String(sec).padStart(2, '0')}`
}

export function PlayerBar({
  name,
  rating,
  hue,
  captured,
  color,
  advantage,
  clock,
  clockActive,
  thinking,
  turn,
  avatar,
  bubble,
}: {
  name: string
  rating?: number | string
  hue?: number
  /** pieces this player has captured (opponent colour) */
  captured: string[]
  color: 'w' | 'b'
  advantage?: number
  clock?: number
  clockActive?: boolean
  thinking?: string
  /** this side is to move: the label beside the name ("To move"), for games where no clock says so */
  turn?: string
  avatar?: ReactNode
  /** a line the player says; shown as a speech bubble for a few seconds */
  bubble?: { text: string; key: number }
}) {
  const oppColor = color === 'w' ? 'b' : 'w'
  const low = clock !== undefined && clock < 20_000
  return (
    <div className="relative flex h-12 items-center gap-2.5 px-0.5">
      {avatar ?? <Avatar label={name} hue={hue} size={40} />}
      {/* the bubble remounts for every line, which screen readers miss: they hear this region, which stays */}
      <span role="status" aria-live="polite" className="sr-only">
        {bubble ? `${name}: ${bubble.text}` : ''}
      </span>
      <div className="min-w-0">
        <div className="flex items-baseline gap-1.5 text-base font-bold">
          <span className="min-w-0 truncate">{name}</span>
          {/* the rating as the panel's bot card writes it: plain, after the name */}
          {rating !== undefined && <span className="tabular shrink-0 whitespace-nowrap font-normal text-fg-3">{rating}</span>}
          {thinking && <span className="ml-1 shrink-0 animate-pulse whitespace-nowrap text-xs font-semibold text-fg-3">{thinking}</span>}
          {turn && (
            <span className="ml-1 inline-flex shrink-0 items-center gap-1 self-center whitespace-nowrap text-xs font-semibold text-fg-2">
              <span className="size-2 rounded-full bg-accent" aria-hidden />
              {turn}
            </span>
          )}
        </div>
        <div className="flex h-4 items-center overflow-hidden">
          {captured.map((p, i) => (
            <span key={i} className={i > 0 && captured[i - 1] === p ? '-ml-2.5' : ''}>
              <PieceIcon piece={p} color={oppColor} size={16} />
            </span>
          ))}
          {advantage !== undefined && advantage > 0 && <span className="tabular ml-1 text-xs font-semibold text-fg-3">+{advantage}</span>}
        </div>
      </div>
      {/* the bubble takes the free space beside the name, so the name, rating and "Thinking…" stay in sight;
          while it shows it claims a readable width and a long name gives way with an ellipsis */}
      <div className={`relative min-w-0 self-stretch ${bubble ? 'flex-[1_1_7rem]' : 'flex-1'}`}>
        {bubble && <SpeechBubble key={bubble.key} text={bubble.text} />}
      </div>
      {clock !== undefined && (
        <div
          data-clock={color}
          data-running={clockActive ? '' : undefined}
          className={`tabular min-w-[96px] shrink-0 rounded-md px-3 py-1.5 text-right font-mono text-xl font-bold ${
            clockActive ? (low ? 'bg-danger text-white' : 'bg-raise-2 text-fg outline-2 outline-accent') : 'bg-panel-2 text-fg-3'
          }`}
        >
          {formatClock(clock)}
        </div>
      )}
    </div>
  )
}

function SpeechBubble({ text }: { text: string }) {
  const [shown, setShown] = useState(true)
  useEffect(() => {
    const id = setTimeout(() => setShown(false), 3800 + text.length * 30)
    return () => clearTimeout(id)
  }, [text])
  return (
    <div className={`speech ${shown ? '' : 'speech-out'}`} aria-hidden>
      <span>{text}</span>
    </div>
  )
}
