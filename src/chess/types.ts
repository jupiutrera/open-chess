/** A side of the board, as chess.js and FEN name it. */
export type Side = 'w' | 'b'

export type GameResult = '1-0' | '0-1' | '1/2-1/2'

/** How a game played here can end: each one is a `play.by.*` key. */
export type EndReason =
  | 'checkmate'
  | 'stalemate'
  | 'insufficient'
  | 'repetition'
  | 'fifty'
  | 'resign'
  | 'timeout'
  | 'agreement'
  | 'timeoutVsInsufficient'
  | 'goal'

/**
 * A finished game. `Reason` widens to `string` where the end comes from outside, such as an
 * imported game's Termination header.
 */
export interface GameEnd<Reason extends string = EndReason> {
  result: GameResult
  reason: Reason
}
