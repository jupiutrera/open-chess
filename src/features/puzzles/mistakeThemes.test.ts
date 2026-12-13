import { describe, expect, it } from 'vitest'
import { parseGame } from '../review/analyze'
import { countMistakeThemes, themeOfPly } from './mistakeThemes'
import type { GameRow } from '../../db/db'
import type { MoveReview } from '../review/classify'

const mv = (p: Partial<MoveReview>): MoveReview =>
  ({
    ply: 1,
    san: '',
    uci: '',
    color: 'w',
    quality: 'blunder',
    loss: 30,
    accuracy: 20,
    bestUci: null,
    bestSan: null,
    scoreAfter: { cp: 0 },
    ...p,
  }) as MoveReview

const game = (moves: MoveReview[]): GameRow =>
  ({
    id: 'g1',
    pgn: '1. e4 e5 2. Nf3 Nc6 *',
    userColor: 'w',
    review: { depth: 14, accuracy: { white: 50, black: 50 }, moves, curve: [50, 50, 50, 50, 50], lines: [] },
  }) as unknown as GameRow

describe('mistake themes', () => {
  it('reads a mate-allowed blunder as its mate theme', () => {
    const parsed = parseGame('1. e4 e5 2. Nf3 Nc6 *')
    const review = game([
      mv({ ply: 1, san: 'e4', uci: 'e2e4', quality: 'good', scoreAfter: { cp: 20 } }),
      mv({ ply: 2, san: 'e5', uci: 'e7e5', color: 'b', quality: 'good', scoreAfter: { cp: 20 } }),
      mv({ ply: 3, san: 'Nf3', uci: 'g1f3', scoreAfter: { mate: -2 } }),
    ]).review!
    expect(themeOfPly(review, parsed.fens, 3)).toBe('mateIn2')
  })

  it('falls back to calculation when no concrete tactic explains the blunder', () => {
    const parsed = parseGame('1. e4 e5 2. Nf3 Nc6 *')
    const review = game([
      mv({ ply: 1, san: 'e4', uci: 'e2e4', quality: 'good', scoreAfter: { cp: 20 } }),
      mv({ ply: 2, san: 'e5', uci: 'e7e5', color: 'b', quality: 'good', scoreAfter: { cp: 20 } }),
      mv({ ply: 3, san: 'Nf3', uci: 'g1f3', scoreAfter: { cp: -300 } }),
    ]).review!
    expect(themeOfPly(review, parsed.fens, 3)).toBe('calculation')
  })

  it('counts only the user\'s bad moves and skips forks', () => {
    const g = game([
      mv({ ply: 1, san: 'e4', uci: 'e2e4', quality: 'good', scoreAfter: { cp: 20 } }),
      mv({ ply: 2, san: 'e5', uci: 'e7e5', color: 'b', quality: 'good', scoreAfter: { cp: 20 } }),
      mv({ ply: 3, san: 'Nf3', uci: 'g1f3', scoreAfter: { mate: -2 } }),
      mv({ ply: 4, san: 'Nc6', uci: 'b8c6', color: 'b', scoreAfter: { mate: 2 } }),
    ])
    expect(countMistakeThemes([g])).toEqual([{ theme: 'mateIn2', count: 1 }])
    expect(countMistakeThemes([{ ...g, forkOf: 'orig' } as GameRow])).toEqual([])
    expect(countMistakeThemes([])).toEqual([])
  })
})
