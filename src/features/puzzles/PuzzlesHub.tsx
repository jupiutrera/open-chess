import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useLiveQuery } from 'dexie-react-hooks'
import { Timer, Infinity as InfinityIcon, CaretRight, CheckCircle, XCircle, Fire, Target } from '@phosphor-icons/react'
import { AppIcon } from '../../ui/AppIcon'
import { LinkCard, PageHeader, Panel, SkeletonText } from '../../ui/kit'
import { db, kvGet, type PuzzleAttemptRow } from '../../db/db'
import { getPuzzleRating, solvedRun, THEME_GROUPS } from './puzzlesData'
import { forToday, mistakePuzzles } from './mistakes'
import { useSettings } from '../../settings'

const HISTORY_SHORT = 5
const HISTORY_FULL = 12

/** The icon column every row of the hub shares, so the titles line up. */
function IconSlot({ children }: { children: ReactNode }) {
  return <span className="grid h-10 w-10 shrink-0 place-items-center rounded-ui bg-raise text-fg-2">{children}</span>
}

/** A mode row: icon, title, one line under it, something to say on the right, and a chevron. */
function ModeRow({ to, icon, title, sub, aside }: { to: string; icon: ReactNode; title: string; sub: ReactNode; aside?: ReactNode }) {
  return (
    <LinkCard to={to} className="flex items-center gap-4 p-4">
      <IconSlot>{icon}</IconSlot>
      <span className="min-w-0 flex-1">
        <span className="block text-ui font-bold">{title}</span>
        <span className="block text-sm text-fg-2">{sub}</span>
      </span>
      {aside}
      <CaretRight size={20} className="shrink-0 text-fg-3" />
    </LinkCard>
  )
}

const startOfToday = () => new Date().setHours(0, 0, 0, 0)

