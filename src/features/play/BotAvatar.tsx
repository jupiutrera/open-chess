import type { Bot } from './bots'

export type Mood = 'neutral' | 'happy' | 'sad'

/** Portraits: Open Peeps SVGs from scripts/build-avatars.mjs, and a photo of a cod for Stockfish (WebP). */
const PORTRAITS = import.meta.glob<string>('../../assets/bots/*.{svg,webp}', { eager: true, query: '?url', import: 'default' })

function portrait(id: string, mood: Mood): string | undefined {
  return PORTRAITS[`../../assets/bots/${id}-${mood}.svg`] ?? PORTRAITS[`../../assets/bots/${id}-${mood}.webp`]
}

/** Bot portrait on the bot's colour; the expression follows the game through `mood`. */
import { Avatar } from '../../board/PlayerBar'

export function BotAvatar({ bot, size = 40, mood = 'neutral', className = '' }: { bot: Bot; size?: number; mood?: Mood; className?: string }) {
  const face = bot.avatar ?? bot.id
  const src = portrait(face, mood) ?? portrait(face, 'neutral')
  // clones have no portrait: the same initial tile as any other player
  if (!src) return <Avatar label={bot.name} hue={bot.hue} size={size} className={className} />
  // a borrowed portrait (the challenge Stockfishes share the cod photo) is framed in the bot's own colour;
  // league rivals' portraits come from a shared pool but are their own face
  const borrowed = !!bot.avatar && !bot.league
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
      {borrowed && (
        <span
          className="absolute inset-0"
          style={{ borderRadius: 'inherit', boxShadow: `inset 0 0 0 ${Math.max(2, Math.round(size * 0.07))}px hsl(${bot.hue} 75% 58%)` }}
        />
      )}
    </span>
  )
}
