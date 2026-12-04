import { describe, expect, it } from 'vitest'
import { parsePlaySetup } from './playSetup'

describe('parsePlaySetup', () => {
  it('offers White, no clock and the default bots on a first visit', () => {
    expect(parsePlaySetup(null)).toEqual({ picks: {}, color: 'w', tc: 'none' })
  })

  it('keeps the picks, colour and clock it stored', () => {
    const raw = JSON.stringify({ picks: { bots: 'kira', challenges: 'sf-panic' }, color: 'b', tc: '10+0' })
    expect(parsePlaySetup(raw)).toEqual({ picks: { bots: 'kira', challenges: 'sf-panic' }, color: 'b', tc: '10+0' })
  })

  it('drops what it cannot read', () => {
    expect(parsePlaySetup('not json')).toEqual({ picks: {}, color: 'w', tc: 'none' })
    expect(parsePlaySetup(JSON.stringify({ picks: { bots: 3, other: 'x' }, color: 'green', tc: 'nonsense' }))).toEqual({
      picks: {},
      color: 'w',
      tc: 'none',
    })
  })
})
