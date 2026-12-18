import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CrowdedEngine } from './crowded'
import { Engine, engineName } from './engine'

/** A worker that answers the handshake and otherwise says what the test tells it to. */
class FakeWorker {
  static made: FakeWorker[] = []
  /** an engine that never answers, as when its files do not arrive */
  static silent = false
  onmessage: ((e: MessageEvent) => void) | null = null
  onerror: ((e: ErrorEvent) => void) | null = null
  posted: string[] = []
  terminated = false

  constructor(readonly url: string) {
    FakeWorker.made.push(this)
  }

  postMessage(msg: string) {
    this.posted.push(msg)
    if (FakeWorker.silent) return
    if (msg === 'uci') queueMicrotask(() => this.say('uciok'))
    if (msg === 'isready') queueMicrotask(() => this.say('readyok'))
  }

  say(line: string) {
    if (!this.terminated) this.onmessage?.({ data: line } as MessageEvent)
  }

  crash(message: string) {
    this.onerror?.({ message, preventDefault: () => undefined } as ErrorEvent)
  }

  terminate() {
    this.terminated = true
  }

  /** the last command starting with `word` */
  last(word: string) {
    return [...this.posted].reverse().find((m) => m.startsWith(word))
  }
}

const settle = async () => {
  for (let i = 0; i < 50; i++) await Promise.resolve()
}

const PAWNS = 'PPPPPPPP'
/** white pawns on every square a pawn may stand on: far more than Stockfish takes */
const FULL = `8/${PAWNS}/${PAWNS}/${PAWNS}/${PAWNS}/${PAWNS}/${PAWNS}/K6k w - - 0 1`
const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
const fairy = () => FakeWorker.made.filter((w) => w.url.includes('fairy'))
const stockfish = () => FakeWorker.made.filter((w) => w.url.includes('stockfish/'))

