import {
  Alarm,
  ArrowsDownUp,
  Coin,
  Copy,
  Crosshair,
  DiceThree,
  Equals,
  Feather,
  FlipHorizontal,
  ForkKnife,
  Scales,
  SmileyAngry,
  Star,
  ThumbsDown,
  TrendDown,
  TrendUp,
  Warning,
  type Icon,
} from '@phosphor-icons/react'
import type { Bot } from './bots'
import type { ChallengeKind } from './challenges'
import { Avatar } from '../../board/PlayerBar'

export type Mood = 'neutral' | 'happy' | 'sad'

/** Portraits: Open Peeps SVGs from scripts/build-avatars.mjs, and a photo of a cod for Stockfish (WebP). */
const PORTRAITS = import.meta.glob<string>('../../assets/bots/*.{svg,webp}', { eager: true, query: '?url', import: 'default' })

function portrait(id: string, mood: Mood): string | undefined {
  return PORTRAITS[`../../assets/bots/${id}-${mood}.svg`] ?? PORTRAITS[`../../assets/bots/${id}-${mood}.webp`]
}

/** The challenges share one photo: a mark of each rule lets the eye find one without reading every name. */
const CHALLENGE_MARK: Record<ChallengeKind, Icon> = {
  drain: TrendDown,
  climb: TrendUp,
  punishBest: Star,
  punishWorst: ThumbsDown,
  punishCheck: Feather,
  drawfish: Equals,
  checkfish: Crosshair,
  glutton: ForkKnife,
  clumsy: Warning,
  top3: DiceThree,
  halving: Coin,
  captureSwing: ArrowsDownUp,
  mirror: Copy,
  noQueen: Scales,
  symmetry: FlipHorizontal,
  panic: Alarm,
  grudge: SmileyAngry,
}

/** Bot portrait on the bot's colour; the expression follows the game through `mood`. */
export function BotAvatar({ bot, size = 40, mood = 'neutral', className = '' }: { bot: Bot; size?: number; mood?: Mood; className?: string }) {
  const face = bot.avatar ?? bot.id
  const src = portrait(face, mood) ?? portrait(face, 'neutral')
  // clones have no portrait: the same initial tile as any other player
  if (!src) return <Avatar label={bot.name} hue={bot.hue} size={size} className={className} />
  // a borrowed portrait (the challenge Stockfishes share the cod photo) is framed in the bot's own colour;
  // league rivals' portraits come from a shared pool but are their own face
  const borrowed = !!bot.avatar && !bot.league
  const Mark = bot.challenge && size >= 32 ? CHALLENGE_MARK[bot.challenge] : undefined
  const mark = Math.round(size * 0.42)
  return (
    <span
      className={`relative inline-block shrink-0 overflow-hidden ${className}`}
      style={{
        width: size,
        height: size,
        borderRadius: Math.max(6, size * 0.16),
        background: `linear-gradient(160deg, hsl(${bot.hue} 45% 62%), hsl(${bot.hue} 45% 40%))`,
      }}
      aria-hidden
    >
      <img src={src} alt="" width={size} height={size} draggable={false} className="absolute inset-0 h-full w-full object-cover" />
      {/* a hairline edge keeps light portraits apart from a light panel */}
      <span className="absolute inset-0 inset-ring inset-ring-fg/10" style={{ borderRadius: 'inherit' }} />
      {borrowed && (
        <span
          className="absolute inset-0"
          style={{ borderRadius: 'inherit', boxShadow: `inset 0 0 0 ${Math.max(2, Math.round(size * 0.07))}px hsl(${bot.hue} 75% 58%)` }}
        />
      )}
      {Mark && (
        <span
          className="absolute bottom-0 right-0 grid place-items-center bg-panel text-fg"
          style={{ width: mark, height: mark, borderTopLeftRadius: Math.max(4, size * 0.12) }}
        >
          <Mark size={Math.round(mark * 0.68)} weight="bold" />
        </span>
      )}
    </span>
  )
}
