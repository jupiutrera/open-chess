/**
 * Reading Fairy-Stockfish positions and moves: boards of any size, any piece letter.
 * Pure: the rules themselves are in rules.ts.
 */
import { squareName } from '../../board/geometry'
import { missingPieces, type PieceCounts } from '../../chess/material'
import { PIECE_WORTH, roleOf } from '../../chess/pieces'
import { isUciMove, parseUci } from '../../chess/util'

export interface BoardPiece {
  /** lower-case piece letter as in the FEN */
  letter: string
  color: 'w' | 'b'
}

export interface Position {
  width: number
  height: number
  /** pieces by square name ("e4", "j10") */
  pieces: Map<string, BoardPiece>
  turn: 'w' | 'b'
  /** three-check: the checks each side may still receive before losing */
  checksLeft?: { w: number; b: number }
}

export function parsePosition(fen: string): Position {
  const fields = fen.trim().split(/\s+/)
  // a pocket ("[...]") follows the board in drop variants; none of ours has one, but the engine may print it
  const rows = fields[0].replace(/\[.*\]$/, '').split('/')
  const pieces = new Map<string, BoardPiece>()
  let width = 0
  rows.forEach((row, i) => {
    const rank = rows.length - 1 - i
    let file = 0
    // digits may run together ("10" empty squares on a ten-file board)
    for (const token of row.match(/\d+|[a-zA-Z]/g) ?? []) {
      if (/\d/.test(token)) file += Number(token)
      else {
        pieces.set(squareName(file, rank), { letter: token.toLowerCase(), color: token === token.toLowerCase() ? 'b' : 'w' })
        file++
      }
    }
    width = Math.max(width, file)
  })
  const checks = fields.find((f, i) => i > 3 && /^\d+\+\d+$/.test(f))
  const [w, b] = checks ? checks.split('+').map(Number) : []
  return {
    width,
    height: rows.length,
    pieces,
    turn: fields[1] === 'b' ? 'b' : 'w',
    // the first number is what White may still give, i.e. what Black may still receive
    checksLeft: checks ? { w: b, b: w } : undefined,
  }
}

export interface VariantMove {
  uci: string
  from: string
  to: string
  /** the piece letter a pawn turns into */
  promotion?: string
}

/** A move as the board takes it; null for anything that is not a move from square to square (drops, which no variant here has). */
export function toVariantMove(uci: string): VariantMove | null {
  return isUciMove(uci) ? { uci, ...parseUci(uci) } : null
}

/** What a letter is in a variant: a fairy piece when the variant says so, the standard one otherwise. */
export function pieceKind(letter: string, fairy?: Record<string, string>): string {
  return fairy?.[letter] ?? roleOf(letter) ?? 'pawn'
}

/** Material on the board per side, in pawns, for the "who is ahead" hint. Fairy pieces by their usual worth. */
const worthOf = (letter: string, fairy?: Record<string, string>) => PIECE_WORTH[pieceKind(letter, fairy)] ?? 0

/** The order captured pieces are listed in: the least valuable first. */
const BY_WORTH = (fairy?: Record<string, string>) => (a: string, b: string) => worthOf(a, fairy) - worthOf(b, fairy)

/**
 * The letters each side has taken from the other since `start`: the opponent's pieces that are
 * gone, with a pawn that promoted counted as the piece it became and not as lost.
 */
export function capturedPieces(start: Position, now: Position, fairy?: Record<string, string>): { byWhite: string[]; byBlack: string[] } {
  const count = (pos: Position, color: 'w' | 'b') => {
    const n: PieceCounts = {}
    for (const p of pos.pieces.values()) if (p.color === color) n[p.letter] = (n[p.letter] ?? 0) + 1
    return n
  }
  const missing = (color: 'w' | 'b') => {
    const was = count(start, color)
    return missingPieces(was, count(now, color), Object.keys(was).sort(BY_WORTH(fairy)))
  }
  return { byWhite: missing('b'), byBlack: missing('w') }
}

export function materialDiff(pos: Position, fairy?: Record<string, string>): number {
  let diff = 0
  for (const p of pos.pieces.values()) diff += (p.color === 'w' ? 1 : -1) * worthOf(p.letter, fairy)
  return diff
}

/**
 * The rook that went with the king when `move` was a castling move, as [from, to]; null for any
 * other move. Found by what changed on the board, so it holds for any board size and any
 * castling notation: a piece of the mover's own side appeared on a square (not the move's
 * target) and the same piece left another one (not the move's origin).
 */
export function castlingRook(before: Position, after: Position, move: [string, string]): [string, string] | null {
  const mover = before.pieces.get(move[0])
  if (!mover) return null
  for (const [to, p] of after.pieces) {
    const was = before.pieces.get(to)
    if (to === move[1] || p.color !== mover.color || (was && was.color === p.color && was.letter === p.letter)) continue
    for (const [from, q] of before.pieces) {
      if (from === move[0] || q.color !== p.color || q.letter !== p.letter) continue
      const now = after.pieces.get(from)
      if (!now || now.color !== q.color || now.letter !== q.letter) return [from, to]
    }
  }
  return null
}
