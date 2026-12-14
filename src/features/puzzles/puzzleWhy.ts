import { Chess } from 'chess.js'
import { backRankMate, discoveredAfter, forkAfter, pinAfter, trappedAfter, type Target } from '../../chess/tactics'
import { playUci } from '../../chess/util'
import { puzzleStartFen, type Puzzle } from './puzzlesData'

/**
 * Why the puzzle's solution works, read off the moves themselves. Solving a puzzle teaches
 * almost nothing if the pattern stays nameless — the moment of success (or failure) is exactly
 * when "that was a fork, and this is what a fork means" sticks. The detectors are the same ones
 * the game review uses, run over the solver's own winning moves instead of the mistakes.
 */

export type PuzzleWhy =
  | { key: 'fork'; san: string; targets: Target[] }
  | { key: 'pin'; san: string; pinned: Target; behind: Target }
  | { key: 'discovered'; san: string; sniper: Target; target: Target }
  | { key: 'trapped'; san: string; piece: Target }
  | { key: 'backRank' }
  | { key: 'smothered'; san: string }
  | { key: 'mate'; san: string; coverers: Target[] }

function sanOf(fen: string, uci: string): string | null {
  const c = new Chess(fen)
  const m = playUci(c, uci)
  return m?.san ?? null
}

/** The tactic the solution demonstrates, or null when the moves show nothing nameable. */
export function puzzleWhy(puzzle: Puzzle): PuzzleWhy | null {
  const startFen = puzzleStartFen(puzzle)
  const line = puzzle.moves.slice(1) // the opponent's setup move is already inside startFen

  // mate patterns name themselves first — a fork on the way to mate is not the point
  if (line.length) {
    const c = new Chess(startFen)
    let lastSan = ''
    let lastPiece = ''
    let mated = false
    for (const uci of line) {
      const m = playUci(c, uci)
      if (!m) break
      lastSan = m.san
      lastPiece = m.piece
      if (c.isCheckmate()) mated = true
    }
    if (mated) {
      if (backRankMate(startFen, line)) return { key: 'backRank' }
      const defender = c.turn()
      const king = c.board().flat().find((p) => p && p.type === 'k' && p.color === defender)
      if (king) {
        // neighbour squares of the mated king, for smothering and for who covers the flights
        const kf = king.square.charCodeAt(0)
        const kr = king.square.charCodeAt(1)
        const near: string[] = []
        for (let df = -1; df <= 1; df++)
          for (let dr = -1; dr <= 1; dr++) {
            if (!df && !dr) continue
            const f = kf + df
            const r = kr + dr
            if (f >= 97 && f <= 104 && r >= 49 && r <= 56) near.push(String.fromCharCode(f) + String.fromCharCode(r))
          }
        const own = near.filter((sq) => c.get(sq as never)?.color === defender).length
        if (lastPiece === 'n' && own >= 3) return { key: 'smothered', san: lastSan }
        // the solver's pieces that attack the king's flight squares — usually the mating piece
        // plus the quiet support that makes it mate rather than a check
        const cover = new Map<string, number>()
        for (const sq of near) {
          for (const from of c.attackers(sq as never, defender === 'w' ? 'b' : 'w')) {
            const p = c.get(from)
            if (p) cover.set(from, (cover.get(from) ?? 0) + 1)
          }
        }
        const coverers = [...cover.entries()]
          .sort((a, b) => b[1] - a[1])
          .slice(0, 2)
          .flatMap(([square]) => {
            const p = c.get(square as never)
            return p ? [{ piece: p.type, square: square as Target['square'] }] : []
          })
        return { key: 'mate', san: lastSan, coverers }
      }
      return { key: 'mate', san: lastSan, coverers: [] }
    }
  }

  // walk the line; the solver moves first, then alternately — the first nameable hit is the point
  const c = new Chess(startFen)
  for (let i = 0; i < line.length; i++) {
    const uci = line[i]
    const fen = c.fen()
    if (i % 2 === 0) {
      const fork = forkAfter(fen, uci)
      if (fork) return { key: 'fork', san: sanOf(fen, uci) ?? uci, targets: fork.targets }
      const pin = pinAfter(fen, uci)
      if (pin) return { key: 'pin', san: sanOf(fen, uci) ?? uci, pinned: pin.pinned, behind: pin.behind }
      const disc = discoveredAfter(fen, uci)
      if (disc) return { key: 'discovered', san: sanOf(fen, uci) ?? uci, sniper: disc.sniper, target: disc.target }
      const trapped = trappedAfter(fen, uci)
      if (trapped) return { key: 'trapped', san: sanOf(fen, uci) ?? uci, piece: trapped }
    }
    if (!playUci(c, uci)) break
  }
  return null
}
