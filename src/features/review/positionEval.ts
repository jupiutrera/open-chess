import type { SearchOptions, SearchResult } from '../../engine/engine'
import type { PositionEval } from './classify'

/**
 * The one search behind every move quality: live feedback during a game and the game
 * review run the same search and share its results, so a move gets the same label in both.
 */

/**
 * Depth is the target; the time cap keeps a long game on a slow phone from taking minutes.
 * Up to depth 20 the cap is the long-standing 1200ms — raising it made during-game searches
 * miss their cache window in fast games, so the after-game review lost its cache hits and
 * crawled. Only the depths past 20, chosen deliberately, earn more time.
 */
export function reviewMovetime(depth: number): number {
  return depth <= 20 ? 1200 : 4000
}
/** Two lines: the second is what tells a "great" move apart. */
const MULTIPV = 2
/** Short PVs are all the review keeps; they also keep the cache small. */
export const PV_KEEP = 8
const CACHE_MAX = 3000

export function reviewSearchOptions(depth: number, history?: SearchOptions['history']): SearchOptions {
  return { depth, multipv: MULTIPV, movetime: reviewMovetime(depth), history }
}

/** True when a search of a non-terminal position was interrupted: no lines, or short of `depth` well before the time cap. */
export function isCut(r: SearchResult, depth: number, ms: number): boolean {
  return !r.lines.length || (r.depth < depth && ms < reviewMovetime(depth) * 0.8)
}

/** A finished search as a position evaluation, with its PVs shortened. */
export function toPositionEval(fen: string, r: SearchResult): PositionEval {
  const lines = r.lines.map((l) => ({ ...l, pv: l.pv.slice(0, PV_KEEP) }))
  return { fen, lines, score: lines[0]?.score ?? { cp: 0 } }
}

type History = SearchOptions['history']

/**
 * The cache key of a search: depth, FEN, and the moves since the last capture or pawn move
 * (the FEN's halfmove clock), which are all a repetition can go back over. Null for a search
 * that could have seen a repetition but was given no history: it is not the review's search.
 */
export function evalKey(depth: number, fen: string, history: History): string | null {
  const clock = Number(fen.split(' ')[4]) || 0
  if (!clock) return `${depth}|${fen}|`
  if (!history) return null
  return `${depth}|${fen}|${history.moves.slice(-clock).join(' ')}`
}

// Evaluations of this session, least recently used first
const cache = new Map<string, PositionEval>()

export function getCachedEval(depth: number, fen: string, history: History): PositionEval | undefined {
  const k = evalKey(depth, fen, history)
  const hit = k === null ? undefined : cache.get(k)
  if (k !== null && hit) {
    cache.delete(k)
    cache.set(k, hit)
  }
  return hit
}

/** Keeps a full search's result (never a cut one: it would stand in for a real search). */
export function putCachedEval(depth: number, pos: PositionEval, history: History) {
  const k = evalKey(depth, pos.fen, history)
  if (k === null || !pos.lines.length) return
  cache.delete(k)
  cache.set(k, pos)
  while (cache.size > CACHE_MAX) cache.delete(cache.keys().next().value!)
}

/** For tests. */
export function clearEvalCache() {
  cache.clear()
}
