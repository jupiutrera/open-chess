import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useLiveQuery } from 'dexie-react-hooks'
import { Chess } from 'chess.js'
import { Users, PuzzlePiece, Timer, SlidersHorizontal, UsersThree, Ranking, SquaresFour } from '@phosphor-icons/react'
import { botName, resolveBot, type Bot } from './bots'
import { BotGrid, BotRow, ColorPicker } from './BotGrid'
import { CHALLENGE_BOTS, DEFAULT_BOT } from './standardBots'
import { CHALLENGES, challengeClock } from './challenges'
import { clearLiveGame, loadLiveGame } from './liveGame'
import { useReplaceSaved } from './ReplaceSaved'
import { botGameUrl, resumeUrl } from './resume'
import { SetupLayout } from './SetupLayout'
import { TimeControlPicker } from './TimeControlPicker'
import { timeControl } from './timeControl'
import { BotAvatar } from './BotAvatar'
import { PageHeader, Panel, Segmented, Sheet } from '../../ui/kit'
import { AssistToggles } from './AssistToggles'
import { Board } from '../../board/Board'
import { db } from '../../db/db'
import { useSettings } from '../../settings'
import { localize } from '../../i18n/content'
import { START_FEN } from '../../chess/util'
import { customStartFen } from './startPosition'
import { cloneBot } from '../clone/clone'
import { rivalBot } from '../league/league'
import { addOutcome, emptyWdl, gameOutcome, wdlGames } from '../profile/gameFilter'

type Tab = 'bots' | 'challenges' | 'clones'
const TABS: Tab[] = ['bots', 'challenges', 'clones']

