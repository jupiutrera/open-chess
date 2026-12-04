import { useMemo, type ReactNode } from 'react'
import { Panel } from '../../ui/kit'
import { useSettings } from '../../settings'
import { botName, type Bot } from './bots'
import { BotAvatar } from './BotAvatar'
import { botLine } from './botChat'

/**
 * The screen before a game, shared by Play and the variants: on wide screens the start position under
 * the chosen bot's greeting, and a panel with that bot, the list to pick from and the start controls.
 */
export function SetupLayout({
  header,
  notices,
  bot,
  preview,
  tagline,
  about,
  extra,
  tabs,
  list,
  footer,
  children,
}: {
  header: ReactNode
  /** banners between the header and the setup */
  notices?: ReactNode
  bot: Bot
  /** the start position, shown on wide screens only */
  preview: ReactNode
  /** a short secondary line under the bot's name */
  tagline?: ReactNode
  /** the text under the name, cut to three lines; left out when the list already shows it */
  about?: ReactNode
  /** a line below that text */
  extra?: ReactNode
  /** a switch above the list */
  tabs?: ReactNode
  list: ReactNode
  footer: ReactNode
  /** sheets and other overlays */
  children?: ReactNode
}) {
  const lang = useSettings((s) => s.lang)
  const greeting = useMemo(() => botLine(bot, 'greet', lang), [bot, lang])
  return (
    // the page fills the screen: the bot list scrolls on its own so the play button never leaves it
    <div className="mx-auto flex h-full max-w-6xl flex-col">
      {header}
      {notices}
      <div className="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)] gap-5 px-4 pb-4 lg:grid-cols-[minmax(0,1fr)_380px] lg:px-6 lg:pb-6">
        <div className="hidden lg:block">
          <div className="mx-auto max-w-[min(100%,calc(100dvh-160px))]">
            <div className="mb-2 flex h-12 items-center gap-2.5">
              <BotAvatar bot={bot} size={40} />
              <div className="relative min-w-0 flex-1">
                <span className="font-bold">
                  {botName(bot, lang)} <span className="tabular font-normal text-fg-3">{bot.elo}</span>
                </span>
                <div key={bot.id} className="speech">
                  <span>{greeting}</span>
                </div>
              </div>
            </div>
            {preview}
          </div>
        </div>

        <Panel className="flex min-h-0 flex-col overflow-hidden">
          <div className="flex shrink-0 items-center gap-3 border-b border-line p-3 lg:gap-4 lg:p-4">
            <BotAvatar bot={bot} size={56} />
            <div className="min-w-0">
              <div className="text-lg font-extrabold lg:text-xl">
                {botName(bot, lang)} <span className="tabular font-semibold text-fg-3">{bot.elo}</span>
              </div>
              {tagline && <div className="text-sm text-fg-2">{tagline}</div>}
              {about && <p className="line-clamp-3 text-ui leading-snug text-fg-2">{about}</p>}
              {extra}
            </div>
          </div>

          {tabs && <div className="shrink-0 border-b border-line p-2 lg:p-3">{tabs}</div>}
          {/* contained: reaching the end of the list doesn't scroll or bounce the page behind it */}
          <div className="min-h-[132px] flex-1 overflow-y-auto overscroll-contain p-3">{list}</div>

          <div className="shrink-0 space-y-3 border-t border-line p-3 lg:p-4">{footer}</div>
        </Panel>
      </div>
      {children}
    </div>
  )
}
