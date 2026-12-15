import type { CloneRow } from '../../db/db'
import { cloneBot } from '../clone/clone'
import { rivalBot } from '../league/league'
import type { Bot, BotRef } from './bots'

/**
 * The bot a stored id names, once `resolveBot` has told its kind: a built-in bot, a league rival, or a clone
 * built from its row. A clone whose row is not given (still loading, or deleted) is no bot. This lives apart
 * from bots.ts because clones and rivals import bots.ts.
 */
export function botFromRef(ref: BotRef | null | undefined, clone?: CloneRow | null, bio = ''): Bot | undefined {
  if (!ref) return undefined
  if (ref.kind === 'builtin') return ref.bot
  if (ref.kind === 'rival') return rivalBot(ref.rival, bio)
  // another clone's row never stands in for this one
  return clone && clone.id === ref.cloneId ? cloneBot(clone, bio) : undefined
}
