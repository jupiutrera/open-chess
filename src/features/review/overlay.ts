import type { Quality } from './classify'

/** A position shown on the board in place of the game's: the best move, or a retry attempt. */
export interface Variation {
  fen: string
  lastMove: [string, string]
  quality?: Quality
}

/** A retry: waiting for a move, checking the one played with the engine, and its verdict. */
export type RetryPhase = 'waiting' | 'checking' | 'wrong' | 'right'

/** What the board shows over the viewed move. One at a time, so switching mode is one action. */
export type Overlay =
  | { kind: 'none' }
  | { kind: 'variation'; variation: Variation }
  | { kind: 'retry'; phase: RetryPhase; variation: Variation | null }
  /** an engine line picked: its next move is drawn, `step` of its moves are played out */
  | { kind: 'line'; index: number; step: number }

export type OverlayAction =
  | { type: 'clear' }
  | { type: 'best'; variation: Variation }
  | { type: 'retry'; phase: RetryPhase; variation?: Variation }
  /** picking the picked line again closes it */
  | { type: 'pick'; index: number }
  | { type: 'step'; step: number }

export const NO_OVERLAY: Overlay = { kind: 'none' }

export function overlayReducer(state: Overlay, action: OverlayAction): Overlay {
  switch (action.type) {
    case 'clear':
      return state.kind === 'none' ? state : NO_OVERLAY
    case 'best':
      return { kind: 'variation', variation: action.variation }
    case 'retry':
      return { kind: 'retry', phase: action.phase, variation: action.variation ?? null }
    case 'pick':
      return state.kind === 'line' && state.index === action.index ? NO_OVERLAY : { kind: 'line', index: action.index, step: 0 }
    case 'step':
      return state.kind === 'line' ? { ...state, step: action.step } : state
  }
}

/** The overlay as the screen reads it. */
export function overlayView(o: Overlay): { variation: Variation | null; retry: RetryPhase | null; lineArrow: number | null; lineStep: number } {
  return {
    variation: o.kind === 'variation' || o.kind === 'retry' ? o.variation : null,
    retry: o.kind === 'retry' ? o.phase : null,
    lineArrow: o.kind === 'line' ? o.index : null,
    lineStep: o.kind === 'line' ? o.step : 0,
  }
}
