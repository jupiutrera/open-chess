import { describe, expect, it } from 'vitest'
import { queuePaused } from './analysisQueue'

describe('queuePaused', () => {
  it('pauses on every engine-using screen', () => {
    for (const h of ['#/play', '#/play/bot/x', '#/league', '#/puzzles', '#/lessons/x', '#/endgames/train/kqk', '#/openings/trainer/w', '#/review/abc', '#/analysis', '#/variants', '#/training']) {
      expect(queuePaused(h), h).toBe(true)
    }
  })

  it('runs on idle screens', () => {
    for (const h of ['#/', '#/games', '#/import', '#/endgames', '#/openings', '#/settings', '#/goals', '#/clones', '#/profile']) {
      expect(queuePaused(h), h).toBe(false)
    }
  })

  it('never confuses a hub prefix with a nested train route', () => {
    expect(queuePaused('#/endgames')).toBe(false)
    expect(queuePaused('#/endgames/train/lucena')).toBe(true)
  })
})
