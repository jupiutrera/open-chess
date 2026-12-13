import { describe, expect, it } from 'vitest'
import { parseLocalSetup } from './localSetup'

describe('parseLocalSetup', () => {
  it('offers no clock and no auto-flip on a first visit', () => {
    expect(parseLocalSetup(null)).toEqual({ tc: 'none', autoFlip: false })
  })

  it('keeps the clock and the switch it stored', () => {
    expect(parseLocalSetup(JSON.stringify({ tc: '10+0', autoFlip: true }))).toEqual({ tc: '10+0', autoFlip: true })
    // a custom clock survives too
    expect(parseLocalSetup(JSON.stringify({ tc: '7+3', autoFlip: false }))).toEqual({ tc: '7+3', autoFlip: false })
  })

  it('drops what it cannot read', () => {
    expect(parseLocalSetup('not json')).toEqual({ tc: 'none', autoFlip: false })
    expect(parseLocalSetup('null')).toEqual({ tc: 'none', autoFlip: false })
    expect(parseLocalSetup(JSON.stringify({ tc: 'nonsense', autoFlip: 'yes' }))).toEqual({ tc: 'none', autoFlip: false })
  })
})
