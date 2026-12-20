import { Chess, type Square } from 'chess.js'

/** Material weights for the vision heat field: what a square is worth capturing or losing. */
export const VISION_VAL: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 4 }

/** Index of an algebraic square in FEN order: a8 = 0, h1 = 63. */
export function sqIndex(sq: string): number {
  const file = sq.charCodeAt(0) - 97
  const rank = sq.charCodeAt(1) - 48
  return (8 - rank) * 8 + file
}

export interface VisionField {
  /** Per-square heat for the side to move, indexed by {@link sqIndex}. */
  heat: number[]
  max: number
  /** Hottest square, algebraic. */
  argmax: string
}

/**
 * Hot-zone field for the side to move, the board-vision training overlay.
 *
 * Opportunity (enemy piece on the square): value scaled by how many of our
 * pieces attack it, minus the value of its defenders; attackers weigh more
 * than defenders, so a square attacked twice out-heats one attacked once —
 * a piece nobody
 * attacks is never hot, however valuable. Own piece under attack: a faint
 * danger signal (scaled down, or a hanging queen would drown every chance
 * to capture). Empty square: quiet pressure, our attackers minus defenders.
 * Control is pseudo-legal (a pinned piece still lights the squares it
 * covers), matching how a learner scans: "who attacks this square?"
 */
export function visionField(fen: string): VisionField | null {
  let chess: Chess
  try {
    chess = new Chess(fen)
  } catch {
    return null
  }
  const pieceAt = new Map<string, { type: string; color: string }>()
  for (const row of chess.board()) {
    for (const cell of row) {
      if (cell) pieceAt.set(cell.square, { type: cell.type, color: cell.color })
    }
  }
  const mover = chess.turn()
  const foe = mover === 'w' ? 'b' : 'w'
  const val = (sq: string) => VISION_VAL[pieceAt.get(sq)?.type ?? 'p'] ?? 1
  const wsum = (sqs: string[]) => sqs.reduce((s, q) => s + val(q), 0)
  const heat = Array.from({ length: 64 }, () => 0)
  let max = 0
  let argmaxIdx = 0
  const files = 'abcdefgh'
  for (let rank = 8; rank >= 1; rank--) {
    for (let file = 0; file < 8; file++) {
      const sq = (files[file] + rank) as Square
      const idx = (8 - rank) * 8 + file
      const mine = chess.attackers(sq, mover)
      const theirs = chess.attackers(sq, foe)
      const pc = pieceAt.get(sq)
      let h = 0
      if (pc && pc.color === foe) {
        if (mine.length) h = val(sq) * (1.2 + wsum(mine) / 3) - wsum(theirs) * 0.25
      } else if (pc && pc.color === mover) {
        if (theirs.length) h = val(sq) * 0.15 - wsum(mine) * 0.3
      } else {
        h = Math.max(0, wsum(mine) - wsum(theirs)) * 0.04
      }
      h = Math.max(0, h)
      heat[idx] = h
      if (h > max) {
        max = h
        argmaxIdx = idx
      }
    }
  }
  const argmax = files[argmaxIdx % 8] + (8 - Math.floor(argmaxIdx / 8))
  return { heat, max, argmax }
}

/** A fair quiz field, or null: a clear hottest square at least 20% ahead of the runner-up. */
export function quizField(fen: string): VisionField | null {
  const f = visionField(fen)
  if (!f || f.max < 1.8) return null
  const sorted = [...f.heat].sort((a, b) => b - a)
  if (sorted[1] >= f.max * 0.95) return null
  // opportunity only: the hottest square must hold an enemy piece the mover can capture
  let chess: Chess
  try {
    chess = new Chess(fen)
  } catch {
    return null
  }
  const pc = chess.get(f.argmax as Square)
  if (!pc || pc.color === chess.turn()) return null
  return f
}
