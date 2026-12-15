import type { GameRow } from '../../db/db'
import type { Side } from '../../chess/types'
import { userOutcome, type Outcome } from '../play/game/result'

export type { Outcome }

export type Speed = 'bullet' | 'blitz' | 'rapid' | 'classical' | 'daily'
export const SPEEDS: Speed[] = ['bullet', 'blitz', 'rapid', 'classical', 'daily']

/**
 * The speed of a stored time control ("180+2" in seconds, "600", daily "3d" or "1/86400"), by its
 * estimated length, base + 40 × increment, as Lichess classifies them. No clock ("-") or unknown: null.
 */
export function gameSpeed(timeControl: string | undefined): Speed | null {
  const tc = (timeControl ?? '').trim()
  if (/^\d+d$/.test(tc) || /^1\/\d+$/.test(tc)) return 'daily'
  const m = /^(\d+)(?:\+(\d+))?$/.exec(tc)
  if (!m) return null
  const est = Number(m[1]) + 40 * Number(m[2] ?? 0)
  if (!est) return null
  return est < 180 ? 'bullet' : est < 480 ? 'blitz' : est < 1500 ? 'rapid' : 'classical'
}

/** The filter value for games without a clock, next to the speeds. */
export const UNTIMED = 'none'

/** A result as written on screen: "½-½" for a draw, the other results as stored. */
export { formatResult } from '../../chess/util'

export interface GameFilter {
  source: 'all' | 'bot' | 'imported'
  result: 'all' | Outcome
  color: 'all' | 'w' | 'b'
  speed: 'all' | Speed | typeof UNTIMED
  /** matched against both players' names and the opening (a variant game's variant) */
  query: string
}

export const NO_FILTER: GameFilter = { source: 'all', result: 'all', color: 'all', speed: 'all', query: '' }

/** The game's result for the user; a game without the user's side (someone else's, imported) has none, draws included. */
export function gameOutcome(g: Pick<GameRow, 'result' | 'userColor'>): Outcome | null {
  if (!g.userColor || g.result === '*') return null
  return userOutcome(g.result, g.userColor)
}

/** The points an outcome is worth: 1, ½ or 0. */
export const outcomeScore = (o: Outcome): number => (o === 'win' ? 1 : o === 'draw' ? 0.5 : 0)

/** Games won, drawn and lost, under the names the record strings interpolate. */
// a type, not an interface: it is passed straight to t() as interpolation values
export type Wdl = { w: number; d: number; l: number }

export const emptyWdl = (): Wdl => ({ w: 0, d: 0, l: 0 })
export const wdlGames = (r: Wdl): number => r.w + r.d + r.l

const WDL_KEY: Record<Outcome, keyof Wdl> = { win: 'w', draw: 'd', loss: 'l' }

/** Counts one more game with this outcome in `r`, which it returns. */
export function addOutcome(r: Wdl, o: Outcome): Wdl {
  r[WDL_KEY[o]]++
  return r
}

/**
 * The user's results in these games, tombstones skipped: standard chess when `variant` is left out, otherwise
 * only that variant's games (a variant game against a bot is another game than a standard one).
 */
export function recordOf(games: Iterable<Pick<GameRow, 'deleted' | 'result' | 'userColor' | 'variant'>>, variant?: string): Wdl {
  const r = emptyWdl()
  for (const g of games) {
    if (g.deleted || (g.variant ?? undefined) !== variant) continue
    const outcome = gameOutcome(g)
    if (outcome) addOutcome(r, outcome)
  }
  return r
}

/** The user's accuracy in a reviewed game; null without a review or without the user's side. */
export function userAccuracy(g: { review?: GameRow['review']; userColor?: Side }): number | null {
  if (!g.review || !g.userColor) return null
  return g.userColor === 'w' ? g.review.accuracy.white : g.review.accuracy.black
}

const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/**
 * A predicate for Dexie's `filter`, deleted rows excluded. `shownName` gives a player's name
 * as the list displays it ("Tú" for a stored "You"), so the search finds what is on screen.
 */
export function gameMatcher(
  f: GameFilter,
  shownName: (name: string, g: GameRow) => string = (n) => n,
  variantName: (id: string) => string = (id) => id,
): (g: GameRow) => boolean {
  const q = fold(f.query.trim())
  return (g) => {
    if (g.deleted) return false
    const played = g.source === 'bot' || g.source === 'local'
    if (f.source === 'bot' && !played) return false
    if (f.source === 'imported' && played) return false
    if (f.color !== 'all' && g.userColor !== f.color) return false
    if (f.result !== 'all' && gameOutcome(g) !== f.result) return false
    // games played here without a clock have no speed; imported ones with an unknown clock stay out of every speed
    if (f.speed === UNTIMED ? !played || gameSpeed(g.timeControl) !== null : f.speed !== 'all' && gameSpeed(g.timeControl) !== f.speed) return false
    // a variant game is found by its variant, as the list shows it in place of the opening
    const about = g.variant ? `${g.variant}\n${variantName(g.variant)}` : (g.opening ?? '')
    if (q && !fold(`${shownName(g.white, g)}\n${shownName(g.black, g)}\n${about}`).includes(q)) return false
    return true
  }
}
