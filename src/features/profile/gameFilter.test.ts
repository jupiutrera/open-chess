import { describe, expect, it } from 'vitest'
import type { GameRow } from '../../db/db'
import { addOutcome, emptyWdl, formatResult, gameMatcher, gameOutcome, gameSpeed, NO_FILTER, outcomeScore, UNTIMED, userAccuracy, wdlGames } from './gameFilter'

const g = (over: Partial<GameRow>): GameRow => ({
  id: 'x',
  updatedAt: 0,
  source: 'bot',
  pgn: '',
  white: 'Ana',
  black: 'Martín',
  result: '1-0',
  userColor: 'w',
  date: 0,
  ...over,
})

describe('gameOutcome', () => {
  it('reads the result from the user side', () => {
    expect(gameOutcome(g({}))).toBe('win')
    expect(gameOutcome(g({ userColor: 'b' }))).toBe('loss')
    expect(gameOutcome(g({ result: '1/2-1/2' }))).toBe('draw')
    // someone else's draw is not the user's draw
    expect(gameOutcome(g({ result: '1/2-1/2', userColor: undefined }))).toBeNull()
    expect(gameOutcome(g({ userColor: undefined }))).toBeNull()
    expect(gameOutcome(g({ result: '*' }))).toBeNull()
  })
})

describe('records', () => {
  it('counts outcomes as won, drawn and lost', () => {
    const r = emptyWdl()
    addOutcome(addOutcome(addOutcome(r, 'win'), 'win'), 'loss')
    expect(r).toEqual({ w: 2, d: 0, l: 1 })
    expect(wdlGames(addOutcome(r, 'draw'))).toBe(4)
    expect([outcomeScore('win'), outcomeScore('draw'), outcomeScore('loss')]).toEqual([1, 0.5, 0])
  })
})

describe('userAccuracy', () => {
  const review = { depth: 12, accuracy: { white: 81, black: 64 }, moves: [], curve: [] }
  it("reads the user's side of the review", () => {
    expect(userAccuracy({ review, userColor: 'w' })).toBe(81)
    expect(userAccuracy({ review, userColor: 'b' })).toBe(64)
    expect(userAccuracy({ review })).toBeNull()
    expect(userAccuracy({ userColor: 'w' })).toBeNull()
  })
})

describe('gameMatcher', () => {
  it('drops deleted games and filters by source', () => {
    expect(gameMatcher(NO_FILTER)(g({ deleted: true }))).toBe(false)
    const imported = gameMatcher({ ...NO_FILTER, source: 'imported' })
    expect(imported(g({ source: 'lichess' }))).toBe(true)
    expect(imported(g({ source: 'local' }))).toBe(false)
    expect(gameMatcher({ ...NO_FILTER, source: 'bot' })(g({ source: 'local' }))).toBe(true)
  })
  it('filters by result and color', () => {
    expect(gameMatcher({ ...NO_FILTER, result: 'loss' })(g({}))).toBe(false)
    expect(gameMatcher({ ...NO_FILTER, result: 'win', color: 'w' })(g({}))).toBe(true)
    expect(gameMatcher({ ...NO_FILTER, color: 'b' })(g({}))).toBe(false)
  })
  it('the draw filter leaves out games without a user side, as win and loss do', () => {
    const draws = gameMatcher({ ...NO_FILTER, result: 'draw' })
    expect(draws(g({ result: '1/2-1/2' }))).toBe(true)
    expect(draws(g({ result: '1/2-1/2', userColor: undefined }))).toBe(false)
  })
  it('searches names and opening ignoring case and accents', () => {
    expect(gameMatcher({ ...NO_FILTER, query: 'martin' })(g({}))).toBe(true)
    // the search sees names as they are shown
    const shown = gameMatcher({ ...NO_FILTER, query: 'tu' }, (n) => (n === 'You' ? 'Tú' : n))
    expect(shown(g({ white: 'You' }))).toBe(true)
    expect(gameMatcher({ ...NO_FILTER, query: 'sicilian' })(g({ opening: 'B20 Sicilian Defense' }))).toBe(true)
    expect(gameMatcher({ ...NO_FILTER, query: 'french' })(g({ opening: 'B20 Sicilian Defense' }))).toBe(false)
  })
})

describe('gameSpeed', () => {
  it('classifies by base + 40 × increment', () => {
    expect(gameSpeed('60+0')).toBe('bullet')
    expect(gameSpeed('120+1')).toBe('bullet')
    expect(gameSpeed('180')).toBe('blitz')
    expect(gameSpeed('180+2')).toBe('blitz')
    expect(gameSpeed('600')).toBe('rapid')
    expect(gameSpeed('900+10')).toBe('rapid')
    expect(gameSpeed('1800+0')).toBe('classical')
  })
  it('knows daily games and games without a clock', () => {
    expect(gameSpeed('3d')).toBe('daily')
    expect(gameSpeed('1/86400')).toBe('daily')
    expect(gameSpeed('-')).toBeNull()
    expect(gameSpeed('0+0')).toBeNull()
    expect(gameSpeed(undefined)).toBeNull()
  })
  it('filters the list by speed', () => {
    const blitz = gameMatcher({ ...NO_FILTER, speed: 'blitz' })
    expect(blitz(g({ timeControl: '300+0' }))).toBe(true)
    expect(blitz(g({ timeControl: '600+0' }))).toBe(false)
    expect(blitz(g({}))).toBe(false)
  })
  it('finds the games played without a clock', () => {
    const untimed = gameMatcher({ ...NO_FILTER, speed: UNTIMED })
    expect(untimed(g({ timeControl: '-' }))).toBe(true)
    expect(untimed(g({}))).toBe(true)
    expect(untimed(g({ timeControl: '300+0' }))).toBe(false)
    // an imported game with an unknown clock is not "no clock"
    expect(untimed(g({ source: 'pgn' }))).toBe(false)
  })
})

describe('formatResult', () => {
  it('writes a draw as ½-½ and leaves the other results alone', () => {
    expect(formatResult('1/2-1/2')).toBe('½-½')
    expect(formatResult('0-1')).toBe('0-1')
  })
})
