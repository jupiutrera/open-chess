import { describe, expect, it } from 'vitest'
import { levelOf, levelProgress } from './xp'

describe('levels', () => {
  it('starts at level 1', () => {
    expect(levelOf(0)).toBe(1)
    expect(levelOf(99)).toBe(1)
  })

  it('grows on the square curve', () => {
    expect(levelOf(100)).toBe(2)
    expect(levelOf(400)).toBe(3)
    expect(levelOf(900)).toBe(4)
  })

  it('reports progress inside the level', () => {
    const p = levelProgress(150)
    expect(p.level).toBe(2)
    expect(p.into).toBe(50)
    expect(p.span).toBe(300)
  })
})
