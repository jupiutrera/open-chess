import { describe, expect, it } from 'vitest'
import { Chess } from 'chess.js'
import { STARTER_PACKS, validLines } from './starterPacks'

describe('starter packs', () => {
  it('every line of every pack is legal chess from the start position', () => {
    for (const pack of STARTER_PACKS) {
      expect(validLines(pack), `${pack.id} has broken lines`).toHaveLength(pack.lines.length)
    }
  })

  it('pack lines are long enough to teach and short enough to drill', () => {
    for (const pack of STARTER_PACKS) {
      for (const line of pack.lines) {
        const plies = line.split(' ').filter(Boolean).length
        expect(plies, `${pack.id}: ${line}`).toBeGreaterThanOrEqual(8)
        expect(plies, `${pack.id}: ${line}`).toBeLessThanOrEqual(24)
      }
    }
  })

  it('each pack has lines where its side actually moves', () => {
    for (const pack of STARTER_PACKS) {
      const chess = new Chess()
      let sideMoves = 0
      for (const san of pack.lines[0].split(' ')) {
        const m = chess.move(san)
        if (m.color === pack.color) sideMoves++
      }
      expect(sideMoves).toBeGreaterThan(2)
    }
  })

  it('packs cover both colors', () => {
    expect(STARTER_PACKS.some((p) => p.color === 'w')).toBe(true)
    expect(STARTER_PACKS.some((p) => p.color === 'b')).toBe(true)
  })
})
