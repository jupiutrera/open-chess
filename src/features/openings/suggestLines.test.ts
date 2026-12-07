import { describe, expect, it } from 'vitest'
import { Chess } from 'chess.js'
import { epd, uciOf } from '../../chess/util'
import { suggestLines, type GameLineInput } from './suggestLines'

function game(sans: string, color: 'w' | 'b' = 'w'): GameLineInput {
  return { sans: sans.split(' '), color }
}

const ITALIAN = 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3'
const ITALIAN_TWO_KNIGHTS = 'e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Bc5 c3'
const SCANDI = 'e4 d5 exd5 Qxd5 Nc3 Qa5 d4'

/** repertoire rows exactly as addLine stores them, for the user moves of a line */
function trainedRows(line: string, color: 'w' | 'b') {
  const c = new Chess()
  const rows: { epd: string; uci: string; color: 'w' | 'b' }[] = []
  for (const san of line.split(' ')) {
    const fen = c.fen()
    const turn = c.turn()
    const m = c.move(san)
    if (turn === color) rows.push({ epd: epd(fen), uci: uciOf(m), color })
  }
  return rows
}

describe('suggestLines', () => {
  it('suggests a sequence three games share, with its count', () => {
    const games = [game(ITALIAN), game(ITALIAN), game(ITALIAN)]
    const out = suggestLines(games, [])
    expect(out).toHaveLength(1)
    expect(out[0].games).toBe(3)
    expect(out[0].sans.join(' ')).toContain('e4 e5 Nf3 Nc6 Bc4')
  })

  it('says nothing below the repetition threshold', () => {
    const games = [game(ITALIAN), game(ITALIAN)]
    expect(suggestLines(games, [])).toEqual([])
  })

  it('keeps only the maximal extension when continuations diverge', () => {
    // three games share the italian start; two continue with c3, one branches off early
    const games = [game(ITALIAN), game(ITALIAN_TWO_KNIGHTS), game(ITALIAN), game(SCANDI)]
    const out = suggestLines(games, [], { minGames: 2 })
    // the two full italian games agree deep; the two-knights game shares only the start
    expect(out.length).toBeGreaterThan(0)
    const best = out[0]
    expect(best.sans.join(' ')).toBe(ITALIAN.split(' ').slice(0, 9).join(' '))
  })

  it('drops sequences the repertoire already trains end to end', () => {
    const games = [game(ITALIAN), game(ITALIAN), game(ITALIAN)]
    const trained = trainedRows(ITALIAN, 'w')
    expect(suggestLines(games, trained)).toEqual([])
  })

  it('still suggests when coverage is partial — completing the habit is the point', () => {
    const games = [game(ITALIAN), game(ITALIAN), game(ITALIAN)]
    // only e4 trained: the rest of the sequence is not deliberate yet
    const trained = trainedRows('e4', 'w')
    const out = suggestLines(games, trained)
    expect(out).toHaveLength(1)
  })

  it('trims trailing opponent moves: the suggestion ends where the decision ends', () => {
    // black repetition: three black-perspective games of the scandinavian
    const games = [game(SCANDI, 'b'), game(SCANDI, 'b'), game(SCANDI, 'b')]
    const out = suggestLines(games, [])
    expect(out).toHaveLength(1)
    expect(out[0].color).toBe('b')
    // last move belongs to black (odd ply), never to white
    const lastIdx = out[0].sans.length - 1
    expect(lastIdx % 2).toBe(1)
  })

  it('tracks black habits only in black games', () => {
    // same positions but the user played white: no black suggestion may appear
    const games = [game(SCANDI, 'w'), game(SCANDI, 'w'), game(SCANDI, 'w')]
    const out = suggestLines(games, [])
    expect(out.every((s) => s.color === 'w')).toBe(true)
  })

  it('ignores games too short to be a line', () => {
    const games = [game('e4 e5 Nf3'), game('e4 e5 Nf3'), game('e4 e5 Nf3')]
    expect(suggestLines(games, [])).toEqual([])
  })
})
