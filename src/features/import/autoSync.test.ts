import { describe, expect, it } from 'vitest'
import { gamesToImport } from './autoSync'
import type { RemoteGame } from './sources'

function game(externalId: string): RemoteGame {
  return { source: 'chesscom', externalId, pgn: '[Event "x"]\n\n1. e4 1-0', white: 'a', black: 'b', result: '1-0', date: 1 }
}

describe('gamesToImport', () => {
  it('keeps only games without a stored external id', () => {
    const rows = [game('1'), game('2'), game('3')]
    expect(gamesToImport(rows, new Set(['2'])).map((g) => g.externalId)).toEqual(['1', '3'])
  })

  it('is empty when everything is already imported', () => {
    expect(gamesToImport([game('1')], new Set(['1']))).toEqual([])
  })

  it('imports everything for a fresh account', () => {
    expect(gamesToImport([game('1'), game('2')], new Set())).toHaveLength(2)
  })
})
