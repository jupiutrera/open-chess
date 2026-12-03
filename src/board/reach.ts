/**
 * Where a piece could go on an empty board of any size, by its movement alone. Premoves are
 * planned before the opponent's reply, so blockers and checks are left to the moment they are
 * played (as chessground does on the standard board).
 */
import type { Side } from '../chess/types'
import { squareCoords, squareName } from './geometry'

type Step = [number, number]
const ROOK: Step[] = [[1, 0], [-1, 0], [0, 1], [0, -1]]
const BISHOP: Step[] = [[1, 1], [1, -1], [-1, 1], [-1, -1]]
const KNIGHT: Step[] = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]]

/** The standard pieces each kind moves like; fairy kinds combine them. */
const MOVES_LIKE: Record<string, string[]> = {
  amazon: ['queen', 'knight'],
  chancellor: ['rook', 'knight'],
  archbishop: ['bishop', 'knight'],
  commoner: ['king'],
  royalKnight: ['knight', 'king'],
}

export function reach(kind: string, from: string, color: Side, width: number, height: number): string[] {
  const { file, rank } = squareCoords(from)
  const out = new Set<string>()
  const add = (f: number, r: number) => {
    if (f >= 0 && f < width && r >= 0 && r < height && (f !== file || r !== rank)) out.add(squareName(f, r))
  }
  const ray = (steps: Step[]) => {
    for (const [df, dr] of steps) for (let i = 1; i < Math.max(width, height); i++) add(file + df * i, rank + dr * i)
  }
  for (const like of MOVES_LIKE[kind] ?? [kind]) {
    if (like === 'rook') ray(ROOK)
    else if (like === 'bishop') ray(BISHOP)
    else if (like === 'queen') ray([...ROOK, ...BISHOP])
    else if (like === 'knight') for (const [df, dr] of KNIGHT) add(file + df, rank + dr)
    else if (like === 'king') {
      for (const [df, dr] of [...ROOK, ...BISHOP]) add(file + df, rank + dr)
      // castling: two files along the home rank
      if (rank === (color === 'w' ? 0 : height - 1)) {
        add(file + 2, rank)
        add(file - 2, rank)
      }
    } else if (like === 'pawn') {
      const dir = color === 'w' ? 1 : -1
      add(file, rank + dir)
      if (rank === (color === 'w' ? 1 : height - 2)) add(file, rank + 2 * dir)
      add(file - 1, rank + dir)
      add(file + 1, rank + dir)
    } else ray([...ROOK, ...BISHOP])
  }
  return [...out]
}
