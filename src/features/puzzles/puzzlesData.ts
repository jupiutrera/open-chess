import { Chess } from 'chess.js'
import type { TFunction } from 'i18next'
import { db, kvGet, kvSet, put, type PuzzleAttemptRow } from '../../db/db'
import { playUci, uid } from '../../chess/util'
import { DEFAULT_GLICKO, updateGlicko, type Glicko } from './glicko'
import { themeProgress } from './curriculum'
import { unlock } from '../achievements/achievements'
import { backupRating, backupThemeSolves, readProgressBackup } from '../../sync/progressBackup'

export interface Puzzle {
  id: string
  /** position before the opponent's setup move */
  fen: string
  /** UCI moves: first is the opponent's, then alternate solver/opponent */
  moves: string[]
  rating: number
  themes: string[]
}

/** The position the solver sees: after the opponent's setup move. */
export function puzzleStartFen(p: Puzzle): string {
  const c = new Chess(p.fen)
  playUci(c, p.moves[0])
  return c.fen()
}

/** The side the solver plays: the one that answers the setup move. */
export function solverColor(p: Pick<Puzzle, 'fen'>): 'w' | 'b' {
  return new Chess(p.fen).turn() === 'w' ? 'b' : 'w'
}

/** The first `max` themes of a puzzle, translated, for a one-line caption. */
export function themeList(themes: string[], t: TFunction, max = 3): string {
  return themes
    .slice(0, max)
    .map((th) => t(`themes.${th}`, th))
    .join(', ')
}

interface Index {
  step: number
  min: number
  max: number
  buckets: Record<string, number>
}

const base = `${import.meta.env.BASE_URL}data/puzzles/`
let indexP: Promise<Index | null> | null = null
const bucketCache = new Map<number, Promise<Puzzle[]>>()

/** Why the last index load failed: no connection (or a server error), or no puzzle data in this build. */
let indexIssue: 'offline' | 'missing' = 'offline'

export function loadIndex(): Promise<Index | null> {
  indexP ??= fetch(`${base}index.json`)
    .then(
      async (r) => {
        if (!r.ok) {
          indexIssue = r.status === 404 ? 'missing' : 'offline'
          return null
        }
        try {
          return (await r.json()) as Index
        } catch {
          // a dev server answers a missing file with its HTML page
          indexIssue = 'missing'
          return null
        }
      },
      () => {
        indexIssue = 'offline'
        return null
      },
    )
    .then((idx) => {
      if (!idx) indexP = null // offline: try again next time
      return idx
    })
  return indexP
}

export function loadBucket(b: number): Promise<Puzzle[]> {
  let p = bucketCache.get(b)
  if (!p) {
    p = fetch(`${base}r${b}.json`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        return r.json()
      })
      .then((rows: [string, string, string, number, string][]) =>
        rows.map(([id, fen, moves, rating, themes]) => ({ id, fen, moves: moves.split(' '), rating, themes: themes.split(' ') })),
      )
      .catch(() => {
        bucketCache.delete(b) // offline or a failed response: try again next time
        return []
      })
    bucketCache.set(b, p)
  }
  return p
}

/** Warms the service worker cache with the buckets around `b`, so nearby puzzles work offline later. */
function prefetchAround(idx: Index, b: number) {
  // neighbouring buckets (~200 KB each) only when the connection allows and the page is idle
  const conn = (navigator as { connection?: { saveData?: boolean } }).connection
  if (!navigator.onLine || conn?.saveData) return
  const go = () => {
    for (const n of [b - idx.step, b + idx.step]) {
      if (n >= idx.min && n < idx.max && !bucketCache.has(n)) void loadBucket(n)
    }
  }
  if (typeof requestIdleCallback === 'function') requestIdleCallback(go, { timeout: 5000 })
  else setTimeout(go, 1500)
}

function bucketOf(idx: Index, rating: number) {
  return Math.floor(Math.max(idx.min, Math.min(idx.max - 1, rating)) / idx.step) * idx.step
}

/** Ids of puzzles already tried, read once from the index and kept up to date by recordAttempt. */
let seenIds: Promise<Set<string>> | null = null
function seenPuzzles(): Promise<Set<string>> {
  if (!seenIds) {
    seenIds = db.puzzleAttempts
      .orderBy('puzzleId')
      .uniqueKeys()
      .then((keys) => new Set(keys as string[]))
    // rows written by sync pulls and backup restores, not only by recordAttempt
    db.puzzleAttempts.hook('creating', (_key, row) => void seenIds?.then((s) => s.add(row.puzzleId)))
  }
  return seenIds
}

