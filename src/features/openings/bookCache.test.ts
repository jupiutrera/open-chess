import { describe, expect, it } from 'vitest'
import { bookKey } from './bookCache'

describe('bookKey', () => {
  it('keeps masters rows bare — the pre-band cache history stays valid', () => {
    expect(bookKey('epd-xyz', 'masters')).toBe('epd-xyz')
  })

  it('prefixes band rows so the same position can coexist per model', () => {
    expect(bookKey('epd-xyz', '1600')).toBe('l1600|epd-xyz')
    expect(bookKey('epd-xyz', '1600')).not.toBe(bookKey('epd-xyz', '2200'))
  })
})
