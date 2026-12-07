import { db, type GameRow } from '../../db/db'
import { analyzeGame } from './analyze'
import { sharedEngine } from '../../engine/engine'
import { useSettings } from '../../settings'

/**
 * The background review queue: games the user played or imported are analyzed by themselves,
 * newest first, so the weakness profile and the mistake puzzles keep learning without anyone
 * opening reviews one by one. The engine is one shared Stockfish, so the queue yields to
 * anything interactive: it only drains while no engine-using screen is open, a pause cancels
 * between positions, and the analysis machinery's partial saves make every resume cheap.
 */

/** screens whose engine use always wins over the queue; anything else is considered idle */
const BUSY_PREFIXES = ['#/play', '#/league', '#/puzzles', '#/lessons', '#/endgames/train', '#/openings/trainer', '#/review', '#/analysis', '#/variants', '#/training']

/** seconds between drain attempts; a game finishing re-triggers immediately */
const SCAN_EVERY_MS = 30_000

export function queuePaused(hash: string): boolean {
  return BUSY_PREFIXES.some((p) => hash.startsWith(p))
}

/** The next game worth analyzing: the user's own, never reviewed, newest first. */
export async function nextUnreviewed(): Promise<GameRow | undefined> {
  const rows = await db.games.filter((g) => !g.deleted && !g.variant && !g.review && !!g.userColor && !sessionFailures.has(g.id)).toArray()
  return rows.sort((a, b) => b.date - a.date)[0]
}

let running = false
let stopRequested = false
/** unreadable PGNs and engine crashes: skipped for the rest of the session, not retried forever */
const sessionFailures = new Set<string>()

/** One pass over the backlog; resolves when every game is reviewed or a pause stops it. */
async function drain(): Promise<void> {
  const depth = useSettings.getState().reviewDepth
  for (;;) {
    if (stopRequested || queuePaused(location.hash)) return
    const game = await nextUnreviewed()
    if (!game) return
    const signal = { cancelled: false }
    const watcher = window.setInterval(() => {
      if (stopRequested || queuePaused(location.hash)) {
        signal.cancelled = true
        sharedEngine().stop()
      }
    }, 500)
    try {
      // an interrupted pass is saved every few moves inside analyzeGame — nothing is lost
      await analyzeGame(game, depth, () => undefined, signal)
    } catch {
      sessionFailures.add(game.id)
      // engine trouble on one game must not block the rest: the next scan moves past it
      return
    } finally {
      clearInterval(watcher)
    }
    if (signal.cancelled) return
  }
}

/**
 * Starts the queue. Re-entrancy-safe: scans already in flight just keep going.
 * Returns the stopper; scans restart on hash changes into idle screens.
 */
export function startAnalysisQueue(): () => void {
  stopRequested = false
  const scan = () => {
    if (running) return
    running = true
    void drain().finally(() => {
      running = false
    })
  }
  const onHash = () => {
    if (!queuePaused(location.hash)) scan()
  }
  const interval = window.setInterval(scan, SCAN_EVERY_MS)
  window.addEventListener('hashchange', onHash)
  scan()
  return () => {
    stopRequested = true
    clearInterval(interval)
    window.removeEventListener('hashchange', onHash)
    sharedEngine().stop()
  }
}