export type NoPuzzleReason = 'offline' | 'missing' | 'exhausted' | 'none'

/** What the last empty pick ran into: a bucket that didn't load, or matching puzzles all tried before. */
let lastMiss = { failed: false, seen: false }

/** After a pick came back empty: is it the connection, a build without puzzles, or nothing unplayed left? */
export async function noPuzzleReason(): Promise<NoPuzzleReason> {
  const idx = await loadIndex()
  if (!idx) return indexIssue
  // buckets not cached yet look empty when offline (a loaded bucket is never empty)
  if (lastMiss.failed || (typeof navigator !== 'undefined' && !navigator.onLine)) return 'offline'
  // nothing tried was skipped: there are no such puzzles near the rating at all
  return lastMiss.seen ? 'exhausted' : 'none'
}

/**
 * Picks a puzzle near the target rating, optionally of one theme, never one in `exclude` and,
 * unless `includeSeen`, none tried before.
 */
export async function nextPuzzle(
  target: number,
  opts: { theme?: string; exclude?: Set<string>; includeSeen?: boolean } = {},
): Promise<Puzzle | null> {
  const idx = await loadIndex()
  if (!idx) return null
  const tried = opts.includeSeen ? null : await seenPuzzles()
  const seen = { has: (id: string) => !!tried?.has(id) || !!opts.exclude?.has(id) }
  lastMiss = { failed: false, seen: false }
  // look in the target bucket first, then widen; a theme keeps going to the farthest bucket,
  // since rare themes may only exist far from the target rating
  const maxSpread = opts.theme ? Math.ceil((idx.max - idx.min) / idx.step) : 6
  for (let spread = 0; spread <= maxSpread; spread++) {
    const offsets = spread === 0 ? [0] : [spread, -spread]
    for (const off of offsets) {
      const b = bucketOf(idx, target) + off * idx.step
      if (b < idx.min || b >= idx.max) continue
      const list = await loadBucket(b)
      if (spread === 0) prefetchAround(idx, b)
      if (!list.length) lastMiss.failed = true
      const matching = opts.theme ? list.filter((p) => p.themes.includes(opts.theme!)) : list
      const pool = matching.filter((p) => !seen.has(p.id))
      if (pool.length) return pool[Math.floor(Math.random() * pool.length)]
      if (matching.length) lastMiss.seen = true
    }
  }
  return null
}

/** Same puzzle for everyone on a given day. */
export async function dailyPuzzle(date = new Date()): Promise<Puzzle | null> {
  const idx = await loadIndex()
  if (!idx) return null
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000)
  const b = 1400 + (day % 8) * 100
  const list = await loadBucket(Math.min(idx.max - idx.step, b))
  // report a bucket that didn't load as a connection problem, so the screen offers a retry
  lastMiss = { failed: !list.length, seen: false }
  if (!list.length) return null
  return list[(day * 2654435761) % list.length]
}

/**
 * A puzzle for a Rush or Streak run: none tried before nor in this run, and when the user has
 * played everything near the target, ones tried before rather than none.
 */
export async function runPuzzle(target: number, run: Set<string>): Promise<Puzzle | null> {
  return (await nextPuzzle(target, { exclude: run })) ?? nextPuzzle(target, { exclude: run, includeSeen: true })
}

/** Rush ladder: puzzles get harder as the score grows. */
export async function rushPuzzle(n: number, run: Set<string>): Promise<Puzzle | null> {
  return runPuzzle(600 + n * 70, run)
}

/** Whether this puzzle was already tried in a mode, e.g. today's daily puzzle on a second visit. */
export async function triedIn(puzzleId: string, mode: PuzzleAttemptRow['mode']): Promise<boolean> {
  return (await db.puzzleAttempts.where('puzzleId').equals(puzzleId).filter((a) => a.mode === mode && !a.deleted).count()) > 0
}

