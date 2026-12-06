/**
 * The endgame pattern curriculum: one entry per trainable technique. A pattern is drilled, not a
 * position — `generate.ts` produces a fresh legal position for every card from these specs, and
 * Stockfish confirms it matches the promised verdict before it is served.
 *
 * Roles: the "attacker" is the side with the winning material. The user trains the attacker for
 * mate/promote goals and the defender for hold goals. `attackerFirst` says who moves.
 */

export type EndgameCategory = 'mate' | 'pawn' | 'rook' | 'minor' | 'queen'
export type EndgameGoal = 'mate' | 'promote' | 'hold'
/** win: the attacker must be winning; drawish: the attacker must not be winning (a hold is possible). */
export type Verdict = 'win' | 'drawish'

export type PieceLetter = 'q' | 'r' | 'b' | 'n' | 'p'

export interface EndgamePattern {
  id: string
  category: EndgameCategory
  /** pieces besides the two kings, by role */
  material: { attacker: PieceLetter[]; defender: PieceLetter[] }
  goal: EndgameGoal
  /** hold goals: how many of the defender's moves must survive without a loss in sight */
  hold?: number
  /** what the engine must confirm before the position is served */
  verdict: Verdict
  /** engine strength of the first card; each success level adds 150 elo */
  baseElo: number
  /** a long or subtle technique, marked so expectations are set */
  hard?: boolean
}

export const CATEGORY_ORDER: EndgameCategory[] = ['mate', 'pawn', 'rook', 'minor', 'queen']

/** elo added per success level on the ramp (capped by LEVEL_CAP in useEndgameDrill). */
export const ELO_STEP = 150

export const PATTERNS: EndgamePattern[] = [
  // checkmates
  { id: 'kqk', category: 'mate', material: { attacker: ['q'], defender: [] }, goal: 'mate', verdict: 'win', baseElo: 1320 },
  { id: 'krk', category: 'mate', material: { attacker: ['r'], defender: [] }, goal: 'mate', verdict: 'win', baseElo: 1320 },
  { id: 'two-rooks', category: 'mate', material: { attacker: ['r', 'r'], defender: [] }, goal: 'mate', verdict: 'win', baseElo: 1320 },
  { id: 'back-rank', category: 'mate', material: { attacker: ['r'], defender: ['p', 'p', 'p'] }, goal: 'mate', verdict: 'win', baseElo: 1320 },
  { id: 'kbbk', category: 'mate', material: { attacker: ['b', 'b'], defender: [] }, goal: 'mate', verdict: 'win', baseElo: 1400 },
  { id: 'kbnk', category: 'mate', material: { attacker: ['b', 'n'], defender: [] }, goal: 'mate', verdict: 'win', baseElo: 1400, hard: true },

  // pawn endgames
  { id: 'opposition', category: 'pawn', material: { attacker: ['p'], defender: [] }, goal: 'promote', verdict: 'win', baseElo: 1320 },
  { id: 'key-squares', category: 'pawn', material: { attacker: ['p'], defender: [] }, goal: 'promote', verdict: 'win', baseElo: 1320 },
  { id: 'triangulation', category: 'pawn', material: { attacker: ['p', 'p'], defender: ['p'] }, goal: 'promote', verdict: 'win', baseElo: 1500, hard: true },
  { id: 'square-rule', category: 'pawn', material: { attacker: ['p'], defender: [] }, goal: 'promote', verdict: 'win', baseElo: 1320 },
  { id: 'breakthrough', category: 'pawn', material: { attacker: ['p', 'p', 'p'], defender: ['p', 'p', 'p'] }, goal: 'promote', verdict: 'win', baseElo: 1500 },
  { id: 'outside-passer', category: 'pawn', material: { attacker: ['p', 'p'], defender: ['p', 'p'] }, goal: 'promote', verdict: 'win', baseElo: 1400 },

  // rook endgames
  { id: 'lucena', category: 'rook', material: { attacker: ['r', 'p'], defender: ['r'] }, goal: 'promote', verdict: 'win', baseElo: 1500 },
  { id: 'philidor', category: 'rook', material: { attacker: ['r', 'p'], defender: ['r'] }, goal: 'hold', hold: 10, verdict: 'drawish', baseElo: 1500 },
  { id: 'vancura', category: 'rook', material: { attacker: ['r', 'p'], defender: ['r'] }, goal: 'hold', hold: 10, verdict: 'drawish', baseElo: 1500 },
  { id: 'cutoff', category: 'rook', material: { attacker: ['r', 'p'], defender: ['r'] }, goal: 'promote', verdict: 'win', baseElo: 1400 },
  { id: 'bridge', category: 'rook', material: { attacker: ['r', 'p', 'p'], defender: ['r'] }, goal: 'promote', verdict: 'win', baseElo: 1500 },

  // minor pieces and queen
  { id: 'wrong-bishop', category: 'minor', material: { attacker: ['b', 'p'], defender: [] }, goal: 'hold', hold: 8, verdict: 'drawish', baseElo: 1400 },
  { id: 'opposite-bishops', category: 'minor', material: { attacker: ['b', 'p', 'p'], defender: ['b'] }, goal: 'hold', hold: 10, verdict: 'drawish', baseElo: 1500, hard: true },
  { id: 'q-vs-pawn', category: 'queen', material: { attacker: ['q'], defender: ['p'] }, goal: 'mate', verdict: 'win', baseElo: 1400 },
  { id: 'q-vs-rook', category: 'queen', material: { attacker: ['q'], defender: ['r'] }, goal: 'mate', verdict: 'win', baseElo: 1500, hard: true },
]

export const PATTERN_BY_ID = new Map(PATTERNS.map((p) => [p.id, p]))

/** The side the user trains: the attacker, except when the lesson is to hold the draw. */
export function userRole(pattern: EndgamePattern): 'attacker' | 'defender' {
  return pattern.goal === 'hold' ? 'defender' : 'attacker'
}
