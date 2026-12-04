import { describe, expect, it } from 'vitest'
import { reach } from './reach'

const sorted = (xs: string[]) => [...xs].sort()

describe('reach', () => {
  it('moves a knight in an L, inside the board', () => {
    expect(sorted(reach('knight', 'a1', 'w', 8, 8))).toEqual(['b3', 'c2'])
  })

  it('lets a pawn step, double-step from its start rank and take diagonally', () => {
    expect(sorted(reach('pawn', 'e2', 'w', 8, 8))).toEqual(['d3', 'e3', 'e4', 'f3'])
    expect(sorted(reach('pawn', 'c3', 'b', 5, 5))).toEqual(['b2', 'c2', 'd2'])
  })

  it('combines the moves of a fairy piece on a wide board', () => {
    const squares = reach('archbishop', 'c1', 'w', 10, 8)
    expect(squares).toContain('d3')
    expect(squares).toContain('j8')
    expect(squares).not.toContain('c2')
  })
})
