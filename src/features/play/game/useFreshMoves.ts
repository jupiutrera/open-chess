import { useCallback, useEffect, useRef } from 'react'

/** What is known about the moves of a game: how many there were, and which count was last reached by a move played now. */
export interface FreshState {
  seen: number
  /** a resumed game's moves have yet to arrive all at once */
  resuming: boolean
  freshAt: number
}

/**
 * The state of a game that has `count` moves on the board; `resumedMoves` is how many a save is about to put back.
 * A save with no moves brings nothing: the first move after it is a move played.
 */
export const startFresh = (count: number, resumedMoves: number): FreshState => ({ seen: count, resuming: resumedMoves > 0 && count === 0, freshAt: 0 })

/** The game now has `count` moves: was the last one played just now (and not brought back)? */
export function stepFresh(s: FreshState, count: number): { state: FreshState; fresh: boolean } {
  // the moves of a resumed game arrive all at once: not moves to comment on
  if (s.resuming && s.seen === 0 && count > 0) return { state: { ...s, seen: count, resuming: false }, fresh: false }
  // exactly one move more than before is a move played; fewer is a takeback or a rematch, more a replay
  const fresh = count === s.seen + 1
  return { state: { ...s, seen: count, freshAt: fresh ? count : s.freshAt }, fresh }
}

/**
 * Tells moves played just now from moves that merely came back on the board (a takeback, a resumed
 * game, a rematch), so the bot only talks about the former. `onMove` gets the index of each new
 * move and the move count; `isFresh(count)` says whether the last move of a game of that length
 * was played just now (for lines that wait for the engine's verdict on it).
 */
export function useFreshMoves(count: number, resumedMoves: number, onMove: (index: number, count: number) => void) {
  const state = useRef(startFresh(count, resumedMoves))
  const latest = useRef(onMove)
  latest.current = onMove

  useEffect(() => {
    const step = stepFresh(state.current, count)
    state.current = step.state
    if (step.fresh) latest.current(count - 1, count)
  }, [count])

  const isFresh = useCallback((n: number) => state.current.freshAt === n, [])
  /** A rematch: whatever came before is over. */
  const reset = useCallback(() => {
    state.current = { ...state.current, resuming: false, freshAt: 0 }
  }, [])
  return { isFresh, reset }
}
