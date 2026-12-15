/**
 * Rows stamped this long before the last push are sent again. A row can be stamped before a push starts
 * but committed after it read the table (or in the push's own millisecond); without the overlap it would
 * stay behind the cursor for good. Re-sent rows cost nothing on the server: it ignores a row that isn't
 * newer than the one it holds (migration 0003).
 */
export const PUSH_OVERLAP_MS = 5000

/**
 * The `updatedAt` above which local rows are pushed; `now` is the clock. A cursor ahead of it means the clock
 * went back: rows stamped by the clock while it was behind (stamps that didn't yet keep from going back, or a
 * jump past `MAX_AHEAD_MS` in src/db/stamp.ts) would sit below the cursor, so everything is pushed once.
 */
export function pushFrom(lastPush: number, now: number): number {
  if (!Number.isFinite(lastPush) || lastPush <= 0 || now < lastPush) return 0
  return lastPush - PUSH_OVERLAP_MS
}
