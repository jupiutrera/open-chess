import type { Lesson } from '../lessonData'
import { CHECKMATE_PATTERNS } from './checkmate-patterns'
import { ENDGAME_LESSONS } from './endgames'
import { ENDGAME_STRUCTURES } from './endgame-structures'
import { ENDGAME_THEORY } from './endgame-theory'
import { MIDDLEGAME_IMBALANCES } from './middlegame-imbalances'
import { MIDDLEGAME_PRACTICAL } from './middlegame-practical'
import { STRATEGY_LESSONS } from './strategy'
import { TACTICS_LESSONS } from './tactics'
import { TRAPS_CLASSICS } from './traps-classics'
import { TRAPS_D4 } from './traps-d4'
import { TRAPS_DEFENCES } from './traps-defences'
import { TRAPS_OPEN } from './traps-open'
import { TAL_SCHOOL } from './tal-school'
import { TAL_SMYSLOV_1959 } from './tal-school'
import { MASTERCLASSES } from './masterclasses'
import { MASTERCLASS_MORE } from './masterclass-more'

/**
 * Lessons distilled from books and video courses that are not opening systems: strategy
 * (imbalances, structures, plans), tactics (patterns and how to calculate them) and endgames.
 * Each track is one file exporting Lesson[] in the flat categories; register it here.
 */
export const TRACK_LESSONS: Lesson[] = [...CHECKMATE_PATTERNS, ...ENDGAME_LESSONS, ...ENDGAME_STRUCTURES, ...ENDGAME_THEORY, ...MIDDLEGAME_IMBALANCES, ...MIDDLEGAME_PRACTICAL, ...STRATEGY_LESSONS, ...TACTICS_LESSONS, ...TRAPS_CLASSICS, ...TRAPS_D4, ...TRAPS_DEFENCES, ...TRAPS_OPEN, ...TAL_SCHOOL, ...MASTERCLASSES, ...MASTERCLASS_MORE, ...TAL_SMYSLOV_1959]
