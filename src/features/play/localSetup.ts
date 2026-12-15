import { timeControl } from './timeControl'
import { readText, writeJson } from '../../storage'

/** What Two players offers on the next visit: the clock and the auto-flip switch of the last game set up. */
export interface LocalSetup {
  tc: string
  autoFlip: boolean
}

const KEY = 'oc-local-setup'
const EMPTY: LocalSetup = { tc: 'none', autoFlip: false }

/** Reads a stored setup; anything missing or malformed falls back to the first-visit choice. */
export function parseLocalSetup(raw: string | null): LocalSetup {
  try {
    const s = JSON.parse(raw ?? '{}') as Partial<LocalSetup> | null
    if (!s || typeof s !== 'object') return { ...EMPTY }
    return { tc: typeof s.tc === 'string' ? timeControl(s.tc).id : EMPTY.tc, autoFlip: s.autoFlip === true }
  } catch {
    return { ...EMPTY }
  }
}

export function readLocalSetup(): LocalSetup {
  return parseLocalSetup(readText(KEY))
}

/** Unwritable storage: the choice just isn't remembered. */
export function rememberLocalSetup(patch: Partial<LocalSetup>) {
  writeJson(KEY, { ...readLocalSetup(), ...patch })
}
