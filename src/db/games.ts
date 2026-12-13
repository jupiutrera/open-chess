import { Chess } from 'chess.js'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, put, type GameRow, type GameSource } from './db'
import { uid } from '../chess/util'
import { latestOpening } from '../features/openings/openingsData'
import { variantPgn } from '../features/variants/pgn'

interface SaveGameBase {
  source: GameSource
  white: string
  black: string
  whiteElo?: number
  blackElo?: number
  result: GameRow['result']
  userColor?: 'w' | 'b'
  botId?: string
  /** origin game id for a keep-playing fork (unscored) */
  forkOf?: string
  timeControl?: string
  termination?: string
}

/** A variant game: chess.js can't hold it, so its moves come as the rules library gave them. */
export interface VariantRecord {
  /** catalog id */
  id: string
  /** the name Fairy-Stockfish knows it by, for the PGN's Variant header */
  name: string
  startFen: string
  /** UCI */
  moves: string[]
  /** Fairy-Stockfish's SAN, for the PGN */
  sans: string[]
}

export type SaveGameInput = SaveGameBase & ({ chess: Chess; variant?: undefined } | { variant: VariantRecord; chess?: undefined })

const pgnDate = (date: Date) => `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')}`

export async function saveGame(input: SaveGameInput): Promise<GameRow> {
  const date = new Date()
  const headers: [string, string][] = [
    ['Event', input.source === 'bot' ? 'Learn Chess Free vs bot' : 'Learn Chess Free'],
    ['Site', 'Learn Chess Free'],
    ['Date', pgnDate(date)],
    ['White', input.white],
    ['Black', input.black],
    ['Result', input.result],
  ]
  if (input.whiteElo) headers.push(['WhiteElo', String(input.whiteElo)])
  if (input.blackElo) headers.push(['BlackElo', String(input.blackElo)])
  if (input.timeControl) headers.push(['TimeControl', input.timeControl])
  if (input.termination) headers.push(['Termination', input.termination])
  let pgn: string
  let opening: string | undefined
  if (input.variant) {
    const v = input.variant
    headers.push(['Variant', v.name], ['SetUp', '1'], ['FEN', v.startFen])
    pgn = variantPgn(headers, v.sans, v.startFen, input.result)
  } else {
    const c = input.chess
    for (const [k, value] of headers) c.setHeader(k, value)
    // the openings book is standard chess: variant games have none
    opening = await openingName(c)
    pgn = c.pgn()
  }
  const row: Omit<GameRow, 'updatedAt'> = {
    id: uid(),
    source: input.source,
    pgn,
    white: input.white,
    black: input.black,
    whiteElo: input.whiteElo,
    blackElo: input.blackElo,
    result: input.result,
    userColor: input.userColor,
    botId: input.botId,
    timeControl: input.timeControl,
    date: Date.now(),
    opening,
    ...(input.variant ? { variant: input.variant.id, moves: input.variant.moves, startFen: input.variant.startFen } : {}),
    ...(input.forkOf ? { forkOf: input.forkOf } : {}),
  }
  return put<GameRow>('games', row)
}

/** Deepest named opening reached in the game. */
export async function openingName(c: Chess): Promise<string | undefined> {
  const o = await latestOpening(c.history({ verbose: true }).slice(0, 30).map((m) => m.after))
  return o && `${o.eco} ${o.name}`
}

export async function recentGames(limit = 20): Promise<GameRow[]> {
  // filter before limit so tombstones don't eat into the page
  return db.games.orderBy('date').reverse().filter((r) => !r.deleted).limit(limit).toArray()
}

/** The newest games, live; undefined while loading. */
export function useRecentGames(limit = 20): GameRow[] | undefined {
  return useLiveQuery(() => recentGames(limit), [limit])
}

/** Games the user played and reviewed: what the training profile and the mistake puzzles read. */
export function reviewedUserGames(): Promise<GameRow[]> {
  return db.games.filter((g) => !g.deleted && !!g.review && !!g.userColor && !g.forkOf).toArray()
}

/** Every game against a bot, deleted ones included: callers skip tombstones themselves. */
export function botGames(): Promise<GameRow[]> {
  // keep-playing forks are bot games too, but unscored: they never count in goals or streaks
  return db.games.where('source').equals('bot').toArray().then((rows) => rows.filter((g) => !g.forkOf))
}

/** Games saved since `date` (ms), deleted ones included. */
export function gamesSince(date: number): Promise<GameRow[]> {
  return db.games.where('date').aboveOrEqual(date).toArray().then((rows) => rows.filter((g) => !g.forkOf))
}
