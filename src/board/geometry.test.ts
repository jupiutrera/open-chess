import { describe, expect, it } from 'vitest'
import { cornerPercent, squareCell, squareCoords, squareName, toSide } from './geometry'

describe('board geometry', () => {
  it('reads and writes square names on large boards', () => {
    expect(squareCoords('j10')).toEqual({ file: 9, rank: 9 })
    expect(squareName(9, 9)).toBe('j10')
  })

  it('places a square as the board is seen from either side', () => {
    expect(squareCell('a1', 'w')).toEqual({ col: 0, row: 7 })
    expect(squareCell('a1', 'b')).toEqual({ col: 7, row: 0 })
    expect(squareCell('e5', 'b', 5, 5)).toEqual({ col: 0, row: 4 })
  })

  it('puts a corner mark inside the top-right corner', () => {
    expect(cornerPercent('h8', 'w', 2)).toEqual({ left: '98%', top: '2%' })
  })

  it('accepts both ways of naming a side', () => {
    expect(toSide('black')).toBe('b')
    expect(toSide('white')).toBe('w')
    expect(toSide('b')).toBe('b')
  })
})
