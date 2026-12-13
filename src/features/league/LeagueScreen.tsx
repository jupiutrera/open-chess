import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowsClockwise, CaretRight, Info, ShieldCheck } from '@phosphor-icons/react'
import { PageHeader, Panel, Segmented, Skeleton, SkeletonRows, toast } from '../../ui/kit'
import { RatingChart } from '../profile/RatingChart'
import { BotAvatar } from '../play/BotAvatar'
import { clearLiveGame, loadLiveGame, type LiveGame } from '../play/liveGame'
import { useReplaceSaved } from '../play/ReplaceSaved'
import { SavedGameCard } from '../play/SavedGameCard'
import { botGameUrl, resumeUrl } from '../play/resume'
import { timeControl } from '../play/timeControl'
import {
  LEAGUE_CLOCKS,
  START_LEVELS,
  findRival,
  gamesUntilSettled,
  isProvisional,
  leagueClock,
  meetAgain,
  newLeague,
  parseRivalId,
  proposedRival,
  recentRivals,
  record,
  rivalBot,
  rivalId,
  rivalProfile,
  settlePending,
  withRival,
  type LeagueGame,
  type LeagueState,
  type Rival,
} from './league'
import { saveLeague, updateLeague, useLeague } from './store'

export default function League() {
  const { t } = useTranslation()
  const league = useLeague()

  // a rated game left unfinished elsewhere counts as lost, once, on arrival
  const settled = useRef(false)
  useEffect(() => {
    if (!league || settled.current) return
    settled.current = true
    const pending = league.pending
    void updateLeague((s) => settlePending(s, loadLiveGame('bot')?.botId ?? null)).then((s) => {
      if (pending && s && !s.pending) toast(t('league.abandoned', { name: pending.handle }), 'error')
    })
  }, [league, t])

  return (
    <div className="mx-auto max-w-4xl pb-8">
      <PageHeader title={t('league.title')} back="/play" />
      {/* minmax(0) lets a narrow screen shrink the cards instead of clipping them */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 px-4 lg:px-6">
        {league === undefined ? (
          <LeagueSkeleton />
        ) : league === null ? (
          <StartPicker />
        ) : (
          <LeagueHome league={league} />
        )}
        <p className="flex gap-2 text-sm text-fg-3">
          <Info size={18} weight="bold" className="shrink-0" />
          {t('league.note')}
        </p>
      </div>
    </div>
  )
}

function StartPicker() {
  const { t } = useTranslation()
  return (
    <Panel className="flex flex-col gap-3 p-4">
      <h2 className="text-xl font-extrabold">{t('league.startTitle')}</h2>
      <p className="text-fg-2">{t('league.startHint')}</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {START_LEVELS.map((l) => (
          <button key={l.id} className="btn justify-between" onClick={() => void saveLeague(newLeague(l.rating))}>
            <span>{t(`league.level.${l.id}`)}</span>
            <span className="tabular font-normal text-fg-3">{l.rating}</span>
          </button>
        ))}
      </div>
    </Panel>
  )
}

function LeagueHome({ league }: { league: LeagueState }) {
  const { t, i18n } = useTranslation()
  const nav = useNavigate()
  const rating = league.rating.rating
  // the proposed rival is stored, so it stays the same across visits until a result or "Another rival"
  const rival = proposedRival(league)
  useEffect(() => {
    if (!rival) void updateLeague((s) => withRival(s))
  }, [rival])
  // the last clock picked comes back on the next visit
  const [tc, setTcState] = useState(() => leagueClock(league))
  const setTc = (v: string) => {
    setTcState(v)
    void updateLeague((s) => ({ ...s, clock: v }))
  }
  const another = () => void updateLeague((s) => ({ ...s, next: findRival(s.rating.rating) }))
  const live = loadLiveGame('bot')
  const liveRival = live?.botId ? parseRivalId(live.botId) : null

  // a saved game against a normal bot or a clone is only replaced after asking
  const { guard, sheet } = useReplaceSaved()
  const play = (r: Rival) =>
    guard(rivalId(r), () => {
      clearLiveGame('bot')
      nav(botGameUrl(rivalId(r), { color: 'r', tc }))
    })
  const overall = record(league.games)
  // the last 50 games, from the rating before the first of them
  const points = useMemo(() => {
    const shown = league.games.slice(-50)
    return shown.length ? [{ date: shown[0].at, rating: shown[0].before }, ...shown.map((g) => ({ date: g.at, rating: g.after }))] : []
  }, [league.games])

  return (
    <>
      <Panel className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <div className="shrink-0">
          <div className="text-sm font-semibold text-fg-3">{t('league.rating')}</div>
          <div className="tabular text-display font-extrabold leading-none" data-testid="league-rating">
            {rating}
            {isProvisional(league.rating) && <span className="text-fg-3">?</span>}
          </div>
          <div className="tabular mt-1 text-sm text-fg-3">
            {isProvisional(league.rating) ? t('league.provisionalLeft', { count: gamesUntilSettled(league.rating) }) : t('league.record', overall)}
          </div>
        </div>
        {/* under three points there is no line to read; the provisional line already asks for games */}
        {points.length >= 3 && (
          <div className="min-w-0 flex-1">
            <RatingChart points={points} lang={i18n.language} label={t('league.rating')} compact height={72} />
          </div>
        )}
      </Panel>

      {liveRival && live ? (
        <ContinueCard rival={liveRival} live={live} />
      ) : rival ? (
        <RivalCard rival={rival} games={league.games} tc={tc} setTc={setTc} onPlay={() => play(rival)} onAnother={another} />
      ) : (
        <RivalSkeleton />
      )}

      <RecentRivals games={league.games} rating={rating} onRematch={liveRival ? undefined : (r) => play(meetAgain(r, rating))} />
      <History games={league.games} />
      {sheet}
    </>
  )
}

/** Placeholder with the blocks of the loaded league, so nothing below jumps when it arrives. */
function LeagueSkeleton() {
  return (
    <>
      <Panel className="flex flex-col gap-2 p-4">
        <Skeleton className="h-4 w-36" />
        <Skeleton className="h-11 w-28" />
        <Skeleton className="h-4 w-52" />
      </Panel>
      <RivalSkeleton />
      <Panel className="overflow-hidden">
        <SkeletonRows count={3} />
      </Panel>
    </>
  )
}

function RivalSkeleton() {
  return (
    <Panel className="flex flex-col gap-4 p-4">
      <div className="flex items-center justify-between gap-2">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-11 w-36" />
      </div>
      <div className="flex items-center gap-3">
        <Skeleton className="h-16 w-16 shrink-0" />
        <div className="min-w-0 flex-1 space-y-2">
          <Skeleton className="h-5 w-40 max-w-full" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-full" />
        </div>
      </div>
      <div className="space-y-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-11 w-full" />
      </div>
      <Skeleton className="h-14 w-full" />
      <Skeleton className="h-4 w-3/4" />
    </Panel>
  )
}

/** The clock as every setup writes it ("3 + 2"); the accessible name spells out the increment. */
function ClockLabel({ id }: { id: string }) {
  const { t } = useTranslation()
  const c = timeControl(id)
  const min = c.base / 60
  const name = c.inc ? t('league.clockInc', { min, inc: c.inc }) : t('league.clockNoInc', { min })
  return (
    <span title={name}>
      <span aria-hidden className="tabular">
        {c.label}
      </span>
      <span className="sr-only">{name}</span>
    </span>
  )
}

function RivalCard({
  rival,
  games,
  tc,
  setTc,
  onPlay,
  onAnother,
}: {
  rival: Rival
  games: LeagueGame[]
  tc: string
  setTc: (tc: string) => void
  onPlay: () => void
  onAnother: () => void
}) {
  const { t } = useTranslation()
  const p = rivalProfile(rival.seed)
  const bot = rivalBot(rival)
  const vs = record(games, rival.seed)
  const met = vs.w + vs.d + vs.l > 0
  return (
    <Panel className="flex min-w-0 flex-col gap-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-extrabold">{t('league.findTitle')}</h2>
        <button className="btn" onClick={onAnother}>
          <ArrowsClockwise size={18} weight="bold" /> {t('league.another')}
        </button>
      </div>
      {/* a new rival is read out: the focus stays on "Another rival" */}
      <div aria-live="polite" aria-atomic="true">
        <div key={rival.seed} className="enter flex items-center gap-3">
          <BotAvatar bot={bot} size={64} />
          <div className="min-w-0 flex-1">
            <div className="text-lg font-bold [overflow-wrap:anywhere]" data-testid="rival-name">
              {p.handle} <span className="tabular font-normal text-fg-3">{rival.elo}</span>
            </div>
            <div className="text-sm font-semibold text-fg-2">{t(`league.style.${p.style}`)}</div>
            <p className="text-ui text-fg-2">{t(`league.bio.${p.style}`)}</p>
            <p className="tabular text-sm text-fg-3">{met ? t('league.vsYou', vs) : t('league.firstMeet')}</p>
          </div>
        </div>
      </div>
      <div className="min-w-0">
        <div className="mb-2 text-sm font-semibold text-fg-3">{t('play.time')}</div>
        <Segmented value={tc} onChange={setTc} label={t('play.time')} options={LEAGUE_CLOCKS.map((id) => ({ value: id, label: <ClockLabel id={id} /> }))} />
      </div>
      <div className="flex flex-col gap-2">
        <button className="btn btn-primary btn-lg w-full" onClick={onPlay}>
          {t('play.play')}
        </button>
        <p className="flex gap-2 text-sm text-fg-2">
          <ShieldCheck size={18} weight="bold" className="shrink-0" />
          {t('league.ratedRules')}
        </p>
      </div>
    </Panel>
  )
}

/** The rated game in progress. It has no Discard: leaving it unfinished counts as a loss, so it is played out or left. */
function ContinueCard({ rival, live }: { rival: Rival; live: LiveGame }) {
  const { t } = useTranslation()
  const nav = useNavigate()
  const bot = rivalBot(rival)
  return (
    <SavedGameCard
      avatar={<BotAvatar bot={bot} size={40} />}
      title={t('league.continue', { name: bot.name })}
      plies={live.sans.length}
      tc={live.tc}
      onContinue={() => nav(resumeUrl(rivalId(rival), live))}
    />
  )
}

function RecentRivals({ games, rating, onRematch }: { games: LeagueGame[]; rating: number; onRematch?: (r: Rival) => void }) {
  const { t } = useTranslation()
  const rivals = recentRivals(games)
  if (!rivals.length) return null
  return (
    <section>
      <h2 className="mb-2 text-lg font-extrabold">{t('league.recent')}</h2>
      <Panel className="divide-y divide-line overflow-hidden">
        {rivals.map((r) => {
          const again = meetAgain(r, rating)
          const vs = record(games, r.seed)
          return (
            <div key={r.seed} className="flex items-center gap-3 px-4 py-3">
              <BotAvatar bot={rivalBot(again)} size={36} />
              <div className="min-w-0 flex-1">
                <div className="truncate font-bold">
                  {rivalProfile(r.seed).handle} <span className="tabular font-normal text-fg-3">{r.elo}</span>
                </div>
                <div className="tabular text-sm text-fg-3">{t('league.vsYou', vs)}</div>
              </div>
              {onRematch && (
                // the figure is the strength the rival plays at now, which may differ from the last game
                <button className="btn tabular shrink-0" onClick={() => onRematch(r)}>
                  {t('league.rematchAt', { elo: again.elo })}
                </button>
              )}
            </div>
          )
        })}
      </Panel>
    </section>
  )
}

const HISTORY_SHOWN = 15

function History({ games }: { games: LeagueGame[] }) {
  const { t } = useTranslation()
  const [all, setAll] = useState(false)
  const last = (all ? games : games.slice(-HISTORY_SHOWN)).slice().reverse()
  // "Show all" disappears once used, so focus moves to the first revealed row instead of the document
  const revealed = useRef<HTMLElement | null>(null)
  useEffect(() => {
    if (all) revealed.current?.focus()
  }, [all])
  return (
    <section>
      <h2 className="mb-2 text-lg font-extrabold">{t('league.history')}</h2>
      {!last.length ? (
        <Panel className="p-4 text-fg-2">{t('league.empty')}</Panel>
      ) : (
        <Panel className="divide-y divide-line overflow-hidden">
          {last.map((g, i) => {
            const delta = g.after - g.before
            const shownDelta = `${delta >= 0 ? '+' : '−'}${Math.abs(delta)}`
            const label = g.abandoned ? t('league.abandonedTag') : t(g.score === 1 ? 'league.won' : g.score === 0.5 ? 'league.drew' : 'league.lost')
            const row = (
              <>
                <span className={`w-20 shrink-0 text-sm font-semibold ${g.score === 1 ? 'text-accent' : 'text-fg-3'}`}>{label}</span>
                <span className="min-w-0 flex-1 truncate">
                  {g.handle} <span className="tabular text-fg-3">{g.elo}</span>
                </span>
                <span className="tabular shrink-0 text-ui font-semibold">{shownDelta}</span>
              </>
            )
            return g.gameId ? (
              <Link
                key={`${g.at}-${i}`}
                ref={i === HISTORY_SHOWN ? (el) => void (revealed.current = el) : undefined}
                to={`/review/${g.gameId}`}
                aria-label={t('league.reviewGame', { name: g.handle, result: label, delta: shownDelta })}
                className="flex min-h-11 items-center gap-3 px-4 py-2 hover:bg-raise focus-visible:-outline-offset-2"
              >
                {row}
                <CaretRight size={16} weight="bold" className="shrink-0 text-fg-3" aria-hidden />
              </Link>
            ) : (
              // the spacer keeps the figures in line with the rows that carry a chevron
              <div
                key={`${g.at}-${i}`}
                ref={i === HISTORY_SHOWN ? (el) => void (revealed.current = el) : undefined}
                tabIndex={i === HISTORY_SHOWN ? -1 : undefined}
                className="flex min-h-11 items-center gap-3 px-4 py-2"
              >
                {row}
                <span className="w-4 shrink-0" />
              </div>
            )
          })}
        </Panel>
      )}
      {!all && games.length > HISTORY_SHOWN && (
        <button className="btn mt-2 w-full" onClick={() => setAll(true)}>
          {t('league.showAll', { count: games.length })}
        </button>
      )}
    </section>
  )
}
