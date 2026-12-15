import { describe, expect, it } from 'vitest'
import { readBackupClones, readBackupRows } from './backup'

const clone = { id: 'c1', name: 'ana', source: 'lichess', username: 'ana', period: 'year', createdAt: 5, games: 10, elo: 1500, book: {} }

describe('readBackupClones', () => {
  it('accepts backups made before clones were included', () => {
    expect(readBackupClones(undefined)).toEqual([])
  })
  it('returns valid clone rows', () => {
    expect(readBackupClones([clone])).toEqual([clone])
  })
  it('rejects anything that is not a list of clone rows', () => {
    expect(() => readBackupClones({})).toThrow()
    expect(() => readBackupClones([{ ...clone, id: 3 }])).toThrow()
    expect(() => readBackupClones([{ ...clone, book: null }])).toThrow()
    expect(() => readBackupClones([null])).toThrow()
  })
})

describe('readBackupRows', () => {
  const game = { id: 'g1', updatedAt: 1, source: 'bot', pgn: '1. e4 *', white: 'Me', black: 'Pip', result: '*', date: 1 }
  const attempt = { id: 'a1', updatedAt: 1, puzzleId: 'p1', rating: 1500, solved: true, mode: 'rated', date: 1 }
  const card = { id: 'r1', updatedAt: 1, color: 'w', epd: 'x', fen: 'x', san: 'e4', uci: 'e2e4', ease: 2.5, interval: 1, due: 1, reps: 0, line: '' }

  it('accepts the rows an export writes, one table at a time', () => {
    expect(readBackupRows('games', [game])).toEqual([game])
    expect(readBackupRows('puzzleAttempts', [attempt])).toEqual([attempt])
    expect(readBackupRows('repertoire', [card])).toEqual([card])
    expect(readBackupRows('lessonProgress', [{ id: 'l1', updatedAt: 1, lessonId: 'forks', stepsDone: 2, completed: false }])).toHaveLength(1)
    expect(readBackupRows('kv', [{ id: 'rushBest', updatedAt: 1, value: { '3': 20 } }, { id: 'flag', updatedAt: 1, value: null }])).toHaveLength(2)
  })

  it('takes a missing table as empty, as older backups have', () => {
    expect(readBackupRows('games', undefined)).toEqual([])
    expect(readBackupRows('games', null)).toEqual([])
  })

  it('accepts a deletion, which keeps only its id and time', () => {
    expect(readBackupRows('games', [{ id: 'g2', updatedAt: 3, deleted: true }])).toHaveLength(1)
  })

  it('accepts values it does not know, so a newer version’s backup still loads', () => {
    expect(readBackupRows('games', [{ ...game, source: 'some-new-site', extra: 1 }])).toHaveLength(1)
  })

  it('rejects a table that is not a list', () => {
    expect(() => readBackupRows('games', {})).toThrow('bad table games')
    expect(() => readBackupRows('kv', 'rows')).toThrow('bad table kv')
  })

  it('rejects a row without its id or time', () => {
    expect(() => readBackupRows('games', [{ ...game, id: 7 }])).toThrow('bad row in games')
    expect(() => readBackupRows('games', [{ ...game, updatedAt: '1' }])).toThrow('bad row in games')
    expect(() => readBackupRows('games', [{ ...game, updatedAt: Number.NaN }])).toThrow()
    expect(() => readBackupRows('games', [null])).toThrow()
    expect(() => readBackupRows('games', ['g1'])).toThrow()
  })

  it('rejects rows the screens could not read', () => {
    expect(() => readBackupRows('games', [{ ...game, pgn: undefined }])).toThrow('bad row in games')
    expect(() => readBackupRows('games', [{ ...game, date: 'today' }])).toThrow()
    expect(() => readBackupRows('puzzleAttempts', [{ ...attempt, solved: 'yes' }])).toThrow()
    expect(() => readBackupRows('repertoire', [{ ...card, color: 'white' }])).toThrow()
    expect(() => readBackupRows('lessonProgress', [{ id: 'l1', updatedAt: 1 }])).toThrow()
    expect(() => readBackupRows('kv', [{ id: 'k', updatedAt: 1 }])).toThrow()
    // deleted must really be a deletion, not a way around the checks
    expect(() => readBackupRows('games', [{ id: 'g3', updatedAt: 1, deleted: 'yes' }])).toThrow()
  })

  it('rejects the whole table for one bad row among good ones', () => {
    expect(() => readBackupRows('games', [game, { ...game, id: 'g2', white: 3 }])).toThrow()
  })
})
