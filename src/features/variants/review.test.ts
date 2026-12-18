import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { analyzeGame } from '../review/analyze'
import { clearEvalCache } from '../review/positionEval'
import { annotatedPgn } from '../review/pgnExport'
import { lineSans, playLine } from '../review/rules'
import type { GameRow } from '../../db/db'
import { variantById } from './catalog'
import type { FairyEngine } from './fairyEngine'
import { variantPgn } from '../../chess/pgn'
import { parseVariantGame, variantAnalyst, variantEval, variantReviewRules, variantSource } from './review'
import { createRules, type Ffish, type Rules } from './rules'

vi.mock('../../db/db', () => ({ db: {}, put: vi.fn(async (_table: string, row: unknown) => row) }))

let rules: Rules

beforeAll(async () => {
  const dir = resolve('public/fairy')
  const lib = (await import(/* @vite-ignore */ pathToFileURL(`${dir}/ffish.js`).href)) as { default: (options: object) => Promise<Ffish> }
  rules = createRules(await lib.default({ wasmBinary: readFileSync(`${dir}/ffish.wasm`) }))
})

const koth = variantById('kingofthehill')!
const gardner = variantById('gardner')!
/** a mate the centre has nothing to do with: 1. f3 e5 2. g4 Qh4# */
const FOOLS_MATE = ['f2f3', 'e7e5', 'g2g4', 'd8h4']

/** A saved game as the app stores it, from its UCI moves. */
function saved(variantId: string, moves: string[], result: GameRow['result'], termination?: string) {
  const v = variantById(variantId)!
  const g = rules.newGame(v)
  for (const m of moves) expect(g.push(m)).toBe(true)
  const headers: [string, string][] = [
    ['White', 'You'],
    ['Black', 'Lola'],
    ['Result', result],
  ]
  if (termination) headers.push(['Termination', termination])
  headers.push(['Variant', v.engine], ['SetUp', '1'], ['FEN', g.startFen])
  const row = { pgn: variantPgn(headers, g.sans, g.startFen, result), moves: [...g.moves], startFen: g.startFen }
  g.dispose()
  return row
}

/** An engine that answers every search with one line, and counts them. */
function fakeEngine(pv: string[] = ['a2a3']) {
  const search = vi.fn(async () => ({ move: pv[0], score: { cp: 30 }, lines: [{ multipv: 1, depth: 14, score: { cp: 30 }, pv }] }))
  return { engine: { search, cancel: vi.fn(), destroy: vi.fn() } as unknown as FairyEngine, search }
}

describe('parseVariantGame', () => {
  it('replays the stored moves into positions, SAN and squares', () => {
    const row = saved('kingofthehill', ['e2e4', 'e7e5', 'g1f3'], '0-1', 'resign')
    const p = parseVariantGame(row, koth, rules)
    expect(p.startFen).toBe(row.startFen)
    expect(p.fens).toHaveLength(4)
    expect(p.moves.map((m) => m.san)).toEqual(['e4', 'e5', 'Nf3'])
    expect(p.moves[2]).toMatchObject({ uci: 'g1f3', from: 'g1', to: 'f3' })
    expect(p.headers).toMatchObject({ White: 'You', Black: 'Lola', Result: '0-1', Termination: 'resign' })
    // a player ended it, not the rules
    expect(p.over).toBeNull()
  })

  it('knows how the rules ended a game', () => {
    const p = parseVariantGame(saved('kingofthehill', FOOLS_MATE, '0-1', 'checkmate'), koth, rules)
    expect(p.over).toEqual({ result: '0-1', reason: 'checkmate' })
  })

  it('stops at a move the rules do not take', () => {
    const row = saved('gardner', ['b2b3'], '*')
    const p = parseVariantGame({ ...row, moves: ['b2b3', 'a1a1', 'a4a3'] }, gardner, rules)
    expect(p.moves).toHaveLength(1)
    expect(p.fens).toHaveLength(2)
  })
})

describe('variantReviewRules', () => {
  it('plays a move from a bare position, on a board chess could not hold', () => {
    const r = variantReviewRules(rules, gardner)
    const m = r.play(gardner.fen, 'b2b3')
    expect(m).toMatchObject({ san: 'b3', from: 'b2', to: 'b3' })
    expect(m!.fen.split(' ')[0]).toBe('rnbqk/ppppp/1P3/P1PPP/RNBQK')
    expect(r.play(gardner.fen, 'a1a1')).toBeNull()
    expect(r.play(gardner.fen, '(none)')).toBeNull()
  })

  it('writes engine lines with the variant own notation', () => {
    const r = variantReviewRules(rules, gardner)
    expect(lineSans(r, gardner.fen, ['b2b3', 'a4a3', 'a1a1'])).toEqual(['b3', 'a3'])
    expect(playLine(r, gardner.fen, ['b2b3', 'a4a3'], 2).played).toBe(2)
  })

  it('scores a position the game is over in', () => {
    const r = variantReviewRules(rules, koth)
    const mated = parseVariantGame(saved('kingofthehill', FOOLS_MATE, '0-1'), koth, rules).fens[4]
    expect(r.terminalScore(mated)).toEqual({ mate: 0, cp: -1 })
    expect(r.isCheckmate(mated)).toBe(true)
    expect(r.terminalScore(koth.fen)).toBeNull()
    expect(r.isCheckmate(koth.fen)).toBe(false)
    // the variant's own goal is a win, but no mate: the king on the hill
    const hill = 'rnbq1bnr/pppp1ppp/8/4k3/8/8/PPPPPPPP/RNBQKBNR w KQ - 0 5'
    expect(r.terminalScore(hill)).toEqual({ mate: 0, cp: -1 })
    expect(r.isCheckmate(hill)).toBe(false)
  })
})

