import { describe, expect, it } from 'vitest'
import { mainlineOf, splitPgnGames } from './pgnImport'

const TWO_GAME_PGN = `[Event "Line 1"]
[White "Repertoire"]

1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 *

[Event "Line 2"]
[White "Repertoire"]

1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 *
`

describe('splitPgnGames', () => {
  it('splits multi-game text on the event tags', () => {
    expect(splitPgnGames(TWO_GAME_PGN)).toHaveLength(2)
  })

  it('treats headerless movetext as one game', () => {
    expect(splitPgnGames('1. e4 e5 2. Nf3 Nc6')).toHaveLength(1)
  })
})

describe('mainlineOf', () => {
  it('extracts mainline SANs and drops the result marker', () => {
    const moves = mainlineOf('[Event "x"]\n\n1. e4 e5 2. Nf3 Nc6 *')
    expect(moves).toEqual(['e4', 'e5', 'Nf3', 'Nc6'])
  })

  it('drops comments, NAGs and variations', () => {
    const moves = mainlineOf('1. e4 $1 e5 {best by test} 2. Nf3 (2. Nc3 Nc6) Nc6 *')
    expect(moves).toEqual(['e4', 'e5', 'Nf3', 'Nc6'])
  })

  it('returns null for garbage', () => {
    expect(mainlineOf('not a chess game at all')).toBeNull()
  })
})
