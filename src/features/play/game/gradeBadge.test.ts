import { describe, expect, it } from 'vitest'
import type { Quality } from '../../review/classify'
import { gradeBadge } from './gradeBadge'

// the user's moves are the odd plies; the bot's are never graded
const grades: Record<number, Quality> = { 1: 'best', 3: 'blunder' }
const grade = (p: number) => (grades[p] ? { square: `s${p}`, quality: grades[p] } : null)

describe('gradeBadge', () => {
  it('shows the viewed move when it is graded', () => {
    expect(gradeBadge(3, grade, () => true)).toEqual({ square: 's3', quality: 'blunder' })
  })
  it("after the bot's reply, keeps the user's grade on their piece", () => {
    expect(gradeBadge(4, grade, () => true)).toEqual({ square: 's3', quality: 'blunder' })
  })
  it('not once that piece has been taken or moved', () => {
    expect(gradeBadge(4, grade, () => false)).toBeNull()
  })
  it('nothing before the first move or while nothing is graded', () => {
    expect(gradeBadge(0, grade, () => true)).toBeNull()
    expect(gradeBadge(6, grade, () => true)).toBeNull()
  })
})
