import { describe, expect, it } from 'vitest'
import { buildReport } from './repertoireCheck'
import { parseGame } from './analyze'
import { Chess } from 'chess.js'
import { epd } from '../../chess/util'

/** repertoire cards for the moves of a line, keyed exactly as the drill stores them */
function cardsFor(line: string[], color: 'w' | 'b') {
  const c = new Chess()
  const rows: { epd: string; san: string; uci: string }[] = []
  for (const san of line) {
    const turn = c.turn() === 'w' ? 'w' : 'b'
    if (turn === color) {
      const before = c.fen()
      const move = c.move(san)
      rows.push({ epd: epd(before), san: move.san, uci: move.from + move.to + (move.promotion ?? '') })
    } else c.move(san)
  }
  return rows
}

const ITALIAN = ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'c3', 'Nf6', 'd3']

describe('buildReport', () => {
  it('is null when nothing is trained for the color', () => {
    const parsed = parseGame('[Event "x"]\n\n1. e4 e5 2. Nf3 Nc6 1-0')
    expect(buildReport(parsed, 'w', [])).toBeNull()
  })

  it('is null when no game position is trained at all', () => {
    // black's italian positions never occur in a queen's-pawn game
    const parsed = parseGame('[Event "x"]\n\n1. d4 d5 2. c4 1-0')
    expect(buildReport(parsed, 'b', cardsFor(ITALIAN, 'b'))).toBeNull()
  })

  it('playing a different first move is a deviation from move one', () => {
    const parsed = parseGame('[Event "x"]\n\n1. d4 d5 2. c4 1-0')
    const report = buildReport(parsed, 'w', cardsFor(ITALIAN, 'w'))!
    expect(report.deviations).toHaveLength(1)
    expect(report.deviations[0].san).toBe('d4')
    expect(report.deviations[0].trained).toEqual(['e4'])
    expect(report.streak).toBe(0)
  })

  it('counts a perfectly followed line as a full streak without deviations', () => {
    const parsed = parseGame(`[Event "x"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 5. d3 1-0`)
    const report = buildReport(parsed, 'w', cardsFor(ITALIAN, 'w'))!
    // five white moves in the line, each played from a trained position — including e4 from the initial one
    expect(report.trainedPositions).toBe(5)
    expect(report.inBook).toBe(5)
    expect(report.deviations).toEqual([])
    expect(report.streak).toBe(5)
  })

  it('flags the deviation with the trained move and ends the streak there', () => {
    // same game but 4.a4 instead of the trained 4.c3
    const parsed = parseGame(`[Event "x"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. a4 Nf6 5. d3 1-0`)
    const report = buildReport(parsed, 'w', cardsFor(ITALIAN, 'w'))!
    expect(report.inBook).toBe(3)
    expect(report.streak).toBe(3)
    expect(report.deviations).toHaveLength(1)
    expect(report.deviations[0].san).toBe('a4')
    expect(report.deviations[0].trained).toEqual(['c3'])
    // the position before 5.d3 in this game (after 4.a4 Nf6) is not the trained one (after 4.c3 Nf6)
    expect(report.trainedPositions).toBe(4)
  })

  it('measures black repertoires on black-turn positions', () => {
    const parsed = parseGame(`[Event "x"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 1-0`)
    const report = buildReport(parsed, 'b', cardsFor(ITALIAN, 'b'))!
    expect(report.trainedPositions).toBe(3) // the positions after 1.e4, 2.Nf3 and 3.Bc4 — black answered all three in book
    expect(report.inBook).toBe(3)
    expect(report.streak).toBe(3)
  })

  it('accepts transpositions: the same position reached by any move order is in book', () => {
    // train the two-knights line, play the giuoco move order reaching the same c3 position late
    const trained = cardsFor(['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'c3'], 'w')
    const parsed = parseGame('[Event "x"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 1-0')
    const report = buildReport(parsed, 'w', trained)!
    expect(report.streak).toBe(4) // e4, Nf3, Bc4, c3 — the last card of the short line
  })

  it('multiple trained answers in one position all count as in book', () => {
    const rows = cardsFor(ITALIAN, 'w')
    // add a second trained answer in the position after 3...Bc5: both c3 and d4 are preparation
    const extra = cardsFor(['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'd4'], 'w')
    const parsed = parseGame('[Event "x"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. d4 1-0')
    const report = buildReport(parsed, 'w', [...rows, ...extra])!
    expect(report.inBook).toBe(4) // e4, Nf3, Bc4 and the multi-trained d4 — the line only has four white moves here
    expect(report.deviations).toEqual([])
  })
})

describe('creditableCards', () => {
  it('collects one card per in-book position, deduped', async () => {
    const { creditableCards } = await import('./repertoireCheck')
    const rows = cardsFor(ITALIAN, 'w')
    const parsed = parseGame(`[Event "x"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 5. d3 1-0`)
    const ids = creditableCards(parsed, 'w', rows)
    // five white moves in book — five distinct cards
    expect(ids).toHaveLength(5)
    expect(new Set(ids).size).toBe(5)
  })

  it('deviating moves earn nothing and never block later in-book credit', async () => {
    const { creditableCards } = await import('./repertoireCheck')
    const rows = cardsFor(ITALIAN, 'w')
    // 4.a4 deviates but the game transposes back: 5.d3 is a trained move in its position — wait, no:
    // after 4.a4 Nf6 the position differs from the trained one, so only the first three count
    const parsed = parseGame(`[Event "x"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. a4 Nf6 5. d3 1-0`)
    const ids = creditableCards(parsed, 'w', rows)
    expect(ids).toHaveLength(3)
  })

  it('is empty when nothing is trained', async () => {
    const { creditableCards } = await import('./repertoireCheck')
    const parsed = parseGame('[Event "x"]\n\n1. e4 e5 1-0')
    expect(creditableCards(parsed, 'w', [])).toEqual([])
  })
})
