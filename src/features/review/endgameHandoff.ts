import { PATTERNS, type EndgamePattern } from '../endgames/patterns'
import type { MoveReview } from './classify'

/**
 * Review→endgame handoff: when a reviewed game reached exact tablebase material of a trainable
 * pattern and the user's move dropped out of the zone the pattern teaches, the review points at
 * the drill — "this technique cost you half a point". Exact material only: approximate matching
 * would recommend drills for positions nothing like them.
 *
 * Win-goal patterns (user attacking): the attacker's win% leaves the winning zone.
 * Hold-goal patterns (user defending): the attacker's win% enters the winning zone — the hold collapsed.
 */
/** attacker win% at or above this means the endgame is objectively winning */
const WIN_ZONE = 70
/** attacker win% at or below this means the defender is holding — drawish tablebase positions
 * still evaluate up to roughly +1 for the attacker (about 60% on the lichess scale) */
const HOLD_ZONE = 60

export interface EndgameHandoff {
  patternId: string
  ply: number
}

/** non-king pieces of one color from a FEN piece placement, as a sorted lowercase multiset */
function materialOf(placement: string, color: 'w' | 'b'): string[] {
  const out: string[] = []
  for (const ch of placement) {
    if (!/[a-z]/i.test(ch) || ch.toLowerCase() === 'k') continue
    if (color === 'w' ? ch === ch.toUpperCase() : ch === ch.toLowerCase()) out.push(ch.toLowerCase())
  }
  return out.sort()
}

function sameMaterial(a: string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false
  const bs = [...b].sort()
  return a.every((x, i) => x === bs[i])
}

/** Patterns whose exact material is on the board, with the attacking side. Several techniques
 * share material (Lucena, Philidor, the cut-off all are R+P against R) — they all come back. */
export function matchPatterns(fen: string): { pattern: EndgamePattern; attacker: 'w' | 'b' }[] {
  const placement = fen.split(' ')[0]
  const w = materialOf(placement, 'w')
  const b = materialOf(placement, 'b')
  const out: { pattern: EndgamePattern; attacker: 'w' | 'b' }[] = []
  for (const pattern of PATTERNS) {
    const { attacker, defender } = pattern.material
    if (sameMaterial(w, attacker) && sameMaterial(b, defender)) out.push({ pattern, attacker: 'w' })
    else if (sameMaterial(b, attacker) && sameMaterial(w, defender)) out.push({ pattern, attacker: 'b' })
  }
  return out
}

/**
 * The first pattern drill each reviewed game hands off to, deduplicated by pattern.
 * Only the user's own moves count — the opponent's collapse is not the user's lesson.
 * `fens` and `curve` are parallel per-position arrays (the parsed game and the stored win%),
 * indexed like the classification: the move at `ply` goes from index ply-1 to ply.
 * Where several techniques share the material the canonical first match wins — the position
 * itself cannot tell Lucena from the cut-off, and either drill teaches the material.
 */
export function endgameHandoffs(fens: string[], curve: number[], moves: MoveReview[], userColor: 'w' | 'b'): EndgameHandoff[] {
  const out: EndgameHandoff[] = []
  const seen = new Set<string>()
  for (const m of moves) {
    if (m.color !== userColor) continue
    const fenBefore = fens[m.ply - 1]
    const winBefore = curve[m.ply - 1]
    const winAfter = curve[m.ply]
    if (!fenBefore || winBefore === undefined || winAfter === undefined) continue
    const candidates = matchPatterns(fenBefore)
    if (!candidates.length) continue
    for (const hit of candidates) {
      if (seen.has(hit.pattern.id)) continue
      // hold patterns are trained as the defender; win patterns as the attacker
      const role = hit.pattern.goal === 'hold' ? (hit.attacker === 'w' ? 'b' : 'w') : hit.attacker
      if (role !== userColor) continue
      const attackerBefore = hit.attacker === 'w' ? winBefore : 100 - winBefore
      const attackerAfter = hit.attacker === 'w' ? winAfter : 100 - winAfter
      const lost =
        hit.pattern.goal === 'hold'
          ? attackerBefore <= HOLD_ZONE && attackerAfter >= WIN_ZONE
          : attackerBefore >= WIN_ZONE && attackerAfter < WIN_ZONE
      if (!lost) continue
      seen.add(hit.pattern.id)
      out.push({ patternId: hit.pattern.id, ply: m.ply })
      break
    }
  }
  return out
}
