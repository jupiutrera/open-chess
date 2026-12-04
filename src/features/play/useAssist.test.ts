import { describe, expect, it } from 'vitest'
import { externalCovers, gradeStart, historyFens } from './useAssist'

describe('gradeStart', () => {
  it('starts after the last graded move', () => {
    expect(gradeStart(5, (n) => n === 3, 8)).toBe(3)
    expect(gradeStart(5, (n) => n === 3 || n === 4, 8)).toBe(4)
  })
  it('goes back to the start when nothing is graded and the game is short', () => {
    expect(gradeStart(5, () => false, 8)).toBe(0)
  })
  it('never reaches further back than the window', () => {
    expect(gradeStart(40, () => false, 8)).toBe(32)
    expect(gradeStart(40, (n) => n === 10, 8)).toBe(32)
    expect(gradeStart(40, () => false, Infinity)).toBe(0)
  })
})

describe('historyFens', () => {
  it('lists the start and the position after each move', () => {
    expect(historyFens([])).toEqual([])
    expect(historyFens([{ before: 'a', after: 'b' }, { before: 'b', after: 'c' }])).toEqual(['a', 'b', 'c'])
  })
})

const start = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
const line = (multipv: number) => ({ multipv, depth: 14, score: { cp: 20 }, pv: ['e2e4'] })

describe('externalCovers', () => {
  it('takes outside lines once they are deep enough and have a second line', () => {
    expect(externalCovers({ fen: start, lines: [line(1), line(2)], depth: 14, done: false }, start, 14)).toBe(true)
    expect(externalCovers({ fen: start, lines: [line(1), line(2)], depth: 8, done: false }, start, 14)).toBe(false)
    expect(externalCovers({ fen: start, lines: [line(1)], depth: 14, done: false }, start, 14)).toBe(false)
  })
  it('a finished search counts even if short of the depth', () => {
    expect(externalCovers({ fen: start, lines: [line(1), line(2)], depth: 6, done: true }, start, 14)).toBe(true)
  })
  it('one line is enough when there is only one legal move', () => {
    const fen = 'k7/8/1K6/8/8/8/8/7R b - - 0 1'
    expect(externalCovers({ fen, lines: [line(1)], depth: 14, done: false }, fen, 14)).toBe(true)
  })
  it('never uses lines of another position', () => {
    expect(externalCovers({ fen: start, lines: [line(1), line(2)], depth: 20, done: true }, start.replace(' w ', ' b '), 14)).toBe(false)
    expect(externalCovers(undefined, start, 14)).toBe(false)
  })
})
