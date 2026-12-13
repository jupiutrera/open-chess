import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useLiveQuery } from 'dexie-react-hooks'
import { CaretRight, CheckCircle, DownloadSimple, Fire, GithubLogo } from '@phosphor-icons/react'
import { PieceIcon } from '../../board/PieceIcon'
import { Board } from '../../board/Board'
import { EmptyState, LinkCard, LinkRow, Panel, Skeleton, SkeletonRows, SkeletonText, useNow } from '../../ui/kit'
import { Logo } from '../../ui/Logo'
import { db, kvGet } from '../../db/db'
import { botGames, useRecentGames } from '../../db/games'
import { dailyPuzzle, getPuzzleRating, puzzleStartFen, solverColor, type Puzzle } from '../puzzles/puzzlesData'
import type { Side } from '../../chess/types'
import { GameRowItem } from '../profile/GameRowItem'
import { playerName } from '../play/playerName'
import { CHALLENGE_BOTS } from '../play/standardBots'
import { useLeague } from '../league/store'
import { isProvisional } from '../league/league'
import { VARIANTS } from '../variants/catalog'
import { REPO_URL } from '../../ui/links'
import { formatResult } from '../../chess/util'
import { GOALS, GOAL_IDS, goalProgress } from '../goals/progress'

/* LinkCard's anchor is inline: as a block with the card's radius, its focus ring wraps the whole card */
const CARD_ITEM = '[&>a]:block [&>a]:h-full [&>a]:rounded-ui-lg'

