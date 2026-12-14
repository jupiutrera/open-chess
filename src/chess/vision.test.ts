import { describe, expect, it } from 'vitest'
import { sqIndex, visionField } from './vision'

const SCHOLAR = 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 0 1'
const BACKRANK = '3r2k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1'

describe('visionField', () => {
  it('finds f7 as the hottest square in the Scholar position', () => {
    const f = visionField(SCHOLAR)
    expect(f).not.toBeNull()
    expect(f!.heat).toHaveLength(64)
    expect(f!.argmax).toBe('f7')
    expect(f!.max).toBeGreaterThan(0)
  })

  it('never heats a piece nobody attacks, however valuable', () => {
    const f = visionField(SCHOLAR)!
    expect(f.heat[sqIndex('a8')]).toBe(0)
    expect(f.heat[sqIndex('a1')]).toBe(0)
  })

  it('keeps own-danger faint next to a capture opportunity', () => {
    const f = visionField(SCHOLAR)!
    // Qh5 is attacked by the Nf6; the chance on f7 must still win the field.
    expect(f.heat[sqIndex('h5')]).toBeLessThan(f.heat[sqIndex('f7')])
  })

  it('finds the rook capture on d8 in a back-rank position', () => {
    const f = visionField(BACKRANK)!
    expect(f.argmax).toBe('d8')
    expect(f.heat[sqIndex('d8')]).toBeGreaterThan(5)
  })

  it('returns null for a malformed FEN', () => {
    expect(visionField('not a fen')).toBeNull()
  })
})
