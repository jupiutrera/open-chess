import { db, type BookRow } from '../../db/db'
import { epd } from '../../chess/util'

/**
 * Masters-book frequencies (what master-level humans actually play in a position), cached forever
 * in IndexedDB. The masters explorer answers without a token; the lichess one does not, and master
 * play is the better model for what a trainee should expect anyway. Fetches are best-effort:
 * offline or rate-limited only means the drill falls back to repertoire-count weighting.
 */

const mem = new Map<string, Record<string, number>>()
let blockedUntil = 0
let warmed = false

/** Frequencies already in memory, null when unknown. */
export function bookMoves(epdKey: string): Record<string, number> | null {
  return mem.get(epdKey) ?? null
}

/** Loads every cached row into memory once per session, then the bundled offline snapshot. */
export async function warmBook(): Promise<void> {
  if (warmed) return
  warmed = true
  const rows = await db.book.toArray()
  for (const r of rows) mem.set(r.id, r.moves)
  // the snapshot is the floor, never overriding fresher fetched data
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}data/book-snapshot.json`)
    if (res.ok) {
      const snap = (await res.json()) as Record<string, Record<string, number>>
      for (const [k, v] of Object.entries(snap)) if (!mem.has(k)) mem.set(k, v)
    }
  } catch {
    // offline without a bundled snapshot: repertoire-count weighting already covers the drill
  }
}

interface MastersReply {
  moves?: { uci: string; white: number; draws: number; black: number }[]
}

async function fetchOne(fenEpd: string): Promise<Record<string, number> | null> {
  const params = new URLSearchParams({ fen: fenEpd, moves: '12' })
  let res: Response
  try {
    res = await fetch(`https://explorer.lichess.ovh/masters?${params}`)
  } catch {
    return null
  }
  if (res.status === 429) {
    blockedUntil = Date.now() + 60_000
    return null
  }
  if (!res.ok) return null
  const data = (await res.json()) as MastersReply
  const moves: Record<string, number> = {}
  for (const m of data.moves ?? []) moves[m.uci] = m.white + m.draws + m.black
  const row: BookRow = { id: epd(fenEpd), moves, at: Date.now() }
  mem.set(row.id, moves)
  void db.book.put(row)
  return moves
}

/**
 * Fetches and caches the frequencies of every position not yet known, a few at a time so the
 * explorer stays friendly. Positions are EPDs; failures are silent — weighting just falls back.
 */
export async function prefetchBook(epdKeys: string[], signal?: AbortSignal): Promise<void> {
  const missing = [...new Set(epdKeys)].filter((k) => !mem.has(k))
  const queue = missing.slice()
  const worker = async () => {
    while (queue.length && !signal?.aborted) {
      if (Date.now() < blockedUntil) return
      const key = queue.shift()!
      await fetchOne(key)
    }
  }
  await Promise.all([worker(), worker()])
}

/** Visible for tests: how many positions the cache holds. */
export function bookSize(): number {
  return mem.size
}