export function Home() {
  const { t } = useTranslation()
  const games = useRecentGames(5)
  const rating = useLiveQuery(() => getPuzzleRating(), [])
  const rushBest = useLiveQuery(() => kvGet<Record<string, number>>('rushBest', {}), [])
  const league = useLeague()
  // cards fall due and the day changes as time passes, not only when a table changes
  const now = useNow()
  const due = useLiveQuery(() => db.repertoire.where('due').below(now).filter((r) => !r.deleted).count(), [now])
  // only today's rows: the home screen needs the count, not the streak or the badges
  const progress = useLiveQuery(async () => goalProgress(await db.puzzleAttempts.toArray(), await botGames(), now), [now])
  const [daily, setDaily] = useState<{ p: Puzzle; fen: string; color: Side } | null>(null)
  const [dailyFailed, setDailyFailed] = useState(false)

  useEffect(() => {
    void dailyPuzzle()
      .then((p) => {
        if (!p) return setDailyFailed(true)
        setDaily({ p, fen: puzzleStartFen(p), color: solverColor(p) })
      })
      // offline before the puzzles were ever cached
      .catch(() => setDailyFailed(true))
  }, [])

  const last = games?.[0]
  // undefined while loading: the tile waits rather than flashing the call to start
  const leagueSub =
    league === undefined
      ? undefined
      : league
        ? t('home.ratingValue', { rating: `${league.rating.rating}${isProvisional(league.rating) ? '?' : ''}` })
        : t('home.leagueStart')

  return (
    <div className="mx-auto max-w-6xl px-4 pb-8 pt-4 lg:px-6 lg:pt-6">
      <div className="mb-5 flex items-center gap-3 lg:hidden">
        <Logo size={34} />
        <span className="text-xl font-extrabold tracking-tight">Open Chess</span>
      </div>
      <h1 className="mb-4 text-xl font-extrabold tracking-tight text-balance lg:text-2xl">{t('home.greeting')}</h1>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="grid content-start gap-3">
          <div className={CARD_ITEM} data-pointer-tilt>
            <LinkRow to="/play" size="hero" icon={<PieceIcon piece="n" color="w" size={50} />} title={t('home.playBot')} sub={t('home.playBotSub')} />
          </div>

          {/* the other ways to play, one tap away and above everything else */}
          <ul role="list" className="grid grid-cols-3 gap-3">
            <ModeTile to="/league" title={t('league.title')} sub={leagueSub} testId="home-league" />
            <ModeTile to="/play?tab=challenges" title={t('bots.group.challenge')} sub={t('home.challengesCount', { count: CHALLENGE_BOTS.length })} testId="home-challenges" />
            <ModeTile to="/variants" title={t('variants.title')} sub={t('home.variantsCount', { count: VARIANTS.length })} testId="home-variants" />
          </ul>

          <Panel className="p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="text-lg font-extrabold">{t('goals.today')}</h2>
              <span className="flex items-center gap-1.5 text-ui font-bold text-fg-2">
                <Fire size={18} weight={progress?.streak ? 'fill' : 'regular'} className={progress?.streak ? 'text-warn' : 'text-fg-3'} aria-hidden="true" />
                {progress ? t('goals.streak', { count: progress.streak }) : <SkeletonText width="7ch" />}
              </span>
            </div>
            <ul role="list" className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {GOAL_IDS.map((id) => {
                const have = progress ? Math.min(progress.today.counts[id], GOALS[id]) : 0
                const done = have >= GOALS[id]
                const where = id === 'puzzles' ? '/puzzles/rated' : id === 'mistakes' ? '/puzzles/mistakes' : '/play'
                return (
                  <li key={id}>
                    <Link
                      to={where}
                      className="flex min-h-20 items-center gap-3 rounded-ui bg-panel-2 p-3 hover:bg-raise focus-visible:-outline-offset-2!"
                      aria-label={`${t(`goals.goal.${id}`, { n: GOALS[id] })}: ${have} / ${GOALS[id]}`}
                    >
                      {done ? (
                        <CheckCircle size={24} weight="fill" className="shrink-0 text-accent-mark" aria-hidden="true" />
                      ) : (
                        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-line-strong text-xs font-bold tabular text-fg-3">
                          {have}
                        </span>
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-bold leading-tight text-pretty">{t(`goals.goal.${id}`, { n: GOALS[id] })}</span>
                        <span className="mt-1 block text-xs tabular text-fg-3">{have} / {GOALS[id]}</span>
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </Panel>

          <ul role="list" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Tile to="/puzzles/rated" title={t('home.puzzles')} sub={rating ? t('home.ratingValue', { rating: rating.rating }) : undefined} />
            <Tile
              to="/puzzles/rush/3"
              title={t('home.rush')}
              sub={rushBest ? `${t('puzzles.rush3')} · ${t('puzzles.best')}: ${rushBest['3'] ?? 0}` : undefined}
            />
            <Tile to="/lessons" title={t('home.lessons')} />
            <Tile to="/openings" title={t('home.openings')} sub={due ? t('home.due', { count: due }) : undefined} />
          </ul>

          <Panel className="overflow-hidden">
            <ul role="list" className="divide-y divide-line">
              {last && (
                <Row
                  to={`/review/${last.id}`}
                  title={t('home.review')}
                  sub={`${playerName(last.white, last.source, t)} ${t('games.vs')} ${playerName(last.black, last.source, t)} · ${formatResult(last.result)}`}
                  truncate
                />
              )}
              <Row to="/training" title={t('home.training')} sub={t('home.trainingSub')} />
              <Row to="/goals" title={t('goals.title')} sub={<span className="tabular">{t('goals.todayDone', { done: progress?.today.met ?? 0, total: GOAL_IDS.length })}</span>} />
            </ul>
          </Panel>

          <Panel className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <h2 className="font-extrabold">{t('home.recent')}</h2>
              <Link to="/games" className="text-ui font-semibold text-fg-3 hover:text-fg">
                {t('nav.games')}
              </Link>
            </div>
            {games && games.length === 0 ? (
              <EmptyState text={t('home.noGames')} className="p-4">
                <Link to="/play" className="btn btn-primary">
                  {t('nav.play')}
                </Link>
                <Link to="/import" className="btn">
                  <DownloadSimple size={20} weight="bold" /> {t('home.import')}
                </Link>
              </EmptyState>
            ) : (
              <div className="divide-y divide-line">{games ? games.map((g) => <GameRowItem key={g.id} game={g} />) : <SkeletonRows count={3} />}</div>
            )}
          </Panel>
        </div>

        <div className="grid content-start gap-3">
          <div className={CARD_ITEM} data-pointer-tilt>
            <LinkCard to="/puzzles/daily" className="overflow-hidden">
              <div className="flex items-center justify-between gap-2 px-4 py-3">
                <h2 className="font-extrabold">{t('home.dailyPuzzle')}</h2>
                {daily && <span className="tabular text-sm text-fg-3">{t('home.ratingValue', { rating: daily.p.rating })}</span>}
              </div>
              <div className="px-3 pb-3">
                {daily ? (
                  <Board fen={daily.fen} orientation={daily.color} />
                ) : dailyFailed ? (
                  <div className="grid aspect-square w-full place-items-center rounded bg-panel-2 p-4 text-center text-ui text-fg-3">{t('common.offline')}</div>
                ) : (
                  <Skeleton className="aspect-square w-full rounded" />
                )}
              </div>
            </LinkCard>
          </div>
          <p className="px-1 text-sm text-fg-3">
            {t('home.openSource')}{' '}
            <a href={REPO_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-fg-2 underline underline-offset-2 hover:text-fg">
              <GithubLogo size={15} weight="fill" /> {t('home.star')}
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}

/** A way to play: the name and one figure (rating, count), no icon. */
function ModeTile({ to, title, sub, testId }: { to: string; title: string; sub?: string; testId: string }) {
  return (
    <li className={CARD_ITEM} data-testid={testId} data-pointer-tilt>
      <LinkCard to={to} className="flex h-full flex-col gap-1 p-3 lg:p-4">
        <span className="text-base font-extrabold leading-tight [overflow-wrap:anywhere] lg:text-lg">{title}</span>
        {sub ? <span className="tabular text-sm text-fg-2 text-pretty">{sub}</span> : <SkeletonText width="6ch" className="text-sm" />}
      </LinkCard>
    </li>
  )
}

/** Puzzles and learning: lighter than the modes, the figure under the name. */
function Tile({ to, title, sub }: { to: string; title: string; sub?: string }) {
  return (
    <li className={CARD_ITEM} data-pointer-tilt>
      <LinkCard to={to} className="flex h-full flex-col gap-1 p-3 lg:p-4">
        <span className="text-ui font-bold leading-tight">{title}</span>
        {sub && <span className="tabular text-sm text-fg-3 text-pretty">{sub}</span>}
      </LinkCard>
    </li>
  )
}

/** A row of the compact list: the whole row is the link. */
function Row({ to, title, sub, truncate = false }: { to: string; title: string; sub: ReactNode; truncate?: boolean }) {
  return (
    <li>
      <Link to={to} className="flex items-center gap-3 px-4 py-3 hover:bg-raise focus-visible:-outline-offset-2!">
        <span className="min-w-0 flex-1">
          <span className="block text-ui font-semibold">{title}</span>
          <span className={`block text-sm text-fg-3 ${truncate ? 'truncate' : 'text-pretty'}`}>{sub}</span>
        </span>
        <CaretRight size={20} className="shrink-0 text-fg-3" aria-hidden />
      </Link>
    </li>
  )
}
