import type { GameRow } from '../../db/db'
import { PHASES, gameMistakes } from './profile'

/**
 * The last 30 days against the 30 before: mistakes per 100 moves and results, overall and by
 * colour. Pure, like the profile, and read from the same per-game cache.
 */

export const FORM_DAYS = 30
const WINDOW = FORM_DAYS * 24 * 60 * 60 * 1000
/** Below these a rate says more about one game than about the player. */
export const FORM_MIN_GAMES = 3
const MIN_MOVES = 30

export interface FormSample {
  games: number
  moves: number
  mistakes: number
  /** mistakes per 100 of the user's moves, or null when the sample is too small */
  per100: number | null
  wins: number
  draws: number
  losses: number
}

export interface Form {
  recent: FormSample
  before: FormSample
  /** recent minus before: negative is better; null when either sample is too small */
  change: number | null
  white: FormSample
  black: FormSample
}

interface Read {
  game: GameRow
  moves: number
  mistakes: number
}

function sample(read: Read[]): FormSample {
  const moves = read.reduce((s, r) => s + r.moves, 0)
  const mistakes = read.reduce((s, r) => s + r.mistakes, 0)
  const won = (g: GameRow) => (g.userColor === 'w' ? g.result === '1-0' : g.result === '0-1')
  const wins = read.filter((r) => won(r.game)).length
  const draws = read.filter((r) => r.game.result === '1/2-1/2').length
  return {
    games: read.length,
    moves,
    mistakes,
    per100: read.length >= FORM_MIN_GAMES && moves >= MIN_MOVES ? (mistakes / moves) * 100 : null,
    wins,
    draws,
    losses: read.length - wins - draws,
  }
}

/** Only finished, reviewed games where the user's side is known and at least one move was judged. */
export function recentForm(games: readonly GameRow[], now = Date.now()): Form {
  const read: Read[] = []
  for (const game of games) {
    if (game.deleted || game.result === '*' || !Number.isFinite(game.date) || game.date > now || game.date <= now - 2 * WINDOW) continue
    const r = gameMistakes(game)
    const moves = r ? PHASES.reduce((s, p) => s + r.moves[p], 0) : 0
    if (r && moves) read.push({ game, moves, mistakes: r.mistakes.length })
  }
  const recentGames = read.filter((r) => r.game.date > now - WINDOW)
  const recent = sample(recentGames)
  const before = sample(read.filter((r) => r.game.date <= now - WINDOW))
  return {
    recent,
    before,
    change: recent.per100 === null || before.per100 === null ? null : recent.per100 - before.per100,
    white: sample(recentGames.filter((r) => r.game.userColor === 'w')),
    black: sample(recentGames.filter((r) => r.game.userColor === 'b')),
  }
}
