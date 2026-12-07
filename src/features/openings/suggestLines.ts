import { Chess } from 'chess.js'
import { epd, uciOf } from '../../chess/util'

/**
 * Repertoire suggestions from the user's own games: lines they already play by habit, surfaced
 * so they can make them deliberate with one tap. A sequence you have actually played five times
 * is the best possible opening to drill — it is already yours, it just isn't sharp yet.
 *
 * The scan walks the first plies of every game into a trie; sequences at least three games share
 * become candidates, only the longest extension of each, and anything already fully trained is
 * filtered out — the point is closing the gap between habit and preparation, not duplicating it.
 */

export interface GameLineInput {
  /** full move list in SAN, from the standard initial position */
  sans: string[]
  color: 'w' | 'b'
}

export interface LineSuggestion {
  sans: string[]
  color: 'w' | 'b'
  games: number
}

const MAX_PLY = 12
const MIN_GAMES = 3
const MIN_PLY = 4

interface Trie {
  games: number
  children: Map<string, Trie>
}

function trie(): Trie {
  return { games: 0, children: new Map() }
}

/**
 * The repeated opening sequences of a game set, longest-extension only, most-played first.
 * Pure: games and repertoire coverage in, suggestions out.
 */
export function suggestLines(
  games: GameLineInput[],
  trained: { epd: string; uci: string; color: 'w' | 'b' }[],
  opts: { minGames?: number; maxPly?: number; limit?: number } = {},
): LineSuggestion[] {
  const minGames = opts.minGames ?? MIN_GAMES
  const maxPly = opts.maxPly ?? MAX_PLY
  const limit = opts.limit ?? 5
  const out: LineSuggestion[] = []

  for (const color of ['w', 'b'] as const) {
    const root = trie()
    let inserted = 0
    for (const game of games) {
      if (game.color !== color) continue
      const plies = game.sans.slice(0, maxPly)
      if (plies.length < MIN_PLY) continue
      let node = root
      inserted++
      for (const san of plies) {
        let child = node.children.get(san)
        if (!child) {
          child = trie()
          node.children.set(san, child)
        }
        child.games++
        node = child
      }
    }
    if (!inserted) continue

    // walk the trie collecting maximal sequences: nodes past the threshold whose children all
    // drop below it — the deepest point the crowd of games agrees on
    const candidates: { sans: string[]; games: number }[] = []
    const walk = (node: Trie, path: string[]) => {
      const deep = [...node.children.entries()].filter(([, c]) => c.games >= minGames)
      if (!deep.length) {
        if (path.length >= MIN_PLY) candidates.push({ sans: path, games: node.games })
        return
      }
      for (const [san, child] of deep) walk(child, [...path, san])
    }
    walk(root, [])

    // coverage filter: drop sequences the repertoire already trains end to end
    const trainedKeys = new Set(trained.filter((r) => r.color === color).map((r) => `${r.epd}|${r.uci}`))
    for (const cand of candidates) {
      // a suggestion ends on a user move: drilling stops where the player's decision stops
      const sans = trimToUserMove(cand.sans, color)
      if (sans.length < MIN_PLY) continue
      if (fullyTrained(sans, color, trainedKeys)) continue
      out.push({ sans, color, games: cand.games })
    }
  }

  return out.sort((a, b) => b.games - a.games || b.sans.length - a.sans.length).slice(0, limit)
}

/** Cuts a sequence after the last user move in it — the opponent's reply past it is their secret. */
function trimToUserMove(sans: string[], color: 'w' | 'b'): string[] {
  const lastUserPly = sans.reduce((acc, _san, i) => {
    const mover = i % 2 === 0 ? 'w' : 'b'
    return mover === color ? i : acc
  }, -1)
  return sans.slice(0, lastUserPly + 1)
}

/** Every user-move position of the sequence already trained with the same move: nothing to add. */
function fullyTrained(sans: string[], color: 'w' | 'b', trainedKeys: Set<string>): boolean {
  const c = new Chess()
  let userMoves = 0
  for (const san of sans) {
    const fen = c.fen()
    const turn = c.turn()
    const m = c.move(san)
    if (turn === color) {
      userMoves++
      if (!trainedKeys.has(`${epd(fen)}|${uciOf(m)}`)) return false
    }
  }
  return userMoves > 0
}
