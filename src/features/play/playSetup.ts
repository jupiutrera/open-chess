import type { ColorChoice } from './BotGrid'
import { timeControl } from './timeControl'

export const PLAY_TABS = ['bots', 'challenges', 'clones'] as const
export type PlayTab = (typeof PLAY_TABS)[number]

/** What Play offers on the next visit: the bot last picked in each tab, the colour and the clock. */
export interface PlaySetup {
  picks: Partial<Record<PlayTab, string>>
  color: ColorChoice
  tc: string
}

const KEY = 'oc-play-setup'
const EMPTY: PlaySetup = { picks: {}, color: 'w', tc: 'none' }

const isColor = (c: unknown): c is ColorChoice => c === 'w' || c === 'b' || c === 'r'

/** Reads a stored setup; anything missing or malformed falls back to the first-visit choice. */
export function parsePlaySetup(raw: string | null): PlaySetup {
  try {
    const s = JSON.parse(raw ?? '{}') as Partial<PlaySetup> | null
    if (!s || typeof s !== 'object') return { ...EMPTY, picks: {} }
    const picks: PlaySetup['picks'] = {}
    if (s.picks && typeof s.picks === 'object') {
      for (const tab of PLAY_TABS) if (typeof s.picks[tab] === 'string') picks[tab] = s.picks[tab]
    }
    return { picks, color: isColor(s.color) ? s.color : EMPTY.color, tc: typeof s.tc === 'string' ? timeControl(s.tc).id : EMPTY.tc }
  } catch {
    return { ...EMPTY, picks: {} }
  }
}

export function readPlaySetup(): PlaySetup {
  try {
    return parsePlaySetup(localStorage.getItem(KEY))
  } catch {
    return parsePlaySetup(null)
  }
}

export function rememberPlaySetup(patch: Partial<PlaySetup>) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...readPlaySetup(), ...patch }))
  } catch {
    // the choice just isn't remembered
  }
}
