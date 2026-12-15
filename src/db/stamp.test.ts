import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { pushFrom } from '../sync/cursor'

let data: Map<string, string>

beforeEach(() => {
  data = new Map()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  })
  vi.resetModules()
})

afterEach(() => vi.unstubAllGlobals())

/** The module as a fresh page load sees it: only what storage kept. */
const load = () => import('./stamp')

describe('stamp', () => {
  it('follows the clock while it moves forward', async () => {
    const { stamp } = await load()
    expect(stamp(1000)).toBe(1000)
    expect(stamp(5000)).toBe(5000)
  })

  it('never goes back when the clock does, nor repeats in one millisecond', async () => {
    const { stamp } = await load()
    expect(stamp(10_000)).toBe(10_000)
    expect(stamp(10_000)).toBe(10_001)
    // the clock set back an hour
    expect(stamp(10_000 - 3_600_000)).toBe(10_002)
  })

  it('carries on after a reload, and across tabs, from storage', async () => {
    const first = await load()
    first.stamp(50_000)
    vi.resetModules()
    const second = await load()
    expect(second.stamp(1_000)).toBe(50_001)
  })

  it('moves past a time this device already used', async () => {
    const { observeStamp, stamp } = await load()
    observeStamp(80_000)
    expect(stamp(1_000)).toBe(80_001)
    // an older time changes nothing
    observeStamp(10)
    expect(stamp(1_000)).toBe(80_002)
    observeStamp(Number.NaN)
    expect(stamp(1_000)).toBe(80_003)
  })

  it('ignores a stored value it cannot read', async () => {
    data.set('oc-last-stamp', 'garbage')
    const { stamp } = await load()
    expect(stamp(1_000)).toBe(1_000)
  })

  it('stays monotonic within a page when storage is blocked', async () => {
    vi.stubGlobal('localStorage', undefined)
    const { stamp } = await load()
    expect(stamp(2_000)).toBe(2_000)
    expect(stamp(1_000)).toBe(2_001)
  })
})

describe('a clock that was once set ahead', () => {
  const now = 1_000_000_000
  const day = 24 * 3_600_000

  it('does not keep stamping the future once it is fixed', async () => {
    const { stamp } = await load()
    // a moment in a year that hasn't come
    stamp(now + 365 * day)
    expect(stamp(now)).toBe(now)
  })

  it('ignores a stored stamp, or a cursor, too far ahead to be believed', async () => {
    data.set('oc-last-stamp', String(now + 2 * day))
    const { observeStamp, stamp } = await load()
    observeStamp(now + 3 * day, now)
    expect(stamp(now)).toBe(now)
  })

  it('still keeps going forward for a clock set back by less than a day', async () => {
    const { stamp } = await load()
    stamp(now)
    expect(stamp(now - day + 60_000)).toBe(now + 1)
  })
})

describe('sync after the clock went back', () => {
  it('pushes everything only once, not on every sync while the clock catches up', async () => {
    const { latestStamp, stamp } = await load()
    const ten = 1_000_000_000
    // a push at 10:00 saves its cursor; the clock goes back an hour
    let cursor = stamp(ten)
    const behind = ten - 3_600_000
    // the next syncs run while the clock is still behind the cursor
    for (let i = 1; i <= 3; i++) {
      expect(pushFrom(cursor, latestStamp(behind + i))).toBeGreaterThan(0)
      cursor = stamp(behind + i)
    }
  })

  it('pushes everything once when no stamp covers the cursor, as after an update from an older version', async () => {
    const { latestStamp, observeStamp, stamp } = await load()
    const ten = 1_000_000_000
    const behind = ten - 3_600_000
    // the cursor an older version saved from its clock; this device has no stamps yet
    expect(pushFrom(ten, latestStamp(behind))).toBe(0)
    // as doSync does: observe the old cursor, then save a fresh stamp as the new one
    observeStamp(ten, behind)
    const cursor = stamp(behind)
    expect(cursor).toBe(ten + 1)
    // the next sync, with the clock still behind, is back to the overlap window
    expect(pushFrom(cursor, latestStamp(behind + 60_000))).toBe(cursor - 5000)
  })

  it('takes a burst of stamps ahead of the clock as covered', async () => {
    const { latestStamp, stamp } = await load()
    let cursor = 0
    for (let i = 0; i < 500; i++) cursor = stamp(5_000_000)
    expect(cursor).toBe(5_000_499)
    expect(pushFrom(cursor, latestStamp(5_000_010))).toBeGreaterThan(0)
  })

  it('pushes an edit made while the clock was behind, and the server keeps it', async () => {
    const { observeStamp, stamp } = await load()
    // 10:00: a push sends the rating row and stores its cursor
    const tenOClock = 36_000_000
    const pushed = stamp(tenOClock)
    const cursor = tenOClock
    // the clock goes back to 9:00 and a puzzle is solved at 9:05
    const edit = stamp(tenOClock - 3_600_000 + 300_000)
    // the server takes a row only if it is newer than its copy (migration 0003)
    expect(edit).toBeGreaterThan(pushed)
    // the next push, even once the clock is past 10:00 again, still reaches the edit
    observeStamp(cursor)
    expect(edit).toBeGreaterThan(pushFrom(cursor, stamp(tenOClock + 1_800_000)))
  })

  it('stamps past the cursor even when the stamp record was lost', async () => {
    const { observeStamp, stamp } = await load()
    // only the stamp record is gone (the push cursor is still there): the sync observes the cursor first
    observeStamp(36_000_000)
    expect(stamp(30_000_000)).toBeGreaterThan(36_000_000)
  })
})
