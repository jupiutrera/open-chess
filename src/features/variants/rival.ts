import type { Bot } from '../play/bots'
import type { ColorChoice } from '../play/BotGrid'
import { DEFAULT_BOT, STANDARD_BOTS } from '../play/standardBots'
import { timeControl } from '../play/timeControl'
import type { Variant } from './catalog'
import { readText, writeJson, writeText } from '../../storage'

const RIVAL_KEY = 'oc-variant-rival'
const SETUP_KEY = 'oc-variant-setup'

/** Who a variant can be played against: the bots of standard chess, at their rating. Challenges are rules of their own. */
export function rivalById(id: string | null | undefined): Bot {
  return STANDARD_BOTS.find((b) => b.id === id) ?? DEFAULT_BOT
}

/** The rival of the last variant game, so the next one starts at the same strength. */
export function savedRival(): Bot {
  return rivalById(readText(RIVAL_KEY))
}

/** Unwritable storage: the rival just isn't remembered. */
export function rememberRival(bot: Bot) {
  writeText(RIVAL_KEY, bot.id)
}

/** The colour picked last time for each variant, and the clock and auto-flip of the last variant game set up. */
interface SetupMemory {
  colors: Record<string, ColorChoice>
  tc: string
  autoFlip: boolean
}

/** Reads a stored memory; anything missing or malformed falls back to the first-visit choice. */
export function parseSetup(raw: string | null): SetupMemory {
  try {
    const s = JSON.parse(raw ?? '{}') as Partial<SetupMemory> | null
    if (!s || typeof s !== 'object') return { colors: {}, tc: 'none', autoFlip: false }
    return {
      colors: s.colors && typeof s.colors === 'object' ? s.colors : {},
      // a clock nobody can read means no clock, as the game itself would take it
      tc: timeControl(typeof s.tc === 'string' ? s.tc : null).id,
      autoFlip: s.autoFlip === true,
    }
  } catch {
    return { colors: {}, tc: 'none', autoFlip: false }
  }
}

function readSetup(): SetupMemory {
  return parseSetup(readText(SETUP_KEY))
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

/** Whether the last two-player variant game set up flipped the board every turn. */
export function savedAutoFlip(): boolean {
  return readSetup().autoFlip
}

/** Called as each choice is made: the colour applies to one variant, the clock and auto-flip to all of them. */
export function rememberSetup(v: Variant, choice: { color?: ColorChoice; tc?: string; autoFlip?: boolean }) {
  const s = readSetup()
  if (choice.color) s.colors[v.id] = choice.color
  if (choice.tc !== undefined) s.tc = choice.tc
  if (choice.autoFlip !== undefined) s.autoFlip = choice.autoFlip
  // unwritable storage: the choice just isn't remembered
  writeJson(SETUP_KEY, s)
}
