import { Chess } from 'chess.js'
import { epd, uciOf } from '../../chess/util'
import type { RepertoireRow } from '../../db/db'

/**
 * The drill walks the repertoire as a tree from the root: the user recalls their move at every
 * position where their side is to move, the opponent answers with a move humans actually play
 * (frequency-weighted, restricted to what the repertoire covers). One walk ends where the
 * repertoire ends. A miss restarts the walk immediately — repetition is the point.
 */

export interface OppChoice {
  san: string
  /** how many repertoire lines continue with this move here */
  count: number
}

export interface DrillTree {
  /** EPD of a position with the user to move → their repertoire move and card */
  userMoves: Map<string, { san: string; uci: string; card: RepertoireRow }>
  /** EPD of a position with the opponent to move → covered continuations */
  oppMoves: Map<string, Map<string, OppChoice>>
  /** distinct line texts the tree was built from */
  lines: string[]
}

/**
 * Builds the walkable tree from the repertoire cards of one side. Cards carry their line as
 * space-separated SANs from the start position; replaying every distinct line yields both the
 * user positions (a card each) and the opponent branching inside the repertoire.
 */
export function buildTree(cards: RepertoireRow[], color: 'w' | 'b'): DrillTree {
  const userMoves = new Map<string, { san: string; uci: string; card: RepertoireRow }>()
  const oppMoves = new Map<string, Map<string, OppChoice>>()
  const byEpd = new Map(cards.map((c) => [c.epd, c]))
  const lines = [...new Set(cards.map((c) => c.line).filter(Boolean))].sort()
  for (const line of lines) {
    const chess = new Chess()
    for (const san of line.split(' ').filter(Boolean)) {
      const key = epd(chess.fen())
      let m
      try {
        m = chess.move(san)
      } catch {
        break
      }
      if (m.color !== color) {
        // the opponent played it: a continuation the drill may pick
        let choices = oppMoves.get(key)
        if (!choices) oppMoves.set(key, (choices = new Map()))
        const uci = uciOf(m)
        const known = choices.get(uci)
        if (known) known.count += 1
        else choices.set(uci, { san: m.san, count: 1 })
      } else {
        const card = byEpd.get(key)
        if (card && !userMoves.has(key)) userMoves.set(key, { san: card.san, uci: card.uci, card })
      }
    }
  }
  // positions with a card but no surviving line text still walk as one-move stumps
  for (const card of cards) {
    if (!userMoves.has(card.epd)) userMoves.set(card.epd, { san: card.san, uci: card.uci, card })
  }
  return { userMoves, oppMoves, lines }
}

/**
 * Picks the opponent's reply among the repertoire-covered continuations, weighted by how often
 * humans play each move (`freq`: uci → games, from the masters book) when known. Moves humans
 * never play keep a small base weight: they are in the repertoire, so they get trained. Without
 * frequency data the repertoire's own line counts weigh the pick.
 */
export function chooseOpponent(
  choices: Map<string, OppChoice> | undefined,
  freq: Record<string, number> | null,
  rng: () => number = Math.random,
): string | null {
  if (!choices?.size) return null
  const entries: [string, number][] = []
  for (const [uci, c] of choices) {
    const weight = freq ? Math.max(1, freq[uci] ?? 0) : c.count
    entries.push([uci, weight])
  }
  const total = entries.reduce((s, [, w]) => s + w, 0)
  let roll = rng() * total
  for (const [uci, w] of entries) {
    roll -= w
    if (roll <= 0) return uci
  }
  return entries[entries.length - 1][0]
}

/** XP for one correct recall: fast answers pay a bonus, combos multiply. */
export function xpForCorrect(ms: number, combo: number): number {
  const speed = ms < 2000 ? 5 : ms < 4000 ? 3 : ms < 8000 ? 1 : 0
  const mult = 1 + Math.min(combo, 20) * 0.05
  return Math.round((10 + speed) * mult)
}

export interface DrillScore {
  xp: number
  combo: number
  bestCombo: number
  corrects: number
  misses: number
  walks: number
  /** walks finished without a single miss */
  cleanWalks: number
}

export const freshScore = (): DrillScore => ({ xp: 0, combo: 0, bestCombo: 0, corrects: 0, misses: 0, walks: 0, cleanWalks: 0 })

/** A correct answer grows the combo and pays XP immediately. */
export function scoreCorrect(s: DrillScore, ms: number): { score: DrillScore; gained: number } {
  const combo = s.combo + 1
  const gained = xpForCorrect(ms, s.combo)
  return {
    gained,
    score: { ...s, combo, bestCombo: Math.max(s.bestCombo, combo), corrects: s.corrects + 1, xp: s.xp + gained },
  }
}

/** A miss is cheap but honest: the combo resets, nothing else is taken away. */
export function scoreMiss(s: DrillScore): DrillScore {
  return { ...s, combo: 0, misses: s.misses + 1 }
}

/** A finished walk counts; a clean one counts towards the session target. */
export function scoreWalk(s: DrillScore, hadMiss: boolean): DrillScore {
  return { ...s, walks: s.walks + 1, cleanWalks: s.cleanWalks + (hadMiss ? 0 : 1) }
}

/** Session target: clean walks scale with repertoire size so a session stays in the minutes. */
export function sessionTarget(treeSize: number): number {
  if (treeSize <= 6) return 3
  if (treeSize <= 20) return 4
  return 5
}

/** Mastery tier of one position from its card's SM-2 state: repetition count drives the belt. */
export function masteryOf(card: Pick<RepertoireRow, 'reps' | 'interval'>): 0 | 1 | 2 | 3 | 4 {
  if (card.interval >= 21) return 4
  if (card.reps >= 4) return 3
  if (card.reps >= 2) return 2
  if (card.reps >= 1) return 1
  return 0
}
