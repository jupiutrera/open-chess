import { describe, expect, it } from 'vitest'
import { Chess } from 'chess.js'
import { coachEntryFor, type CoachEntry } from './LiveCoach'

function gameMoves(sans: string[]) {
  const c = new Chess()
  return sans.map((san) => c.move(san))
}

function entry(quality: string): CoachEntry {
  return { review: { quality } as never, fenBefore: '', before: undefined, line: undefined }
}

describe('coachEntryFor', () => {
  it('finds the latest user move within the last two plies', () => {
    // user white: e4 (user), e5 (bot), Nf3 (user)
    const moves = gameMoves(['e4', 'e5', 'Nf3'])
    const mine = entry('good')
    const got = coachEntryFor(moves, 'w', (m) => (m?.san === 'Nf3' ? mine : undefined))
    expect(got).toBe(mine)
  })

  it('skips the bot reply to reach the user move', () => {
    // user white, bot just replied: e4 e5 — the user move is one back
    const moves = gameMoves(['e4', 'e5'])
    const mine = entry('blunder')
    const got = coachEntryFor(moves, 'w', (m) => (m?.san === 'e4' ? mine : undefined))
    expect(got).toBe(mine)
  })

  it('returns null while the move is ungraded', () => {
    const moves = gameMoves(['e4', 'e5'])
    expect(coachEntryFor(moves, 'w', () => undefined)).toBeNull()
  })

  it('key mode keeps mistakes but lets routine moves pass in silence', () => {
    const moves = gameMoves(['e4', 'e5'])
    const blunderEntry = entry('blunder')
    expect(coachEntryFor(moves, 'w', () => blunderEntry, 'key')).toBe(blunderEntry)
    expect(coachEntryFor(moves, 'w', () => entry('good'), 'key')).toBeNull()
    expect(coachEntryFor(moves, 'w', () => entry('best'), 'key')).toBeNull()
    expect(coachEntryFor(moves, 'w', () => entry('brilliant'), 'key')).not.toBeNull()
  })

  it('off mode says nothing at all', () => {
    const moves = gameMoves(['e4', 'e5'])
    expect(coachEntryFor(moves, 'w', () => entry('blunder'), 'off')).toBeNull()
  })

  it('works for the black user', () => {
    const moves = gameMoves(['e4', 'c5', 'Nf3'])
    const mine = entry('mistake')
    const got = coachEntryFor(moves, 'b', (m) => (m?.san === 'c5' ? mine : undefined))
    expect(got).toBe(mine)
  })
})
