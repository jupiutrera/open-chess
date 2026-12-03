import { describe, expect, it } from 'vitest'
import { Chess } from 'chess.js'
import type { TFunction } from 'i18next'
import { puzzleStartFen, solverColor, themeList, type Puzzle } from './puzzlesData'

const puzzle: Puzzle = {
  id: 'p1',
  fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
  moves: ['e2e4', 'e7e5'],
  rating: 1500,
  themes: ['fork', 'pin', 'short', 'opening'],
}

describe('puzzle helpers', () => {
  it('starts after the setup move, with the other side to solve', () => {
    const start = new Chess(puzzleStartFen(puzzle))
    expect(start.get('e4')).toEqual({ type: 'p', color: 'w' })
    expect(start.turn()).toBe('b')
    expect(solverColor(puzzle)).toBe('b')
  })

  it('lists the first themes, translated', () => {
    const t = ((key: string, fallback: string) => `${key}|${fallback}`) as unknown as TFunction
    expect(themeList(puzzle.themes, t)).toBe('themes.fork|fork, themes.pin|pin, themes.short|short')
    expect(themeList(puzzle.themes, t, 1)).toBe('themes.fork|fork')
  })
})
