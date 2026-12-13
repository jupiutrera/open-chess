import type { Side } from '../../../chess/types'

/**
 * How many plies a takeback undoes: back to the user's own last move, so both plies when the
 * opponent has already answered and one while it is still to move. Two players at one screen
 * (`userColor` null) undo one at a time.
 */
export function takebackPlies(turn: Side, userColor: Side | null): number {
  return userColor !== null && turn === userColor ? 2 : 1
}
