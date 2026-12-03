import { beforeEach, describe, expect, it, vi } from 'vitest'

const search = vi.hoisted(() => vi.fn())
vi.mock('../../engine/engine', () => ({ sharedEngine: () => ({ search }) }))
import { isGoodAlternative } from './mistakes'

const start = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
// scores come from White's side, and White is the solver here
const result = (score: { cp?: number; mate?: number }) => ({ depth: 12, lines: [{ score }] })

describe('another answer to a mistake puzzle', () => {
  beforeEach(() => search.mockReset())

  it('is refused when it wins material but the stored answer mates', async () => {
    search.mockResolvedValueOnce(result({ cp: 450 })).mockResolvedValueOnce(result({ mate: 3 }))
    expect(await isGoodAlternative(start, 'e2e4', 'd2d4')).toBe(false)
    expect(search).toHaveBeenCalledTimes(2)
  })

  it('is accepted when it wins clearly and no mate was there', async () => {
    search.mockResolvedValueOnce(result({ cp: 450 })).mockResolvedValueOnce(result({ cp: 900 }))
    expect(await isGoodAlternative(start, 'e2e4', 'd2d4')).toBe(true)
  })

  it('is refused when the search was cut short', async () => {
    search.mockResolvedValueOnce({ depth: 3, lines: [{ score: { cp: 450 } }] })
    expect(await isGoodAlternative(start, 'e2e4', 'd2d4')).toBe(false)
    expect(search).toHaveBeenCalledTimes(1)
  })
})
