import { Chess, type Square } from 'chess.js'
import { kvGet, kvSet } from '../../db/db'
import { uciOf } from '../../chess/util'
import { LESSONS, teacherOfLesson, type Lesson, type LessonStep, type L10n } from './lessonData'

/**
 * The memory layer behind every lesson: what to practise, in what order, and when to see it again.
 *
 * An item is one thing to recall — a puzzle, a quiz, or ONE move inside a walk (so practice can
 * drop you into the middle of a line, not always at move one). Every item carries a spaced-
 * repetition schedule: right first time pushes it further out (1 day, 3 days, then by its ease),
 * wrong brings it back tomorrow and counts a lapse. Practice rounds are shuffled and weight what
 * you keep getting wrong; the daily review gathers whatever is due across every lesson.
 */

export interface PracticeItem {
  lessonId: string
  /** the step it comes from */
  src: number
  /** walk moves: the position and the move to find there, and the ply of its note */
  fen?: string
  uci?: string
  ply?: number
  /** exams: replay the whole walk from move one instead of one position */
  whole?: boolean
  /** a similar-position drill: its own position and line, modelled on step `src` of lesson `origin` (the lesson being drilled when it differs) */
  drill?: {
    fen: string
    moves: string[]
    also?: string[]
    origin: string
    src: number
    ply?: number
    why?: L10n
    text: L10n
  }
}

export interface Memory {
  ease: number
  /** days */
  interval: number
  due: number
  reps: number
  lapses: number
}

/** an exam is passed with this share of first-time-right answers */
export const EXAM_PASS = 0.85

const DAY = 24 * 60 * 60 * 1000
const SRS_KEY = 'srs'
const STREAK_KEY = 'learnStreak'

export const LESSON_BY_ID = new Map(LESSONS.map((l) => [l.id, l]))

/**
 * An item's identity. A walk move is identified by its position, not by the step it was met in:
 * the guided and the recall walk of a line share positions, and a miss in either is the same
 * thing to remember.
 */
export const itemKey = (it: PracticeItem) =>
  it.drill ? `${it.lessonId}|drill|${it.drill.fen}` : it.fen ? `${it.lessonId}|pos|${it.fen}` : `${it.lessonId}|${it.src}${it.whole ? '|whole' : ''}`

/** Every recallable item of a lesson: its puzzles, its quizzes, and each learner move of its walks. */
export function lessonItems(lesson: Lesson): PracticeItem[] {
  const out: PracticeItem[] = []
  const seen = new Set<string>()
  for (const [src, st] of lesson.steps.entries()) {
    if (st.kind === 'puzzle' || st.kind === 'quiz') out.push({ lessonId: lesson.id, src })
    if (st.kind !== 'walk') continue
    const c = new Chess(st.fen)
    for (const [ply, san] of st.line.split(/\s+/).filter(Boolean).entries()) {
      const fen = c.fen()
      const m = c.move(san)
      // the same position appears in the guided and the recall walk: practise it once
      if (m.color !== st.side || seen.has(fen)) continue
      seen.add(fen)
      out.push({ lessonId: lesson.id, src, fen, uci: uciOf(m), ply })
    }
  }
  return out
}

/** The whole walks of a lesson, replayed from move one — "play the variation", for exams. */
export function wholeWalks(lesson: Lesson): PracticeItem[] {
  const seen = new Set<string>()
  const out: PracticeItem[] = []
  for (const [src, st] of lesson.steps.entries()) {
    if (st.kind !== 'walk' || seen.has(st.line)) continue
    seen.add(st.line)
    out.push({ lessonId: lesson.id, src, whole: true })
  }
  return out
}

/**
 * Similar-position drills for a lesson: 5-10 positions that ask for the same kind of move as the
 * lesson's own puzzles, so the round after the lesson is calculation practice on the taught idea —
 * not the lesson replayed (its walk lead-ins and quiz asked for nothing like the main position).
 *
 * Sources, in order: mirrors of the lesson's own puzzles (file mirror, rank flip with colours
 * swapped, or both — a symmetry of the game, so the same tactic with new squares; every line is
 * re-checked legal below), then real puzzles from peer lessons (same masterclass teacher, same
 * opening system, else same category) whose first move moves the same piece as the lesson's own
 * puzzles, then the lesson's own mirrors from the other sides, then same-type mirrors and
 * same-type puzzles from the wider corpus, then mirrors of the lesson's own walk moves
 * (filtered to moves of the taught piece when the lesson has puzzles). Puzzles moving a different piece than the lesson
 * taught are used only to reach the minimum, never to fill the round. Deterministic, so a
 * drill's key is stable for the spaced-repetition memory; cached per lesson.
 */
