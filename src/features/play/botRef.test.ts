import { describe, expect, it } from 'vitest'
import type { CloneRow } from '../../db/db'
import { resolveBot } from './bots'
import { botFromRef } from './botRef'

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
