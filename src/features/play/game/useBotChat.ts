import { useCallback, useRef, useState } from 'react'
import type { Lang } from '../../../settings'
import { botLine, type ChatEvent } from '../botChat'
import type { Bot } from '../bots'

/** What the bot last said; `key` changes with every line so the bubble replays. */
export interface BotChat {
  text: string
  key: number
}

/** The move the bot reacts to: SAN, whether it was the bot's, and the letter of what it took. */
export interface ChatMove {
  san: string
  byBot: boolean
  captured?: string
}

/** Plies the bot keeps quiet after speaking, so it doesn't talk on every move. */
const QUIET_PLIES = 3

/** The bot's lines during a game: greetings and results on demand, and reactions to moves. */
export function useBotChat(bot: Bot, lang: Lang) {
  const [chat, setChat] = useState<BotChat | null>(null)
  const lastPly = useRef(-10)

  /** Says a line for `event`. */
  const speak = useCallback((event: ChatEvent) => setChat({ text: botLine(bot, event, lang), key: Date.now() }), [bot, lang])

  /** Says a line for `event` with probability `chance` (the dice are rolled even at 1). */
  const say = useCallback(
    (event: ChatEvent, chance = 1) => {
      if (Math.random() > chance) return
      speak(event)
    },
    [speak],
  )

  /** Maybe comments on the move that made `ply`: its check or capture, or the piece it lost. */
  const react = useCallback(
    (m: ChatMove, ply: number) => {
      if (ply - lastPly.current < QUIET_PLIES) return
      let spoke = false
      const line = (e: ChatEvent, chance: number) => {
        if (spoke || Math.random() > chance) return
        say(e)
        spoke = true
      }
      if (m.byBot && m.san.includes('+')) line('check', 0.35)
      if (m.byBot && m.captured) line('capture', m.captured === 'p' ? 0.15 : 0.5)
      if (!m.byBot && m.captured && m.captured !== 'p') line('lostPiece', 0.55)
      if (spoke) lastPly.current = ply
    },
    [say],
  )

  /** Maybe says `event` at `ply`; the quiet spell starts there either way. */
  const remark = useCallback(
    (event: ChatEvent, chance: number, ply: number) => {
      say(event, chance)
      lastPly.current = ply
    },
    [say],
  )

  /** A new game: the next move may be commented on at once. */
  const reset = useCallback(() => {
    lastPly.current = -10
  }, [])

  return { chat, speak, say, react, remark, reset }
}