type Symmetry = 1 | 2 | 3
const SYMMETRIES: Symmetry[] = [1, 2, 3]
export const SIMILAR_MIN = 5
export const SIMILAR_MAX = 10

/** Scripted first moves the engine rates >120cp below best at depth 18 (full-corpus audit of
 * every drill start): the played move is second-rate, so no source may generate it as a drill. */
const SCRIPTED_DENYLIST = new Set([
  'r1bkqb1r/pp2pppp/2n2n2/2P3B1/3p4/2N2N2/PPP1PPPP/R2KQB1R w KQkq - 0 6|c3a4',
  'rn1kqb1r/ppp1pppp/5n2/3p1b2/3P1B2/2N5/PPP1PPPP/R2KQBNR w KQkq - 4 4|g2g4',
  'r2kqb1r/ppp1pppp/5n2/8/4PB2/2N2b2/PPP4P/1KR1QB1R w kq - 0 10|f1h3',
])
const similarCache = new Map()

function mirrorSquare(sq: string, mode: Symmetry): string {
  const file = sq.charCodeAt(0) - 97
  const rank = sq.charCodeAt(1) - 49
  const nf = mode === 2 ? file : 7 - file
  const nr = mode === 1 ? rank : 7 - rank
  return String.fromCharCode(97 + nf) + (nr + 1)
}

function mirrorCastle(ch: string, mode: Symmetry): string {
  if (mode === 1) return ch === 'K' ? 'Q' : ch === 'Q' ? 'K' : ch === 'k' ? 'q' : ch === 'q' ? 'k' : ch
  if (mode === 2) return ch === 'K' ? 'k' : ch === 'Q' ? 'q' : ch === 'k' ? 'K' : ch === 'q' ? 'Q' : ch
  return ch === 'K' ? 'q' : ch === 'Q' ? 'k' : ch === 'k' ? 'Q' : ch === 'q' ? 'K' : ch
}

/** The same position under a board symmetry: pieces, turn, castling and en passant all mapped, so the solution maps with it. */
function mirrorFen(fen: string, mode: Symmetry): string {
  const c = new Chess(fen)
  const parts = fen.split(' ')
  const swap = mode !== 1
  const grid = Array.from({ length: 8 }, () => Array.from({ length: 8 }, () => '.'))
  for (const row of c.board()) {
    for (const cell of row) {
      if (!cell) continue
      const sq = mirrorSquare(cell.square, mode)
      const upper = (cell.color === 'w') !== swap
      grid[7 - (sq.charCodeAt(1) - 49)][sq.charCodeAt(0) - 97] = upper ? cell.type.toUpperCase() : cell.type.toLowerCase()
    }
  }
  const rows: string[] = []
  for (const cells of grid) {
    let row = ''
    let empty = 0
    for (const ch of cells) {
      if (ch === '.') empty++
      else {
        if (empty) { row += empty; empty = 0 }
        row += ch
      }
    }
    if (empty) row += empty
    rows.push(row)
  }
  const turn = mode === 1 ? parts[1] : parts[1] === 'w' ? 'b' : 'w'
  let castling = '-'
  if (parts[2] !== '-') {
    const mapped = [...parts[2]].map((ch) => mirrorCastle(ch, mode))
    const ordered = 'KQkq'.split('').filter((ch) => mapped.includes(ch))
    castling = ordered.length ? ordered.join('') : '-'
  }
  const ep = parts[3] === '-' ? '-' : mirrorSquare(parts[3], mode)
  return `${rows.join('/')} ${turn} ${castling} ${ep} ${parts[4]} ${parts[5]}`
}

function mirrorUci(uci: string, mode: Symmetry): string {
  return mirrorSquare(uci.slice(0, 2), mode) + mirrorSquare(uci.slice(2, 4), mode) + uci.slice(4)
}

/** Every move of a drill line must be legal in its (possibly mirrored) position; a symmetry the move list cannot survive (a mirrored castling move, say) drops the variant. */
function lineLegal(fen: string, moves: string[]): boolean {
  try {
    const c = new Chess(fen)
    for (const u of moves) {
      const m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), ...(u[4] ? { promotion: u[4] } : {}) })
      if (!m) return false
    }
    return true
  } catch {
    return false
  }
}

