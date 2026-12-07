import type { EndgameRow } from '../../db/db'
import { PATTERN_BY_ID, type EndgamePattern } from './patterns'
import { patternMastery } from './schedule'

/**
 * The endgame path: the patterns in pedagogical order as a single walkable road, instead of the
 * flat category shelf. Mate techniques first (they teach king activity and piece coordination),
 * then pawn endgames (the foundation of everything), then the rook endings that actually occur in
 * games, then minor-piece and queen technicalities, hardest last.
 *
 * Access rule: a node opens when every node before it has been passed at least once (belt ≥ 1 —
 * one successful rep at minimum strength). Generous on purpose: the path orders first exposure,
 * it never cages anyone (PRD §4b R3/R7); mastery belts and the SM-2 due queue handle depth.
 */

/** Pattern ids in walking order. Every id must exist in patterns.ts — the test enforces it. */
export const PATH_ORDER: string[] = [
  // mates: the king learns to hunt
  'kqk',
  'krk',
  'two-rooks',
  // pawn endgames: the foundation everything stands on
  'square-rule',
  'opposition',
  'key-squares',
  // first tactics against a real shell
  'back-rank',
  'outside-passer',
  'breakthrough',
  // rook endings: the ones that actually happen
  'cutoff',
  'wrong-bishop',
  'lucena',
  'philidor',
  'bridge',
  'vancura',
  // minor pieces and queens: technicalities
  'q-vs-pawn',
  'kbbk',
  'opposite-bishops',
  'q-vs-rook',
  'triangulation',
  'kbnk',
]

export const BELT_MASTERED = 3
export const BELT_PASSED = 1

export type NodeState = 'mastered' | 'frontier' | 'open' | 'locked'

export interface PathNode {
  pattern: EndgamePattern
  belt: number
  state: NodeState
  /** how many preceding patterns still need a first pass before this one opens — 0 when open */
  missingPasses: number
}

/**
 * The walkable path for a set of endgame cards. The frontier is the first node not yet mastered;
 * everything before it is mastered by definition only when belts came in order — free practice
 * can skip ahead, so states are computed per node, never assumed.
 */
export function buildPath(rowsByKey: Map<string, EndgameRow | null>): PathNode[] {
  const beltOf = (id: string): number =>
    patternMastery([rowsByKey.get(`${id}:w`) ?? null, rowsByKey.get(`${id}:b`) ?? null])

  const belts = PATH_ORDER.map((id) => beltOf(id))
  const frontierIdx = belts.findIndex((b) => b < BELT_MASTERED)

  return PATH_ORDER.map((id, i) => {
    const pattern = PATTERN_BY_ID.get(id)
    if (!pattern) throw new Error(`path references unknown pattern ${id}`)
    const belt = belts[i]
    // passes still missing ahead: preceding nodes below the pass belt
    const missingPasses = belts.slice(0, i).filter((b) => b < BELT_PASSED).length
    let state: NodeState
    if (belt >= BELT_MASTERED) state = 'mastered'
    else if (missingPasses > 0) state = 'locked'
    else if (i === frontierIdx) state = 'frontier'
    else state = 'open'
    return { pattern, belt, state, missingPasses }
  })
}

/** Rows map keyed `${patternId}:${color}` from the endgames table, for buildPath. */
export function pathKey(rows: EndgameRow[]): Map<string, EndgameRow | null> {
  const out = new Map<string, EndgameRow | null>()
  for (const row of rows) out.set(`${row.patternId}:${row.color}`, row)
  return out
}
