import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Shuffle } from '@phosphor-icons/react'
import { PieceIcon } from '../../board/PieceIcon'
import { Segmented } from '../../ui/kit'
import { useSettings } from '../../settings'
import { botName, type Bot } from './bots'
import { BotAvatar } from './BotAvatar'
import { STANDARD_BOTS, STANDARD_GROUPS } from './standardBots'

/** The look of a bot button: ringed when it is the picked one, tinted on hover otherwise. */
export const pickedClass = (picked: boolean) => (picked ? 'bg-raise-2 ring-2 ring-accent' : 'hover:bg-raise')

/** The bots by group, each with its portrait and rating: where a game picks its opponent. */
export function BotGrid({ selected, onSelect }: { selected: Bot; onSelect: (bot: Bot) => void }) {
  const { t } = useTranslation()
  const lang = useSettings((s) => s.lang)
  return STANDARD_GROUPS.map((g) => (
    <div key={g} className="mb-3">
      <h2 className="mb-1.5 px-1 text-[13px] font-bold text-fg-3">{t(`bots.group.${g}`)}</h2>
      <div className="grid grid-cols-5 gap-2 sm:grid-cols-6 lg:grid-cols-5">
        {STANDARD_BOTS.filter((b) => b.group === g).map((b) => (
          <button
            key={b.id}
            onClick={() => onSelect(b)}
            className={`flex flex-col items-center gap-1 rounded-lg p-1.5 transition-[background-color,transform] duration-150 active:scale-[0.97] ${pickedClass(
              b.id === selected.id,
            )}`}
            aria-pressed={b.id === selected.id}
          >
            <BotAvatar bot={b} size={48} />
            <span className="w-full truncate text-center text-[12px] font-semibold">{botName(b, lang)}</span>
            <span className="tabular -mt-1 text-[11px] text-fg-3">{b.elo}</span>
          </button>
        ))}
      </div>
    </div>
  ))
}

/** A bot as a full-width row: portrait, name and a second line. Lists of clones and challenges. */
export function BotRow({
  bot,
  selected,
  onSelect,
  name,
  detail,
  wrapName = false,
  tabularDetail = false,
}: {
  bot: Bot
  selected: Bot
  onSelect: (bot: Bot) => void
  name: ReactNode
  detail: ReactNode
  /** long names (challenges) wrap instead of being cut */
  wrapName?: boolean
  tabularDetail?: boolean
}) {
  const picked = bot.id === selected.id
  return (
    <button
      onClick={() => onSelect(bot)}
      className={`flex w-full items-center gap-3 rounded-lg p-2 text-left transition-[background-color,transform] duration-150 active:scale-[0.99] ${pickedClass(picked)}`}
      aria-pressed={picked}
    >
      <BotAvatar bot={bot} size={40} />
      <span className="min-w-0 flex-1">
        <span className={`block ${wrapName ? '' : 'truncate '}text-[14px] font-bold leading-tight`}>{name}</span>
        <span className={`${tabularDetail ? 'tabular ' : ''}block text-[12px] leading-snug text-fg-2`}>{detail}</span>
      </span>
    </button>
  )
}

export type ColorChoice = 'w' | 'r' | 'b'

/** White, random or black, as the kings of the piece set. */
export function ColorPicker({ value, onChange }: { value: ColorChoice; onChange: (c: ColorChoice) => void }) {
  const { t } = useTranslation()
  return (
    <Segmented
      label={t('play.color')}
      value={value}
      onChange={onChange}
      options={[
        { value: 'w', label: <PieceIcon piece="k" color="w" size={24} /> },
        { value: 'r', label: <Shuffle size={20} weight="bold" aria-label={t('common.random')} /> },
        { value: 'b', label: <PieceIcon piece="k" color="b" size={24} /> },
      ]}
    />
  )
}
