import Dexie, { type EntityTable } from 'dexie'
import type { MoveReview } from '../features/review/classify'
import type { PvLine } from '../engine/engine'
import type { GameResult } from '../chess/types'
import { backupKv, isMirroredKv } from '../sync/progressBackup'

/** Every synced row carries these. */
export interface SyncRow {
  id: string
  updatedAt: number
  deleted?: boolean
}

export type GameSource = 'bot' | 'local' | 'chesscom' | 'lichess' | 'pgn'

export interface GameRow extends SyncRow {
  source: GameSource
  pgn: string
  white: string
  black: string
  whiteElo?: number
  blackElo?: number
  result: GameResult | '*'
  /** which side the user played, when known */
  userColor?: 'w' | 'b'
  /** set once the in-book moves of this game have been graded as repertoire reviews — credit is once-ever */
  repCredited?: number
  botId?: string
  /** unscored continuation forked from a reviewed game (keep playing): excluded from stats and mistake mining */
  forkOf?: string
  timeControl?: string
  date: number
  externalId?: string
  opening?: string
  /**
   * A variant game: the catalog id (src/features/variants/catalog.ts). Its PGN carries Fairy-Stockfish's
   * notation, which chess.js can't read: readers of `pgn` skip these rows and replay `moves` instead.
   */
  variant?: string
  /** variant games: the moves in UCI from `startFen` */
  moves?: string[]
  /** variant games: the start position */
  startFen?: string
  review?: {
    depth: number
    accuracy: { white: number; black: number }
    moves: MoveReview[]
    /** win% (White POV) per position */
    curve: number[]
    /** engine lines per position, PVs shortened; missing on older reviews */
    lines?: PvLine[][]
  }
}

export interface PuzzleAttemptRow extends SyncRow {
  puzzleId: string
  rating: number
  /** finished without a mistake or help — the result ratings and mastery use */
  solved: boolean
  /** the whole line was played to its end, even if mistakes or help meant it was not clean */
  completed?: boolean
  mode: 'rated' | 'rush' | 'daily' | 'theme' | 'mistakes'
  /** the theme trained, for mode 'theme' */
  theme?: string
  /** every theme the puzzle carries: mastery counts clean solves in any mode */
  themes?: string[]
  date: number
  ratingAfter?: number
}

export interface RepertoireRow extends SyncRow {
  color: 'w' | 'b'
  /** EPD of the position where the user must play */
  epd: string
  fen: string
  /** move the user wants to play, SAN */
  san: string
  uci: string
  /** SM-2 */
  ease: number
  interval: number
  due: number
  reps: number
  line: string
  /** paused lines leave the drill without leaving the repertoire */
  inactive?: boolean
}

export interface LessonProgressRow extends SyncRow {
  lessonId: string
  stepsDone: number
  completed: boolean
  /** best star rating ever earned (1-3) — replaying for a perfect run is always worth it */
  stars?: number
  /** the step the learner is on: reopening the lesson returns there */
  currentStep?: number
}

/** How often a player errs in one phase of the game, counted over their moves. */
export interface ErrorCounts {
  moves: number
  inaccuracy: number
  mistake: number
  blunder: number
}

/** Cached masters-book frequencies for one position: how often humans play each reply. */
export interface BookRow {
  /** the EPD is the id: transpositions share one entry */
  id: string
  /** UCI → master games with that move */
  moves: Record<string, number>
  at: number
}

/**
 * A bot that plays like someone: their opening moves and how often they err. Local only (not
 * synced): it is rebuilt from public games whenever wanted.
 */
export interface CloneRow {
  id: string
  name: string
  source: 'chesscom' | 'lichess' | 'local'
  username: string
  period: 'all' | 'recent' | 'year' | 'yearAgo'
  createdAt: number
  games: number
  elo: number
  /** EPD of a position where the player was to move → UCI → times played */
  book: Record<string, Record<string, number>>
  /** errors per phase; missing when no game could be analysed */
  errors?: Record<'opening' | 'middlegame' | 'endgame', ErrorCounts>
}

