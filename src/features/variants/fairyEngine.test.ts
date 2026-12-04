import { describe, expect, it } from 'vitest'
import { infoLine, infoScore, whiteScore } from './fairyEngine'

describe('engine scores', () => {
  it('reads the score of an info line', () => {
    expect(infoScore('info depth 12 seldepth 14 multipv 1 score cp -35 nodes 1000 pv e2e4')).toEqual({ cp: -35 })
    expect(infoScore('info depth 9 score mate 3 pv a1a2')).toEqual({ mate: 3 })
    expect(infoScore('info string variant gardner')).toBeUndefined()
  })

  it('turns it to White’s side', () => {
    expect(whiteScore({ cp: 40 }, 'w')).toEqual({ cp: 40 })
    expect(whiteScore({ cp: 40 }, 'b')).toEqual({ cp: -40 })
    expect(whiteScore({ mate: 2 }, 'b')).toEqual({ mate: -2 })
  })
})

describe('engine lines', () => {
  it("reads each line of a multi-line search, from White's side", () => {
    expect(infoLine('info depth 10 seldepth 12 multipv 2 score cp 35 nodes 900 pv a2a3 b7b6', 'b')).toEqual({ multipv: 2, depth: 10, score: { cp: -35 }, pv: ['a2a3', 'b7b6'] })
    expect(infoLine('info depth 7 score mate 2 pv a1a5', 'w')).toEqual({ multipv: 1, depth: 7, score: { mate: 2 }, pv: ['a1a5'] })
  })
  it('skips lines without moves or with a bound instead of a score', () => {
    expect(infoLine('info string variant gardner', 'w')).toBeNull()
    expect(infoLine('info depth 10 score cp 20 lowerbound pv a2a3', 'w')).toBeNull()
  })
})
