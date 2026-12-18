import { describe, expect, it } from 'vitest'
import type { CloneRow } from '../../db/db'
import { resolveBot } from './bots'
import { botFromRef, cloneRowFor } from './botRef'

const clone: CloneRow = {
  id: 'abc',
  name: 'Magnus fan',
  source: 'lichess',
  username: 'fan',
  period: 'all',
  createdAt: 0,
  games: 40,
  elo: 1700,
  book: {},
}

describe('botFromRef', () => {
  it('gives a built-in bot as it is', () => {
    const ref = resolveBot('pip')
    expect(ref?.kind).toBe('builtin')
    expect(botFromRef(ref)).toBe(ref?.kind === 'builtin' ? ref.bot : null)
  })

  it('builds a league rival from its id, with the bio given', () => {
    const bot = botFromRef(resolveBot('league-7-1450'), undefined, 'A steady player')
    expect(bot?.id).toBe('league-7-1450')
    expect(bot?.elo).toBe(1450)
    expect(bot?.bio).toEqual({ es: 'A steady player', en: 'A steady player' })
  })

  it('builds a clone from its row', () => {
    const bot = botFromRef(resolveBot('clone-abc'), clone, 'bio')
    expect(bot).toMatchObject({ id: 'clone-abc', name: 'Magnus fan', bio: { es: 'bio', en: 'bio' } })
  })

  it('has no bot for a clone whose row is missing, loading or another clone’s', () => {
    const ref = resolveBot('clone-abc')
    expect(botFromRef(ref)).toBeUndefined()
    expect(botFromRef(ref, null)).toBeUndefined()
    expect(botFromRef(ref, { ...clone, id: 'other' })).toBeUndefined()
  })

  it('has no bot for an id nothing resolves', () => {
    expect(resolveBot('nobody')).toBeNull()
    expect(botFromRef(resolveBot('nobody'))).toBeUndefined()
    expect(botFromRef(undefined)).toBeUndefined()
  })
})

describe('cloneRowFor', () => {
  const other = { ...clone, id: 'other' }
  const found = (row: CloneRow | null, id = 'abc') => ({ id, row })

  it('plays the row the database gives for this clone', () => {
    expect(cloneRowFor('abc', found(clone), null)).toBe(clone)
  })

  it('is still loading while the database has not answered', () => {
    expect(cloneRowFor('abc', undefined, clone)).toBeUndefined()
  })

  it('keeps playing a clone deleted mid-game as it was loaded', () => {
    expect(cloneRowFor('abc', found(null), clone)).toBe(clone)
  })

  it('takes an answer about the previous URL as still loading', () => {
    // from one clone's game straight to another's
    expect(cloneRowFor('abc', found(other, 'other'), null)).toBeUndefined()
    // from another clone that was deleted: its "gone" is not this clone's
    expect(cloneRowFor('abc', found(null, 'other'), other)).toBeUndefined()
  })

  it('takes a deleted clone as gone, not as the clone kept from the last game', () => {
    expect(cloneRowFor('abc', found(null), other)).toBeNull()
    expect(cloneRowFor('abc', found(null), null)).toBeNull()
  })
})
