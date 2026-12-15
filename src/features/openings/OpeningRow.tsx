import { useEffect, useState } from 'react'
import { latestOpening, type Opening } from '../../chess/openings'

/** The latest named position of a line up to move `ply`; stale lookups are dropped. */
export function useOpeningAt(fens: readonly string[], ply: number): Opening | undefined {
  const [opening, setOpening] = useState<Opening | undefined>()
  useEffect(() => {
    let alive = true
    void latestOpening(fens.slice(0, ply + 1)).then((o) => alive && setOpening(o))
    return () => {
      alive = false
    }
  }, [fens, ply])
  return opening
}

/** The opening a line has reached, as a row over the move list: the same in Analysis and in a game's review. */
export function OpeningRow({ opening }: { opening: Opening | undefined }) {
  if (!opening) return null
  return (
    <div className="truncate border-b border-line px-4 py-2 text-sm text-fg-2">
      <span className="tabular font-bold text-fg-3">{opening.eco}</span> {opening.name}
    </div>
  )
}
