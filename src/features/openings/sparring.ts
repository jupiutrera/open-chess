import { Chess } from 'chess.js'
import { epd, uciOf } from '../../chess/util'

/**
 * Opening sparring: how a bot steers the game into the user's repertoire. A steering move is
 * any legal move after which the position is one the user trains — a user-move position in
 * their repertoire for their color. The user then faces exactly the decisions they drilled,
 * inside a real game instead of a drill.
 *
 * Among the steering moves the choice is weighted by what humans actually play (the masters
 * book), so practice time goes to the realistic lines, not the coverage noise.
 */
export function sparringCandidates(fen: string, trainedEpds: ReadonlySet<string>): string[] {
  if (!trainedEpds.size) return []
  const c = new Chess(fen)
  const out: string[] = []
  for (const m of c.moves({ verbose: true })) {
    c.move(m)
    if (trainedEpds.has(epd(c.fen()))) out.push(uciOf(m))
    c.undo()
  }
  return out
}

/** Weighted pick among steering moves by human-play counts; uniform when the book is silent. */
export function pickSparring(candidates: string[], book: Record<string, number> | null, rand: () => number = Math.random): string | null {
  if (!candidates.length) return null
  const weighted = candidates.map((uci) => ({ uci, n: book?.[uci] ?? 0 }))
  const total = weighted.reduce((a, b) => a + b.n, 0)
  if (!total) return candidates[Math.floor(rand() * candidates.length)]
  let roll = rand() * total
  for (const w of weighted) {
    roll -= w.n
    if (roll <= 0) return w.uci
  }
  return weighted[weighted.length - 1].uci
}
