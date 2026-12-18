import { describe, expect, it } from 'vitest'
import { variantGameUrl } from './links'

describe('variant links', () => {
  it('names the seats and the clock', () => {
    expect(variantGameUrl('gardner', { bot: 'lola', color: 'w', tc: 'none' })).toBe('/variants/gardner/play?bot=lola&color=w&tc=none')
    expect(variantGameUrl('gardner', { tc: '5+0', twoPlayers: true, autoFlip: true, resume: true })).toBe('/variants/gardner/play?vs=human&tc=5%2B0&flip=1&resume=1')
  })
})
