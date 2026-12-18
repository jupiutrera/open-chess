import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import type { Ffish, Rules } from '../variants/rules'

const held = vi.hoisted(() => ({ rules: null as unknown, stored: [] as unknown[] }))
vi.mock('../../db/db', () => {
  const none = { equals: () => ({ filter: () => ({ first: async () => undefined, toArray: async () => [] }) }) }
  const games = { where: () => none, bulkPut: async (rows: unknown[]) => void held.stored.push(...rows) }
  // a transaction just runs its body here
  return { db: { games, transaction: async (_mode: string, _table: unknown, body: () => Promise<unknown>) => body() }, put: vi.fn() }
})
vi.mock('../../db/games', () => ({ openingName: async () => 'C20 King’s Pawn Game' }))
vi.mock('../variants/rules', async (original) => ({ ...(await original<typeof import('../variants/rules')>()), loadRules: async () => held.rules as Rules }))
import { createRules } from '../variants/rules'
import { importPgnText } from './sources'

beforeAll(async () => {
  const dir = resolve('public/fairy')
  const lib = (await import(/* @vite-ignore */ pathToFileURL(`${dir}/ffish.js`).href)) as { default: (options: object) => Promise<Ffish> }
  held.rules = createRules(await lib.default({ wasmBinary: readFileSync(`${dir}/ffish.wasm`) }))
})

const game = (variant: string | null, moves: string, white = 'ana') =>
  `[Event "Casual"]\n[White "${white}"]\n[Black "bo"]\n[Result "*"]\n${variant ? `[Variant "${variant}"]\n` : ''}\n${moves} *\n`

describe('importing a PGN with variant games', () => {
  it('stores a game of one of the app’s variants as that variant, and a standard game as before', async () => {
    const text = [game('Three-check', '1. e4 e5 2. Bc4 Nc6 3. Bxf7+ Kxf7'), game(null, '1. e4 e5 2. Nf3')].join('\n')
    const { rows, failed } = await importPgnText(text)
    expect(failed).toBe(0)
    expect(rows).toHaveLength(2)
    const [check, standard] = rows
    expect(check).toMatchObject({ source: 'pgn', variant: 'threecheck', moves: ['e2e4', 'e7e5', 'f1c4', 'b8c6', 'c4f7', 'e8f7'], white: 'ana', black: 'bo' })
    // three-check carries its check counters in the start position
    expect(check.startFen).toContain('3+3')
    // the openings book is standard chess
    expect(check.opening).toBeUndefined()
    expect(standard.variant).toBeUndefined()
    expect(standard.opening).toBe('C20 King’s Pawn Game')
  })

  it('does not read a variant the app lacks, or one its rules refuse, as standard chess', async () => {
    const text = [game('Crazyhouse', '1. e4 e5 2. Nf3', 'cy'), game('Antichess', '1. e4 d5 2. Nf3', 'an')].join('\n')
    const { rows, failed } = await importPgnText(text)
    expect(rows).toHaveLength(0)
    expect(failed).toBe(2)
  })
})