beforeEach(() => {
  FakeWorker.made = []
  FakeWorker.silent = false
  vi.stubGlobal('Worker', FakeWorker)
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('CrowdedEngine', () => {
  it('searches with the same options and answers in the same shape', async () => {
    const engine = new CrowdedEngine()
    const onInfo = vi.fn()
    const search = engine.search(FULL, { movetime: 300, depth: 12, elo: 1600, onInfo }, 2)
    await settle()
    const [w] = fairy()
    expect(w.posted).toContain('setoption name MultiPV value 2')
    expect(w.posted).toContain('setoption name UCI_LimitStrength value true')
    expect(w.posted).toContain('setoption name UCI_Elo value 1600')
    expect(w.last('position')).toBe(`position fen ${FULL}`)
    expect(w.last('go')).toBe('go movetime 300 depth 12')

    w.say('info depth 3 multipv 1 score cp 900 pv a7a8q h1g2')
    w.say('info depth 3 multipv 2 score cp 850 pv b7b8q')
    w.say('bestmove a7a8q ponder h1g2')
    expect(await search).toEqual({
      bestmove: 'a7a8q',
      depth: 3,
      lines: [
        { multipv: 1, depth: 3, score: { cp: 900 }, pv: ['a7a8q', 'h1g2'] },
        { multipv: 2, depth: 3, score: { cp: 850 }, pv: ['b7b8q'] },
      ],
    })
    expect(onInfo).toHaveBeenCalledTimes(1)
    expect(w.terminated).toBe(false)
  })

  it('keeps a bot’s rating between Stockfish’s floor and the most this engine has', async () => {
    const engine = new CrowdedEngine()
    void engine.search(FULL, { movetime: 100, elo: 250 }, 1)
    await settle()
    expect(fairy()[0].posted).toContain('setoption name UCI_Elo value 1320')
    void engine.search(FULL, { movetime: 100, elo: 3190 }, 1)
    await settle()
    expect(fairy()[1].posted).toContain('setoption name UCI_Elo value 2850')
  })

  it('takes a rating or a time of 0 as none, as Stockfish’s client does', async () => {
    const engine = new CrowdedEngine()
    void engine.search(FULL, { movetime: 0, depth: 8, elo: 0 }, 1)
    await settle()
    const [w] = fairy()
    expect(w.posted).toContain('setoption name UCI_LimitStrength value false')
    expect(w.posted.some((m) => m.includes('UCI_Elo'))).toBe(false)
    expect(w.last('go')).toBe('go movetime 4000 depth 8')
  })

  it('gives a search without a time one, since it cannot be stopped', async () => {
    const engine = new CrowdedEngine()
    void engine.search(FULL, { depth: 22 }, 1)
    await settle()
    expect(fairy()[0].last('go')).toBe('go movetime 4000 depth 22')
  })

  it('replays a game from its first position', async () => {
    const engine = new CrowdedEngine()
    const after = `8/${PAWNS}/${PAWNS}/${PAWNS}/${PAWNS}/${PAWNS}/${PAWNS}/1K5k b - - 1 1`
    void engine.search(after, { movetime: 100, history: { startFen: FULL, moves: ['a1b1'] } }, 1)
    await settle()
    expect(fairy()[0].last('position')).toBe(`position fen ${FULL} moves a1b1`)
  })

  it('uses one worker for search after search', async () => {
    const engine = new CrowdedEngine()
    const first = engine.search(FULL, { movetime: 100 }, 1)
    await settle()
    fairy()[0].say('bestmove a1b1')
    await first
    const second = engine.search(FULL, { movetime: 100 }, 1)
    await settle()
    fairy()[0].say('bestmove a1a2')
    expect((await second).bestmove).toBe('a1a2')
    expect(fairy()).toHaveLength(1)
  })

  it('cuts a search that runs far past its time and plays its best line', async () => {
    const engine = new CrowdedEngine()
    const search = engine.search(FULL, { movetime: 1000 }, 1)
    await settle()
    const [w] = fairy()
    w.say('info depth 2 multipv 1 score cp 400 pv a7a8q')
    await vi.advanceTimersByTimeAsync(3400)
    expect(w.terminated).toBe(false)
    await vi.advanceTimersByTimeAsync(200)
    expect(w.terminated).toBe(true)
    const cut = await search
    expect(cut.bestmove).toBe('a7a8q')
    // its own time ran out: a finished search, not one another stopped
    expect(cut.stopped).toBeUndefined()

    // the next search has a new worker
    void engine.search(FULL, { movetime: 100 }, 1)
    await settle()
    expect(fairy()).toHaveLength(2)
    expect(fairy()[1].last('go')).toBe('go movetime 100')
  })

  it('answers a cancelled search with its lines and the move of the best one', async () => {
    const engine = new CrowdedEngine()
    const search = engine.search(FULL, { movetime: 1000 }, 1)
    await settle()
    const [w] = fairy()
    w.say('info depth 2 multipv 1 score cp 400 pv a7a8q')
    engine.cancel()
    const result = await search
    expect(result.bestmove).toBe('a7a8q')
    expect(result.lines).toHaveLength(1)
    expect(result.stopped).toBe(true)
    expect(w.terminated).toBe(true)
  })

  it('has no move to give when it is cancelled before its first line', async () => {
    const engine = new CrowdedEngine()
    const search = engine.search(FULL, { movetime: 1000 }, 1)
    engine.cancel()
    expect(await search).toEqual({ bestmove: null, lines: [], depth: 0, stopped: true })
  })

  it('clears the last game from an idle engine', async () => {
    const engine = new CrowdedEngine()
    const search = engine.search(FULL, { movetime: 100 }, 1)
    await settle()
    fairy()[0].say('bestmove a1b1')
    await search
    engine.newGame()
    expect(fairy()[0].last('ucinewgame')).toBe('ucinewgame')
    expect(fairy()[0].terminated).toBe(false)
  })

  it('ends the running search when a new one arrives', async () => {
    const engine = new CrowdedEngine()
    const first = engine.search(FULL, { movetime: 1000 }, 1)
    await settle()
    const second = engine.search(FULL, { movetime: 1000 }, 1)
    const ended = await first
    expect(ended.bestmove).toBeNull()
    expect(ended.stopped).toBe(true)
    await settle()
    expect(fairy()).toHaveLength(2)
    fairy()[1].say('bestmove a1b1')
    const done = await second
    expect(done.bestmove).toBe('a1b1')
    expect(done.stopped).toBeUndefined()
  })

  it('rejects when the engine crashes, and starts again for the next search', async () => {
    const engine = new CrowdedEngine()
    const search = engine.search(FULL, { movetime: 1000 }, 1)
    await settle()
    fairy()[0].crash('out of memory')
    await expect(search).rejects.toThrow('out of memory')

    const next = engine.search(FULL, { movetime: 100 }, 1)
    await settle()
    expect(fairy()).toHaveLength(2)
    fairy()[1].say('bestmove a1b1')
    expect((await next).bestmove).toBe('a1b1')
  })

  it('rejects when the engine never loads', async () => {
    FakeWorker.silent = true
    const engine = new CrowdedEngine()
    const failed = expect(engine.search(FULL, { movetime: 100 }, 1)).rejects.toThrow('Fairy-Stockfish did not load')
    await vi.advanceTimersByTimeAsync(20_000)
    await failed
    expect(fairy()[0].terminated).toBe(true)
  })
})

describe('Engine', () => {
  it('names the engine a position goes to', () => {
    expect(engineName(START)).toBe('Stockfish')
    expect(engineName(FULL)).toBe('Fairy-Stockfish')
  })

  it('sends a position Stockfish refuses to the other engine', async () => {
    const engine = new Engine()
    const search = engine.search(FULL, { movetime: 200, multipv: 3 })
    await settle()
    expect(fairy()).toHaveLength(1)
    expect(fairy()[0].last('position')).toBe(`position fen ${FULL}`)
    expect(stockfish()[0].last('position')).toBeUndefined()
    fairy()[0].say('bestmove a7a8q')
    expect((await search).bestmove).toBe('a7a8q')
  })

  it('keeps Stockfish for the positions it takes', async () => {
    const engine = new Engine()
    const search = engine.search(START, { movetime: 200 })
    await settle()
    expect(fairy()).toHaveLength(0)
    expect(stockfish()[0].last('position')).toBe(`position fen ${START}`)
    stockfish()[0].say('bestmove e2e4')
    expect((await search).bestmove).toBe('e2e4')
  })

  it('keeps a game on the engine it started with, whatever is left on the board', async () => {
    const engine = new Engine()
    // a game from the crowded board, long after the pawns are gone
    void engine.search('8/8/8/8/8/8/8/K6k w - - 0 60', { movetime: 200, history: { startFen: FULL, moves: ['a1b1'] } })
    await settle()
    expect(fairy()).toHaveLength(1)
    expect(stockfish()[0].last('position')).toBeUndefined()
  })

  it('stops the other engine too', async () => {
    const engine = new Engine()
    const search = engine.search(FULL, { movetime: 5000 })
    await settle()
    engine.stop()
    const r = await search
    expect(r.bestmove).toBeNull()
    expect(r.stopped).toBe(true)
    expect(fairy()[0].terminated).toBe(true)
  })

  it('marks a Stockfish search that stop() ended, and not one that finished', async () => {
    const engine = new Engine()
    const first = engine.search(START, { depth: 20 })
    await settle()
    const [sf] = stockfish()
    sf.say('info depth 7 multipv 1 score cp 30 pv e2e4 e7e5')
    engine.stop()
    // Stockfish answers a stop with the move of its best line so far
    sf.say('bestmove e2e4')
    const stopped = await first
    expect(stopped).toMatchObject({ bestmove: 'e2e4', depth: 7, stopped: true })

    const second = engine.search(START, { movetime: 200, depth: 20 })
    await settle()
    // the time ran out at depth 9: short of the depth asked for, but nothing stopped it
    sf.say('info depth 9 multipv 1 score cp 25 pv d2d4')
    sf.say('bestmove d2d4')
    const finished = await second
    expect(finished).toMatchObject({ bestmove: 'd2d4', depth: 9 })
    expect(finished.stopped).toBeUndefined()
  })

  it('marks a queued search that a newer one superseded before it ran', async () => {
    const engine = new Engine()
    const first = engine.search(START, { depth: 20 })
    const second = engine.search(START, { depth: 20 })
    // the first never reached the engine: nothing to stop, nothing to keep
    expect(await first).toEqual({ bestmove: null, lines: [], depth: 0, stopped: true })
    await settle()
    stockfish()[0].say('bestmove e2e4')
    expect((await second).stopped).toBeUndefined()
  })

  it('starts a new game on both engines', async () => {
    const engine = new Engine()
    const search = engine.search(FULL, { movetime: 100 })
    await settle()
    fairy()[0].say('bestmove a1b1')
    await search
    await engine.newGame()
    expect(stockfish()[0].last('ucinewgame')).toBe('ucinewgame')
    expect(fairy()[0].last('ucinewgame')).toBe('ucinewgame')
  })

  it('ends both workers when destroyed', async () => {
    const engine = new Engine()
    void engine.search(FULL, { movetime: 5000 }).catch(() => undefined)
    await settle()
    engine.destroy()
    expect(stockfish()[0].terminated).toBe(true)
    expect(fairy()[0].terminated).toBe(true)
  })
})
