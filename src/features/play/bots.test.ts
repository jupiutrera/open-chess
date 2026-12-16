import { describe, expect, it, vi } from 'vitest'
import { Chess } from 'chess.js'
import type { Engine, PvLine, SearchOptions, SearchResult } from '../../engine/engine'
import { START_FEN } from '../../chess/util'
import { BOTS, botById, botMove, resolveBot, budgetMs, engineHistory, mateInOne, moverValue, playAtElo, randomMoveChance, rankMoves, softPick, type GameHistory } from './bots'

/** Engine stub that always answers with the same move. */
function fakeEngine(bestmove: string) {
  const calls: SearchOptions[] = []
  const engine = {
    search: async (_fen: string, opts: SearchOptions): Promise<SearchResult> => {
      calls.push(opts)
      return { bestmove, lines: [{ multipv: 1, depth: 10, score: { cp: 0 }, pv: [bestmove] }], depth: 10 }
    },
  } as unknown as Engine
  return { engine, calls }
}

/** The history of a game played from `startFen` through `sans`. */
function hist(sans: string[], startFen = START_FEN): GameHistory {
  const c = new Chess(startFen)
  return { startFen, moves: sans.map((s) => c.move(s)) }
}

const line = (uci: string, score: PvLine['score'], multipv = 1): PvLine => ({ multipv, depth: 8, score, pv: [uci] })

describe('botMove', () => {
  const magnus = botById('stockfish') ?? botById('ivan')!

  it('uses the book only on the first move', async () => {
    const { engine, calls } = fakeEngine('g1f3')
    const fen = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2'
    const uci = await botMove(magnus, engine, fen, hist(['e4', 'e5']))
    expect(uci).toBe('g1f3')
    expect(calls).toHaveLength(1)
  })

  it('sends the game history so the engine sees repetitions', async () => {
    const { engine, calls } = fakeEngine('g1f3')
    const fen = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2'
    await botMove(magnus, engine, fen, hist(['e4', 'e5']))
    expect(calls[0].history).toEqual({ startFen: START_FEN, moves: ['e2e4', 'e7e5'] })
  })

  it('skips the book in a game started from a custom position', async () => {
    const { engine, calls } = fakeEngine('e2e3')
    // Boris opens 1.e4 / 1.d4, both legal here
    const uci = await botMove(botById('boris')!, engine, '4k3/8/8/8/8/8/3PP3/4K3 w - - 0 1')
    expect(uci).toBe('e2e3')
    expect(calls).toHaveLength(1)
  })

  it('answers 1.e4 from its black repertoire', async () => {
    const bot = botById('ivan')!
    const { engine, calls } = fakeEngine('a7a6')
    const fen = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1'
    const uci = await botMove(bot, engine, fen, hist(['e4']))
    if (bot.book?.vsE4?.length) {
      expect(calls).toHaveLength(0)
      expect(uci?.[1]).toBe('7')
    }
  })
})

describe('playAtElo', () => {
  // White mates with Ra8#
  const mateFen = '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1'

  it('weak bots never miss a mate in one', async () => {
    const { engine, calls } = fakeEngine('a1a2')
    for (let i = 0; i < 20; i++) expect(await playAtElo(engine, mateFen, 0)).toBe('a1a8')
    expect(calls).toHaveLength(0)
  })

  it('uses the fitted weak model below the limiter, the UCI_Elo limiter from 2600 and full strength from 3200', async () => {
    const { engine, calls } = fakeEngine('e2e4')
    await playAtElo(engine, START_FEN, 1800)
    await playAtElo(engine, START_FEN, 2700)
    await playAtElo(engine, START_FEN, 3200)
    // weak model: no limiter, and every legal move searched (20 at the start position)
    expect(calls[0].elo).toBeUndefined()
    expect(calls[0].multipv).toBe(20)
    expect(calls[0].depth).toBeGreaterThan(0)
    expect(calls[1].elo).toBe(2700)
    expect(calls[2].elo).toBeUndefined()
  })

  it('plays at its rating: weaker bots lose more and hang pieces more often', async () => {
    // a fake engine ranking three moves of the start position: level, 200cp down, 500cp down
    const losses: Record<string, number> = { e2e4: 0, d2d4: 200, a2a3: 500 }
    const engine = {
      search: async (): Promise<SearchResult> => ({
        bestmove: 'e2e4',
        lines: [
          line('e2e4', { cp: 0 }),
          line('d2d4', { cp: -200 }, 2),
          line('a2a3', { cp: -500 }, 3),
        ],
        depth: 3,
      }),
    } as unknown as Engine
    // seeded randomness: the comparison stays exact instead of flaking near the margins
    let seed = 42
    const rnd = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0
      return seed / 4294967296
    }
    const spy = vi.spyOn(Math, 'random').mockImplementation(rnd)
    try {
      const run = async (elo: number) => {
        let total = 0
        let blunders = 0
        const trials = 700
        for (let i = 0; i < trials; i++) {
          const uci = await playAtElo(engine, START_FEN, elo)
          // a random move (the weakest bots' share) lands outside the ranking: count it as lost
          total += losses[uci ?? ''] ?? 1000
          if (uci === 'a2a3') blunders++
        }
        return { mean: total / trials, blunders }
      }
      const at800 = await run(800)
      const at1000 = await run(1000)
      expect(at800.mean).toBeGreaterThan(at1000.mean)
      // a 1000 bot still blunders: the 500cp-down move gets picked sometimes
      expect(at1000.blunders).toBeGreaterThan(0)
    } finally {
      spy.mockRestore()
    }
  }, 20000)
})

