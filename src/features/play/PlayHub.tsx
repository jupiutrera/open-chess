import { useMemo, useState, type ReactNode } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useLiveQuery } from 'dexie-react-hooks'
import { Chess } from 'chess.js'
import { Users, PuzzlePiece, Timer, SlidersHorizontal, UsersThree, Ranking, SquaresFour } from '@phosphor-icons/react'
import { botName, resolveBot, type Bot } from './bots'
import { BotGrid, BotRow, ColorPicker, type ColorChoice } from './BotGrid'
import { CHALLENGE_BOTS, DEFAULT_BOT, STANDARD_BOTS } from './standardBots'
import { CHALLENGES, challengeClock } from './challenges'
import { clearLiveGame, loadLiveGame } from './liveGame'
import { useDiscardSaved, useReplaceSaved } from './ReplaceSaved'
import { SavedGameCard } from './SavedGameCard'
import { botGameUrl, resumeUrl } from './resume'
import { SetupLayout } from './SetupLayout'
import { TimeControlPicker } from './TimeControlPicker'
import { timeControl } from './timeControl'
import { BotAvatar } from './BotAvatar'
import { PLAY_TABS, readPlaySetup, rememberPlaySetup, type PlayTab } from './playSetup'
import { EmptyState, PageHeader, Panel, Segmented, Sheet } from '../../ui/kit'
import { useUrlState } from '../../ui/useUrlState'
import { AssistToggles } from './AssistToggles'
import { Board } from '../../board/Board'
import { db } from '../../db/db'
import { useSettings } from '../../settings'
import { localize } from '../../i18n/content'
import { START_FEN } from '../../chess/util'
import { customStartFen } from './startPosition'
import { useWide } from './game/useWide'
import { cloneBot } from '../clone/clone'
import { rivalBot } from '../league/league'
import { addOutcome, emptyWdl, gameOutcome, wdlGames } from '../profile/gameFilter'

/** The user's results against one bot. */
function useBotRecord(botId: string) {
  return useLiveQuery(async () => {
    const games = await db.games.where('source').equals('bot').toArray()
    const r = emptyWdl()
    for (const g of games) {
      // a variant game against the same bot is another game: its results are on the variant's own setup screen
      const outcome = g.deleted || g.variant || g.botId !== botId ? null : gameOutcome(g)
      if (outcome) addOutcome(r, outcome)
    }
    return r
  }, [botId])
}

/** The bot a saved game is against; clones come from the list already loaded. */
function savedBot(id: string, clones: Bot[]): Bot | undefined {
  const ref = resolveBot(id)
  if (!ref) return undefined
  if (ref.kind === 'builtin') return ref.bot
  if (ref.kind === 'clone') return clones.find((b) => b.id === id)
  return rivalBot(ref.rival)
}

/** A small picture of the start position, on phones only (wide screens show the big board beside the panel). */
function Thumbnail({ children }: { children: ReactNode }) {
  return (
    <div className="pointer-events-none w-24 shrink-0 lg:hidden" aria-hidden inert>
      {children}
    </div>
  )
}

