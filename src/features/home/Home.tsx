import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { loadThemeProgress, nextTheme, themeProgress } from '../puzzles/curriculum'
import { buildPath, pathKey } from '../endgames/path'
import { useLiveQuery } from 'dexie-react-hooks'
import { CaretRight, DownloadSimple, GithubLogo, Trophy } from '@phosphor-icons/react'
import { PieceIcon } from '../../board/PieceIcon'
import { Board } from '../../board/Board'
import { EmptyState, LinkCard, LinkRow, Panel, Skeleton, SkeletonRows, SkeletonText, useNow } from '../../ui/kit'
import { Logo } from '../../ui/Logo'
import { db, kvGet } from '../../db/db'
import { gamesSince, useRecentGames } from '../../db/games'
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
import { GOAL_IDS, goalProgress } from '../goals/progress'
import { LevelChip } from '../LevelChip'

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
  const goalsMet = useLiveQuery(async () => {
    const midnight = new Date().setHours(0, 0, 0, 0)
    const [attempts, played, drills] = await Promise.all([db.puzzleAttempts.where('date').aboveOrEqual(midnight).toArray(), gamesSince(midnight), db.drillAttempts.where('at').aboveOrEqual(midnight).toArray()])
    return goalProgress(attempts, played, drills).today.met
  }, [now])

  // the paths answer "what's the smallest win available right now" — one tap into the exact trainer
  const pathRows = useLiveQuery(async () => {
    const themeP = await loadThemeProgress()
    const next = nextTheme(themeP)
    const endgameRows = await db.endgames.toArray()
    const frontier = buildPath(pathKey(endgameRows)).find((n) => n.state === 'frontier' || n.state === 'open')
    return { next, themeP, frontier }
  }, [])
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
        <span className="text-xl font-extrabold tracking-tight">Learn Chess Free</span>
      </div>
      <div className="mb-4 flex items-start justify-between gap-3">
        <h1 className="text-xl font-extrabold tracking-tight text-balance lg:text-2xl">{t('home.greeting')}</h1>
        <Link to="/journey" data-testid="home-journey" aria-label={t('journey.title')} className="flex shrink-0 items-center gap-2 pt-1">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-warn/20 text-warn">
            <Trophy size={22} weight="fill" aria-hidden="true" />
          </span>
          <LevelChip />
        </Link>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="grid content-start gap-3">
          {/* today first: daily goals right at the top, specific next actions below it, general modes further down */}
          <Panel className="overflow-hidden">
            <ul role="list" className="divide-y divide-line">
              <Row to="/goals" title={t('goals.title')} sub={<span className="tabular">{t('goals.todayDone', { done: goalsMet ?? 0, total: GOAL_IDS.length })}</span>} />
            </ul>
          </Panel>

          <div className={CARD_ITEM}>
            <LinkRow to="/play" size="hero" icon={<PieceIcon piece="n" color="w" size={50} />} title={t('home.playBot')} sub={t('home.playBotSub')} />
          </div>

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
              {pathRows?.next && (
                <Row
                  to={`/puzzles/rated?theme=${pathRows.next.id}`}
                  title={t('home.tacticsPath')}
                  sub={
                    <span className="tabular">
                      {t(`themes.${pathRows.next.id}`, pathRows.next.id)}
                      {' · '}
                      {t('puzzles.toNextLevel', {
                        solved: (pathRows.themeP.get(pathRows.next.id) ?? themeProgress(0)).intoLevel,
                        needed: (pathRows.themeP.get(pathRows.next.id) ?? themeProgress(0)).neededForNext,
                        level: (pathRows.themeP.get(pathRows.next.id) ?? themeProgress(0)).level + 1,
                      })}
                    </span>
                  }
                />
              )}
              {pathRows?.frontier && (
                <Row
                  to={`/endgames/train/${pathRows.frontier.pattern.id}`}
                  title={t('home.endgamePath')}
                  sub={t(`endgames.patterns.${pathRows.frontier.pattern.id}.name`)}
                />
              )}
              <Row to="/training" title={t('home.training')} sub={t('home.trainingSub')} />
            </ul>
          </Panel>

          {/* the other ways to play, one tap away and above everything else */}
          <ul role="list" className="grid grid-cols-3 gap-3">
            <ModeTile to="/league" title={t('league.title')} sub={leagueSub} testId="home-league" />
            <ModeTile to="/play?tab=challenges" title={t('bots.group.challenge')} sub={t('home.challengesCount', { count: CHALLENGE_BOTS.length })} testId="home-challenges" />
            <ModeTile to="/variants" title={t('variants.title')} sub={t('home.variantsCount', { count: VARIANTS.length })} testId="home-variants" />
          </ul>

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
          <div className={CARD_ITEM}>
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
    <li className={CARD_ITEM} data-testid={testId}>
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
    <li className={CARD_ITEM}>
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
