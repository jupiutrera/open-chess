import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useLiveQuery } from 'dexie-react-hooks'
import { DownloadSimple, Target, GithubLogo, SquaresFour, Medal } from '@phosphor-icons/react'
import { AppIcon, type AppIconName } from '../../ui/AppIcon'
import { PieceIcon } from '../../board/PieceIcon'
import { Board } from '../../board/Board'
import { LinkCard, LinkRow, Panel, Skeleton, SkeletonRows, useNow } from '../../ui/kit'
import { Logo } from '../../ui/Logo'
import { db } from '../../db/db'
import { gamesSince, useRecentGames } from '../../db/games'
import { dailyPuzzle, getPuzzleRating, puzzleStartFen, solverColor, type Puzzle } from '../puzzles/puzzlesData'
import type { Side } from '../../chess/types'
import { GameRowItem } from '../profile/GameRowItem'
import { playerName } from '../play/playerName'
import { REPO_URL } from '../../ui/links'
import { GOAL_IDS, goalProgress } from '../goals/progress'

export function Home() {
  const { t } = useTranslation()
  const games = useRecentGames(5)
  const rating = useLiveQuery(() => getPuzzleRating(), [])
  // cards fall due and the day changes as time passes, not only when a table changes
  const now = useNow()
  const due = useLiveQuery(() => db.repertoire.where('due').below(now).filter((r) => !r.deleted).count(), [now])
  // only today's rows: the home screen needs the count, not the streak or the badges
  const goalsMet = useLiveQuery(async () => {
    const midnight = new Date().setHours(0, 0, 0, 0)
    const [attempts, played] = await Promise.all([db.puzzleAttempts.where('date').aboveOrEqual(midnight).toArray(), gamesSince(midnight)])
    return goalProgress(attempts, played).today.met
  }, [now])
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

  return (
    <div className="mx-auto max-w-6xl px-4 pb-8 pt-4 lg:px-6 lg:pt-6">
      <div className="mb-5 flex items-center gap-3 lg:hidden">
        <Logo size={34} />
        <span className="text-[21px] font-extrabold tracking-tight">Open Chess</span>
      </div>
      <h1 className="mb-4 text-[24px] font-extrabold tracking-tight lg:text-[28px]">{t('home.greeting')}</h1>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="grid content-start gap-3">
          <LinkRow to="/play" size="hero" icon={<PieceIcon piece="n" color="w" size={50} />} title={t('home.playBot')} sub={t('home.playBotSub')} />

          <div className="grid grid-cols-2 gap-3">
            <Tile to="/puzzles/rated" icon="puzzles" title={t('home.puzzles')} sub={rating ? `${t('home.puzzleRating')}: ${rating.rating}` : undefined} />
            <Tile to="/puzzles" icon="rush" title={t('home.rush')} />
            <Tile to="/lessons" icon="learn" title={t('home.lessons')} />
            <Tile
              to="/openings"
              icon="openings"
              title={t('home.openings')}
              sub={due ? t('home.due', { count: due }) : undefined}
            />
          </div>

          {last && (
            <LinkRow
              to={`/review/${last.id}`}
              icon={<AppIcon name="analysis" size={30} />}
              title={t('home.review')}
              sub={`${playerName(last.white, last.source, t)} ${t('games.vs')} ${playerName(last.black, last.source, t)} · ${last.result.replace('1/2-1/2', '½-½')}`}
              subClassName="truncate"
            />
          )}

          <LinkRow to="/training" icon={<Target size={30} weight="duotone" />} title={t('home.training')} sub={t('home.trainingSub')} />

          <LinkRow
            to="/goals"
            icon={<Medal size={30} weight="duotone" />}
            title={t('goals.title')}
            sub={t('goals.todayDone', { done: goalsMet ?? 0, total: GOAL_IDS.length })}
            subClassName="tabular"
          />

          <Panel className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <h2 className="font-extrabold">{t('home.recent')}</h2>
              <Link to="/games" className="text-[14px] font-semibold text-fg-3 hover:text-fg">
                {t('nav.games')}
              </Link>
            </div>
            {games && games.length === 0 ? (
              <div className="flex flex-col items-start gap-3 p-4">
                <p className="text-fg-2">{t('home.noGames')}</p>
                <Link to="/import" className="btn">
                  <DownloadSimple size={20} weight="bold" /> {t('home.import')}
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-line">{games ? games.map((g) => <GameRowItem key={g.id} game={g} />) : <SkeletonRows count={3} />}</div>
            )}
          </Panel>
        </div>

        <div className="grid content-start gap-3">
          <LinkCard to="/puzzles/daily" className="overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3">
              <h2 className="flex items-center gap-2 font-extrabold">
                <AppIcon name="daily" size={22} /> {t('home.dailyPuzzle')}
              </h2>
              {daily && <span className="tabular text-[13px] text-fg-3">{daily.p.rating}</span>}
            </div>
            <div className="px-3 pb-3">
              {daily ? (
                <Board fen={daily.fen} orientation={daily.color} />
              ) : dailyFailed ? (
                <div className="grid aspect-square w-full place-items-center rounded bg-panel-2 p-4 text-center text-[14px] text-fg-3">{t('common.offline')}</div>
              ) : (
                <Skeleton className="aspect-square w-full rounded" />
              )}
            </div>
          </LinkCard>
          <LinkRow
            to="/variants"
            size="compact"
            icon={<SquaresFour size={28} weight="fill" className="shrink-0 text-accent" />}
            title={t('variants.title')}
            sub={t('variants.short')}
          />
          <LinkRow to="/import" size="compact" icon={<AppIcon name="import" size={28} />} title={t('home.import')} />
          <p className="px-1 text-[13px] text-fg-3">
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

function Tile({ to, icon, title, sub }: { to: string; icon: AppIconName; title: string; sub?: string }) {
  return (
    <LinkCard to={to} className="flex h-full flex-col gap-2 p-4">
      <span className="grid h-11 w-11 place-items-center transition-transform duration-200 ease-[var(--ease-out)] group-hover:scale-[1.06]">
        <AppIcon name={icon} size={40} />
      </span>
      <div className="text-[16px] font-extrabold leading-tight">{title}</div>
      {sub && <div className="tabular -mt-1 text-[13px] text-fg-3">{sub}</div>}
    </LinkCard>
  )
}
