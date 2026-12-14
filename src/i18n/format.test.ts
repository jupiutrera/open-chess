import { describe, expect, it } from 'vitest'
import { dayFromKey, fmtDecimal, localDay } from './format'

describe('localDay', () => {
  it('uses the local calendar day, zero-padded', () => {
    expect(localDay(new Date(2024, 0, 5, 23, 59).getTime())).toBe('2024-01-05')
    expect(localDay(new Date(2024, 11, 31, 0, 1).getTime())).toBe('2024-12-31')
  })
})

describe('dayFromKey', () => {
  it('reads a localDay key back as local midnight', () => {
    expect(dayFromKey('2024-01-05').getTime()).toBe(new Date(2024, 0, 5).getTime())
    expect(localDay(dayFromKey('2024-12-31').getTime())).toBe('2024-12-31')
  })
})

describe('Brazilian Portuguese numbers', () => {
  it('uses the Portuguese decimal separator', () => {
    expect(fmtDecimal(87.5, 1, 'pt')).toBe('87,5')
  })
})
