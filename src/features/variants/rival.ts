import type { Bot } from '../play/bots'
import type { ColorChoice } from '../play/BotGrid'
import { DEFAULT_BOT, STANDARD_BOTS } from '../play/standardBots'
import type { Variant } from './catalog'

const RIVAL_KEY = 'oc-variant-rival'
const SETUP_KEY = 'oc-variant-setup'

/** Who a variant can be played against: the bots of standard chess, at their rating. Challenges are rules of their own. */
export function rivalById(id: string | null | undefined): Bot {
  return STANDARD_BOTS.find((b) => b.id === id) ?? DEFAULT_BOT
}

/** The rival of the last variant game, so the next one starts at the same strength. */
export function savedRival(): Bot {
  try {
    return rivalById(localStorage.getItem(RIVAL_KEY))
  } catch {
    return DEFAULT_BOT
  }
}

export function rememberRival(bot: Bot) {
  try {
    localStorage.setItem(RIVAL_KEY, bot.id)
  } catch {
    // the rival just isn't remembered
  }
}

/** The colour picked last time for each variant, and the clock of the last variant game. */
interface SetupMemory {
  colors: Record<string, ColorChoice>
  tc: string
}

function readSetup(): SetupMemory {
  try {
    const raw = JSON.parse(localStorage.getItem(SETUP_KEY) ?? '{}') as Partial<SetupMemory>
    return { colors: raw.colors && typeof raw.colors === 'object' ? raw.colors : {}, tc: typeof raw.tc === 'string' ? raw.tc : 'none' }
  } catch {
    return { colors: {}, tc: 'none' }
  }
}

const isColor = (c: unknown): c is ColorChoice => c === 'w' || c === 'b' || c === 'r'

/** The colour to offer: the one picked last time in this variant; the first time, the side it is usually played from. */
export function savedColor(v: Variant): ColorChoice {
  const c = readSetup().colors[v.id]
  return isColor(c) ? c : (v.suggested ?? 'w')
}

/** The clock of the last variant game. */
export function savedClock(): string {
  return readSetup().tc
}

export function rememberSetup(v: Variant, choice: { color?: ColorChoice; tc: string }) {
  const s = readSetup()
  if (choice.color) s.colors[v.id] = choice.color
  s.tc = choice.tc
  try {
    localStorage.setItem(SETUP_KEY, JSON.stringify(s))
  } catch {
    // the choice just isn't remembered
  }
}
