import { Chess, type Move, type Square, type Color } from 'chess.js'
import type { Key } from '@lichess-org/chessground/types'
import { PIECE_VALUE } from './pieces'
import { materialOf, missingPieces } from './material'
import type { GameEnd, Side } from './types'

export { PIECE_VALUE } from './pieces'

export const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'

/** Moves grouped by their origin square. */
export function movesByOrigin<M extends { from: string }>(moves: M[]): Map<string, M[]> {
  const out = new Map<string, M[]>()
  for (const m of moves) {
    const list = out.get(m.from)
    if (list) list.push(m)
    else out.set(m.from, [m])
  }
  return out
}

/** Legal destinations in the shape chessground expects. */
export function toDests(chess: Chess): Map<Key, Key[]> {
  const dests = new Map<Key, Key[]>()
  for (const [from, moves] of movesByOrigin(chess.moves({ verbose: true }))) dests.set(from as Key, moves.map((m) => m.to as Key))
  return dests
}

export function uciOf(m: Pick<Move, 'from' | 'to' | 'promotion'>): string {
  return m.from + m.to + (m.promotion ?? '')
}

/** A move in UCI on any board up to 12 files and ranks: "e2e4", "a7a8q", "a9a10". */
const UCI_MOVE = /^([a-l]\d{1,2})([a-l]\d{1,2})([a-z])?$/

/**
 * The squares of a UCI move. Anything else (a drop, "(none)") has empty squares, which chess.js
 * rejects and `isUciMove` tells apart.
 */
export function parseUci(uci: string): { from: Square; to: Square; promotion?: string } {
  const m = UCI_MOVE.exec(uci)
  return { from: (m?.[1] ?? '') as Square, to: (m?.[2] ?? '') as Square, promotion: m?.[3] }
}

export const isUciMove = (uci: string) => UCI_MOVE.test(uci)

/** The side to move in a FEN. */
export function fenTurn(fen: string): Side {
  return fen.split(' ')[1] === 'b' ? 'b' : 'w'
}

/** Plays a UCI move, returns the move or null when illegal. */
export function playUci(chess: Chess, uci: string): Move | null {
  try {
    return chess.move(parseUci(uci))
  } catch {
    return null
  }
}

export function isPromotion(chess: Chess, from: string, to: string): boolean {
  const piece = chess.get(from as Square)
  if (!piece || piece.type !== 'p') return false
  return (piece.color === 'w' && to[1] === '8') || (piece.color === 'b' && to[1] === '1')
}

/** FEN without the move counters: identifies a position for opening lookup. */
export function epd(fen: string): string {
  return fen.split(' ').slice(0, 4).join(' ')
}

/** How a move list from this FEN is numbered: its first move number and whether Black moves first. */
export function moveNumbering(fen: string): { startNumber: number; blackFirst: boolean } {
  const parts = fen.trim().split(/\s+/)
  // the move number is the last field: a variant's FEN may carry a counter of its own before the clocks
  const last = parts.length >= 6 ? parts[parts.length - 1] : undefined
  return { startNumber: Math.max(1, Number(last) || 1), blackFirst: parts[1] === 'b' }
}

/** Converts a list of UCI moves from a FEN to SAN. */
export function uciLineToSan(fen: string, ucis: string[], max = 99): string[] {
  const c = new Chess(fen)
  const out: string[] = []
  for (const u of ucis.slice(0, max)) {
    const m = playUci(c, u)
    if (!m) break
    out.push(m.san)
  }
  return out
}

export function materialCount(chess: Chess, color: Color): number {
  let total = 0
  for (const row of chess.board()) for (const sq of row) if (sq && sq.color === color) total += PIECE_VALUE[sq.type]
  return total
}

/** The order the player bars list captured pieces in. */
const CAPTURABLE = ['q', 'r', 'b', 'n', 'p'] as const

/** Non-king pieces of each colour on the board part of a FEN. */
function pieceCounts(fen: string): Record<Color, Record<string, number>> {
  const counts = { w: { p: 0, n: 0, b: 0, r: 0, q: 0 }, b: { p: 0, n: 0, b: 0, r: 0, q: 0 } } as Record<Color, Record<string, number>>
  for (const ch of fen.split(' ')[0]) {
    const lower = ch.toLowerCase()
    if ('pnbrq'.includes(lower)) counts[ch === lower ? 'b' : 'w'][lower]++
  }
  return counts
}

/**
 * Captured pieces per side and the material difference, for the player bars. Counted
 * against the material of `startFen` (a custom position or a handicap challenge does not
 * start from the full set), and a promoted piece's extra copy cancels the pawn it came
 * from instead of showing that pawn as captured.
 */
export function capturedPieces(fen: string, startFen: string = START_FEN) {
  const start = pieceCounts(startFen)
  const now = pieceCounts(fen)
  const missing = (c: Color) => missingPieces(start[c], now[c], CAPTURABLE)
  const mat = (c: Color) => materialOf(now[c], (p) => PIECE_VALUE[p as keyof typeof PIECE_VALUE])
  return {
    // pieces white has captured = black pieces missing
    byWhite: missing('b'),
    byBlack: missing('w'),
    diff: mat('w') - mat('b'),
  }
}

/**
 * How the game in `chess` has ended, or null. `fiftyMoves: false` leaves the 50-move rule
 * out (it is a claim, not the end of the position), as Analysis wants.
 */
