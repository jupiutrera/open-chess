import { describe, expect, it } from 'vitest'
import { STARTER_PACKS, validLines } from './starterPacks'
import { PACK_THEORY, packTheory } from './theory'

describe('pack theory content', () => {
  it('covers every starter pack exactly once', () => {
    expect(PACK_THEORY.map((p) => p.packId).sort()).toEqual(STARTER_PACKS.map((p) => p.id).sort())
    expect(packTheory('does-not-exist')).toBeNull()
  })

  it('has no empty section in either language', () => {
    for (const theory of PACK_THEORY) {
      for (const lang of ['en', 'es'] as const) {
        expect(theory.goal[lang].length, `${theory.packId} goal ${lang}`).toBeGreaterThan(50)
        expect(theory.plans[lang].length, `${theory.packId} plans ${lang}`).toBeGreaterThanOrEqual(3)
        expect(theory.opponent[lang].length, `${theory.packId} opponent ${lang}`).toBeGreaterThanOrEqual(3)
        expect(theory.mistakes[lang].length, `${theory.packId} mistakes ${lang}`).toBeGreaterThanOrEqual(3)
        for (const item of [...theory.plans[lang], ...theory.opponent[lang], ...theory.mistakes[lang]]) {
          expect(item.length, `${theory.packId} bullet ${lang}`).toBeGreaterThan(30)
        }
      }
    }
  })

  it('signature ply lands inside the first line of its pack', () => {
    for (const theory of PACK_THEORY) {
      const pack = STARTER_PACKS.find((p) => p.id === theory.packId)
      const first = validLines(pack!)[0]!.split(' ').filter(Boolean)
      expect(theory.signaturePly, theory.packId).toBeGreaterThan(1)
      expect(theory.signaturePly, theory.packId).toBeLessThanOrEqual(first.length)
    }
  })

  it('spanish text uses real chess terminology', () => {
    // machine-translation traps: bishop is never "obispo", knight never "caballero", castling never "castillos"
    for (const theory of PACK_THEORY) {
      const all = [theory.goal.es, ...theory.plans.es, ...theory.opponent.es, ...theory.mistakes.es].join(' ')
      expect(all).not.toMatch(/obispo|caballero|castill/i)
    }
  })
})
