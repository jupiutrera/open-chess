import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { beforeAll, describe, expect, it } from 'vitest'
import { classifyMoves, type PositionEval } from '../review/classify'
import { variantById } from './catalog'
import { createRules, type Ffish, type Rules } from './rules'
import { endScore, variantGradeRules } from './useVariantAssist'

let rules: Rules

beforeAll(async () => {
  const dir = resolve('public/fairy')
  const lib = (await import(/* @vite-ignore */ pathToFileURL(`${dir}/ffish.js`).href)) as { default: (options: object) => Promise<Ffish> }
  rules = createRules(await lib.default({ wasmBinary: readFileSync(`${dir}/ffish.wasm`) }))
})

describe('grading variant moves', () => {
  it('reads legal moves and SAN from the variant rules', () => {
    const v = variantById('gardner')!
    const game = rules.newGame(v)
    const legal = game.legalMoves()
    const r = rules.inspect(v, game.fen, legal[0].uci)
    expect(r.legalCount).toBe(legal.length)
    expect(r.san).toBe(game.san(legal[0].uci))
    // a move that can't be played there has no SAN
    expect(rules.inspect(v, game.fen, 'a1a1').san).toBeNull()
    game.dispose()
  })

  it('grades a small board game that chess rules could not read', () => {
    const v = variantById('gardner')!
    const game = rules.newGame(v)
    const [best, other] = game.legalMoves().map((m) => m.uci)
    const before = game.fen
    expect(game.push(other)).toBe(true)
    const line = (cp: number, pv: string[]) => [{ multipv: 1, depth: 12, score: { cp }, pv }]
    const positions: PositionEval[] = [
      { fen: before, score: { cp: 20 }, lines: line(20, [best]) },
      { fen: game.fen, score: { cp: -500 }, lines: line(-500, []) },
    ]
    const [r] = classifyMoves(positions, [{ san: game.sans[0], uci: other }], () => false, undefined, variantGradeRules(rules, v))
    expect(r.quality).toBe('blunder')
    expect(r.bestUci).toBe(best)
    expect(r.bestSan).toBeTruthy()
    game.dispose()
  })
})

describe('endScore', () => {
  it('scores a finished game as the review scores mate and draws', () => {
    expect(endScore({ result: '1-0', reason: 'goal' })).toEqual({ mate: 0, cp: 1 })
    expect(endScore({ result: '0-1', reason: 'checkmate' })).toEqual({ mate: 0, cp: -1 })
    expect(endScore({ result: '1/2-1/2', reason: 'stalemate' })).toEqual({ cp: 0 })
  })
})
