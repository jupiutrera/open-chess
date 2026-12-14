import { useMemo, type ReactNode } from 'react'
import { visionField, sqIndex } from '../chess/vision'

/**
 * The hot-zone overlay: a translucent heat wash over the board squares,
 * hottest first, with optional heat numbers. Sits above the chessground
 * layer but takes no pointer events, so dragging and tapping still work.
 */
export function VisionLayer({ fen, orientation, numbers }: { fen: string; orientation: 'w' | 'b'; numbers: boolean }) {
  const field = useMemo(() => visionField(fen), [fen])
  if (!field || field.max <= 0) return null
  const cells: ReactNode[] = []
  for (let r = 0; r < 8; r++) {
    const rank = orientation === 'w' ? 8 - r : r + 1
    for (let c = 0; c < 8; c++) {
      const file = orientation === 'w' ? c : 7 - c
      const sq = 'abcdefgh'[file] + rank
      const h = field.heat[sqIndex(sq)]
      const t = h / field.max
      cells.push(
        <div
          key={sq}
          className="relative"
          style={t > 0.02 ? { backgroundColor: `hsla(${48 - 48 * t}, 100%, ${56 - 8 * t}%, ${0.12 + 0.8 * t})` } : undefined}
        >
          {numbers && h >= 0.5 && (
            <span className="absolute right-0.5 bottom-0.5 text-[10px] leading-none font-extrabold text-white" style={{ textShadow: '0 1px 2px rgba(0,0,0,.8)' }}>
              {Math.round(h)}
            </span>
          )}
        </div>,
      )
    }
  }
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-10 grid grid-cols-8" style={{ gridTemplateRows: 'repeat(8, minmax(0, 1fr))' }}>
      {cells}
    </div>
  )
}
