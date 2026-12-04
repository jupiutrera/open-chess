import { describe, expect, it } from 'vitest'
import type { Bot } from '../bots'
import { playHubUrl } from './exits'

const bot = (extra: Partial<Bot> = {}) => ({ id: 'pip', ...extra }) as Bot

describe('playHubUrl', () => {
  it('keeps the bot and the clock', () => {
    expect(playHubUrl(bot(), '5+0')).toBe('/play?bot=pip&tc=5%2B0')
  })

  it('leaves out an untimed clock', () => {
    expect(playHubUrl(bot(), 'none')).toBe('/play?bot=pip')
  })

  it('opens the tab the bot is listed on', () => {
    expect(playHubUrl(bot({ challenge: 'drain' }), 'none')).toContain('tab=challenges')
  })
})