/** A mirrored castling move — the king jumping two files from a displaced square (d1f1 after a
 * file mirror) — is a pseudo-position outside chess.js: never generate it. Real castling from
 * the e-file (mirrored e1g1 becomes e8g8) is fine. */
function hasExoticCastle(fen: string, moves: string[]): boolean {
  const c = new Chess(fen)
  for (const u of moves) {
    const piece = c.get(u.slice(0, 2) as Square)
    if (piece?.type === 'k' && u[0] !== 'e' && Math.abs(u.charCodeAt(2) - u.charCodeAt(0)) === 2) return true
    if (!c.move({ from: u.slice(0, 2), to: u.slice(2, 4), ...(u[4] ? { promotion: u[4] } : {}) })) return true
  }
  return false
}

type PuzzleSource = { fen: string; moves: string[]; also?: string[]; src: number; why?: L10n; text: L10n }

function puzzleSources(l: Lesson): PuzzleSource[] {
  const out: PuzzleSource[] = []
  l.steps.forEach((st, src) => {
    if (st.kind === 'puzzle') out.push({ fen: st.fen, moves: st.moves, also: st.also, src, why: st.why, text: st.text })
  })
  return out
}

/** Lessons whose puzzles teach the same kind of move: same masterclass teacher, else same opening system, else same category. */
function peerLessons(lesson: Lesson): Lesson[] {
  const teacher = teacherOfLesson(lesson.id)
  if (teacher) return LESSONS.filter((l) => teacherOfLesson(l.id) === teacher && l.id !== lesson.id)
  if (lesson.system) return LESSONS.filter((l) => l.system === lesson.system && l.id !== lesson.id)
  return LESSONS.filter((l) => l.category === lesson.category && l.id !== lesson.id)
}

/** The piece a puzzle's first solver move moves — drills should ask for the same TYPE of move. */
function firstMovePiece(fen: string, uci: string): string {
  try {
    return new Chess(fen).get(uci.slice(0, 2) as Square)?.type ?? ''
  } catch {
    return ''
  }
}

