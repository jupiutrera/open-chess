import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { clearLiveGame, loadLiveGame, saveLiveGame } from './liveGame'

let data: Map<string, string>
let full: boolean

beforeEach(() => {
  data = new Map()
  full = false
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => {
      if (full) throw new DOMException('full', 'QuotaExceededError')
      data.set(k, v)
    },
    removeItem: (k: string) => void data.delete(k),
  })
})

afterEach(() => vi.unstubAllGlobals())

const bot = { kind: 'bot' as const, botId: 'pip', userColor: 'w' as const, tc: 'none', sans: ['e4', 'e5'] }
const variant = { kind: 'variant' as const, variantId: 'crazyhouse', tc: 'none', sans: ['e4'], moves: ['e2e4'] }

describe('live game', () => {
  it('saves a game and resumes it, stamped with the time', () => {
    saveLiveGame(bot)
    expect(loadLiveGame('bot')).toMatchObject({ ...bot, savedAt: expect.any(Number) })
    // one slot per mode
    expect(loadLiveGame('local')).toBeNull()
  })

  it('never wipes a saved game with an empty one', () => {
    saveLiveGame(bot)
    saveLiveGame({ ...bot, sans: [] })
    expect(loadLiveGame('bot')?.sans).toEqual(['e4', 'e5'])
    saveLiveGame({ ...variant, moves: [] })
    expect(loadLiveGame('variant')).toBeNull()
  })

  it('replays variant games by their UCI moves', () => {
    saveLiveGame(variant)
    expect(loadLiveGame('variant')?.moves).toEqual(['e2e4'])
    data.set('oc-live-variant', JSON.stringify({ ...variant, moves: 'e2e4' }))
    expect(loadLiveGame('variant')).toBeNull()
    data.set('oc-live-variant', JSON.stringify({ ...variant, variantId: undefined }))
    expect(loadLiveGame('variant')).toBeNull()
  })

  it('ignores whatever stored value is not a game of that mode', () => {
    for (const raw of ['{"half":', 'null', '42', '"text"', '[]', JSON.stringify({ ...bot, kind: 'local' }), JSON.stringify({ ...bot, sans: [1, 2] })]) {
      data.set('oc-live-bot', raw)
      expect(loadLiveGame('bot'), raw).toBeNull()
    }
  })

  it('is not resumable when storage is full, without throwing', () => {
    full = true
    expect(() => saveLiveGame(bot)).not.toThrow()
    expect(loadLiveGame('bot')).toBeNull()
  })

  it('clears only its own mode', () => {
    saveLiveGame(bot)
    saveLiveGame({ ...bot, kind: 'local' })
    clearLiveGame('bot')
    expect(loadLiveGame('bot')).toBeNull()
    expect(loadLiveGame('local')).not.toBeNull()
  })
})
