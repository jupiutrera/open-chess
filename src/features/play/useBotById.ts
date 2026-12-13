import { useMemo } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../../db/db'
import { cloneBot } from '../clone/clone'
import { rivalBot } from '../league/league'
import { resolveBot, type Bot } from './bots'

/**
 * The bot a stored id names, whatever its kind: a built-in bot, a league rival or a clone. A clone is read
 * from the database, so it is undefined until it arrives, and for good when the clone was deleted.
 */
export function useBotById(id: string | undefined): Bot | undefined {
  const ref = useMemo(() => (id ? resolveBot(id) : null), [id])
  const cloneId = ref?.kind === 'clone' ? ref.cloneId : null
  const clone = useLiveQuery(async () => (cloneId ? await db.clones.get(cloneId) : undefined), [cloneId])
  return useMemo(
    () => (ref?.kind === 'builtin' ? ref.bot : ref?.kind === 'rival' ? rivalBot(ref.rival) : clone ? cloneBot(clone, '') : undefined),
    [ref, clone],
  )
}
