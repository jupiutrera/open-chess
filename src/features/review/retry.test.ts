import { beforeEach, describe, expect, it, vi } from 'vitest'

const search = vi.hoisted(() => vi.fn())
vi.mock('../../engine/engine', () => ({ sharedEngine: () => ({ search }) }))
import type { StoredReview } from './explain'
import { RETRY_DEPTH, chessRetryScore, evalBefore } from './retry'

const start = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
const afterE4 = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1'
const move = (bestUci: string, cp: number) => ({ bestUci, scoreAfter: { cp } })

describe('evalBefore', () => {
  it('is the stored score and lines of the position the move was played from', () => {
    const lines = [[{ multipv: 1, depth: 14, score: { cp: 20 }, pv: ['e2e4', 'e7e5'] }], [{ multipv: 1, depth: 14, score: { cp: 35 }, pv: ['c7c5'] }]]
    const review = { depth: 14, curve: [50], moves: [move('e2e4', 35), move('c7c5', 30)], lines } as unknown as StoredReview
    expect(evalBefore(review, [start, afterE4], 1)).toEqual({ fen: start, score: { cp: 20 }, lines: lines[0] })
    expect(evalBefore(review, [start, afterE4], 2)).toEqual({ fen: afterE4, score: { cp: 35 }, lines: lines[1] })
  })
  it('makes a line of the best move for a review stored without lines', () => {
    const review = { depth: 12, curve: [50], moves: [move('e2e4', 35), move('c7c5', 30)] } as unknown as StoredReview
    expect(evalBefore(review, [start, afterE4], 2)).toEqual({ fen: afterE4, score: { cp: 35 }, lines: [{ multipv: 1, depth: 12, score: { cp: 35 }, pv: ['c7c5'] }] })
  })
})

describe('chessRetryScore', () => {
  beforeEach(() => search.mockReset())

  it('scores a finished position without the engine', async () => {
    // fool's mate: White is mated
    expect(await chessRetryScore('rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3')).toEqual({ mate: 0, cp: -1 })
    expect(search).not.toHaveBeenCalled()
  })
  it('asks the engine at the retry depth, with the game so far', async () => {
    search.mockResolvedValueOnce({ depth: RETRY_DEPTH, lines: [{ score: { cp: 31 } }] })
    const history = { startFen: start, moves: ['e2e4'] }
    expect(await chessRetryScore(afterE4, history)).toEqual({ cp: 31 })
    expect(search).toHaveBeenCalledWith(afterE4, { depth: RETRY_DEPTH, history })
  })
  it('has no verdict when another search cut it short or took it', async () => {
    search.mockResolvedValueOnce({ depth: 3, lines: [{ score: { cp: 31 } }] })
    await expect(chessRetryScore(afterE4)).rejects.toThrow()
    search.mockResolvedValueOnce({ depth: 0, lines: [] })
    await expect(chessRetryScore(afterE4)).rejects.toThrow()
  })
  it('takes a forced mate found before the depth', async () => {
    search.mockResolvedValueOnce({ depth: 5, lines: [{ score: { mate: -2 } }] })
    expect(await chessRetryScore(afterE4)).toEqual({ mate: -2 })
  })
})
