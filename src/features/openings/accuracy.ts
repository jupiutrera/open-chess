import { db, type DrillAttemptRow } from '../../db/db'

/** Record one drill answer. Fire-and-forget: telemetry must never slow the loop. */
export function recordAttempt(epd: string, color: 'w' | 'b', correct: boolean, ms: number, kind?: 'endgame'): void {
  void db.drillAttempts.add({ epd, color, correct: correct ? 1 : 0, ms, at: Date.now(), kind }).catch(() => {})
}

export interface Accuracy {
  attempts: number
  correct: number
  /** 0-1; undefined without attempts */
  rate?: number
}

/** Accuracy per position epd, plus the total. */
export function accuracyByPosition(rows: DrillAttemptRow[]): { byEpd: Map<string, Accuracy>; total: Accuracy } {
  const byEpd = new Map<string, Accuracy>()
  let correct = 0
  for (const r of rows) {
    const a = byEpd.get(r.epd) ?? { attempts: 0, correct: 0 }
    a.attempts++
    a.correct += r.correct
    byEpd.set(r.epd, a)
    correct += r.correct
  }
  for (const a of byEpd.values()) if (a.attempts) a.rate = a.correct / a.attempts
  return { byEpd, total: { attempts: rows.length, correct, rate: rows.length ? correct / rows.length : undefined } }
}

/** A line's accuracy: every position of it the user was drilled on, weighted equally. */
export function lineAccuracy(rows: DrillAttemptRow[], epds: string[]): Accuracy {
  const wanted = new Set(epds)
  const hits = rows.filter((r) => wanted.has(r.epd))
  const correct = hits.reduce((n, r) => n + r.correct, 0)
  return { attempts: hits.length, correct, rate: hits.length ? correct / hits.length : undefined }
}
