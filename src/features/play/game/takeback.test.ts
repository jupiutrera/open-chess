import { describe, expect, it } from 'vitest'
import { takebackPlies } from './takeback'

describe('takebackPlies', () => {
  it('undoes the bot answer and the move before it on the user turn', () => {
    expect(takebackPlies('w', 'w')).toBe(2)
    expect(takebackPlies('b', 'b')).toBe(2)
  })
  it('undoes only the user move while the bot is to move', () => {
    expect(takebackPlies('b', 'w')).toBe(1)
  })
  it('undoes one ply at a time between two players', () => {
    expect(takebackPlies('w', null)).toBe(1)
    expect(takebackPlies('b', null)).toBe(1)
  })
})
