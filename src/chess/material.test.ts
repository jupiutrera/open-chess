import { describe, expect, it } from 'vitest'
import { materialOf, missingPieces } from './material'

describe('missingPieces', () => {
  it('lists what is gone in the given order', () => {
    expect(missingPieces({ p: 8, n: 2, q: 1 }, { p: 7, n: 1, q: 0 }, ['q', 'n', 'p'])).toEqual(['q', 'n', 'p'])
  })

  it('cancels a promoted pawn against the piece it became', () => {
    expect(missingPieces({ p: 8, q: 1 }, { p: 7, q: 2 }, ['q', 'p'])).toEqual([])
  })

  it('ignores letters left out of the order', () => {
    expect(missingPieces({ p: 1, k: 1 }, { p: 0, k: 0 }, ['p'])).toEqual(['p'])
  })
})

describe('materialOf', () => {
  it('adds up the worth of every piece', () => {
    expect(materialOf({ q: 1, p: 3 }, (l) => (l === 'q' ? 9 : 1))).toBe(12)
  })
})