export default function PlayHub() {
  const { t } = useTranslation()
  const lang = useSettings((s) => s.lang)
  const nav = useNavigate()
  const [params, setParams] = useSearchParams()
  // "play this position" from analysis links here with ?fen=
  const fenParam = params.get('fen')
  const startFen = useMemo(() => customStartFen(fenParam), [fenParam])
  // the tab lives in the URL (?tab=challenges / ?tab=clones), so a reload or a shared link opens the same one
  const [tab, setTab] = useUrlState<PlayTab>('tab', 'bots', PLAY_TABS)
  const cloneRows = useLiveQuery(() => db.clones.orderBy('createdAt').reverse().toArray(), [])
  const cloneBots = useMemo(() => (cloneRows ?? []).map((c) => cloneBot(c, t('clone.bio', { name: c.name, count: c.games }))), [cloneRows, t])
  // the last bot, colour and clock come back on the next visit; each tab keeps its own pick
  const [memory] = useState(readPlaySetup)
  // a game that ends with "New game" or "Abort" comes back here with its bot and clock in the URL
  const [picks, setPicks] = useState(() => {
    const bot = params.get('bot')
    return bot ? { ...memory.picks, [tab]: bot } : memory.picks
  })
  const selected = useMemo(() => {
    if (tab === 'challenges') return CHALLENGE_BOTS.find((b) => b.id === picks.challenges) ?? CHALLENGE_BOTS[0]
    // clones load after the first render: the first one stands in until then
    if (tab === 'clones') return cloneBots.find((b) => b.id === picks.clones) ?? cloneBots[0] ?? DEFAULT_BOT
    return STANDARD_BOTS.find((b) => b.id === picks.bots) ?? DEFAULT_BOT
  }, [tab, picks, cloneBots])
  const select = (bot: Bot) => {
    const next = { ...picks, [tab]: bot.id }
    setPicks(next)
    rememberPlaySetup({ picks: next })
  }
  // from a given position the user takes the side to move by default
  const [color, setColor] = useState<ColorChoice>(() => (startFen ? new Chess(startFen).turn() : memory.color))
  const pickColor = (c: ColorChoice) => {
    setColor(c)
    rememberPlaySetup({ color: c })
  }
  const [tc, setTc] = useState(() => {
    const fromUrl = params.get('tc')
    return fromUrl && /^(none|\d+\+\d+)$/.test(fromUrl) ? fromUrl : memory.tc
  })
  const pickClock = (id: string) => {
    setTc(id)
    rememberPlaySetup({ tc: id })
  }
  const [timeOpen, setTimeOpen] = useState(false)
  const [assistOpen, setAssistOpen] = useState(false)
  const record = useBotRecord(selected.id)
  const [live, setLive] = useState(() => loadLiveGame('bot'))
  const liveBot = live?.botId ? savedBot(live.botId, cloneBots) : undefined
  const hasSaved = !!(live && liveBot)
  // a challenge may fix the start position and the user's side
  const rules = selected.challenge ? CHALLENGES[selected.challenge] : undefined
  const side = rules?.userColor ?? color
  // the start position: a challenge's own, a custom one from the URL or the usual one
  const startPosition = rules?.startFen ?? startFen ?? START_FEN
  const preview = <Board fen={startPosition} orientation={side === 'b' ? 'b' : 'w'} />
  // the thumbnail is the phone's stand-in for the big board: one board on the page, not a hidden second one
  const wide = useWide()
  // a challenge that needs a clock gets one when none was picked
  const clockTc = challengeClock(selected.challenge, tc) ?? tc
  const timeLabel = clockTc === 'none' ? t('play.noTime') : timeControl(clockTc).label
  const helps = Object.values(useSettings((s) => s.assist)).filter(Boolean).length

  const { guard, sheet: replaceSheet } = useReplaceSaved()
  const { confirmDiscard, sheet: discardSheet } = useDiscardSaved()
  // a saved rated league game: leaving it unfinished counts as a loss on the next League visit
  const savedIsLeague = !!live?.botId && resolveBot(live.botId)?.kind === 'rival'
  const discardSaved = () => {
    if (!liveBot) return
    const name = botName(liveBot, lang)
    confirmDiscard(t(savedIsLeague ? 'league.discardSaved' : 'play.discardSaved', { name }), () => {
      clearLiveGame('bot')
      setLive(null)
    })
  }
  const begin = () => {
    clearLiveGame('bot')
    nav(botGameUrl(selected.id, { color: side, tc: clockTc, fen: startFen }))
  }
  // a new game replaces the saved one even against the same bot (that one is continued from its card): always ask
  const start = () => (hasSaved ? guard(selected.id, begin, { sameBot: true }) : begin())

  const modes = [
    { to: '/league', icon: Ranking, label: t('league.title') },
    { to: '/variants', icon: SquaresFour, label: t('variants.title') },
    { to: '/play/local', icon: Users, label: t('play.local') },
  ]

  return (
    <SetupLayout
      header={
        // the other places to play keep their names on phones too: beside the title, scrolling sideways when they
        // don't fit (a row of their own would push Play below the fold on small phones)
        <div className="flex shrink-0 items-center">
          <PageHeader title={t('play.title')} />
          <div className="flex min-w-0 flex-1 gap-2 overflow-x-auto overscroll-x-contain pb-3 pr-4 pt-4 [scrollbar-width:none] lg:justify-end lg:pr-6 lg:pt-6">
            {modes.map(({ to, icon: Icon, label }) => (
              <Link key={to} to={to} className="btn shrink-0 px-3 text-ui">
                <Icon size={18} weight="bold" className="shrink-0" /> {label}
              </Link>
            ))}
          </div>
        </div>
      }
      notices={
        <>
          {fenParam && (
            <div className="shrink-0 px-4 pb-3 lg:px-6">
              <Panel className="flex flex-wrap items-center gap-3 p-3">
                {/* phones have no room for the big board: a start position that isn't the usual one shows small, as in the variants */}
                {!wide && startPosition !== START_FEN && <Thumbnail>{preview}</Thumbnail>}
                <PuzzlePiece size={22} weight="bold" className="shrink-0 text-fg-3" />
                <div className="min-w-0 flex-1 text-ui font-semibold">{startFen ? t('play.customStart') : t('play.invalidStart')}</div>
                {startFen && (
                  <button
                    className="btn"
                    onClick={() =>
                      setParams(
                        (p) => {
                          p.delete('fen')
                          return p
                        },
                        { replace: true },
                      )
                    }
                  >
                    {t('play.standardStart')}
                  </button>
                )}
              </Panel>
            </div>
          )}
          {!wide && !fenParam && rules?.startFen && startPosition !== START_FEN && (
            <div className="shrink-0 px-4 pb-3 lg:hidden">
              <Panel className="flex items-center gap-3 p-3">
                <Thumbnail>{preview}</Thumbnail>
                {/* the rule itself is the detail of the row below: here only what the picture is */}
                <p className="min-w-0 flex-1 text-ui font-semibold">{t('play.challengeStart')}</p>
              </Panel>
            </div>
          )}
          {live && liveBot && (
            <div className="shrink-0 px-4 pb-3 lg:px-6">
              <SavedGameCard
                avatar={<BotAvatar bot={liveBot} size={40} />}
                title={t('play.inProgress', { name: botName(liveBot, lang) })}
                plies={live.sans.length}
                tc={live.tc}
                onContinue={() => nav(resumeUrl(liveBot.id, live))}
                onDiscard={discardSaved}
              />
            </div>
          )}
        </>
      }
      bot={selected}
      preview={preview}
      // a challenge's rule is the detail of its row in the list just below: it is not repeated here
      about={selected.challenge ? undefined : localize(selected.bio, lang, `bots.${selected.id}.bio`)}
      extra={record && wdlGames(record) > 0 && <p className="tabular mt-1 text-sm text-fg-3">{t('play.record', record)}</p>}
      tabs={
        <Segmented
          value={tab}
          onChange={setTab}
          options={[
            { value: 'bots', label: t('play.botsTab') },
            { value: 'challenges', label: t('bots.group.challenge') },
            { value: 'clones', label: t('bots.group.clone') },
          ]}
        />
      }
      list={
        tab === 'bots' ? (
          <BotGrid selected={selected} onSelect={select} />
        ) : tab === 'clones' ? (
          <div className="space-y-1">
            {cloneBots.length === 0 && cloneRows && (
              <EmptyState icon={<UsersThree size={28} weight="bold" />} text={t('clone.emptyHub')}>
                <Link to="/clones" className="btn btn-primary">
                  <UsersThree size={20} weight="bold" /> {t('clone.create')}
                </Link>
              </EmptyState>
            )}
            {cloneBots.map((b) => (
              <BotRow
                key={b.id}
                bot={b}
                selected={selected}
                onSelect={select}
                name={b.name}
                detail={
                  <>
                    {b.elo} · {t('clone.games', { count: b.clone!.games })}
                  </>
                }
                tabularDetail
              />
            ))}
            {cloneBots.length > 0 && (
              <Link to="/clones" className="btn mt-2 w-full">
                <UsersThree size={20} weight="bold" /> {t('clone.manage')}
              </Link>
            )}
          </div>
        ) : (
          // challenge names are long and the rule is the point: a list, never truncated
          <div className="space-y-1">
            {CHALLENGE_BOTS.map((b) => (
              <BotRow
                key={b.id}
                bot={b}
                selected={selected}
                onSelect={select}
                name={botName(b, lang)}
                detail={localize(b.bio, lang, `bots.${b.id}.bio`)}
                wrapName
              />
            ))}
          </div>
        )
      }
      footer={
        // colour on its own row; the clock and the helps are buttons with their value that open sheets; Play alone below
        <>
          <ColorPicker value={side} onChange={pickColor} fixed={rules?.userColor} />
          <div className="grid grid-cols-2 gap-2">
            <button className="btn min-w-0 px-3" onClick={() => setTimeOpen(true)} aria-haspopup="dialog" aria-label={`${t('play.time')}: ${timeLabel}`}>
              <Timer size={20} weight="bold" className="shrink-0 text-fg-3" />
              <span className="tabular truncate">{timeLabel}</span>
            </button>
            <button className="btn min-w-0 px-3" onClick={() => setAssistOpen(true)} aria-haspopup="dialog">
              <SlidersHorizontal size={20} weight="bold" className="shrink-0 text-fg-3" />
              <span className="tabular truncate">{helps ? t('play.assistCount', { n: helps }) : t('play.assist')}</span>
            </button>
          </div>
          {/* with a saved game, Continue is the one primary action: a new game is the second choice */}
          <button
            className={`btn btn-lg w-full ${hasSaved ? '' : 'btn-primary'}`}
            onClick={start}
            disabled={tab === 'clones' && !selected.clone}
          >
            {t('play.play')}
          </button>
        </>
      }
    >
      <Sheet open={timeOpen} onClose={() => setTimeOpen(false)} title={t('play.time')}>
        <TimeControlPicker
          value={clockTc}
          onChange={pickClock}
          onPreset={() => setTimeOpen(false)}
          noClockReason={rules?.clock ? t('play.needsClock', { name: botName(selected, lang) }) : undefined}
        />
        <button className="btn mt-4 w-full" onClick={() => setTimeOpen(false)}>
          {t('common.close')}
        </button>
      </Sheet>
      <Sheet open={assistOpen} onClose={() => setAssistOpen(false)} title={t('play.assist')}>
        <AssistToggles />
        <button className="btn mt-4 w-full" onClick={() => setAssistOpen(false)}>
          {t('common.close')}
        </button>
      </Sheet>
      {replaceSheet}
      {discardSheet}
    </SetupLayout>
  )
}
