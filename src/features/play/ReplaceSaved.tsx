import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLiveQuery } from 'dexie-react-hooks'
import { ConfirmSheet } from '../../ui/kit'
import { db } from '../../db/db'
import { useSettings } from '../../settings'
import { botName, resolveBot } from './bots'
import { loadLiveGame, type LiveGame } from './liveGame'
import { rivalBot } from '../league/league'
import { refocusIfLost } from './game/useGameEnd'

/** The "you have an unfinished game" question, shared by every way of starting a bot game. */
export function ReplaceSavedSheet({
  open,
  name,
  league,
  onCancel,
  onConfirm,
}: {
  open: boolean
  name: string
  /** the saved game is a rated league game, which would count as a loss */
  league: boolean
  onCancel: () => void
  onConfirm: () => void
}) {
  const { t } = useTranslation()
  return (
    <ConfirmSheet
      open={open}
      title={t('play.newGame')}
      body={t(league ? 'league.replaceSaved' : 'play.replaceSaved', { name })}
      confirmLabel={t('play.discard')}
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  )
}

/**
 * Guards a screen that starts a game against `botId`: a saved game against another bot is
 * only replaced after asking. Continuing a saved game against the same bot is the caller's
 * business (it links to the resume URL instead of calling `guard`).
 */
export function useReplaceSaved() {
  const lang = useSettings((s) => s.lang)
  const [pending, setPending] = useState<{ live: LiveGame; go: () => void } | null>(null)
  const live = pending?.live
  const ref = live?.botId ? resolveBot(live.botId) : null
  const cloneId = ref?.kind === 'clone' ? ref.cloneId : null
  const clone = useLiveQuery(async () => (cloneId ? await db.clones.get(cloneId) : undefined), [cloneId])
  const name = clone?.name ?? (ref?.kind === 'rival' ? rivalBot(ref.rival).name : ref?.kind === 'builtin' ? botName(ref.bot, lang) : '')

  /** Runs `go` at once when nothing would be lost; otherwise asks and runs it on confirm. */
  const guard = (botId: string, go: () => void, { sameBot = false }: { sameBot?: boolean } = {}) => {
    const saved = loadLiveGame('bot')
    // sameBot: starting over also discards a saved game against this same bot
    if (saved?.botId && (sameBot || saved.botId !== botId)) setPending({ live: saved, go })
    else go()
  }
  const sheet = (
    <ReplaceSavedSheet
      open={!!pending}
      name={name}
      league={ref?.kind === 'rival'}
      onCancel={() => setPending(null)}
      onConfirm={() => {
        const go = pending?.go
        setPending(null)
        go?.()
      }}
    />
  )
  return { guard, sheet }
}

/**
 * The question before a saved game is deleted from its card: the game can't be brought back, so it is always
 * asked first, in the same words wherever the card is. `body` says what is lost (a league game counts as a loss).
 */
export function useDiscardSaved() {
  const { t } = useTranslation()
  // the request stays after the answer so the sheet keeps its text while it closes
  const [ask, setAsk] = useState<{ body: string; go: () => void; open: boolean } | null>(null)
  const close = () => setAsk((a) => a && { ...a, open: false })
  const sheet = (
    <ConfirmSheet
      open={!!ask?.open}
      title={t('play.discardTitle')}
      body={ask?.body ?? ''}
      confirmLabel={t('play.discard')}
      onConfirm={() => {
        const go = ask?.go
        close()
        go?.()
        // the card and the button that asked are gone: focus lands on the page heading unless the screen put it elsewhere
        refocusIfLost()
      }}
      onCancel={close}
    />
  )
  return { confirmDiscard: (body: string, go: () => void) => setAsk({ body, go, open: true }), sheet }
}
