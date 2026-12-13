import { SYSTEM_LESSONS } from './systems'
import { TRACK_LESSONS } from './tracks'
import { CORE_LESSONS } from './core'

export type L10n = { es: string; en: string }

/**
 * Visual teaching marks drawn on the board. Arrow tones map to chessground brushes: a plan
 * (green), a threat or a weakness being hit (red), a piece's route (blue), the key idea (yellow).
 * Arrows need not be legal moves — a pawn's march or a knight's three-move journey are routes.
 */
export interface Arrow {
  uci: string
  tone: 'plan' | 'threat' | 'route' | 'key'
}
/** A lit square: a key square the side fights for, or a weakness it aims at (or must cover). */
export interface Mark {
  square: string
  tone: 'key' | 'weak'
}

export type LessonStep =
  | {
      kind: 'puzzle'
      fen: string
      text: L10n
      /** the move that led here, kept lit on the board until the solver plays */
      before?: [string, string] | null
      /** UCI: solver move, scripted reply, solver move… (any mate counts on the last move) */
      moves: string[]
      /** other last moves that are just as good (endgames often have several), accepted too */
      also?: string[]
      /** the moves that actually followed in the game (UCI), played out after the teaching line lands */
      cont?: string[]
      /** the reason behind the move, shown once it is found — the point is never just the move */
      why?: L10n
      /** drawn once the move is found, to show the idea it serves */
      arrows?: Arrow[]
      marks?: Mark[]
    }
  | {
      kind: 'practice'
      fen: string
      text: L10n
      /** promote: done once the pawn queens where it cannot simply be taken back */
      goal: 'win' | 'draw' | 'promote'
      /** engine strength for the defending side */
      elo?: number
      /** draw goal: done after this many of the learner's moves if the engine sees no win any more */
      hold?: number
    }
  | {
      /** a position that explains one idea, drawn on the board: read it, then continue */
      kind: 'concept'
      fen: string
      text: L10n
      /** the move that led here, kept lit on the board */
      before?: [string, string] | null
      arrows?: Arrow[]
      marks?: Mark[]
    }
  | {
      /** a question about the WHY, answered by tapping one option; the reason is shown either way */
      kind: 'quiz'
      fen: string
      /** the move that led here, kept lit on the board */
      before?: [string, string] | null
      text: L10n
      options: L10n[]
      /** index into options */
      answer: number
      why: L10n
      arrows?: Arrow[]
      marks?: Mark[]
    }
  | {
      /**
       * Play a line by hand from its start — the system's setup from move one. The learner plays
       * every move of `side`, the other side answers by itself. Guided shows each move first
       * (arrow + reason); recall asks for it from memory. Misses go to the lesson's fix round.
       */
      kind: 'walk'
      /** the line's start position (usually the initial position: after('')) */
      fen: string
      /** the move that led here, kept lit on the board */
      before?: [string, string] | null
      text: L10n
      /** the whole line in SAN from fen, both sides' moves */
      line: string
      side: 'w' | 'b'
      mode: 'guided' | 'recall' | 'watch'
      /** why each of the learner's moves is played, keyed by its ply index in the line */
      notes?: Record<number, L10n>
      /** what the opponent is after with each of their moves — the line seen from their chair —
          keyed by the ply index of their move; shown the moment it lands */
      theirNotes?: Record<number, L10n>
    }

export interface Lesson {
  id: string
  category: 'basics' | 'checkmates' | 'tactics' | 'strategy' | 'endgames' | 'systems' | 'traps'
  title: L10n
  intro: L10n
  steps: LessonStep[]
  /** endgame pattern this lesson teaches — the completion screen hands off to its drill for spaced repetition */
  drill?: string
  /** systems: the opening system this lesson belongs to, and its level on that system's path */
  system?: string
  level?: number
  /** the side the board is shown from for concept and quiz steps — the side the system is played by */
  side?: 'w' | 'b'
}

export const LESSONS: Lesson[] = [...CORE_LESSONS, ...TRACK_LESSONS, ...SYSTEM_LESSONS]

/** the flat categories listed lesson by lesson; systems get their own section, a path of levels per system */
export const CATEGORIES: Lesson['category'][] = ['basics', 'checkmates', 'tactics', 'traps', 'strategy', 'endgames']

/** The masterclass teacher a lesson belongs to, if any: Tal's school and each masterclass series are single-teacher paths. */
export const teacherOfLesson = (id: string) =>
  id.startsWith('tal-school') ? 'tal' : (/^masterclass-(tal|kasparov|fischer|carlsen|hikaru|sindarov)-/.exec(id)?.[1] ?? null)

/** The lesson after this one on its own path: a masterclass lesson stays with its teacher (Tal's lessons continue with Tal, never the next teacher in the flat list). */
export function nextLessonAfter(lesson: Lesson): Lesson | undefined {
  const idx = LESSONS.indexOf(lesson)
  if (idx === -1) return undefined
  const teacher = teacherOfLesson(lesson.id)
  return teacher ? LESSONS.find((l, j) => j > idx && teacherOfLesson(l.id) === teacher) : LESSONS[idx + 1]
}
