/**
 * Rows stamped this long before the last push are sent again. A row can be stamped before a push starts
 * but committed after it read the table (or in the push's own millisecond); without the overlap it would
 * stay behind the cursor for good. Re-sent rows cost nothing on the server: it ignores a row that isn't
 * newer than the one it holds (migration 0003).
 */
export const PUSH_OVERLAP_MS = 5000

/**
 * The `updatedAt` above which local rows are pushed; `now` is the latest stamp (`latestStamp` in
 * src/db/stamp.ts), never below the clock. A cursor ahead of it means rows were stamped by a clock behind the
 * cursor that stamps no longer cover (an older version, a lost stamp record, a jump back past `MAX_AHEAD_MS`):
 * they would sit below the cursor, so everything is pushed once. The cursor saved next is then a fresh
 * stamp, so this does not repeat.
 */
export function pushFrom(lastPush: number, now: number): number {
  if (!Number.isFinite(lastPush) || lastPush <= 0 || now < lastPush) return 0
  return lastPush - PUSH_OVERLAP_MS
}
