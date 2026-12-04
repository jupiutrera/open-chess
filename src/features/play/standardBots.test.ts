import { describe, expect, it } from 'vitest'
import { BOTS } from './bots'
import { CHALLENGE_BOTS, DEFAULT_BOT, STANDARD_BOTS, STANDARD_GROUPS } from './standardBots'

describe('standard bots', () => {
  it('splits the bots into standard and challenge ones', () => {
    expect(STANDARD_BOTS.length + CHALLENGE_BOTS.length).toBe(BOTS.length)
    expect(STANDARD_BOTS.every((b) => !b.challenge && STANDARD_GROUPS.includes(b.group))).toBe(true)
    expect(CHALLENGE_BOTS.every((b) => b.group === 'challenge')).toBe(true)
  })

  it('offers a standard bot by default', () => {
    expect(STANDARD_BOTS).toContain(DEFAULT_BOT)
    // Play offered BOTS[4] before the lists were shared
    expect(DEFAULT_BOT).toBe(BOTS[4])
  })
})