/** 5-10 similar positions for a lesson's drill round. Deterministic pool; buildRound shuffles it. */
export function similarItems(lesson: Lesson): PracticeItem[] {
  const hit = similarCache.get(lesson.id) as PracticeItem[] | undefined
  if (hit) return hit
  const out: PracticeItem[] = []
  const seen = new Set(lesson.steps.map((s) => s.fen))
  const addDrill = (fen: string, moves: string[], also: string[] | undefined, origin: string, src: number, ply: number | undefined, why: L10n | undefined, text: L10n): boolean => {
    if (out.length >= SIMILAR_MAX || seen.has(fen) || SCRIPTED_DENYLIST.has(`${fen}|${moves[0]}`)) return false
    seen.add(fen)
    out.push({ lessonId: lesson.id, src, drill: { fen, moves, also, origin, src, ply, why, text } })
    return true
  }
  const addMirror = (p: PuzzleSource, mode: Symmetry, origin: string): boolean => {
    const fen = mirrorFen(p.fen, mode)
    const moves = p.moves.map((u) => mirrorUci(u, mode))
    if (!lineLegal(fen, moves) || hasExoticCastle(fen, moves)) return false
    const also = p.also?.map((u) => mirrorUci(u, mode)).filter((u) => lineLegal(fen, [...moves.slice(0, -1), u]))
    return addDrill(fen, moves, also, origin, p.src, undefined, p.why, p.text)
  }
  const ownPuzzles = puzzleSources(lesson)
  // one file-mirror per own puzzle (same colour to move, so the board never flips): the same
  // tactic on new squares, asked once — the rest of the round is fresh positions, not repeats
  let ownCount = 0
  for (const p of ownPuzzles) {
    if (ownCount >= 5) break
    if (addMirror(p, 1, lesson.id)) ownCount++
  }
  // real puzzles from peer lessons (same teacher, system or category), rotated by this lesson's
  // place in the list so a teacher's lessons do not all drill the same first peers over and over.
  // Peers whose first move moves the same PIECE as this lesson's puzzles come first: a pawn-push
  // lesson drills pawn pushes, not whichever knight blow a template generated next door.
  const peers = peerLessons(lesson)
  const start = peers.length ? LESSONS.indexOf(lesson) % peers.length : 0
  const rotatedPeers = [...peers.slice(start), ...peers.slice(0, start)]
  const ownTypes = new Set(ownPuzzles.map((p) => firstMovePiece(p.fen, p.moves[0] ?? '')).filter(Boolean))
  const addPeerPuzzles = (sameTypeOnly: boolean, cap = SIMILAR_MAX) => {
    for (const peer of rotatedPeers) {
      for (const p of puzzleSources(peer)) {
        if (out.length >= cap) return
        const piece = firstMovePiece(p.fen, p.moves[0] ?? '')
        if (sameTypeOnly && (!piece || !ownTypes.has(piece))) continue
        addDrill(p.fen, p.moves, p.also, peer.id, p.src, undefined, p.why, p.text)
      }
    }
  }
  /** Same-type puzzles from the whole corpus, for lessons whose peer pool is too narrow (a
   * two-lesson system, a teacher with a single queen puzzle): the same piece to move beats a
   * different piece from next door. */
  const addGlobalSameType = (mirrorsOnly: boolean) => {
    if (!ownTypes.size) return
    const startAt = LESSONS.indexOf(lesson)
    const rotated = [...LESSONS.slice(startAt), ...LESSONS.slice(0, startAt)]
    for (const peer of rotated) {
      if (peer.id === lesson.id) continue
      for (const p of puzzleSources(peer)) {
        if (!ownTypes.has(firstMovePiece(p.fen, p.moves[0] ?? ''))) continue
        if (mirrorsOnly) {
          for (const mode of SYMMETRIES) addMirror(p, mode, peer.id)
        } else {
          addDrill(p.fen, p.moves, p.also, peer.id, p.src, undefined, p.why, p.text)
        }
        if (out.length >= SIMILAR_MIN) return
      }
    }
  }
  addPeerPuzzles(true)
  // own tactic from the other sides next: colour-swapped and fully mirrored copies are the same
  // taught move on new squares, so they outrank unrelated puzzles moving a different piece
  for (const mode of SYMMETRIES.slice(1)) {
    for (const p of ownPuzzles) addMirror(p, mode, lesson.id)
  }
  // mirrors of same-type peer puzzles, then of the lesson's own walk moves (the teaching of
  // walk-only lessons): both keep the taught idea, so both outrank different-type peers
  if (SIMILAR_MIN > out.length) {
    for (const peer of rotatedPeers) {
      for (const p of puzzleSources(peer)) {
        if (!ownTypes.has(firstMovePiece(p.fen, p.moves[0] ?? ''))) continue
        for (const mode of SYMMETRIES) addMirror(p, mode, peer.id)
      }
      if (out.length >= SIMILAR_MIN) break
    }
  }
  if (SIMILAR_MIN > out.length) addGlobalSameType(false)
  if (SIMILAR_MIN > out.length) {
    lesson.steps.forEach((st, src) => {
      if (st.kind !== 'walk') return
      const c = new Chess(st.fen)
      st.line.split(/\s+/).filter(Boolean).forEach((san, ply) => {
        const fen = c.fen()
        const m = c.move(san)
        if (m.color !== st.side) return
        const uci = m.from + m.to + (m.promotion ?? '')
        if (ownTypes.size && !ownTypes.has(firstMovePiece(fen, uci))) return
        for (const mode of SYMMETRIES) {
          const mfen = mirrorFen(fen, mode)
          const moves = [mirrorUci(uci, mode)]
          if (lineLegal(mfen, moves) && !hasExoticCastle(mfen, moves)) addDrill(mfen, moves, undefined, lesson.id, src, ply, st.notes?.[ply], st.text)
        }
      })
    })
  }
  if (SIMILAR_MIN > out.length) addGlobalSameType(true)
  // unrelated peer puzzles only to reach the minimum — never to fill towards the maximum with
  // moves of a different type than the lesson taught
  addPeerPuzzles(false, SIMILAR_MIN)
  // last resorts to reach the minimum: mirrors of peer puzzles, then the remaining own mirrors
  if (SIMILAR_MIN > out.length) {
    for (const peer of peerLessons(lesson)) {
      for (const p of puzzleSources(peer)) {
        for (const mode of SYMMETRIES) addMirror(p, mode, peer.id)
      }
      if (out.length >= SIMILAR_MIN) break
    }
  }
  if (SIMILAR_MIN > out.length) {
    for (const mode of SYMMETRIES) {
      for (const p of ownPuzzles) addMirror(p, mode, lesson.id)
    }
  }
  // final fallback for lessons with no peer pool of their own (a category of one): any real puzzle
  if (SIMILAR_MIN > out.length) {
    const startAt = LESSONS.indexOf(lesson)
    const rotated = [...LESSONS.slice(startAt), ...LESSONS.slice(0, startAt)]
    for (const peer of rotated) {
      for (const p of puzzleSources(peer)) addDrill(p.fen, p.moves, p.also, peer.id, p.src, undefined, p.why, p.text)
      if (out.length >= SIMILAR_MIN) break
    }
  }
  similarCache.set(lesson.id, out)
  return out
}

