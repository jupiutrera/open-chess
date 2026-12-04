import { Chess } from 'chess.js'

/** chess.js has no clone; replaying the history keeps the PGN intact. */
export function cloneWithHistory(c: Chess): Chess {
  const copy = new Chess()
  copy.loadPgn(c.pgn())
  return copy
}
