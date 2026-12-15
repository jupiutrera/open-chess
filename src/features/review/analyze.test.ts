import { describe, expect, it } from 'vitest'
import type { SearchResult } from '../../engine/engine'
import { isCut } from './analyze'

const result = (lines: number, depth: number, stopped?: true): SearchResult => ({
  bestmove: 'e2e4',
  lines: Array.from({ length: lines }, (_, i) => ({ multipv: i + 1, depth, score: { cp: 10 }, pv: ['e2e4'] })),
  depth,
  ...(stopped && { stopped }),
})

describe('isCut', () => {
  it('flags a search that returned no lines', () => {
    expect(isCut(result(0, 0))).toBe(true)
  })
  it('flags a search another one stopped, however deep it got', () => {
    expect(isCut(result(2, 6, true))).toBe(true)
    // stopped late, near the time cap: the old time-based guess kept these
    expect(isCut(result(2, 13, true))).toBe(true)
  })
  it('accepts one that reached the depth, or ran out of time on its own', () => {
    expect(isCut(result(2, 14))).toBe(false)
    expect(isCut(result(2, 9))).toBe(false)
  })
})
