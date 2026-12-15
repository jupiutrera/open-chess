import { describe, expect, it } from 'vitest'
import { PUSH_OVERLAP_MS, pushFrom } from './cursor'

describe('pushFrom', () => {
  it('pushes everything the first time', () => {
    expect(pushFrom(0, 1_000_000)).toBe(0)
  })

  it('goes back a little from the last push, for rows stamped while it ran', () => {
    expect(pushFrom(1_000_000, 1_060_000)).toBe(1_000_000 - PUSH_OVERLAP_MS)
    // a row stamped in the very millisecond the last push started is pushed again
    expect(1_000_000 > pushFrom(1_000_000, 1_000_000)).toBe(true)
  })

  it('pushes everything once when the clock is behind the cursor', () => {
    expect(pushFrom(1_000_000, 999_999)).toBe(0)
  })

  it('pushes everything for a cursor that cannot be read', () => {
    expect(pushFrom(Number.NaN, 1_000_000)).toBe(0)
    expect(pushFrom(-5, 1_000_000)).toBe(0)
    expect(pushFrom(Number.POSITIVE_INFINITY, 1_000_000)).toBe(0)
  })
})
