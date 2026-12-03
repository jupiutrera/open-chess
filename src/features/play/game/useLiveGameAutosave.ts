import { useCallback, useEffect, useRef } from 'react'
import { clearLiveGame, saveLiveGame, type LiveGame } from '../liveGame'

export interface LiveGameAutosaveOptions {
  /** the live position: the game is saved after every move */
  position: string
  /** nothing to save now (the game ended, was aborted or hasn't started) */
  skip: () => boolean
  /** the game to save; null while no move has been played */
  snapshot: () => Omit<LiveGame, 'savedAt'> | null
  /** runs as the screen is left, after the last save */
  onLeave?: () => void
}

/**
 * Keeps the game in progress resumable: saved after every move and when the page is hidden or
 * left (clock times included). `forget` starts a new game, whose empty board must not clear a save.
 */
export function useLiveGameAutosave(kind: LiveGame['kind'], options: LiveGameAutosaveOptions) {
  const latest = useRef(options)
  latest.current = options
  const hadMoves = useRef(false)

  const persist = useRef(() => {})
  persist.current = () => {
    const o = latest.current
    if (o.skip()) return
    const g = o.snapshot()
    // taken back to the start: the old saved position mustn't stay resumable
    if (!g) {
      if (hadMoves.current) clearLiveGame(kind)
      return
    }
    hadMoves.current = true
    saveLiveGame(g)
  }

  const { position } = options
  useEffect(() => persist.current(), [position])
  useEffect(() => {
    const save = () => persist.current()
    window.addEventListener('pagehide', save)
    document.addEventListener('visibilitychange', save)
    return () => {
      window.removeEventListener('pagehide', save)
      document.removeEventListener('visibilitychange', save)
      save()
      latest.current.onLeave?.()
    }
  }, [])

  const forget = useCallback(() => {
    hadMoves.current = false
  }, [])
  return { forget }
}
