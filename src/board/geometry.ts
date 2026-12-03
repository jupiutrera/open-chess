/**
 * Square names and where a square sits on a board as it is seen, for boards of any size up to
 * 12 files (the standard board and the variants' boards alike).
 */
import type { Side } from '../chess/types'

export const FILES = 'abcdefghijkl'

/** How a screen may name the side at the bottom: 'w' | 'b', or chessground's 'white' | 'black'. */
export type BoardSide = Side | 'white' | 'black'

export const toSide = (o: BoardSide): Side => (o === 'b' || o === 'black' ? 'b' : 'w')

export const squareName = (file: number, rank: number) => `${FILES[file]}${rank + 1}`

/** File and rank (both from 0) of a square name. */
export function squareCoords(square: string): { file: number; rank: number } {
  return { file: FILES.indexOf(square[0]), rank: Number(square.slice(1)) - 1 }
}

/** Column and row (both from 0, from the top-left corner) of a square as the board is seen. */
export function squareCell(square: string, orientation: Side, width = 8, height = 8): { col: number; row: number } {
  const { file, rank } = squareCoords(square)
  return orientation === 'w' ? { col: file, row: height - 1 - rank } : { col: width - 1 - file, row: rank }
}

/**
 * Where a mark on a square's top-right corner goes, in percent of the board: the corner,
 * pulled `inset` percent back into the square.
 */
export function cornerPercent(square: string, orientation: Side, inset: number, width = 8, height = 8): { left: string; top: string } {
  const { col, row } = squareCell(square, orientation, width, height)
  return { left: `${((col + 1) / width) * 100 - inset}%`, top: `${(row / height) * 100 + inset}%` }
}
