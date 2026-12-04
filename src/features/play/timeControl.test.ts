import { describe, expect, it } from 'vitest'
import { TIME_CONTROLS, timeControl } from './timeControl'

describe('timeControl', () => {
  it('finds presets', () => {
    expect(timeControl('3+2')).toMatchObject({ base: 180, inc: 2 })
  })
  it('parses custom clocks and clamps them', () => {
    expect(timeControl('7+3')).toMatchObject({ id: '7+3', base: 420, inc: 3, label: '7 + 3' })
    expect(timeControl('999+99')).toMatchObject({ base: 180 * 60, inc: 60 })
  })
  it('writes every clock as minutes + increment', () => {
    for (const c of TIME_CONTROLS.filter((x) => x.base > 0)) expect(c.label).toBe(`${c.base / 60} + ${c.inc}`)
    expect(timeControl('5+0').label).toBe('5 + 0')
  })
  it('falls back to no clock', () => {
    expect(timeControl('nonsense').base).toBe(0)
    expect(timeControl(null).base).toBe(0)
  })
})
