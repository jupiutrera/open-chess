import { beforeEach, describe, expect, it, vi } from 'vitest'

const search = vi.hoisted(() => vi.fn())
vi.mock('../../engine/engine', () => ({ sharedEngine: () => ({ search }) }))
import type { Score } from '../../engine/engine'
import { retryAccepted } from '../review/classify'
import { isGoodAlternative, type MistakePuzzle } from './mistakes'

const start = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
const afterE4 = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1'
// scores come from White's side, and White is the solver here
const found = (score: Score, depth = 12) => ({ depth, lines: [{ score }] })
/** A puzzle whose review scored the position `score`, with d4 as the best move and a3 played in the game. */
const puzzle = (score: Score) =>
  ({
    ply: 1,
    playedUci: 'a2a3',
    reviewed: { fen: start, score, lines: [{ multipv: 1, depth: 14, score, pv: ['d2d4'] }] },
    game: { startFen: start, fens: [start], moves: [], headers: {} },
  }) as unknown as MistakePuzzle

describe('another answer to a mistake puzzle', () => {
  beforeEach(() => search.mockReset())

  it('gets the verdict the review gives the same retried move', async () => {
    for (const [before, after] of [
      [{ cp: 80 }, { cp: 70 }],
      [{ cp: 900 }, { cp: 850 }],
      [{ cp: 900 }, { cp: 300 }],
      [{ cp: 80 }, { cp: -150 }],
    ] as [Score, Score][]) {
      search.mockResolvedValueOnce(found(after))
      const p = puzzle(before)
      const inReview = retryAccepted(p.reviewed, { fen: afterE4, lines: [], score: after }, 'e2e4', 'a2a3')
      expect(await isGoodAlternative(p, 'e2e4')).toBe(inReview)
    }
  })

  it('is accepted when it keeps what the best move had', async () => {
    search.mockResolvedValueOnce(found({ cp: 850 }))
    expect(await isGoodAlternative(puzzle({ cp: 900 }), 'e2e4')).toBe(true)
    // searched as a move of its game, like a retry in the review
    expect(search).toHaveBeenCalledWith(afterE4, expect.objectContaining({ history: { startFen: start, moves: ['e2e4'] } }))
  })

  it('is refused when it throws most of the advantage away', async () => {
    search.mockResolvedValueOnce(found({ cp: 300 }))
    expect(await isGoodAlternative(puzzle({ cp: 900 }), 'e2e4')).toBe(false)
  })

  it('is refused when it wins material but a short mate was there', async () => {
    search.mockResolvedValueOnce(found({ cp: 450 }))
    expect(await isGoodAlternative(puzzle({ mate: 3 }), 'e2e4')).toBe(false)
  })

  it('is never the move played in the game, and that takes no search', async () => {
    expect(await isGoodAlternative(puzzle({ cp: 80 }), 'a2a3')).toBe(false)
    expect(search).not.toHaveBeenCalled()
  })

  it('has no verdict when the search was cut short', async () => {
    search.mockResolvedValueOnce({ ...found({ cp: 450 }, 3), stopped: true })
    await expect(isGoodAlternative(puzzle({ cp: 80 }), 'e2e4')).rejects.toThrow()
  })
})
