import { describe, expect, it } from 'vitest'
import { botGameUrl, resumeUrl } from './resume'

describe('botGameUrl', () => {
  it('leaves the defaults to the game screen without options', () => {
    expect(botGameUrl('martin')).toBe('/play/bot/martin')
  })

  it('carries the colour, the clock and a start position', () => {
    expect(botGameUrl('martin', { color: 'r', tc: '10+0' })).toBe('/play/bot/martin?color=r&tc=10%2B0')
    expect(botGameUrl('martin', { color: 'w', tc: 'none', fen: '8/8/8/8/8/8/8/K6k w - - 0 1' })).toBe(
      '/play/bot/martin?color=w&tc=none&fen=8%2F8%2F8%2F8%2F8%2F8%2F8%2FK6k+w+-+-+0+1',
    )
    expect(botGameUrl('martin', { color: 'b', tc: 'none', fen: null })).toBe('/play/bot/martin?color=b&tc=none')
  })

  it('carries a keep-playing fork origin', () => {
    expect(botGameUrl('martin', { color: 'w', tc: '10+0', forkOf: 'game-1' })).toBe(
      '/play/bot/martin?color=w&tc=10%2B0&forkOf=game-1',
    )
  })
})

describe('resumeUrl', () => {
  it('continues with the saved clock and side', () => {
    expect(resumeUrl('clone-x', { tc: '5+3', userColor: 'b' })).toBe('/play/bot/clone-x?tc=5%2B3&color=b&resume=1')
    expect(resumeUrl('martin', { tc: 'none' })).toBe('/play/bot/martin?tc=none&color=w&resume=1')
  })
})