describe('variantEval', () => {
  beforeEach(clearEvalCache)

  it('searches as the review does and keeps the result for the session', async () => {
    const { engine, search } = fakeEngine(Array.from({ length: 12 }, () => 'a2a3'))
    const first = await variantEval(engine, gardner, gardner.fen, [], gardner.fen, 14)
    expect(search).toHaveBeenCalledWith(gardner, gardner.fen, [], { movetime: 1200, depth: 14, random: 0 }, 'w', 2)
    expect(first?.score).toEqual({ cp: 30 })
    expect(first?.lines[0].pv).toHaveLength(8)
    expect(await variantEval(engine, gardner, gardner.fen, [], gardner.fen, 14)).toBe(first)
    expect(search).toHaveBeenCalledTimes(1)
    // another depth, or the same position under other rules, is another search
    await variantEval(engine, gardner, gardner.fen, [], gardner.fen, 16)
    await variantEval(engine, variantById('petty')!, gardner.fen, [], gardner.fen, 14)
    expect(search).toHaveBeenCalledTimes(3)
  })

  it('is null when the search was cancelled, and nothing is kept', async () => {
    const search = vi.fn(async () => null)
    const engine = { search } as unknown as FairyEngine
    expect(await variantEval(engine, gardner, gardner.fen, [], gardner.fen, 14)).toBeNull()
    expect(await variantEval(engine, gardner, gardner.fen, [], gardner.fen, 14)).toBeNull()
    expect(search).toHaveBeenCalledTimes(2)
  })
})

describe('the review of a variant game', () => {
  beforeEach(clearEvalCache)

  it('does not search the position the rules ended the game in', async () => {
    const parsed = parseVariantGame(saved('kingofthehill', FOOLS_MATE, '0-1', 'checkmate'), koth, rules)
    const { engine, search } = fakeEngine(['e2e4'])
    const analyst = variantAnalyst(engine, koth, parsed, 14, rules)
    expect(await analyst.evaluate(4)).toEqual({ fen: parsed.fens[4], lines: [], score: { mate: 0, cp: -1 } })
    expect(search).not.toHaveBeenCalled()
    await analyst.evaluate(2)
    // the engine is given the game so far, not a bare position
    expect(search).toHaveBeenCalledWith(koth, parsed.startFen, ['f2f3', 'e7e5'], expect.anything(), 'w', 2)
  })

  it('grades every move and stores the review like a standard game', async () => {
    const row = saved('kingofthehill', FOOLS_MATE, '0-1', 'checkmate')
    const parsed = parseVariantGame(row, koth, rules)
    const { engine } = fakeEngine(['d8h4'])
    const game = { id: 'g1', ...row, variant: 'kingofthehill', result: '0-1' } as GameRow
    const review = await analyzeGame(game, parsed, 14, variantAnalyst(engine, koth, parsed, 14, rules), () => {})
    expect(review?.moves).toHaveLength(4)
    expect(review?.moves.map((m) => m.san)).toEqual(parsed.moves.map((m) => m.san))
    // Black played the engine's move, written in the variant's notation
    expect(review?.moves[3]).toMatchObject({ quality: 'best', bestUci: 'd8h4', bestSan: 'Qh4#', scoreAfter: { mate: 0, cp: -1 } })
    expect(review?.curve).toHaveLength(5)
    expect(review?.lines).toHaveLength(5)
  })

  it('scores a retried move that ends the game without the engine', async () => {
    // Black let the mate go with 2... a6
    const source = variantSource(saved('kingofthehill', ['f2f3', 'e7e5', 'g2g4', 'a7a6'], '*'), koth, rules)
    const mate = source.rules.play(source.parsed.fens[3], 'd8h4')!
    expect(await source.retryScore(4, 'd8h4', mate.fen)).toEqual({ mate: 0, cp: -1 })
    source.dispose()
  })

  it('writes the review into the PGN by hand', () => {
    const row = saved('gardner', ['b2b3', 'a4a3'], '1-0', 'resign')
    const score = { cp: 40 }
    const move = { loss: 0, accuracy: 100, bestUci: null, bestSan: null, scoreAfter: score }
    const game = {
      ...row,
      variant: 'gardner',
      result: '1-0',
      review: {
        depth: 14,
        accuracy: { white: 90, black: 60 },
        curve: [50, 55, 70],
        moves: [
          { ...move, ply: 1, san: 'b3', uci: 'b2b3', color: 'w', quality: 'best' },
          { ...move, ply: 2, san: 'a3', uci: 'a4a3', color: 'b', quality: 'blunder', bestUci: 'c4c3', bestSan: 'c3', scoreAfter: { mate: 3 } },
        ],
      },
    } as GameRow
    const pgn = annotatedPgn(game, (q) => q.toUpperCase())
    expect(pgn).toContain('[FEN "rnbqk/ppppp/5/PPPPP/RNBQK w - - 0 1"]')
    expect(pgn).toContain('[Annotator "Open Chess"]')
    expect(pgn).toContain('1. b3 {[%eval 0.4]} 1... a3 {?? BLUNDER. c3! [%eval #3]} 1-0')
    // not reviewed yet: the game as it was saved
    expect(annotatedPgn({ ...game, review: undefined }, (q) => q)).toBe(row.pgn)
  })
})
