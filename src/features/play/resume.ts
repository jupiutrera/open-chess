import type { LiveGame } from './liveGame'

/** Where a new game against a bot starts; without options the game screen picks its own defaults. */
export function botGameUrl(botId: string, opts?: { color: string; tc: string; fen?: string | null; forkOf?: string }): string {
  if (!opts) return `/play/bot/${botId}`
  const q = new URLSearchParams({ color: opts.color, tc: opts.tc })
  if (opts.fen) q.set('fen', opts.fen)
  if (opts.forkOf) q.set('forkOf', opts.forkOf)
  return `/play/bot/${botId}?${q}`
}

/** Where the saved game against `botId` is continued, with its clock and the user's side. */
export function resumeUrl(botId: string, live: Pick<LiveGame, 'tc' | 'userColor'>): string {
  return `/play/bot/${botId}?${new URLSearchParams({ tc: live.tc, color: live.userColor ?? 'w', resume: '1' })}`
}
