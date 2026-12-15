import { readText, writeText } from '../storage'

/**
 * The `updatedAt` of every synced write. Sync is last-write-wins on these times, and both the push cursor and
 * the server compare them, so they must never go back on this device even when the clock does (a manual change,
 * a bad sync of the clock). A write stamped behind the cursor would never be pushed, and one stamped behind
 * the server's copy would be ignored there. Kept in storage so reloads and other tabs carry on from it.
 */
const KEY = 'oc-last-stamp'
let last = 0

function stored(): number {
  const t = Number(readText(KEY))
  return Number.isFinite(t) ? t : 0
}

/** A time for a write: the clock, or just after the last stamp when the clock is behind it. */
export function stamp(now = Date.now()): number {
  last = Math.max(last, stored())
  const t = Math.max(now, last + 1)
  last = t
  writeText(KEY, String(t))
  return t
}

/** Moves the next stamps past `t`, a time this device already used, such as its push cursor. */
export function observeStamp(t: number) {
  if (!Number.isFinite(t)) return
  last = Math.max(last, stored())
  if (t <= last) return
  last = t
  writeText(KEY, String(t))
}
