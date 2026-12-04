import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Side } from '../../../chess/types'
import { toast } from '../../../ui/kit'

export interface BotTurnOptions {
  /** the live position; a new one is a new turn */
  position: string
  /** the bot's side: a new one (a rematch with colours swapped) is a new turn too */
  side: Side
  /** whether the bot has to move now; read when the turn starts */
  toMove: () => boolean
  /** whether the game ended meanwhile; read before playing the answer */
  isOver: () => boolean
  /** the bot's move in UCI; null when its search was superseded. `alive` turns false once the turn is abandoned. */
  think: (alive: () => boolean) => Promise<string | null>
  /** plays the bot's answer */
  onMove: (uci: string) => void
  /** how long the bot takes over a move, against the usual pause */
  tempo?: number
  /** the bot's time left (ms) when on a clock: it never pauses longer than a sixtieth of it */
  clockLeft?: () => number | undefined
}

/** A hint or a draw offer supersedes a search now and then; this many empty answers in a row is a stuck engine. */
const MAX_EMPTY_ANSWERS = 5

/**
 * The bot's turn, whatever the rules: thinks, waits a human-looking moment, plays. A search that
 * was cut short thinks again; a failed engine is tried once more on its own, then the user retries.
 */
export function useBotTurn(options: BotTurnOptions) {
  const { t } = useTranslation()
  const [thinking, setThinking] = useState(false)
  const [failed, setFailed] = useState(false)
  // bumped to think again: after a search was cut short, or when the user retries
  const [attempt, setAttempt] = useState(0)
  // the position already retried after a failure
  const retriedAt = useRef<string | null>(null)
  // searches in a row that came back without a move
  const emptyAnswers = useRef(0)
  const latest = useRef(options)
  latest.current = options
  const { position, side } = options

  useEffect(() => {
    const o = latest.current
    if (!o.toMove()) return
    let cancelled = false
    setFailed(false)
    setThinking(true)
    const started = performance.now()
    const left = o.clockLeft?.()
    o.think(() => !cancelled)
      .then(async (uci) => {
        const minThink = Math.min((350 + Math.random() * 500) * (o.tempo ?? 1), left !== undefined ? left / 60 : Infinity)
        const wait = Math.max(0, minThink - (performance.now() - started))
        await new Promise((r) => setTimeout(r, wait))
        if (cancelled) return
        // also when the game ended meanwhile: thinking pauses the assist engine
        setThinking(false)
        if (latest.current.isOver()) return
        if (!uci) {
          // the search was superseded (e.g. by a hint or a draw offer): think again, but an engine that keeps
          // answering nothing is a failure, not a superseded search
          if (++emptyAnswers.current < MAX_EMPTY_ANSWERS) {
            setAttempt((n) => n + 1)
            return
          }
          toast(t('play.botFailed'), 'error')
          setFailed(true)
          return
        }
        emptyAnswers.current = 0
        latest.current.onMove(uci)
      })
      .catch(() => {
        if (cancelled) return
        setThinking(false)
        // a crashed engine is replaced on the next search: try once more on our own, then let the user retry
        if (retriedAt.current !== position) {
          retriedAt.current = position
          setAttempt((n) => n + 1)
          return
        }
        toast(t('play.botFailed'), 'error')
        setFailed(true)
      })
    return () => {
      cancelled = true
      setThinking(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [position, side, attempt])

  /** Thinks again on the same position: the user's retry after a failure. */
  const retry = useCallback(() => {
    emptyAnswers.current = 0
    setAttempt((n) => n + 1)
  }, [])
  /** Takes the failure notice down (a takeback leaves the failed position). */
  const dismiss = useCallback(() => setFailed(false), [])
  /** A new game: the automatic retry is available again. */
  const reset = useCallback(() => {
    retriedAt.current = null
    emptyAnswers.current = 0
    setFailed(false)
  }, [])

  return { thinking, failed, retry, dismiss, reset }
}
