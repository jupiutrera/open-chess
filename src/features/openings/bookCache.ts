import { db, type BookRow } from '../../db/db'
import { useSettings } from '../../settings'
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

export type OpponentBand = 'masters' | '1200' | '1400' | '1600' | '1800' | '2000' | '2200' | '2500'

/** Cache key for a position under a weighting model: masters rows stay bare (pre-band history). */
export function bookKey(epdKey: string, band: OpponentBand): string {
  return band === 'masters' ? epdKey : `l${band}|${epdKey}`
}

/**
 * Frequencies already in memory, null when unknown. A band lookup falls back to masters data for
 * the same position — imperfect weighting beats no weighting, and the masters floor is what the
 * cache fills when the lichess endpoint cannot answer (no token, rate limit).
 */
export function bookMoves(epdKey: string, band: OpponentBand = 'masters'): Record<string, number> | null {
  if (band !== 'masters') {
    const bandHit = mem.get(bookKey(epdKey, band))
    if (bandHit) return bandHit
  }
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

async function fetchOne(fenEpd: string, band: OpponentBand, token: string): Promise<Record<string, number> | null> {
  const lichessDb = band !== 'masters' && token
  const params = new URLSearchParams({ fen: fenEpd, moves: '12' })
  if (lichessDb) {
    params.set('variant', 'standard')
    params.set('speeds', 'blitz,rapid,classical')
    params.set('ratings', band)
  }
  let res: Response
  try {
    res = await fetch(`https://explorer.lichess.ovh/${lichessDb ? 'lichess' : 'masters'}?${params}`, lichessDb ? { headers: { Authorization: `Bearer ${token}` } } : undefined)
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
  // a band query without a working token is answered by masters instead — the bare key keeps the floor
  const id = lichessDb && res.ok ? bookKey(epd(fenEpd), band) : epd(fenEpd)
  const row: BookRow = { id, moves, at: Date.now() }
  mem.set(row.id, moves)
  void db.book.put(row)
  return moves
}

/**
 * Fetches and caches the frequencies of every position not yet known, a few at a time so the
 * explorer stays friendly. Positions are EPDs; failures are silent — weighting just falls back.
 */
export async function prefetchBook(epdKeys: string[], band: OpponentBand = 'masters', signal?: AbortSignal): Promise<void> {
  // a band query is only a band query when a token exists to ask it — otherwise the masters floor
  const token = useSettings.getState().lichessToken.trim()
  const effective: OpponentBand = band !== 'masters' && token ? band : 'masters'
  const missing = [...new Set(epdKeys)].filter((k) => !mem.has(bookKey(k, effective)))
  const queue = missing.slice()
  const worker = async () => {
    while (queue.length && !signal?.aborted) {
      if (Date.now() < blockedUntil) return
      const key = queue.shift()!
      await fetchOne(key, effective, token)
    }
  }
  await Promise.all([worker(), worker()])
}

/** Visible for tests: how many positions the cache holds. */
export function bookSize(): number {
  return mem.size
}
