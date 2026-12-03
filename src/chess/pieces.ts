import type { PieceSymbol } from 'chess.js'

export type Role = 'pawn' | 'knight' | 'bishop' | 'rook' | 'queen' | 'king'

/** chess.js piece letters to the role names of chessground's sprites and the `common.piece.*` keys. */
export const ROLE_BY_LETTER: Record<PieceSymbol, Role> = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' }

export const LETTER_BY_ROLE: Record<Role, PieceSymbol> = { pawn: 'p', knight: 'n', bishop: 'b', rook: 'r', queen: 'q', king: 'k' }

/** The role of a lower-case letter, or undefined for anything that is not a standard piece. */
export const roleOf = (letter: string): Role | undefined => ROLE_BY_LETTER[letter as PieceSymbol]

/** What a piece is worth in pawns, by role; the variants' fairy pieces by their usual worth. */
export const PIECE_WORTH: Record<string, number> = {
  pawn: 1,
  knight: 3,
  bishop: 3,
  rook: 5,
  queen: 9,
  king: 0,
  amazon: 12,
  chancellor: 8,
  archbishop: 7,
  commoner: 3,
  royalKnight: 0,
}

/** The same worth by chess.js letter. */
export const PIECE_VALUE = Object.fromEntries(Object.entries(ROLE_BY_LETTER).map(([letter, role]) => [letter, PIECE_WORTH[role]])) as Record<PieceSymbol, number>
