import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Users } from '@phosphor-icons/react'
import { Panel } from '../../ui/kit'
import { timeControl } from './timeControl'

/** The unfinished game of a mode: who it is against, how far it got and its clock. Continue is the one primary action. */
export function SavedGameCard({
  avatar,
  title,
  plies,
  tc,
  onContinue,
  onDiscard,
}: {
  avatar: ReactNode
  title: string
  /** half-moves played; shown as full moves */
  plies: number
  /** the clock the game was started with */
  tc: string
  onContinue: () => void
  /** leave it out where the game can't be dropped from here (a rated league game) */
  onDiscard?: () => void
}) {
  const { t } = useTranslation()
  // a save without a readable clock (an older build) was played without one
  const clock = timeControl(tc)
  return (
    <Panel className="flex flex-wrap items-center gap-3 p-3">
      {avatar}
      <div className="min-w-48 flex-1">
        <div className="font-bold">{title}</div>
        <div className="tabular text-sm text-fg-3">
          {t('play.movesPlayed', { count: Math.ceil(plies / 2) })} · {clock.id === 'none' ? t('play.noTime') : clock.label}
        </div>
      </div>
      <div className="flex gap-2">
        {onDiscard && (
          <button className="btn" onClick={onDiscard} aria-haspopup="dialog">
            {t('play.discard')}
          </button>
        )}
        <button className="btn btn-primary" onClick={onContinue}>
          {t('play.continue')}
        </button>
      </div>
    </Panel>
  )
}

/** The avatar of a saved game between two people at one screen. */
export function PeopleAvatar() {
  return (
    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-raise text-fg-2" aria-hidden>
      <Users size={22} weight="bold" />
    </span>
  )
}
