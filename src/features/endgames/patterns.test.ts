import { describe, expect, it } from 'vitest'
import en from '../../i18n/en.json'
import { CATEGORY_ORDER, PATTERNS, PATTERN_BY_ID } from './patterns'
import { hasBuilder } from './generate'

/** The launch curriculum: at least twenty patterns, every one fully wired. */
describe('endgame pattern curriculum', () => {
  it('has at least 20 patterns across all five categories', () => {
    expect(PATTERNS.length).toBeGreaterThanOrEqual(20)
    for (const cat of CATEGORY_ORDER) {
      expect(PATTERNS.filter((p) => p.category === cat).length, cat).toBeGreaterThanOrEqual(2)
    }
  })

  it('has unique ids', () => {
    expect(new Set(PATTERNS.map((p) => p.id)).size).toBe(PATTERNS.length)
  })

  it('every pattern has a generator, a goal and a verdict', () => {
    for (const p of PATTERNS) {
      expect(hasBuilder(p.id), p.id).toBe(true)
      expect(['mate', 'promote', 'hold']).toContain(p.goal)
      expect(['win', 'drawish']).toContain(p.verdict)
      // a hold goal needs its move count; a mate/promote goal needs the attacker to be winning
      if (p.goal === 'hold') {
        expect(p.hold, p.id).toBeGreaterThan(0)
        expect(p.verdict, p.id).toBe('drawish')
      } else {
        expect(p.verdict, p.id).toBe('win')
      }
      // the defending side in hold positions must actually have something to attack with
      expect(p.material.attacker.length, p.id).toBeGreaterThan(0)
    }
  })

  it('every pattern has its i18n name and key idea in English (parity covers the rest)', () => {
    // widened by assignment, not cast: the JSON's literal keys are a subtype of this record
    const patterns: Record<string, { name?: string; idea?: string }> = en.endgames.patterns
    for (const p of PATTERNS) {
      expect(patterns[p.id]?.name, `${p.id}.name`).toBeTruthy()
      expect(patterns[p.id]?.idea, `${p.id}.idea`).toBeTruthy()
    }
  })

  it('category labels exist in i18n', () => {
    const cats: Record<string, string> = en.endgames.category
    for (const cat of CATEGORY_ORDER) expect(cats[cat], cat).toBeTruthy()
  })

  it('PATTERN_BY_ID covers the curriculum', () => {
    expect(PATTERN_BY_ID.size).toBe(PATTERNS.length)
  })
})
