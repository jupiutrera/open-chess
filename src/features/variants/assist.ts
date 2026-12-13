import type { AssistSettings } from '../../settings'

/** The helps Fairy-Stockfish can't give in a variant (no threats, no lines): hidden on the setup and in the game. */
export const VARIANT_NO_ASSIST: (keyof AssistSettings)[] = ['threats', 'engine']
