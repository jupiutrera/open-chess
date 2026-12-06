import { describe, expect, it } from 'vitest'
import { generateValidated } from './validate'
import { PATTERN_BY_ID } from './patterns'
import { generatePosition } from './generate'

const kqk = PATTERN_BY_ID.get('kqk')!

describe('generateValidated', () => {
  it('serves the first position when it validates', async () => {
    const pos = await generateValidated(kqk, 10, 'w', async () => true)
    expect(pos.attempts).toBe(1)
    expect(pos.valid).toBe(true)
    expect(pos.fen).toBe(generatePosition(kqk, 10, 'w').fen)
  })

  it('regenerates with the next seed when validation fails', async () => {
    const seen: string[] = []
    const pos = await generateValidated(kqk, 10, 'w', async (fen) => {
      seen.push(fen)
      return seen.length >= 3
    })
    expect(pos.attempts).toBe(3)
    expect(seen[0]).toBe(generatePosition(kqk, 10, 'w').fen)
    expect(seen[1]).toBe(generatePosition(kqk, 11, 'w').fen)
    expect(pos.fen).toBe(generatePosition(kqk, 12, 'w').fen)
  })

  it('accepts the last position after the attempt cap instead of looping forever', async () => {
    const pos = await generateValidated(kqk, 10, 'w', async () => false)
    expect(pos.attempts).toBe(5)
    expect(pos.valid).toBe(false)
    expect(pos.fen).toBe(generatePosition(kqk, 14, 'w').fen)
  })
})
