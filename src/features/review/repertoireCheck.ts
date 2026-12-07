import { epd, fenTurn } from '../../chess/util'
import { db, type GameRow } from '../../db/db'
import { cardId, grade } from '../openings/repertoire'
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

/**
 * The card ids a game proves known: every in-book user move is a successful real-game recall of
 * that card. Pure — the grading itself is the db wrapper's job. Repeating the same card twice in
 * one game (transpositions, repetitions) still grades once.
 */
export function creditableCards(parsed: ParsedGame, color: 'w' | 'b', rows: { epd: string; uci: string }[]): string[] {
  if (!rows.length) return []
  const trained = new Map(rows.map((r) => [`${r.epd}|${r.uci}`, cardId(color, r.epd)]))
  const ids = new Set<string>()
  for (let ply = 0; ply < parsed.moves.length; ply++) {
    if (fenTurn(parsed.fens[ply]) !== color) continue
    const id = trained.get(`${epd(parsed.fens[ply])}|${parsed.moves[ply].uci}`)
    if (id) ids.add(id)
  }
  return [...ids]
}

/**
 * OnlyMove's trick: a game played in book IS the review — no extra drill time for what real play
 * already proves. Grades every in-book card as a correct recall, once per game ever (the
 * repCredited flag), so reanalysis never double-counts. Quality is a flat 4: correct, but without
 * the hesitation data a drill would measure.
 */
export async function creditGameRepertoire(game: GameRow, parsed: ParsedGame): Promise<number> {
  if (!game.userColor || game.repCredited) return 0
  const rows = (await db.repertoire.toArray()).filter((r) => r.color === game.userColor && !r.deleted && !r.inactive)
  if (!rows.length) return 0
  const ids = creditableCards(parsed, game.userColor, rows)
  let graded = 0
  for (const id of ids) {
    const card = rows.find((r) => cardId(r.color, r.epd) === id)
    if (!card?.id) continue
    await grade(card, 4)
    graded++
  }
  return graded
}
