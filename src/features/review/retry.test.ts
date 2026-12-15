import { beforeEach, describe, expect, it, vi } from 'vitest'

const search = vi.hoisted(() => vi.fn())
vi.mock('../../engine/engine', () => ({ sharedEngine: () => ({ search }) }))
import type { StoredReview } from './explain'
import { parseGame } from './analyze'
import { RETRY_DEPTH, chessRetryScore, evalBefore, gameRetryScore } from './retry'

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
    search.mockResolvedValueOnce({ depth: 3, lines: [{ score: { cp: 31 } }], stopped: true })
    await expect(chessRetryScore(afterE4)).rejects.toThrow()
    // stopped late, nearly at the depth: still no verdict
    search.mockResolvedValueOnce({ depth: RETRY_DEPTH - 1, lines: [{ score: { cp: 31 } }], stopped: true })
    await expect(chessRetryScore(afterE4)).rejects.toThrow()
    search.mockResolvedValueOnce({ depth: 0, lines: [], stopped: true })
    await expect(chessRetryScore(afterE4)).rejects.toThrow()
  })
  it('takes a search that ended by itself below the depth', async () => {
    search.mockResolvedValueOnce({ depth: 3, lines: [{ score: { cp: 31 } }] })
    expect(await chessRetryScore(afterE4)).toEqual({ cp: 31 })
  })
  it('takes a forced mate found before the depth, even when stopped', async () => {
    search.mockResolvedValueOnce({ depth: 5, lines: [{ score: { mate: -2 } }], stopped: true })
    expect(await chessRetryScore(afterE4)).toEqual({ mate: -2 })
  })
})

describe('gameRetryScore', () => {
  beforeEach(() => search.mockReset())
  // the knights go out and back twice; Black's fourth move was 4... d5
  const game = parseGame('1. Nf3 Nf6 2. Ng1 Ng8 3. Nf3 Nf6 4. Ng1 d5 *')

  it('scores a retry that repeats the position a third time as the draw it is', async () => {
    // 4... Ng8 instead: the start position for the third time
    expect(await gameRetryScore(game, 8, 'f6g8', game.fens[0])).toEqual({ cp: 0 })
    expect(search).not.toHaveBeenCalled()
  })
  it('hands the engine the game up to the retried move', async () => {
    search.mockResolvedValueOnce({ depth: RETRY_DEPTH, lines: [{ score: { cp: -20 } }] })
    const fenAfter = 'rnbqkb1r/pppp1ppp/5n2/4p3/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 5'
    expect(await gameRetryScore(game, 8, 'e7e5', fenAfter)).toEqual({ cp: -20 })
    const moves = ['g1f3', 'g8f6', 'f3g1', 'f6g8', 'g1f3', 'g8f6', 'f3g1', 'e7e5']
    expect(search).toHaveBeenCalledWith(fenAfter, { depth: RETRY_DEPTH, history: { startFen: game.startFen, moves } })
  })
})