/** The user's results against one bot. */
function useBotRecord(botId: string) {
  return useLiveQuery(async () => {
    const games = await db.games.where('source').equals('bot').toArray()
    const r = emptyWdl()
    for (const g of games) {
      const outcome = g.deleted || g.botId !== botId ? null : gameOutcome(g)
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

export default function PlayHub() {
  const { t } = useTranslation()
  const lang = useSettings((s) => s.lang)
  const nav = useNavigate()
  const [params, setParams] = useSearchParams()
  // "play this position" from analysis links here with ?fen=
  const fenParam = params.get('fen')
  const startFen = useMemo(() => customStartFen(fenParam), [fenParam])
  // challenges and clones get their own tabs (?tab=challenges / ?tab=clones link straight to them)
  const [tab, setTab] = useState<Tab>(() => TABS.find((x) => x === params.get('tab')) ?? 'bots')
  const cloneRows = useLiveQuery(() => db.clones.orderBy('createdAt').reverse().toArray(), [])
  const cloneBots = useMemo(() => (cloneRows ?? []).map((c) => cloneBot(c, t('clone.bio', { name: c.name, count: c.games }))), [cloneRows, t])
  const [selected, setSelected] = useState<Bot>(() => (tab === 'challenges' ? CHALLENGE_BOTS[0] : DEFAULT_BOT))
  const pickTab = (next: Tab) => {
    setTab(next)
    const fits = next === 'challenges' ? !!selected.challenge : next === 'clones' ? !!selected.clone : !selected.challenge && !selected.clone
    if (fits) return
    if (next === 'challenges') setSelected(CHALLENGE_BOTS[0])
    else if (next === 'bots') setSelected(DEFAULT_BOT)
    else if (cloneBots[0]) setSelected(cloneBots[0])
  }
  // clones load after the first render: pick one once they are there
  useEffect(() => {
    if (tab === 'clones' && !selected.clone && cloneBots[0]) setSelected(cloneBots[0])
  }, [tab, selected, cloneBots])
  // from a given position the user takes the side to move by default
  const [color, setColor] = useState<'w' | 'b' | 'r'>(() => (startFen ? new Chess(startFen).turn() : 'w'))
  const [tc, setTc] = useState('none')
  const [timeOpen, setTimeOpen] = useState(false)
  const [assistOpen, setAssistOpen] = useState(false)
  const record = useBotRecord(selected.id)
  const [live, setLive] = useState(() => loadLiveGame('bot'))
  const liveBot = live?.botId ? savedBot(live.botId, cloneBots) : undefined
  // a challenge may fix the start position and the user's side
  const rules = selected.challenge ? CHALLENGES[selected.challenge] : undefined
  const side = rules?.userColor ?? color
  // a challenge that needs a clock gets one when none was picked
  const clockTc = challengeClock(selected.challenge, tc) ?? tc
  const timeLabel = clockTc === 'none' ? t('play.noTime') : timeControl(clockTc).label
  const helps = Object.values(useSettings((s) => s.assist)).filter(Boolean).length

  const { guard, sheet: replaceSheet } = useReplaceSaved()
  const begin = () => {
    clearLiveGame('bot')
    nav(botGameUrl(selected.id, { color: side, tc: clockTc, fen: startFen }))
  }
  // a new game replaces the saved one even against the same bot (that one is continued from its card): always ask
  const start = () => (live && liveBot ? guard(selected.id, begin, { sameBot: true }) : begin())

  return (
    <SetupLayout
      header={
        <PageHeader
          title={t('play.title')}
          right={
            // three entries don't fit a phone next to the title: there they are icons with their name as the label
            <div className="flex gap-2">
              <Link to="/league" className="btn min-h-9 px-3 text-[14px]" aria-label={t('league.title')} title={t('league.title')}>
                <Ranking size={18} weight="bold" /> <span className="max-sm:hidden">{t('league.title')}</span>
              </Link>
              <Link to="/variants" className="btn min-h-9 px-3 text-[14px]" aria-label={t('variants.title')} title={t('variants.title')}>
                <SquaresFour size={18} weight="bold" /> <span className="max-sm:hidden">{t('variants.title')}</span>
              </Link>
              <Link to="/play/local" className="btn min-h-9 px-3 text-[14px]" aria-label={t('play.local')} title={t('play.local')}>
                <Users size={18} weight="bold" /> <span className="max-sm:hidden">{t('play.local')}</span>
              </Link>
            </div>
          }
        />
      }
      notices={
        <>
          {fenParam && (
            <div className="shrink-0 px-4 pb-3 lg:px-6">
              <Panel className="flex flex-wrap items-center gap-3 p-3">
                <PuzzlePiece size={22} weight="bold" className="shrink-0 text-fg-3" />
                <div className="min-w-0 flex-1 text-[14px] font-semibold">{startFen ? t('play.customStart') : t('play.invalidStart')}</div>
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
          {live && liveBot && (
            <div className="shrink-0 px-4 pb-3 lg:px-6">
              <Panel className="flex flex-wrap items-center gap-3 p-3">
                <BotAvatar bot={liveBot} size={40} />
                <div className="min-w-0 flex-1">
                  <div className="font-bold">{t('play.inProgress', { name: botName(liveBot, lang) })}</div>
                  <div className="tabular text-[13px] text-fg-3">{t('play.movesPlayed', { count: Math.ceil(live.sans.length / 2) })}</div>
                </div>
                <button
                  className="btn"
                  onClick={() => {
                    clearLiveGame('bot')
                    setLive(null)
                  }}
                >
                  {t('play.discard')}
                </button>
                <button className="btn btn-primary" onClick={() => nav(resumeUrl(liveBot.id, live))}>
                  {t('play.continue')}
                </button>
              </Panel>
            </div>
          )}
        </>
      }
      bot={selected}
      preview={<Board fen={rules?.startFen ?? startFen ?? START_FEN} orientation={side === 'b' ? 'b' : 'w'} />}
      tagline={selected.challenge && t('bots.group.challenge')}
      about={localize(selected.bio, lang, `bots.${selected.id}.bio`)}
      extra={record && wdlGames(record) > 0 && <p className="tabular mt-1 text-[13px] text-fg-3">{t('play.record', record)}</p>}
      tabs={
        <Segmented
          value={tab}
          onChange={pickTab}
          options={[
            { value: 'bots', label: t('play.botsTab') },
            { value: 'challenges', label: t('bots.group.challenge') },
            { value: 'clones', label: t('bots.group.clone') },
          ]}
        />
      }
      list={
        tab === 'bots' ? (
          <BotGrid selected={selected} onSelect={setSelected} />
        ) : tab === 'clones' ? (
          <div className="space-y-1">
            {cloneBots.length === 0 && cloneRows && <p className="p-1 text-[14px] text-fg-2">{t('clone.emptyHub')}</p>}
            {cloneBots.map((b) => (
              <BotRow
                key={b.id}
                bot={b}
                selected={selected}
                onSelect={setSelected}
                name={b.name}
                detail={
                  <>
                    {b.elo} · {t('clone.games', { count: b.clone!.games })}
                  </>
                }
                tabularDetail
              />
            ))}
            <Link to="/clones" className="btn mt-2 w-full">
              <UsersThree size={20} weight="bold" /> {t(cloneBots.length ? 'clone.manage' : 'clone.create')}
            </Link>
          </div>
        ) : (
          // challenge names are long and the rule is the point: a list, never truncated
          <div className="space-y-1">
            {CHALLENGE_BOTS.map((b) => (
              <BotRow
                key={b.id}
                bot={b}
                selected={selected}
                onSelect={setSelected}
                name={botName(b, lang)}
                detail={localize(b.bio, lang, `bots.${b.id}.bio`)}
                wrapName
              />
            ))}
          </div>
        )
      }
      footer={
        // colour, clock and helps stay one row each; the clock and helps open in sheets
        <>
          <div className="grid grid-cols-2 gap-2">
            <ColorPicker value={side} onChange={(c) => !rules?.userColor && setColor(c)} />
            <button className="btn min-w-0 px-3" onClick={() => setTimeOpen(true)} aria-haspopup="dialog" aria-label={`${t('play.time')}: ${timeLabel}`}>
              <Timer size={20} weight="bold" className="shrink-0 text-fg-3" />
              <span className="tabular truncate">{timeLabel}</span>
            </button>
          </div>
          <div className="flex gap-2">
            <button className="btn btn-primary btn-lg min-w-0 flex-1" onClick={start} disabled={tab === 'clones' && !selected.clone}>
              {t('play.play')}
            </button>
            <button
              className="btn btn-lg btn-icon relative w-14"
              onClick={() => setAssistOpen(true)}
              aria-haspopup="dialog"
              aria-label={helps ? `${t('play.assist')} (${helps})` : t('play.assist')}
            >
              <SlidersHorizontal size={24} weight="bold" />
              {/* the helps hide in a sheet now: show at a glance how many are on */}
              {helps > 0 && (
                <span className="tabular absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[11px] font-bold text-white">
                  {helps}
                </span>
              )}
            </button>
          </div>
        </>
      }
    >
      <Sheet open={timeOpen} onClose={() => setTimeOpen(false)} title={t('play.time')}>
        <TimeControlPicker value={tc} onChange={setTc} onPreset={() => setTimeOpen(false)} />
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
    </SetupLayout>
  )
}
