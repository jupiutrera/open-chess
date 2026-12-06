import { describe, expect, it } from 'vitest'
import { lineMastery, weaknessOf, weakest } from './repertoireStats'

describe('weaknessOf', () => {
  it('untouched positions are weakest', () => {
    expect(weaknessOf({ reps: 0, interval: 0, ease: 2.5 })).toBe(100)
  })

  it('long-interval positions are solid', () => {
    expect(weaknessOf({ reps: 6, interval: 30, ease: 2.5 })).toBeLessThan(20)
  })

  it('failed cards with low ease stay weak', () => {
    const weak = weaknessOf({ reps: 2, interval: 1, ease: 1.4 })
    const strong = weaknessOf({ reps: 2, interval: 1, ease: 2.5 })
    expect(weak).toBeGreaterThan(strong)
  })
})

describe('weakest', () => {
  it('orders weakest first and respects the limit', () => {
    const rows = [
      { reps: 5, interval: 20, ease: 2.5, due: 0 },
      { reps: 0, interval: 0, ease: 2.5, due: 0 },
      { reps: 1, interval: 1, ease: 1.5, due: 1 },
    ]
    const idx = weakest(rows, 2)
    expect(idx).toHaveLength(2)
    expect(idx[0]).toBe(1) // the untouched one
  })
})

describe('lineMastery', () => {
  it('is zero without rows and grows with reps', () => {
    expect(lineMastery([])).toBe(0)
    expect(lineMastery([{ reps: 4, interval: 10 }])).toBeGreaterThan(lineMastery([{ reps: 1, interval: 1 }]))
  })
})