export async function getPuzzleRating(): Promise<Glicko> {
  const stored = await kvGet<Glicko & { games?: number }>('puzzleRating', DEFAULT_GLICKO)
  // a pristine rating with a mirror behind it: the IndexedDB copy was lost, resurrect from localStorage
  if (!stored.games) {
    const backed = readProgressBackup()?.rating
    if (backed) return { ...DEFAULT_GLICKO, rating: backed }
  }
  return stored
}

export async function recordAttempt(p: Puzzle, solved: boolean, mode: PuzzleAttemptRow['mode'], rated: boolean, theme?: string, completed = solved) {
  // read-modify-write of the rating: a sync pull or another tab must not slip in between
  const ratingAfter = await db.transaction('rw', db.kv, db.puzzleAttempts, async () => {
    let ratingAfter: number | undefined
    if (rated) {
      const g: Glicko & { games?: number } = await getPuzzleRating()
      // `games` lets sync keep the copy that has seen more results (see mergeRow)
      const next = { ...updateGlicko(g, p.rating, 80, solved ? 1 : 0), games: (g.games ?? 0) + 1 }
      await kvSet('puzzleRating', next)
      ratingAfter = next.rating
    }
    await put<PuzzleAttemptRow>('puzzleAttempts', {
      id: uid(),
      puzzleId: p.id,
      rating: p.rating,
      solved,
      completed,
      mode,
      theme,
      themes: p.themes,
      date: Date.now(),
      ratingAfter,
    })
    // mastery levels are counted across all attempts of the theme — the crossing is a moment
    if (solved && theme) {
      const count = await db.puzzleAttempts.filter((a) => !a.deleted && a.solved && (a.theme === theme || a.themes?.includes(theme) === true)).count()
      if (themeProgress(count).level >= 3) void unlock('puzzle-level-3')
    }
    return ratingAfter
  })
  // mirror into localStorage: if the attempts table is ever lost, the path and
  // the rating come back from this copy instead of resetting to zero
  if (solved) backupThemeSolves(p.themes, p.id)
  if (ratingAfter !== undefined) backupRating(ratingAfter)
  return ratingAfter
}

/** Lichess theme tags offered in the hub, in groups: the ones present in the bundled puzzles often enough to play a session. */
export const THEME_GROUPS: { id: 'mates' | 'tactics' | 'attack' | 'phase' | 'outcome'; themes: string[] }[] = [
  { id: 'mates', themes: ['mate', 'mateIn1', 'mateIn2', 'mateIn3', 'mateIn4', 'backRankMate', 'smotheredMate'] },
  {
    id: 'tactics',
    themes: [
      'fork',
      'pin',
      'skewer',
      'discoveredAttack',
      'discoveredCheck',
      'doubleCheck',
      'hangingPiece',
      'sacrifice',
      'deflection',
      'attraction',
      'clearance',
      'intermezzo',
      'capturingDefender',
      'interference',
      'xRayAttack',
      'trappedPiece',
      'promotion',
      'advancedPawn',
      'zugzwang',
      'quietMove',
      'defensiveMove',
    ],
  },
  { id: 'attack', themes: ['kingsideAttack', 'queensideAttack', 'exposedKing', 'attackingF2F7'] },
  {
    id: 'phase',
    themes: ['opening', 'middlegame', 'endgame', 'pawnEndgame', 'rookEndgame', 'bishopEndgame', 'knightEndgame', 'queenEndgame', 'queenRookEndgame'],
  },
  // how big the advantage is and how long the solution is: not themes of the position
  { id: 'outcome', themes: ['crushing', 'advantage', 'oneMove', 'short', 'long', 'veryLong'] },
]

export const THEMES: string[] = THEME_GROUPS.flatMap((g) => g.themes)

const isRatedMode = (a: PuzzleAttemptRow) => !a.deleted && (a.mode === 'rated' || a.mode === 'theme' || a.mode === 'daily')

/** Puzzles solved in a row, newest first, up to the first miss: read page by page so a long run is not capped. */
export async function solvedRun(): Promise<number> {
  const PAGE = 100
  let run = 0
  for (let offset = 0; ; offset += PAGE) {
    const page = await db.puzzleAttempts.orderBy('date').reverse().filter(isRatedMode).offset(offset).limit(PAGE).toArray()
    const miss = page.findIndex((a) => !a.solved)
    if (miss !== -1) return run + miss
    run += page.length
    if (page.length < PAGE) return run
  }
}
