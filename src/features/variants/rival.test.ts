import { describe, expect, it } from 'vitest'
import { parseSetup } from './rival'

describe('parseSetup', () => {
  it('offers no clock and no auto-flip on a first visit', () => {
    expect(parseSetup(null)).toEqual({ colors: {}, tc: 'none', autoFlip: false })
  })

  it('keeps the colours, the clock and the switch it stored', () => {
    const raw = JSON.stringify({ colors: { gardner: 'b' }, tc: '5+0', autoFlip: true })
    expect(parseSetup(raw)).toEqual({ colors: { gardner: 'b' }, tc: '5+0', autoFlip: true })
  })

  it('reads a memory saved before auto-flip was kept', () => {
    expect(parseSetup(JSON.stringify({ colors: {}, tc: '10+0' }))).toEqual({ colors: {}, tc: '10+0', autoFlip: false })
  })

  it('drops what it cannot read', () => {
    expect(parseSetup('not json')).toEqual({ colors: {}, tc: 'none', autoFlip: false })
    expect(parseSetup('null')).toEqual({ colors: {}, tc: 'none', autoFlip: false })
    expect(parseSetup(JSON.stringify({ colors: 3, tc: 9, autoFlip: 'yes' }))).toEqual({ colors: {}, tc: 'none', autoFlip: false })
    expect(parseSetup(JSON.stringify({ tc: 'nonsense' })).tc).toBe('none')
  })
})
