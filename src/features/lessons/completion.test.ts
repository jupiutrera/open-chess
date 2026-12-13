import { describe, expect, it } from 'vitest'
import { completionStepCount } from './completion'
import type { Lesson } from './lessonData'

const fake = (kinds: string[]): Lesson =>
  ({
    id: 'fake',
    category: 'tactics',
    title: { en: '', es: '' },
    intro: { en: '', es: '' },
    steps: kinds.map((kind) => ({ kind })),
  }) as unknown as Lesson

describe('lesson completion boundary', () => {
  it('does not make a trailing recap another gate after the last interactive step', () => {
    expect(completionStepCount(fake(['concept', 'puzzle', 'concept']))).toBe(2)
    expect(completionStepCount(fake(['concept', 'walk', 'walk', 'concept']))).toBe(3)
  })

  it('keeps every step required when the lesson ends interactively', () => {
    expect(completionStepCount(fake(['concept', 'puzzle']))).toBe(2)
    expect(completionStepCount(fake(['puzzle', 'quiz']))).toBe(2)
  })

  it('requires every step of a lesson with no interactive step', () => {
    expect(completionStepCount(fake(['concept', 'concept']))).toBe(2)
  })
})
