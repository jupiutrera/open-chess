import { beforeEach, describe, expect, it } from 'vitest'
import type { SearchResult } from '../../engine/engine'
import { clearEvalCache, evalKey, getCachedEval, putCachedEval, reviewSearchOptions, toPositionEval } from './positionEval'

const fen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
const result = (pv: string[]): SearchResult => ({
  bestmove: pv[0],
  lines: [{ multipv: 1, depth: 14, score: { cp: 25 }, pv }],
  depth: 14,
})

describe('positionEval', () => {
  beforeEach(clearEvalCache)

  it('is one search for live feedback and the review: two lines, the time cap and the history', () => {
    const history = { startFen: fen, moves: ['e2e4'] }
    expect(reviewSearchOptions(16, history)).toEqual({ depth: 16, multipv: 2, movetime: 1200, history })
  })

  it('keeps short PVs and the top line as the score', () => {
    const pos = toPositionEval(fen, result(Array.from({ length: 20 }, () => 'e2e4')))
    expect(pos.lines[0].pv).toHaveLength(8)
    expect(pos.score).toEqual({ cp: 25 })
  })

  it('caches by depth and FEN', () => {
    const pos = toPositionEval(fen, result(['e2e4']))
    putCachedEval(14, pos, undefined)
    expect(getCachedEval(14, fen, undefined)).toBe(pos)
    expect(getCachedEval(16, fen, undefined)).toBeUndefined()
  })

  it('tells apart the moves a repetition could go back over', () => {
    // four knight moves since the start, in two orders: a repetition could reach back over them
    const knights = 'r1bqkb1r/pppppppp/2n2n2/8/8/2N2N2/PPPPPPPP/R1BQKB1R w KQkq - 4 3'
    const pos = toPositionEval(knights, result(['e2e4']))
    const a = { startFen: fen, moves: ['g1f3', 'g8f6', 'b1c3', 'b8c6'] }
    const b = { startFen: fen, moves: ['b1c3', 'b8c6', 'g1f3', 'g8f6'] }
    expect(evalKey(14, knights, a)).not.toBe(evalKey(14, knights, b))
    // without a history the search could not see a repetition: never cached
    expect(evalKey(14, knights, undefined)).toBeNull()
    putCachedEval(14, pos, undefined)
    expect(getCachedEval(14, knights, a)).toBeUndefined()
    putCachedEval(14, pos, a)
    expect(getCachedEval(14, knights, a)).toBe(pos)
    expect(getCachedEval(14, knights, b)).toBeUndefined()
    // after a capture or a pawn move nothing earlier matters
    expect(evalKey(14, fen, a)).toBe(evalKey(14, fen, undefined))
  })

  it('never keeps a search without lines', () => {
    putCachedEval(14, { fen, lines: [], score: { cp: 0 } }, undefined)
    expect(getCachedEval(14, fen, undefined)).toBeUndefined()
  })

  it('drops the least recently used positions past its size', () => {
    const first = toPositionEval(fen, result(['e2e4']))
    putCachedEval(14, first, undefined)
    for (let i = 0; i < 3000; i++) putCachedEval(14, { ...first, fen: `x${i} w - - 0 1` }, undefined)
    expect(getCachedEval(14, fen, undefined)).toBeUndefined()
    expect(getCachedEval(14, 'x2999 w - - 0 1', undefined)).toBeDefined()
  })

  it('keeps the same FEN apart under other rules', () => {
    const pos = toPositionEval(fen, result(['e2e4']))
    putCachedEval(14, pos, undefined, 'atomic')
    expect(getCachedEval(14, fen, undefined, 'atomic')).toBe(pos)
    expect(getCachedEval(14, fen, undefined)).toBeUndefined()
    expect(getCachedEval(14, fen, undefined, 'horde')).toBeUndefined()
  })

  it('reads the halfmove clock past the three-check counter', () => {
    // the counter sits before the clocks: this position has two moves a repetition could go back over
    const checks = 'rnbqkb1r/pppppppp/5n2/8/8/5N2/PPPPPPPP/RNBQKB1R w KQkq - 3+3 2 2'
    expect(evalKey(14, checks, undefined, '3check')).toBeNull()
    expect(evalKey(14, checks, { startFen: fen, moves: ['g1f3', 'g8f6'] }, '3check')).toBe(`3check14|${checks}|g1f3 g8f6`)
  })
})