/** The step an item plays: a walk move becomes a one-move puzzle; a whole walk is asked from memory; a drill carries its own position and line. */
export function itemStep(it: PracticeItem): LessonStep | undefined {
  if (it.drill) return { kind: 'puzzle', fen: it.drill.fen, text: it.drill.text, moves: it.drill.moves, also: it.drill.also, why: it.drill.why }
  const base = LESSON_BY_ID.get(it.lessonId)?.steps[it.src]
  if (!base) return undefined
  if (it.fen && it.uci && base.kind === 'walk') return { kind: 'puzzle', fen: it.fen, text: base.text, moves: [it.uci], why: base.notes?.[it.ply ?? -1] }
  if (it.whole && base.kind === 'walk') return { ...base, mode: 'recall' }
  return base
}

/**
 * Whether the practice runner can actually ask this item: a move to find (puzzle), a question
 * (quiz), or a whole line to play (walk). Concept and practice steps teach in the lesson player
 * but ask nothing — a stale memory key landing on one (a lesson edit moved the src index) would
 * brick the daily review: board locked, no options, and no Next, because done never fires.
 * A plain walk step is askable only as a whole line; one move of a walk arrives as a puzzle.
 */
export function isAskableItem(it: PracticeItem): boolean {
  const st = itemStep(it)
  if (!st) return false
  if (st.kind === 'puzzle' || st.kind === 'quiz') return true
  return st.kind === 'walk' && !!it.whole
}

/** Shuffles in place (Fisher–Yates). */
export function shuffle<T>(xs: T[], rand = Math.random): T[] {
  for (let i = xs.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[xs[i], xs[j]] = [xs[j], xs[i]]
  }
  return xs
}

/**
 * A practice round for one lesson: 5-10 similar positions (see similarItems), every drill you
 * got wrong before first, filled up with the rest, shuffled so it is never in lesson order.
 * Each position is asked once — spaced repetition brings it back tomorrow, not again in this round.
 */
export function buildRound(lesson: Lesson, memory: { get(k: string): Memory | undefined }, wrongNow: { has(k: string): boolean }, size = 10, rand = Math.random): PracticeItem[] {
  const all = similarItems(lesson)
  const weak = all.filter((it) => wrongNow.has(itemKey(it)) || (memory.get(itemKey(it))?.lapses ?? 0) > 0)
  const rest = shuffle(all.filter((it) => !weak.includes(it)), rand)
  const picked = [...weak, ...rest.slice(0, Math.max(0, size - weak.length))]
  return shuffle([...picked], rand)
}

/** The final exam of a system: a mix from every level plus whole variations from move one. */
export function buildExam(system: string, rand = Math.random, size = 16, walks = 3): PracticeItem[] {
  const lessons = LESSONS.filter((l) => l.system === system)
  const singles = shuffle(lessons.flatMap(lessonItems), rand).slice(0, size)
  const lines = shuffle(lessons.flatMap(wholeWalks), rand).slice(0, walks)
  return shuffle([...singles, ...lines], rand)
}


// --- spaced repetition ---------------------------------------------------------------------

export async function loadMemory(): Promise<Map<string, Memory>> {
  return new Map(Object.entries(await kvGet<Record<string, Memory>>(SRS_KEY, {})))
}

