import type { SearchOptions, SearchResult } from '../../engine/engine'
import type { PositionEval } from './classify'

/**
 * The one search behind every move quality: live feedback during a game and the game
 * review run the same search and share its results, so a move gets the same label in both.
 */

/** Depth is the target; the time cap keeps a long game on a slow phone from taking minutes. */
export const REVIEW_MOVETIME = 1200
/** Two lines: the second is what tells a "great" move apart. */
const MULTIPV = 2
/** Short PVs are all the review keeps; they also keep the cache small. */
export const PV_KEEP = 8
const CACHE_MAX = 3000

export function reviewSearchOptions(depth: number, history?: SearchOptions['history']): SearchOptions {
  return { depth, multipv: MULTIPV, movetime: REVIEW_MOVETIME, history }
}

/**
 * True when a search of a non-terminal position was interrupted: no lines, or another search stopped it.
 * One that ran out of time short of its depth is a finished search, and kept.
 */
export function isCut(r: SearchResult): boolean {
  return !r.lines.length || !!r.stopped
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
 * `scope` names the rules when they are not chess (a variant's engine name): the same FEN is
 * another position under other rules.
 */
export function evalKey(depth: number, fen: string, history: History, scope = ''): string | null {
  const fields = fen.split(' ')
  // the halfmove clock is the next to last field (three-check puts its counter before it)
  const clock = Number(fields[fields.length - 2]) || 0
  if (!clock) return `${scope}${depth}|${fen}|`
  if (!history) return null
  return `${scope}${depth}|${fen}|${history.moves.slice(-clock).join(' ')}`
}

// Evaluations of this session, least recently used first
const cache = new Map<string, PositionEval>()

export function getCachedEval(depth: number, fen: string, history: History, scope?: string): PositionEval | undefined {
  const k = evalKey(depth, fen, history, scope)
  const hit = k === null ? undefined : cache.get(k)
  if (k !== null && hit) {
    cache.delete(k)
    cache.set(k, hit)
  }
  return hit
}

/** Keeps a full search's result (never a cut one: it would stand in for a real search). */
export function putCachedEval(depth: number, pos: PositionEval, history: History, scope?: string) {
  const k = evalKey(depth, pos.fen, history, scope)
  if (k === null || !pos.lines.length) return
  cache.delete(k)
  cache.set(k, pos)
  while (cache.size > CACHE_MAX) cache.delete(cache.keys().next().value!)
}

/** For tests. */
export function clearEvalCache() {
  cache.clear()
}
