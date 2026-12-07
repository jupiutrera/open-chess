import { epd, fenTurn } from '../../chess/util'
import { db } from '../../db/db'
import type { ParsedGame } from './analyze'

/**
 * Repertoire fidelity of a reviewed game: where the player followed their own preparation and
 * where they left it. The openings drill trains moves by position; a reviewed game walks its
 * user-turn positions against the same keys. This is the loop-closer of the whole openings
 * pillar — preparation stops being abstract the moment a real game measures it.
 */

export interface Deviation {
  /** index into parsed.moves of the user move that left the preparation */
  ply: number
  /** what was played */
  san: string
  /** what the repertoire trains in that position — every trained answer, there can be several */
  trained: string[]
}

export interface RepertoireReport {
  /** user-turn positions the repertoire covers at all */
  trainedPositions: number
  /** user moves that matched preparation */
  inBook: number
  deviations: Deviation[]
  /** consecutive in-book user moves counting from the first user-turn position — the
   *  "you followed your preparation for N moves" number, stopping at the first non-match */
  streak: number
}

/** null when the user has no repertoire for the game's color at all — the card hides then. */
export async function repertoireReport(parsed: ParsedGame, color: 'w' | 'b'): Promise<RepertoireReport | null> {
  const rows = (await db.repertoire.toArray()).filter((r) => r.color === color && !r.deleted && !r.inactive)
  return buildReport(parsed, color, rows)
}

/** The pure core: repertoire cards in, the fidelity report out — null when nothing is trained. */
export function buildReport(
  parsed: ParsedGame,
  color: 'w' | 'b',
  rows: { epd: string; san: string; uci: string }[],
): RepertoireReport | null {
  if (!rows.length) return null
  const byEpd = new Map<string, { san: string; uci: string }[]>()
  for (const row of rows) {
    const list = byEpd.get(row.epd) ?? []
    list.push({ san: row.san, uci: row.uci })
    byEpd.set(row.epd, list)
  }

  const report: RepertoireReport = { trainedPositions: 0, inBook: 0, deviations: [], streak: 0 }
  let streaking = true
  for (let ply = 0; ply < parsed.moves.length; ply++) {
    if (fenTurn(parsed.fens[ply]) !== color) continue
    const hit = byEpd.get(epd(parsed.fens[ply]))
    if (!hit) {
      streaking = false
      continue
    }
    report.trainedPositions += 1
    const played = parsed.moves[ply]
    if (hit.some((h) => h.uci === played.uci)) {
      report.inBook += 1
      if (streaking) report.streak += 1
    } else {
      streaking = false
      report.deviations.push({ ply, san: played.san, trained: hit.map((h) => h.san) })
    }
  }
  return report.trainedPositions ? report : null
}
