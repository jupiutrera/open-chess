import { db, kvGet, kvSet } from '../../db/db'
import { chesscomArchives, chesscomMonth, importRemote, rememberedUser, lichessGames, type RemoteGame } from './sources'

/**
 * Periodic sync: once a chess.com or lichess username is remembered, the app pulls new games
 * by itself — on startup and every interval while open. No server side exists: the browser
 * talks straight to the site's public API, and imported rows dedupe by their external id, so
 * re-scanning an archive is cheap and safe. Only the two newest monthly archives are scanned —
 * the first-ever manual import is where bulk history comes in.
 */

/** how often a sync runs while the app is open */
export const SYNC_INTERVAL_MS = 30 * 60 * 1000
/** small settle delay after startup, so first paint never waits on the network */
const STARTUP_DELAY_MS = 4000

interface SyncState {
  lastSyncAt: number
  totalImported: number
}

const syncKey = (source: RemoteGame['source']) => `autosync-${source}`

/** chess.com archives newest-first already; lichess has no archives — the export is newest-first too. */
export function gamesToImport(games: RemoteGame[], existing: ReadonlySet<string>): RemoteGame[] {
  return games.filter((g) => !existing.has(g.externalId))
}

async function existingIds(): Promise<Set<string>> {
  const rows = await db.games.filter((g) => !g.deleted && !!g.externalId).toArray()
  return new Set(rows.map((r) => r.externalId!))
}

/** Pulls the newest games for one remembered user and stores the ones missing. */
export async function syncSource(source: RemoteGame['source'], user: string, signal?: AbortSignal): Promise<number> {
  const existing = await existingIds()
  let games: RemoteGame[] = []
  if (source === 'chesscom') {
    const archives = await chesscomArchives(user, signal)
    // the two newest months cover the boundary: a game finishing today started last month
    for (const url of archives.slice(0, 2)) {
      games.push(...(await chesscomMonth(url, signal)))
    }
  } else {
    games.push(...(await lichessGames(user, undefined, signal, 50)).games)
  }
  const fresh = gamesToImport(games, existing)
  let added = 0
  for (const g of fresh) {
    if (signal?.aborted) break
    const row = await importRemote(g, user)
    if (row.externalId === g.externalId) added++
  }
  const state = await kvGet<SyncState>(syncKey(source), { lastSyncAt: 0, totalImported: 0 })
  await kvSet<SyncState>(syncKey(source), { lastSyncAt: Date.now(), totalImported: state.totalImported + added })
  return added
}

/** One sync pass over every remembered account; the counts per source for whoever wants them. */
export async function runAutoSync(signal?: AbortSignal): Promise<Partial<Record<RemoteGame['source'], number>>> {
  const out: Partial<Record<RemoteGame['source'], number>> = {}
  for (const source of ['chesscom', 'lichess'] as const) {
    const user = rememberedUser(source)
    if (!user) continue
    try {
      out[source] = await syncSource(source, user, signal)
    } catch {
      // offline, rate-limited or a renamed account: the next pass retries, silence is correct here
    }
  }
  return out
}

/**
 * Starts the periodic loop: once after startup, then on an interval while the tab is visible.
 * Returns the stopper. Network failures inside a pass are swallowed per source.
 */
export function startAutoSync(onImported?: (total: number) => void): () => void {
  let stopped = false
  let timer = 0
  const controller = new AbortController()
  const tick = async () => {
    if (stopped || document.hidden || !navigator.onLine) return
    const counts = await runAutoSync(controller.signal)
    const total = Object.values(counts).reduce((a, b) => a + (b ?? 0), 0)
    if (total > 0 && onImported && !stopped) onImported(total)
  }
  const start = () => {
    void tick()
    timer = window.setInterval(() => void tick(), SYNC_INTERVAL_MS)
  }
  const boot = window.setTimeout(start, STARTUP_DELAY_MS)
  return () => {
    stopped = true
    clearTimeout(boot)
    clearInterval(timer)
    controller.abort()
  }
}
