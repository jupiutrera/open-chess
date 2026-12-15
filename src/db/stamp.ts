import { readText, writeText } from '../storage'

/**
 * The `updatedAt` of every synced write. Sync is last-write-wins on these times, and both the push cursor and
 * the server compare them, so they must never go back on this device even when the clock does (a manual change,
 * a bad sync of the clock). A write stamped behind the cursor would never be pushed, and one stamped behind
 * the server's copy would be ignored there. Kept in storage so reloads and other tabs carry on from it.
 */
const KEY = 'oc-last-stamp'
/**
 * How far ahead of the clock a past stamp is still trusted. A clock set wrong into the future for a moment
 * must not stamp every later write ahead for good (it would beat newer edits on other devices), so anything
 * further ahead is taken as such a mistake and ignored. The cost: a clock set back by more than this is no
 * longer covered, and stamps follow it as they did before stamps were kept.
 */
export const MAX_AHEAD_MS = 24 * 3_600_000
let last = 0

function stored(): number {
  const t = Number(readText(KEY))
  return Number.isFinite(t) ? t : 0
}

/** The last stamp still believable at `now`, 0 when none is. */
function floor(now: number): number {
  const t = Math.max(last, stored())
  return t <= now + MAX_AHEAD_MS ? t : 0
}

/**
 * The latest time this device has stamped or would stamp now: the clock, or the last stamp still believed
 * when the clock is behind it. The push cursor is compared with this, not with the clock, since stamps run
 * ahead of a clock that went back (or of a burst of writes in one millisecond).
 */
export function latestStamp(now = Date.now()): number {
  return Math.max(now, floor(now))
}

/** A time for a write: the clock, or just after the last stamp when the clock is behind it. */
export function stamp(now = Date.now()): number {
  const t = Math.max(now, floor(now) + 1)
  last = t
  writeText(KEY, String(t))
  return t
}

/** Moves the next stamps past `t`, a time this device already used, such as its push cursor. */
export function observeStamp(t: number, now = Date.now()) {
  if (!Number.isFinite(t) || t > now + MAX_AHEAD_MS || t <= floor(now)) return
  last = t
  writeText(KEY, String(t))
}
