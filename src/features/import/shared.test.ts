import { describe, expect, it } from 'vitest'
import { onShare, readShare } from './shared'

describe('a game shared from another app', () => {
  it('is nothing when the native side has nothing pending', () => {
    expect(readShare({})).toBeNull()
  })

  it('passes the text on as it came', () => {
    const pgn = '1. e4 e5 2. Nf3 Nc6 *\n'
    expect(readShare({ text: pgn })).toEqual({ text: pgn })
  })

  it('reports what the native side could not read', () => {
    expect(readShare({ error: 'tooLarge' })).toEqual({ error: 'tooLarge' })
    expect(readShare({ error: 'unreadable' })).toEqual({ error: 'unreadable' })
  })

  it('treats blank text as unreadable', () => {
    expect(readShare({ text: ' \n ' })).toEqual({ error: 'unreadable' })
  })

  it('listens for nothing outside Android', () => {
    let calls = 0
    const stop = onShare(() => calls++)
    stop()
    expect(calls).toBe(0)
  })
})
