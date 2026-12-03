import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Users } from '@phosphor-icons/react'
import { Panel } from '../../ui/kit'
import { useSettings } from '../../settings'
import { botName } from '../play/bots'
import { BotAvatar } from '../play/BotAvatar'
import { clearLiveGame, loadLiveGame, type LiveGame } from '../play/liveGame'
import { variantById } from './catalog'
import { variantResumeUrl } from './links'
import { rivalById } from './rival'

/** The variant game in progress, if any, and a way to drop it. */
export function useVariantLive() {
  const [live, setLive] = useState(() => {
    const g = loadLiveGame('variant')
    // a variant that left the catalog can't be continued
    return g && variantById(g.variantId) ? g : null
  })
  const discard = () => {
    clearLiveGame('variant')
    setLive(null)
  }
  return { live, discard }
}

/** "Gardner in progress against Lola": continue the saved variant game or discard it, as on Play. */
export function VariantResumeCard({ live, onDiscard }: { live: LiveGame; onDiscard: () => void }) {
  const { t } = useTranslation()
  const nav = useNavigate()
  const lang = useSettings((s) => s.lang)
  const variant = t(`variants.v.${live.variantId}.name`)
  const bot = live.twoPlayers ? null : rivalById(live.botId)
  return (
    <Panel className="flex flex-wrap items-center gap-3 p-3">
      {bot ? (
        <BotAvatar bot={bot} size={40} />
      ) : (
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-raise text-fg-2" aria-hidden>
          <Users size={22} weight="bold" />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <div className="font-bold">{bot ? t('variants.inProgress', { variant, name: botName(bot, lang) }) : t('variants.inProgressLocal', { variant })}</div>
        <div className="tabular text-sm text-fg-3">{t('play.movesPlayed', { count: Math.ceil((live.moves?.length ?? 0) / 2) })}</div>
      </div>
      <button className="btn" onClick={onDiscard}>
        {t('play.discard')}
      </button>
      <button className="btn btn-primary" onClick={() => nav(variantResumeUrl(live))}>
        {t('play.continue')}
      </button>
    </Panel>
  )
}
