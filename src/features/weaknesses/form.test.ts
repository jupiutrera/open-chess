import { describe, expect, it } from 'vitest'
import { Chess } from 'chess.js'
import type { GameRow } from '../../db/db'
import type { MoveReview } from '../review/classify'
import { FORM_DAYS, recentForm } from './form'

const now = Date.UTC(2026, 10, 11, 12)
const WINDOW = FORM_DAYS * 24 * 60 * 60 * 1000
// every game built gets a new version, as every write does in the app (profile.ts caches by it)
let version = 0

/** A reviewed win as White: ten moves of the user's, `mistakes` of them bad. */
function game(date: number, extra: Partial<GameRow> = {}, mistakes = 1): GameRow {
  const chess = new Chess()
  const sans = ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Ba4', 'Nf6', 'O-O', 'Be7', 'Re1', 'b5', 'Bb3', 'd6', 'c3', 'O-O', 'h3', 'Nb8', 'd4', 'Nbd7']
  const moves: MoveReview[] = sans.map((san, i) => {
    const m = chess.move(san)
    // even indexes are White's moves
    const bad = i % 2 === 0 && i / 2 < mistakes
    return { ply: i + 1, san, uci: m.from + m.to, color: m.color, quality: bad ? 'mistake' : 'good', loss: 1, accuracy: 80, bestUci: null, bestSan: null, scoreAfter: { cp: 0 } }
  })
  const id = `form-${++version}`
  return { id, updatedAt: version, source: 'pgn', pgn: chess.pgn(), white: 'a', black: 'b', result: '1-0', userColor: 'w', date, review: { depth: 12, accuracy: { white: 80, black: 80 }, moves, curve: [] }, ...extra }
}

describe('the last 30 days', () => {
  it('splits the games in two windows of 30 days and leaves out the ones still to come', () => {
    const dates = [now - 2 * WINDOW, now - 2 * WINDOW + 1, now - WINDOW, now - WINDOW + 1, now, now + 1]
    const form = recentForm(dates.map((d) => game(d)), now)
    expect(form.before.games).toBe(2)
    expect(form.recent.games).toBe(2)
  })

  it('reads only finished, reviewed games with a known side and a move judged', () => {
    const d = now - 1
    const noMoves = game(d)
    noMoves.review = { ...noMoves.review!, moves: [] }
    const rows = [game(d), game(d, { deleted: true }), game(d, { result: '*' }), game(d, { review: undefined }), game(d, { userColor: undefined }), game(d, { pgn: 'not valid chess' }), noMoves, game(NaN)]
    expect(recentForm(rows, now).recent).toEqual({ games: 1, moves: 10, mistakes: 1, per100: null, wins: 1, draws: 0, losses: 0 })
  })

  it('gives no rate and no change until both windows have enough games', () => {
    const two = recentForm([game(now - 1), game(now - 2), ...[1, 2, 3].map((i) => game(now - WINDOW - i))], now)
    expect(two.recent.per100).toBeNull()
    expect(two.before.per100).toBe(10)
    expect(two.change).toBeNull()
  })

  it('compares the mistakes per 100 moves of both windows', () => {
    const recent = [1, 2, 3].map((i) => game(now - i))
    const before = [1, 2, 3].map((i) => game(now - WINDOW - i, {}, 3))
    const form = recentForm([...recent, ...before], now)
    expect(form.recent.per100).toBe(10)
    expect(form.before.per100).toBe(30)
    expect(form.change).toBe(-20)
  })

  it('counts the results from the side the user played', () => {
    const rows = [
      game(now - 1),
      game(now - 2, { result: '1/2-1/2' }),
      game(now - 3, { result: '0-1' }),
      game(now - 4, { userColor: 'b', result: '0-1' }),
      game(now - 5, { userColor: 'b', result: '1-0' }),
      // older than the window: not in the colour figures
      game(now - WINDOW - 1, { userColor: 'b', result: '0-1' }),
    ]
    const form = recentForm(rows, now)
    expect(form.white).toMatchObject({ games: 3, wins: 1, draws: 1, losses: 1, per100: 10 })
    expect(form.black).toMatchObject({ games: 2, wins: 1, draws: 0, losses: 1, per100: null })
    expect(form.recent).toMatchObject({ games: 5, wins: 2, draws: 1, losses: 2 })
  })
})
