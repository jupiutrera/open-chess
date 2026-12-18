import { useMemo } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../../db/db'
import { resolveBot, type Bot } from './bots'
import { botFromRef } from './botRef'

/**
 * The bot a stored id names, whatever its kind: a built-in bot, a league rival or a clone. A clone is read
 * from the database, so it is undefined until it arrives, and for good when the clone was deleted.
 */
export function useBotById(id: string | undefined): Bot | undefined {
  const ref = useMemo(() => (id ? resolveBot(id) : null), [id])
  const cloneId = ref?.kind === 'clone' ? ref.cloneId : null
  const clone = useLiveQuery(async () => (cloneId ? await db.clones.get(cloneId) : undefined), [cloneId])
  return useMemo(() => botFromRef(ref, clone), [ref, clone])
}
