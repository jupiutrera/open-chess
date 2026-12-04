import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { play, type SoundKind } from '../../../chess/sounds'
import type { GameResult } from '../../../chess/types'
import { focusPageHeading, toast } from '../../../ui/kit'
import { clearLiveGame, type LiveGame } from '../liveGame'

/**
 * Once a closing sheet has finished (its exit transition is 150 ms), moves focus to `target` (the page h1 by
 * default) if it was lost: the control that opened the sheet may have gone with what the sheet confirmed.
 */
export function refocusIfLost(target?: () => HTMLElement | null | undefined) {
  return setTimeout(() => {
    const active = document.activeElement
    if (active && active !== document.body && active.isConnected && !active.closest('dialog:not([open])')) return
    const el = target?.()
    if (el) el.focus({ preventScroll: true })
    else focusPageHeading()
  }, 200)
}

export interface GameEndOptions<E extends { result: GameResult }> {
  /** the sound of this end */
  sound: (e: E) => SoundKind
  /** runs once, first: stop the clock, the bot's last line, a rated result */
  onEnd?: (e: E) => void
  /** stores the finished game; anything not stored stays resumable */
  save?: (e: E) => Promise<{ id: string }>
  /** the saved-game slot to clear once the game is stored */
  liveKind?: LiveGame['kind']
  /** after saving, while it is still this game; `id` is null when the save failed */
  onSaved?: (id: string | null) => Promise<unknown> | void
  /** how long the board shows the final position before the dialog opens (ms) */
  dialogDelay: number
}

/**
 * The end of a game, whatever its rules: it ends once, sounds, gets saved and opens the result
 * dialog. `reset` starts the next game; a save still running for the previous one is then ignored.
 */
export function useGameEnd<E extends { result: GameResult }>(options: GameEndOptions<E>) {
  const { t } = useTranslation()
  const [end, setEnd] = useState<E | null>(null)
  const [dialog, setDialog] = useState(false)
  const [savedId, setSavedId] = useState<string | null>(null)
  // read by effects and handlers that run before the state above re-renders
  const endRef = useRef<E | null>(null)
  // bumped on every new game, so a save still running for the previous game can't attach its id to this one
  const token = useRef(0)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const refocus = useRef<ReturnType<typeof setTimeout>>(undefined)
  const latest = useRef(options)
  latest.current = options

  const finish = useCallback(
    async (e: E) => {
      if (endRef.current) return
      endRef.current = e
      const o = latest.current
      o.onEnd?.(e)
      setEnd(e)
      play(o.sound(e))
      // the control that ended it (Resign in a closing sheet, Abort) is gone with the end: the game's h1 takes focus.
      // After the sheet's exit transition, which returns focus first when it can.
      clearTimeout(refocus.current)
      refocus.current = refocusIfLost()
      if (o.save) {
        const game = token.current
        const row = await o.save(e).catch(() => null)
        if (game !== token.current) return
        if (row) {
          if (o.liveKind) clearLiveGame(o.liveKind)
          setSavedId(row.id)
        } else toast(t('play.saveFailed'), 'error')
        await o.onSaved?.(row?.id ?? null)
        // a rematch while the rating change was being written: this end's dialog must not open on the new game
        if (game !== token.current) return
      }
      timer.current = setTimeout(() => setDialog(true), o.dialogDelay)
    },
    [t],
  )

  const reset = useCallback(() => {
    token.current++
    clearTimeout(timer.current)
    clearTimeout(refocus.current)
    endRef.current = null
    setEnd(null)
    setDialog(false)
    setSavedId(null)
  }, [])

  useEffect(
    () => () => {
      clearTimeout(timer.current)
      clearTimeout(refocus.current)
    },
    [],
  )

  return { end, endRef, finish, savedId, dialog, setDialog, reset }
}