export function gameResultText(
  chess: Chess,
  { fiftyMoves = true }: { fiftyMoves?: boolean } = {},
): GameEnd | null {
  if (chess.isCheckmate()) return { result: chess.turn() === 'w' ? '0-1' : '1-0', reason: 'checkmate' }
  if (chess.isStalemate()) return { result: '1/2-1/2', reason: 'stalemate' }
  if (chess.isInsufficientMaterial()) return { result: '1/2-1/2', reason: 'insufficient' }
  if (chess.isThreefoldRepetition()) return { result: '1/2-1/2', reason: 'repetition' }
  if (fiftyMoves && chess.isDrawByFiftyMoves()) return { result: '1/2-1/2', reason: 'fifty' }
  return null
}

/**
 * Whether `color` could still deliver mate by some legal sequence (FIDE 6.9: a flag fall
 * is only a loss if the opponent can mate). A lone minor piece can only mate with help
 * from the other side's own pieces.
 */
export function canMate(chess: Chess, color: Color): boolean {
  let minors = 0
  let theirs = 0
  for (const row of chess.board())
    for (const sq of row) {
      if (!sq || sq.type === 'k') continue
      if (sq.color !== color) theirs++
      else if (sq.type === 'n' || sq.type === 'b') minors++
      else return true
    }
  return minors >= 2 || (minors === 1 && theirs > 0)
}

/** Result when `flagged` runs out of time. */
export function timeoutResult(chess: Chess, flagged: Color): GameEnd {
  const opp: Color = flagged === 'w' ? 'b' : 'w'
  if (!canMate(chess, opp)) return { result: '1/2-1/2', reason: 'timeoutVsInsufficient' }
  return { result: opp === 'w' ? '1-0' : '0-1', reason: 'timeout' }
}

/**
 * Cleans up a pasted FEN: fills in missing trailing fields, drops castling rights whose
 * king or rook is not on its home square and an en-passant square no pawn could have
 * just skipped. chess.js accepts (or rejects) these, and the engine misplays them.
 * Anything it can't read is returned trimmed, for positionProblem to report.
 */
export function normalizeFen(fen: string): string {
  const parts = fen.trim().split(/\s+/)
  const rows = parts[0]?.split('/') ?? []
  if (parts.length < 2 || rows.length !== 8) return parts.join(' ')
  const defaults = ['', '', '-', '-', '0', '1']
  for (let i = parts.length; i < 6; i++) parts.push(defaults[i])
  // grid[rank][file], rank 0 = rank 8
  const grid = rows.map((row) => row.replace(/\d/g, (d) => '.'.repeat(Number(d))))
  const at = (sq: string) => grid[8 - Number(sq[1])]?.[sq.charCodeAt(0) - 97] ?? ''
  const home: Record<string, [string, string, string, string]> = {
    K: ['e1', 'K', 'h1', 'R'],
    Q: ['e1', 'K', 'a1', 'R'],
    k: ['e8', 'k', 'h8', 'r'],
    q: ['e8', 'k', 'a8', 'r'],
  }
  const castling = parts[2]
    .split('')
    .filter((f) => home[f] && at(home[f][0]) === home[f][1] && at(home[f][2]) === home[f][3])
  parts[2] = castling.length ? [...new Set(castling)].join('') : '-'
  // a double push by the side that just moved: its pawn in front, both squares behind it empty
  const ep = parts[3]
  if (ep !== '-') {
    const file = ep[0]
    const ok =
      /^[a-h][36]$/.test(ep) &&
      (parts[1] === 'b'
        ? ep[1] === '3' && at(`${file}4`) === 'P' && at(`${file}3`) === '.' && at(`${file}2`) === '.'
        : ep[1] === '6' && at(`${file}5`) === 'p' && at(`${file}6`) === '.' && at(`${file}7`) === '.')
    if (!ok) parts[3] = '-'
  }
  return parts.slice(0, 6).join(' ')
}

export type PositionProblem = 'invalid' | 'kings' | 'pawns' | 'check'

/**
 * Why a FEN is not a playable position, or null. chess.js accepts some impossible ones
 * (e.g. the side not to move in check), which no engine can handle. How many pieces there are is not a
 * problem: a board set up by hand may hold forty pawns or nine queens (the engine layer copes, see
 * engine/material.ts). A pawn on the first or last rank is one: the rules have no move for it.
 */
export function positionProblem(fen: string): PositionProblem | null {
  // chess.js refuses a missing king and a pawn on a back rank too, but only as "invalid": read off the
  // board first, they get their own reason
  const rows = fen.trim().split(/\s+/)[0].split('/')
  if (rows.length === 8 && rows.every((row) => /^[pnbrqkPNBRQK1-8]+$/.test(row))) {
    const pieces = rows.join('')
    const count = (piece: string) => pieces.split(piece).length - 1
    if (count('K') !== 1 || count('k') !== 1) return 'kings'
    if (/[pP]/.test(rows[0] + rows[7])) return 'pawns'
  }
  let c: Chess
  try {
    c = new Chess(fen)
  } catch {
    return 'invalid'
  }
  const waiting: Color = c.turn() === 'w' ? 'b' : 'w'
  const king = c.board().flat().find((sq) => sq?.type === 'k' && sq.color === waiting)!
  if (c.isAttacked(king.square, c.turn())) return 'check'
  return null
}

export function uid(): string {
  return crypto.randomUUID()
}

/** A result as people write it: a draw is ½-½. */
export const formatResult = (result: string): string => result.replace('1/2-1/2', '½-½')
