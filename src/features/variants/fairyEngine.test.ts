import { describe, expect, it } from 'vitest'
import { infoScore, whiteScore } from './fairyEngine'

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