export default function PuzzlesHub() {
  const { t } = useTranslation()
  const rating = useLiveQuery(() => getPuzzleRating(), [])
  // distinct puzzles: solving the same one three times is still one
  const solved = useLiveQuery(async () => {
    const ids = new Set<string>()
    await db.puzzleAttempts.filter((a) => a.solved && !a.deleted).each((a) => ids.add(a.puzzleId))
    return ids.size
  }, [])
  const rush = useLiveQuery(() => kvGet<Record<string, number>>('rushBest', {}), [])
  const lang = useSettings((s) => s.lang)
  const [more, setMore] = useState(false)
  // the current run of solved puzzles has its own query: the history only needs the last few rows
  const run = useLiveQuery(() => solvedRun(), [])
  // one extra row past the history, so the last one shown can say how much its rating moved
  const recent = useLiveQuery(
    () =>
      db.puzzleAttempts
        .orderBy('date')
        .reverse()
        .filter((a) => !a.deleted && (a.mode === 'rated' || a.mode === 'theme' || a.mode === 'daily'))
        .limit(HISTORY_FULL + 1)
        .toArray(),
    [],
  )
  const due = useLiveQuery(async () => (await mistakePuzzles()).filter(forToday).length, [])
  const dailyToday = useLiveQuery(
    async () => (await db.puzzleAttempts.where('date').aboveOrEqual(startOfToday()).filter((a) => a.mode === 'daily' && !a.deleted).first()) ?? null,
    [],
  )

  // how much each attempt moved the rating: its rating after, minus the one of the next older rated attempt
  const change = (i: number): number | undefined => {
    const a = recent?.[i]
    if (!a || a.ratingAfter === undefined) return undefined
    const before = recent?.slice(i + 1).find((o) => o.ratingAfter !== undefined)
    return before?.ratingAfter === undefined ? undefined : a.ratingAfter - before.ratingAfter
  }
  const when = (a: PuzzleAttemptRow) => {
    const d = new Date(a.date)
    return d.toDateString() === new Date().toDateString()
      ? d.toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' })
      : d.toLocaleDateString(lang)
  }
  const rows = recent?.slice(0, more ? HISTORY_FULL : HISTORY_SHORT) ?? []

  const modes = [
    { mode: '3', label: t('puzzles.rush3'), rule: t('puzzles.ruleTimed'), icon: <Timer size={24} weight="bold" />, best: rush?.['3'] },
    { mode: '5', label: t('puzzles.rush5'), rule: t('puzzles.ruleTimed'), icon: <Timer size={24} weight="bold" />, best: rush?.['5'] },
    { mode: 'survival', label: t('puzzles.survival'), rule: t('puzzles.ruleSurvival'), icon: <InfinityIcon size={24} weight="bold" />, best: rush?.survival },
    { mode: 'streak', label: t('puzzles.streakMode'), rule: t('puzzles.ruleStreak'), icon: <Fire size={24} weight="bold" />, best: rush?.streak },
  ]

  return (
    <div className="mx-auto max-w-4xl pb-8">
      <PageHeader title={t('puzzles.title')} />
      <div className="grid gap-3 px-4 lg:px-6">
        <ModeRow
          to="/puzzles/rated"
          icon={<AppIcon name="puzzles" size={24} />}
          title={t('puzzles.rated')}
          sub={
            <span className="tabular flex flex-wrap gap-x-3">
              <span className="whitespace-nowrap">
                {t('common.rating')}: <b className="text-fg">{rating?.rating ?? <SkeletonText width="4ch" />}</b>
              </span>
              {solved !== undefined && (
                <span className="whitespace-nowrap text-fg-3">
                  {t('profile.puzzlesSolved')}: {solved}
                </span>
              )}
              {run !== undefined && run > 1 && (
                <span className="whitespace-nowrap text-fg-3">
                  {t('puzzles.streak')}: {run}
                </span>
              )}
            </span>
          }
        />

        <Panel className="p-4">
          <h2 className="mb-3 text-lg font-bold">{t('puzzles.modes')}</h2>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {modes.map((m) => (
              <Link key={m.mode} to={`/puzzles/rush/${m.mode}`} className="btn h-auto flex-col gap-1 px-2 py-3 text-center">
                {m.icon}
                <span className="text-ui">{m.label}</span>
                <span className="text-xs font-semibold text-fg-3">{m.rule}</span>
                <span className="tabular text-xs font-semibold text-fg-2">
                  {t('puzzles.best')}: {m.best ?? 0}
                </span>
              </Link>
            ))}
          </div>
        </Panel>

        <ModeRow
          to="/puzzles/mistakes"
          icon={<Target size={22} weight="bold" />}
          title={t('puzzles.mistakes')}
          sub={t('puzzles.mistakesSub')}
          aside={
            due ? (
              <span className="tabular shrink-0 rounded-ui bg-raise px-2 py-1 text-sm font-semibold text-fg">{t('openings.dueCount', { count: due })}</span>
            ) : undefined
          }
        />

        <ModeRow
          to="/puzzles/daily"
          icon={<AppIcon name="daily" size={22} />}
          title={t('puzzles.daily')}
          sub={t('puzzles.dailySub')}
          aside={
            dailyToday === undefined ? undefined : dailyToday ? (
              <span className="flex shrink-0 items-center gap-1 text-sm font-semibold text-fg">
                <CheckCircle size={18} weight="fill" className="text-accent" aria-hidden /> {t('puzzles.dailyDone')}
              </span>
            ) : (
              <span className="shrink-0 text-sm font-semibold text-fg-2">{t('puzzles.dailyTodo')}</span>
            )
          }
        />

        {rows.length > 0 && (
          <Panel className="p-5">
            <h2 className="mb-2 text-lg font-bold">{t('puzzles.history')}</h2>
            <ul className="divide-y divide-line">
              {rows.map((a, i) => {
                const delta = change(i)
                return (
                  <li key={a.id} className="flex items-center gap-3 py-2.5">
                    {a.solved ? (
                      <CheckCircle size={20} weight="fill" className="shrink-0 text-accent" role="img" aria-label={t('puzzles.solved')} />
                    ) : (
                      <XCircle size={20} weight="fill" className="shrink-0 text-danger" role="img" aria-label={t('puzzles.failed')} />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-ui font-semibold">
                        {a.mode === 'daily' ? t('puzzles.daily') : a.mode === 'theme' && a.theme ? t(`themes.${a.theme}`, a.theme) : t('puzzles.rated')}
                      </div>
                      <div className="tabular text-sm text-fg-3">
                        {t('puzzles.difficulty', { rating: a.rating })} · {when(a)}
                      </div>
                    </div>
                    {a.ratingAfter !== undefined ? (
                      <div className="tabular text-right">
                        <div className="font-bold">{a.ratingAfter}</div>
                        {delta !== undefined && (
                          <div className={`text-sm font-semibold ${delta >= 0 ? 'text-win-text' : 'text-loss-text'}`}>
                            {delta >= 0 ? '+' : '−'}
                            {Math.abs(delta)}
                          </div>
                        )}
                      </div>
                    ) : (
                      <span className="shrink-0 text-sm text-fg-3">{t('puzzles.unrated')}</span>
                    )}
                  </li>
                )
              })}
            </ul>
            {(recent?.length ?? 0) > HISTORY_SHORT && (
              <button className="btn btn-ghost mt-2" aria-expanded={more} onClick={() => setMore((m) => !m)}>
                {more ? t('puzzles.historyLess') : t('puzzles.historyMore')}
              </button>
            )}
          </Panel>
        )}

        <Panel className="p-5">
          <h2 className="mb-4 text-lg font-bold">{t('puzzles.themes')}</h2>
          <div className="grid gap-5">
            {THEME_GROUPS.map((g) => (
              <div key={g.id}>
                <h3 className="mb-2 text-ui font-bold text-fg-2">{t(`puzzles.group.${g.id}`)}</h3>
                <ul className="flex flex-wrap gap-2">
                  {g.themes.map((th) => (
                    <li key={th}>
                      <Link
                        to={`/puzzles/rated?theme=${th}`}
                        className="inline-flex min-h-11 items-center rounded-ui bg-panel-2 px-3 text-ui font-semibold text-fg-2 hover:bg-raise hover:text-fg"
                      >
                        {t(`themes.${th}`, th)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  )
}
