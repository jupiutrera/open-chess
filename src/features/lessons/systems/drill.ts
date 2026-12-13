import { Chess } from 'chess.js'
import type { RepertoireRow } from '../../../db/db'
import { kvGet, kvSet } from '../../../db/db'
import { epd, uciOf } from '../../../chess/util'
import DRILLS from './drills.json'

/**
 * The practice half of every system: its lessons' lines, drilled from move one against varied
 * replies — the opening drill engine, fed only this system. Nothing here touches the user's
 * repertoire: these cards live in memory, misses and reps in kv per system.
 */

export type DrillPart = '1' | '2' | 'full' | 'mistakes'
/** plies on each side of the split: part 1 drills the first moves, part 2 the rest */
export const SPLIT = 8

const drills = DRILLS as Record<string, { side: 'w' | 'b'; lines: string[] }>

export function hasDrill(system: string): boolean {
  return (drills[system]?.lines.length ?? 0) > 0
}

/** whether a part has anything to drill: part 2 needs lines that run past the split */
export function partAvailable(system: string, part: DrillPart): boolean {
  const lines = drills[system]?.lines ?? []
  if (part === 'mistakes') return false // offered only when misses are stored: see the Learn page
  if (part !== '2') return lines.length > 0
  return lines.some((l) => l.split(' ').length > SPLIT + 1)
}

/** One in-memory card per position the system's side must answer, with reps restored from kv. */
export async function systemCards(system: string): Promise<{ side: 'w' | 'b'; cards: RepertoireRow[] }> {
  const d = drills[system]
  if (!d) return { side: 'w', cards: [] }
  const reps = await kvGet<Record<string, number>>(`systemDrillReps:${system}`, {})
  const cards = new Map<string, RepertoireRow>()
  for (const line of d.lines) {
    const c = new Chess()
    for (const san of line.split(' ')) {
      const fen = c.fen()
      const m = c.move(san)
      if (m.color !== d.side) continue
      const key = epd(fen)
      if (cards.has(key)) continue
      cards.set(key, {
        id: `sys:${system}:${key}`,
        color: d.side,
        epd: key,
        fen,
        san: m.san,
        uci: uciOf(m),
        ease: 2.5,
        interval: 0,
        due: 0,
        reps: reps[key] ?? 0,
        line,
        updatedAt: 0,
      })
    }
  }
  return { side: d.side, cards: [...cards.values()] }
}

const missKey = (system: string) => `systemDrillMisses:${system}`
export const MISS_PREFIX = 'systemDrillMisses:'
export const LESSON_MISTAKES_PREFIX = 'lessonMistakes:'

export const loadMisses = (system: string) => kvGet<string[][]>(missKey(system), [])

export async function addMiss(system: string, path: string[]) {
  const all = await loadMisses(system)
  const text = path.join(' ')
  await kvSet(missKey(system), [path, ...all.filter((p) => p.join(' ') !== text)].slice(0, 40))
}

export async function clearMiss(system: string, path: string[]) {
  const text = path.join(' ')
  await kvSet(
    missKey(system),
    (await loadMisses(system)).filter((p) => p.join(' ') !== text),
  )
}

/** counts correct answers per position: the drill teaches a position until it has been recalled twice */
export async function countRep(system: string, card: RepertoireRow, correct: boolean) {
  if (!correct) return
  const key = `systemDrillReps:${system}`
  const reps = await kvGet<Record<string, number>>(key, {})
  reps[card.epd] = (reps[card.epd] ?? 0) + 1
  card.reps = reps[card.epd]
  await kvSet(key, reps)
}
export const DRILL_DONE_PREFIX = 'systemDrillDone:'
export const drillDoneKey = (system: string, part: DrillPart) => `${DRILL_DONE_PREFIX}${system}:${part}`

/** Records a finished practice session (part 1, part 2 or start-to-finish) for its Learn chip. */
export async function markDrillDone(system: string, part: DrillPart) {
  if (part === 'mistakes') return
  await kvSet(drillDoneKey(system, part), Date.now())
}

/** The positions a part asks about: part 1 stops at the split, part 2 starts there. */
export function partEpds(system: string, part: DrillPart): Set<string> {
  const d = drills[system]
  const out = new Set<string>()
  if (!d || part === 'mistakes') return out
  for (const line of d.lines) {
    const c = new Chess()
    for (const [ply, san] of line.split(' ').entries()) {
      const fen = c.fen()
      let m
      try {
        m = c.move(san)
      } catch {
        break
      }
      if (m.color !== d.side) continue
      if (part === '1' && ply >= SPLIT) continue
      if (part === '2' && ply < SPLIT) continue
      out.add(epd(fen))
    }
  }
  return out
}

/** Sessions finished before completion was recorded: a part counts when every position in it has been recalled twice. */
export function partTrained(system: string, part: DrillPart, reps: Record<string, number>): boolean {
  const epds = partEpds(system, part)
  return epds.size > 0 && [...epds].every((key) => (reps[key] ?? 0) >= 2)
}

/** Backfills explicit completion rows for parts already trained to the recalled-twice bar. */
export async function repairDrillCompletions() {
  await Promise.all(
    Object.keys(drills).map(async (system) => {
      const reps = await kvGet<Record<string, number>>(`systemDrillReps:${system}`, {})
      if (!Object.keys(reps).length) return
      await Promise.all(
        (['1', '2', 'full'] as const).map(async (part) => {
          if (await kvGet<number>(drillDoneKey(system, part), 0)) return
          if (partTrained(system, part, reps)) await markDrillDone(system, part)
        }),
      )
    }),
  )
}