/** SM-2, two grades: right first time, or needed another go. A lapse is due again tomorrow. */
export function schedule(m: Memory | undefined, rightFirstTime: boolean, now = Date.now()): Memory {
  const cur = m ?? { ease: 2.5, interval: 0, due: now, reps: 0, lapses: 0 }
  if (!rightFirstTime) return { ease: Math.max(1.3, cur.ease - 0.2), interval: 1, due: now + DAY, reps: 0, lapses: cur.lapses + 1 }
  const interval = cur.reps === 0 ? 1 : cur.reps === 1 ? 3 : Math.round(cur.interval * cur.ease)
  return { ease: Math.min(3, cur.ease + 0.05), interval, due: now + interval * DAY, reps: cur.reps + 1, lapses: cur.lapses }
}

let gradeChain: Promise<unknown> = Promise.resolve()

/**
 * Grades one answered item and persists it immediately. Sessions used to grade only when the
 * queue emptied, so leaving early — or closing the tab — lost every review already done and
 * the due count never moved. Serialized so rapid answers cannot overwrite each other's save.
 */
export function gradeItem(item: PracticeItem, rightFirstTime: boolean, now = Date.now()): Promise<void> {
  const run = gradeChain.then(async () => {
    const key = itemKey(item)
    const memory = await loadMemory()
    memory.set(key, schedule(memory.get(key), rightFirstTime, now))
    await kvSet(SRS_KEY, Object.fromEntries(pruneMemory(memory)))
  })
  gradeChain = run.catch(() => undefined)
  return run
}

/** Marks items missed during a lesson: due again tomorrow, and weighted in the next round. */
export async function markMissed(items: PracticeItem[], now = Date.now()) {
  if (!items.length) return
  const memory = await loadMemory()
  for (const it of items) memory.set(itemKey(it), schedule(memory.get(itemKey(it)), false, now))
  await kvSet(SRS_KEY, Object.fromEntries(pruneMemory(memory)))
}

/** Everything due for review, most overdue first, as items — only ones that still exist. */
/** The item a memory key points at, or null when the lesson or step no longer exists — or no longer asks anything. */
export function resolveMemoryItem(key: string): PracticeItem | null {
  const [lessonId, second, rest] = key.split('|')
  const lesson = LESSON_BY_ID.get(lessonId)
  if (!lesson) return null
  // a walk position: recover its move (and its step, for the note) from the lesson's walks
  if (second === 'pos') return lessonItems(lesson).find((x) => x.fen === rest) ?? null
  // a similar-position drill: regenerate this lesson's deterministic pool and find it by key
  if (second === 'drill') return similarItems(lesson).find((x) => itemKey(x) === key) ?? null
  const it: PracticeItem = { lessonId, src: Number(second), whole: rest === 'whole' || undefined }
  return isAskableItem(it) ? it : null
}

/** How many reviews are actually waiting: due entries that still resolve to a real item. */
export function dueCount(memory: Map<string, Memory>, now = Date.now()): number {
  let n = 0
  for (const [key, m] of memory) if (m.due <= now && resolveMemoryItem(key)) n++
  return n
}

/** Drops stale keys (renamed lessons, edited steps) so they cannot count as due forever. */
export function pruneMemory(memory: Map<string, Memory>): Map<string, Memory> {
  return new Map([...memory].filter(([key]) => resolveMemoryItem(key)))
}

export function dueItems(memory: Map<string, Memory>, now = Date.now(), cap = 20): PracticeItem[] {
  return [...memory]
    .filter(([, m]) => m.due <= now)
    .sort((a, b) => a[1].due - b[1].due)
    .map(([key]) => resolveMemoryItem(key))
    .filter((x): x is PracticeItem => !!x)
    .slice(0, cap)
}

// --- learning streak -----------------------------------------------------------------------

export interface Streak {
  /** local date of the last day with practice, yyyy-mm-dd */
  last: string
  count: number
  best: number
}

const dayOf = (t: number) => {
  const d = new Date(t)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export const loadStreak = () => kvGet<Streak>(STREAK_KEY, { last: '', count: 0, best: 0 })

/** The streak as it stands today: a missed day resets it to zero until today's practice. */
export function liveStreak(s: Streak, now = Date.now()): number {
  if (!s.last) return 0
  return s.last === dayOf(now) || s.last === dayOf(now - DAY) ? s.count : 0
}

/** Counts today as a practice day (once). */
export async function touchStreak(now = Date.now()): Promise<Streak> {
  const s = await loadStreak()
  const today = dayOf(now)
  if (s.last === today) return s
  const count = s.last === dayOf(now - DAY) ? s.count + 1 : 1
  const next = { last: today, count, best: Math.max(s.best, count) }
  await kvSet(STREAK_KEY, next)
  return next
}
