import { describe, expect, it } from 'vitest'
import { botMood, userOutcome } from './result'

describe('userOutcome', () => {
  it('reads the result from the user side', () => {
    expect(userOutcome('1-0', 'w')).toBe('win')
    expect(userOutcome('1-0', 'b')).toBe('loss')
    expect(userOutcome('0-1', 'b')).toBe('win')
    expect(userOutcome('1/2-1/2', 'w')).toBe('draw')
  })
})

describe('botMood', () => {
  it('follows the result once the game is over', () => {
    expect(botMood({ result: '1-0' }, 'w', 5)).toBe('sad')
    expect(botMood({ result: '1-0' }, 'b', -5)).toBe('happy')
    expect(botMood({ result: '1/2-1/2' }, 'w', 5)).toBe('neutral')
  })

  it('follows the material edge during the game', () => {
    expect(botMood(null, 'w', 3)).toBe('happy')
    expect(botMood(null, 'w', -3)).toBe('sad')
    expect(botMood(null, 'w', 2)).toBe('neutral')
  })
})
