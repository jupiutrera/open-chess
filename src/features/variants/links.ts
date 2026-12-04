import type { LiveGame } from '../play/liveGame'

/** How a variant game is set up: against a bot with a colour, or two players at one screen. */
export interface VariantGameOptions {
  bot?: string
  color?: string
  tc: string
  twoPlayers?: boolean
  autoFlip?: boolean
  resume?: boolean
}

/** Where a variant game is played. */
export function variantGameUrl(variantId: string, o: VariantGameOptions): string {
  const q = new URLSearchParams()
  if (o.twoPlayers) q.set('vs', 'human')
  else {
    if (o.bot) q.set('bot', o.bot)
    if (o.color) q.set('color', o.color)
  }
  q.set('tc', o.tc)
  if (o.twoPlayers && o.autoFlip) q.set('flip', '1')
  if (o.resume) q.set('resume', '1')
  return `/variants/${variantId}/play?${q}`
}

/** Where the saved variant game in progress is continued, with its clock and seats. */
export function variantResumeUrl(live: LiveGame): string {
  return variantGameUrl(live.variantId ?? '', {
    bot: live.botId,
    color: live.userColor,
    tc: live.tc,
    twoPlayers: live.twoPlayers,
    autoFlip: live.autoFlip,
    resume: true,
  })
}

/** A finished variant game, move by move on its own board: what Review is for standard games. */
export function variantReplayUrl(game: { id: string; variant: string }): string {
  return `/variants/${game.variant}/play?game=${encodeURIComponent(game.id)}`
}
