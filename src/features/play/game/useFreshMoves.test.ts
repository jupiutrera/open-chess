import { describe, expect, it } from 'vitest'
import { startFresh, stepFresh, type FreshState } from './useFreshMoves'

/** Plays a game's move counts through, returning which of them were moves played now. */
function run(start: FreshState, counts: number[]) {
  let state = start
  return counts.map((c) => {
    const r = stepFresh(state, c)
    state = r.state
    return r.fresh
  })
}

describe('stepFresh', () => {
  it('counts each move played one after the other', () => {
    expect(run(startFresh(0, 0), [1, 2, 3])).toEqual([true, true, true])
  })

  it('does not count the moves of a takeback', () => {
    // two moves taken back, then a new one
    expect(run(startFresh(0, 0), [1, 2, 3, 4, 2, 3])).toEqual([true, true, true, true, false, true])
    // a takeback to the same count the bot had commented on: the move after it is new again
    const s = run(startFresh(0, 0), [1, 2, 3, 2, 3])
    expect(s[3]).toBe(false)
    expect(s[4]).toBe(true)
  })

  it('does not count the moves of a resumed game, even a game of one move', () => {
    expect(run(startFresh(0, 5), [5, 6])).toEqual([false, true])
    expect(run(startFresh(0, 1), [1, 2])).toEqual([false, true])
    // a save with no moves brings nothing back: the first move is a move played
    expect(run(startFresh(0, 0), [1, 2])).toEqual([true, true])
  })

  it('does not count a rematch', () => {
    expect(run(startFresh(0, 0), [1, 2, 0, 1])).toEqual([true, true, false, true])
  })

  it('remembers the last count that was a move played now', () => {
    let state = startFresh(0, 0)
    for (const c of [1, 2, 3]) state = stepFresh(state, c).state
    expect(state.freshAt).toBe(3)
    // after a takeback the count is lower than that: the old move is not fresh
    state = stepFresh(state, 2).state
    expect(state.freshAt).toBe(3)
    expect(state.seen).toBe(2)
  })
})
