import { describe, expect, it } from 'vitest'
import { NO_OVERLAY, overlayReducer, overlayView, type Variation } from './overlay'

const best: Variation = { fen: '8/8/8/8/8/8/8/8 w - - 0 1', lastMove: ['e2', 'e4'], quality: 'best' }

describe('review overlay', () => {
  it('picks a line, steps it and closes it when picked again', () => {
    const picked = overlayReducer(NO_OVERLAY, { type: 'pick', index: 1 })
    expect(overlayView(picked)).toEqual({ variation: null, retry: null, lineArrow: 1, lineStep: 0 })
    const stepped = overlayReducer(picked, { type: 'step', step: 2 })
    expect(overlayView(stepped).lineStep).toBe(2)
    expect(overlayReducer(overlayReducer(stepped, { type: 'pick', index: 0 }), { type: 'step', step: 0 })).toEqual({ kind: 'line', index: 0, step: 0 })
    expect(overlayReducer(stepped, { type: 'pick', index: 1 })).toBe(NO_OVERLAY)
  })

  it('replaces any mode with the best move or a retry, and clears them all', () => {
    const line = overlayReducer(NO_OVERLAY, { type: 'pick', index: 0 })
    const shown = overlayReducer(line, { type: 'best', variation: best })
    expect(overlayView(shown)).toEqual({ variation: best, retry: null, lineArrow: null, lineStep: 0 })
    const retry = overlayReducer(shown, { type: 'retry', phase: 'waiting' })
    expect(overlayView(retry)).toEqual({ variation: null, retry: 'waiting', lineArrow: null, lineStep: 0 })
    expect(overlayView(overlayReducer(retry, { type: 'retry', phase: 'right', variation: best })).variation).toBe(best)
    expect(overlayReducer(retry, { type: 'clear' })).toBe(NO_OVERLAY)
  })

  it('ignores a step with no line picked', () => {
    expect(overlayReducer(NO_OVERLAY, { type: 'step', step: 1 })).toBe(NO_OVERLAY)
  })
})