/** Small key/value records: ratings, settings, rush records, bot results. */
export interface KvRow extends SyncRow {
  value: unknown
}

/**
 * SM-2 state of one endgame pattern card (pattern + side), local only like the bots' books: a
 * position is generated fresh from `seed` for every card, so there is nothing to sync but the
 * schedule — and even that is a training aid, not user content.
 */
/**
 * One drill answer, append-only and local: the accuracy history of every position. Deliberately
 * not synced — it is training telemetry, not content, and it grows without bound.
 */
export interface DrillAttemptRow {
  id?: number
  epd: string
  color: 'w' | 'b'
  correct: number
  ms: number
  at: number
  /** absent means openings drill; endgame training logs its attempts in the same table */
  kind?: 'endgame'
}

export interface EndgameRow {
  /** `endgame:<patternId>:<w|b>` */
  id: string
  patternId: string
  color: 'w' | 'b'
  /** SM-2 */
  ease: number
  interval: number
  due: number
  reps: number
  /** consecutive successes; the defending engine's strength ramps with it */
  streak: number
  /** next generator seed for this card: positions are reproducible but never repeat */
  seed: number
}

export class OpenChessDB extends Dexie {
  games!: EntityTable<GameRow, 'id'>
  puzzleAttempts!: EntityTable<PuzzleAttemptRow, 'id'>
  repertoire!: EntityTable<RepertoireRow, 'id'>
  lessonProgress!: EntityTable<LessonProgressRow, 'id'>
  kv!: EntityTable<KvRow, 'id'>
  clones!: EntityTable<CloneRow, 'id'>
  book!: EntityTable<BookRow, 'id'>
  endgames!: EntityTable<EndgameRow, 'id'>
  drillAttempts!: EntityTable<DrillAttemptRow, 'id'>

  constructor() {
    super('open-chess')
    this.version(1).stores({
      games: 'id, updatedAt, date, source, externalId',
      puzzleAttempts: 'id, updatedAt, date, puzzleId, mode',
      repertoire: 'id, updatedAt, color, epd, due',
      lessonProgress: 'id, updatedAt, lessonId',
      kv: 'id, updatedAt',
    })
    this.version(2).stores({ clones: 'id, createdAt' })
    this.version(3).stores({ book: 'id' })
    this.version(4).stores({ endgames: 'id, patternId, due' })
    this.version(5).stores({ drillAttempts: '++id, epd, at' })
  }
}

export const db = new OpenChessDB()

export const SYNC_TABLES = ['games', 'puzzleAttempts', 'repertoire', 'lessonProgress', 'kv'] as const
export type SyncTable = (typeof SYNC_TABLES)[number]

/** Writes a row stamping updatedAt so the sync engine picks it up. */
export async function put<T extends SyncRow>(table: SyncTable, row: Omit<T, 'updatedAt'> & { updatedAt?: number }) {
  const stamped = { ...row, updatedAt: Date.now() }
  await (db[table] as unknown as EntityTable<SyncRow, 'id'>).put(stamped as SyncRow)
  return stamped as T
}

/** Replaces the row with a bare tombstone: the deletion still syncs, the content (a game's PGN, its review) goes. */
export async function softDelete(table: SyncTable, id: string) {
  const t = db[table] as unknown as EntityTable<SyncRow, 'id'>
  await db.transaction('rw', t, async () => {
    if (await t.get(id)) await t.put({ id, updatedAt: Date.now(), deleted: true })
  })
}

export async function kvGet<T>(id: string, fallback: T): Promise<T> {
  const row = await db.kv.get(id)
  return row && !row.deleted ? (row.value as T) : fallback
}

export async function kvSet<T>(id: string, value: T) {
  await put<KvRow>('kv', { id, value })
  // keep the localStorage mirror current for progress records, so an evicted
  // IndexedDB row can be restored at boot (src/sync/restore.ts)
  if (isMirroredKv(id)) backupKv(id, value)
}
