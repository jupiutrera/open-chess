import type { GameResult, Side } from '../../../chess/types'
import type { Mood } from '../BotAvatar'

export type Outcome = 'win' | 'draw' | 'loss'

/** A finished game's result as the user lived it. */
export function userOutcome(result: GameResult, userColor: Side): Outcome {
  if (result === '1/2-1/2') return 'draw'
  return (result === '1-0') === (userColor === 'w') ? 'win' : 'loss'
}

/**
 * The bot's face: once the game is over, the result seen from its side; until then, its material
 * edge, happy or sad from three pawns either way.
 */
export function botMood(end: { result: GameResult } | null, userColor: Side, botEdge: number): Mood {
  if (end) {
    const outcome = userOutcome(end.result, userColor)
    return outcome === 'draw' ? 'neutral' : outcome === 'win' ? 'sad' : 'happy'
  }
  return botEdge >= 3 ? 'happy' : botEdge <= -3 ? 'sad' : 'neutral'
}
