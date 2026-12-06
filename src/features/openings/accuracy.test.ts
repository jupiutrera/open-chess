import { describe, expect, it } from 'vitest'
import { accuracyByPosition, lineAccuracy } from './accuracy'

const row = (epd: string, correct: number) => ({ epd, color: 'w' as const, correct, ms: 1000, at: 0 })

describe('accuracyByPosition', () => {
  it('aggregates per position and total', () => {
    const rows = [row('a', 1), row('a', 0), row('b', 1)]
    const { byEpd, total } = accuracyByPosition(rows)
    expect(byEpd.get('a')?.rate).toBeCloseTo(0.5)
    expect(byEpd.get('b')?.rate).toBe(1)
    expect(total.attempts).toBe(3)
    expect(total.rate).toBeCloseTo(2 / 3)
  })

  it('empty history has no rate', () => {
    expect(accuracyByPosition([]).total.rate).toBeUndefined()
  })
})

describe('lineAccuracy', () => {
  it('counts only positions of the line', () => {
    const rows = [row('a', 1), row('b', 0), row('c', 1)]
    const acc = lineAccuracy(rows, ['a', 'b'])
    expect(acc.attempts).toBe(2)
    expect(acc.rate).toBeCloseTo(0.5)
  })
})
