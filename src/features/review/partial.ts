import type { PositionEval } from './classify'
import { localStore, readJson, removeKey, writeJson } from '../../storage'

/**
 * Evaluations of a review still in progress, so leaving the page doesn't throw
 * the work away. One slot: starting another game's review replaces it.
 */
const KEY = 'oc-review-partial'

interface Partial {
  id: string
  depth: number
  pgn: string
  positions: PositionEval[]
}

/** Already evaluated positions for this game and depth, matching its FENs in order. */
export function loadPartial(id: string, depth: number, pgn: string, fens: string[], store = localStore()): PositionEval[] {
  const p = readJson(KEY, store) as Partial | undefined
  if (!p || typeof p !== 'object' || p.id !== id || p.depth !== depth || p.pgn !== pgn || !Array.isArray(p.positions)) return []
  const out: PositionEval[] = []
  for (const pos of p.positions) {
    if (pos?.fen !== fens[out.length] || !pos.score || !Array.isArray(pos.lines)) break
    out.push(pos)
  }
  return out
}

/** Storage full or blocked: the review just won't resume. */
export function savePartial(id: string, depth: number, pgn: string, positions: PositionEval[], store = localStore()) {
  writeJson(KEY, { id, depth, pgn, positions } satisfies Partial, store)
}

/** Clears the slot if it holds this game's review, and leaves another game's alone. */
export function clearPartial(id: string, store = localStore()) {
  const p = readJson(KEY, store) as Partial | undefined
  if (p && typeof p === 'object' && p.id === id) removeKey(KEY, store)
}
