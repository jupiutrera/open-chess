/**
 * Stockfish only takes material a real game can reach: at most 32 pieces, 8 pawns a side, and no more
 * queens, rooks, bishops and knights than the starting ones plus one for each pawn missing. Handed anything
 * else its worker ends without an answer, so those positions go to Fairy-Stockfish (see crowded.ts).
 * Only the board is read: kings, checks and pawns on the back ranks are for `positionProblem` to refuse.
 */
export function stockfishTakes(fen: string): boolean {
  const count: Record<string, number> = {}
  let total = 0
  for (const ch of fen.trim().split(/\s+/)[0]) {
    if (!/[a-z]/i.test(ch)) continue
    count[ch] = (count[ch] ?? 0) + 1
    total++
  }
  if (total > 32) return false
  for (const white of [true, false]) {
    const n = (piece: string) => count[white ? piece.toUpperCase() : piece] ?? 0
    const promoted = Math.max(0, n('q') - 1) + Math.max(0, n('r') - 2) + Math.max(0, n('b') - 2) + Math.max(0, n('n') - 2)
    if (n('p') + promoted > 8) return false
  }
  return true
}