describe('softPick', () => {
  it('keeps pushing a won game instead of treating every winning move alike', () => {
    // all three are "winning" by win%, but only one mates soon
    const lines = [line('a1a2', { mate: 2 }), line('b1b2', { cp: 900 }, 2), line('c1c2', { cp: 600 }, 3)]
    let hits = 0
    for (let i = 0; i < 200; i++) if (softPick(lines, true, 30, Math.random) === 'a1a2') hits++
    expect(hits).toBe(200)
  })

  it('spreads its choice in level positions', () => {
    const lines = [line('a1a2', { cp: 20 }), line('b1b2', { cp: 0 }, 2)]
    const picks = new Set<string | null>()
    for (let i = 0; i < 200; i++) picks.add(softPick(lines, true, 260))
    expect(picks.size).toBe(2)
  })

  it('leans toward the moves a style likes, but not in a decided game', () => {
    const level = [line('a1a2', { cp: 0 }), line('b1b2', { cp: 0 }, 2)]
    const likesB = (uci: string) => (uci === 'b1b2' ? 5 : 0)
    let hits = 0
    for (let i = 0; i < 200; i++) if (softPick(level, true, 30, Math.random, likesB) === 'b1b2') hits++
    expect(hits).toBeGreaterThan(140)
    const won = [line('a1a2', { mate: 2 }), line('b1b2', { cp: 900 }, 2)]
    expect(softPick(won, true, 30, () => 0.5, likesB)).toBe('a1a2')
  })
})

describe('moverValue', () => {
  it('ranks shorter mates higher and flips for Black', () => {
    expect(moverValue({ mate: 1 }, true)).toBeGreaterThan(moverValue({ mate: 3 }, true))
    expect(moverValue({ mate: 3 }, true)).toBeGreaterThan(moverValue({ cp: 5000 }, true))
    expect(moverValue({ mate: -2 }, true)).toBeLessThan(moverValue({ mate: -5 }, true))
    expect(moverValue({ cp: 150 }, false)).toBe(-150)
  })
})

describe('rankMoves', () => {
  it('sorts the lines best first for the side to move', async () => {
    const fen = '4k3/8/8/8/8/8/8/4K2R b K - 0 1'
    const engine = {
      search: async (): Promise<SearchResult> => ({
        bestmove: 'e8d8',
        lines: [line('e8d8', { cp: 400 }), line('e8f8', { cp: 300 }, 2), line('e8e7', { cp: 500 }, 3)],
        depth: 8,
      }),
    } as unknown as Engine
    const r = await rankMoves(engine, fen)
    expect(r.moves.map((m) => m.uci)).toEqual(['e8f8', 'e8d8', 'e8e7'])
    expect(r.complete).toBe(false)
  })
})

describe('helpers', () => {
  it('finds a mate in one', () => {
    expect(mateInOne('6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1')).toBe('a1a8')
    expect(mateInOne(START_FEN)).toBeNull()
  })
  it('leaves the history out when there are no moves', () => {
    expect(engineHistory(hist([]))).toBeUndefined()
  })
  it('weakens smoothly: the random-move chance falls as the rating rises', () => {
    expect(randomMoveChance(250)).toBeGreaterThan(randomMoveChance(400))
    expect(randomMoveChance(400)).toBeGreaterThan(randomMoveChance(800))
    expect(randomMoveChance(800)).toBeGreaterThan(randomMoveChance(1200))
    expect(randomMoveChance(1600)).toBe(0)
  })

  it('every challenge bot has a known rule', () => {
    for (const b of BOTS) if (b.group === 'challenge') expect(b.challenge).toBeTruthy()
  })
})

describe('budgetMs', () => {
  it('keeps the wanted time without a clock', () => {
    expect(budgetMs(1200)).toBe(1200)
  })
  it('never spends more than a slice of the clock', () => {
    expect(budgetMs(1200, { left: 6000, inc: 0 })).toBe(200)
    expect(budgetMs(1200, { left: 60_000, inc: 0 })).toBe(1200)
  })
})

describe('resolveBot', () => {
  it('tells built-in bots, clones and league rivals apart', () => {
    expect(resolveBot('ivan')).toEqual({ kind: 'builtin', bot: botById('ivan') })
    expect(resolveBot('clone-abc')).toEqual({ kind: 'clone', cloneId: 'abc' })
    expect(resolveBot('league-42-1200')).toEqual({ kind: 'rival', rival: { seed: 42, elo: 1200 } })
    expect(resolveBot('nobody')).toBeNull()
  })
})
