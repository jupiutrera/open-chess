import type { CloneRow, SyncRow, SyncTable } from '../db/db'

/**
 * The clones of a backup file. Older backups have none (undefined is fine); anything else must be
 * a list of rows with the fields the clones table is keyed and sorted by, so a bad file changes nothing.
 */
export function readBackupClones(raw: unknown): CloneRow[] {
  if (raw === undefined) return []
  if (!Array.isArray(raw)) throw new Error('bad clones')
  for (const c of raw as Partial<CloneRow>[]) {
    if (typeof c?.id !== 'string' || typeof c.createdAt !== 'number' || typeof c.name !== 'string' || typeof c.book !== 'object' || !c.book) {
      throw new Error('bad row in clones')
    }
  }
  return raw as CloneRow[]
}

type Fields = Record<string, unknown>
const str = (v: unknown) => typeof v === 'string'
const num = (v: unknown) => typeof v === 'number' && Number.isFinite(v)

/**
 * What each synced table's screens read without checking: a row missing these would break them after a
 * restore. Only types are checked, not lists of known values, so a backup from a newer version still loads.
 */
const REQUIRED: Record<SyncTable, (r: Fields) => boolean> = {
  games: (r) => str(r.pgn) && str(r.white) && str(r.black) && str(r.result) && str(r.source) && num(r.date),
  puzzleAttempts: (r) => str(r.puzzleId) && str(r.mode) && typeof r.solved === 'boolean' && num(r.date),
  repertoire: (r) => (r.color === 'w' || r.color === 'b') && str(r.epd) && str(r.fen) && str(r.uci) && num(r.due),
  lessonProgress: (r) => str(r.lessonId),
  kv: (r) => 'value' in r,
}

/**
 * The rows of one synced table in a backup file. A table the file doesn't have is empty; anything else must be
 * a list of rows that can be read, so one bad row rejects the whole file and a bad file changes nothing.
 * A deletion (tombstone) carries only its id and time.
 */
export function readBackupRows(table: SyncTable, raw: unknown): SyncRow[] {
  // older backups can leave a table out
  if (raw === undefined || raw === null) return []
  if (!Array.isArray(raw)) throw new Error(`bad table ${table}`)
  for (const r of raw as unknown[]) {
    const row = r as Fields | null
    const ok = !!row && typeof row === 'object' && str(row.id) && num(row.updatedAt) && (row.deleted === true || REQUIRED[table](row))
    if (!ok) throw new Error(`bad row in ${table}`)
  }
  return raw as SyncRow[]
}
