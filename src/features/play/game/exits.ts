import type { Bot } from '../bots'

/**
 * Play with the bot and the clock of the game just left still selected, so "New game" and Abort
 * keep the choice instead of falling back to the default bot. PlayHub reads `bot`, `tc` and `tab`.
 */
export function playHubUrl(bot: Bot, tc: string): string {
  const p = new URLSearchParams({ bot: bot.id })
  if (tc !== 'none') p.set('tc', tc)
  // the bot is listed on its own tab
  if (bot.challenge) p.set('tab', 'challenges')
  else if (bot.clone) p.set('tab', 'clones')
  return `/play?${p}`
}
