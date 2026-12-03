import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useLiveQuery } from 'dexie-react-hooks'
import { CaretRight, CheckCircle, Fire, Medal } from '@phosphor-icons/react'
import { PageHeader, Panel, SkeletonText, useNow } from '../../ui/kit'
import { db } from '../../db/db'
import { useSettings } from '../../settings'
import { GOALS, GOAL_IDS, goalProgress, type GoalId } from './progress'

/** Where each goal is worked on. */
const WHERE: Record<GoalId, string> = { puzzles: '/puzzles/rated', mistakes: '/puzzles/mistakes', games: '/play' }

/** Today's three goals, the last week, the streak and the badges, all read from the history. */
export default function Goals() {
  const { t } = useTranslation()
  const lang = useSettings((s) => s.lang)
  // `now` only re-runs the query: the day changes at midnight with the screen open
  const now = useNow()
  const progress = useLiveQuery(
    async () => goalProgress(await db.puzzleAttempts.toArray(), await db.games.where('source').equals('bot').toArray()),
    [now],
  )
  const weekday = new Intl.DateTimeFormat(lang, { weekday: 'short' })
  const fullDay = new Intl.DateTimeFormat(lang, { weekday: 'long', day: 'numeric', month: 'long' })
  const total = GOAL_IDS.length

  return (
    <div className="mx-auto max-w-4xl pb-8">
      <PageHeader title={t('goals.title')} />
      <div className="grid gap-5 px-4 lg:px-6">
        <p className="text-fg-2">{t('goals.intro')}</p>
        {!progress ? (
          <Panel className="space-y-3 p-4">
            <SkeletonText width="60%" />
            <SkeletonText width="80%" />
          </Panel>
        ) : (
          <>
            <section>
              <div className="mb-2 flex items-center justify-between gap-2">
                <h2 className="text-[18px] font-extrabold">{t('goals.today')}</h2>
                <span className={`flex items-center gap-1.5 text-[14px] font-bold ${progress.streak ? 'text-accent' : 'text-fg-3'}`}>
                  <Fire size={20} weight="fill" aria-hidden="true" />
                  {t('goals.streak', { count: progress.streak })}
                </span>
              </div>
              <Panel className="divide-y divide-line overflow-hidden">
                {GOAL_IDS.map((id) => {
                  const have = Math.min(progress.today.counts[id], GOALS[id])
                  return (
                    <Link key={id} to={WHERE[id]} className="block px-4 py-3 transition-colors duration-150 hover:bg-raise">
                      <div className="flex items-center gap-3">
                        <span className="min-w-0 flex-1 font-bold">{t(`goals.goal.${id}`, { n: GOALS[id] })}</span>
                        {have >= GOALS[id] ? (
                          <CheckCircle size={22} weight="fill" className="shrink-0 text-accent" aria-label={t('training.dayDone')} />
                        ) : (
                          <span className="tabular shrink-0 text-[13px] text-fg-3">
                            {have} / {GOALS[id]}
                          </span>
                        )}
                        <CaretRight size={18} className="shrink-0 text-fg-3" />
                      </div>
                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-panel-2">
                        <div
                          className="h-full origin-left rounded-full bg-accent transition-transform duration-200 motion-reduce:transition-none"
                          style={{ transform: `scaleX(${have / GOALS[id]})` }}
                        />
                      </div>
                    </Link>
                  )
                })}
              </Panel>
              <p className="mt-2 text-[13px] text-fg-3">{t('goals.streakHelp')}</p>
            </section>

            <section>
              <h2 className="mb-2 text-[18px] font-extrabold">{t('goals.week')}</h2>
              <Panel className="p-3">
                <ol className="grid grid-cols-7 gap-1.5">
                  {progress.week.map((d) => (
                    <li key={d.day} className={`flex flex-col items-center gap-2 rounded-lg px-1 py-2.5 ${d.day === progress.today.day ? 'bg-raise' : ''}`}>
                      <span className="sr-only">{t('goals.dayLabel', { date: fullDay.format(d.date), done: d.met, total })}</span>
                      <span aria-hidden="true" className="text-[12px] font-semibold capitalize text-fg-3">
                        {weekday.format(d.date)}
                      </span>
                      <span aria-hidden="true" className="flex gap-1">
                        {GOAL_IDS.map((id, i) => (
                          <span key={id} className={`h-2 w-2 rounded-full ${i < d.met ? 'bg-accent' : 'bg-line'}`} />
                        ))}
                      </span>
                    </li>
                  ))}
                </ol>
              </Panel>
            </section>

            <section>
              <h2 className="mb-2 text-[18px] font-extrabold">{t('goals.badges')}</h2>
              <ul className="grid gap-3 sm:grid-cols-2">
                {progress.badges.map((b) => (
                  <li key={b.id}>
                    <Panel className="flex h-full items-center gap-3 p-4">
                      <Medal size={32} weight={b.earned ? 'fill' : 'regular'} className={`shrink-0 ${b.earned ? 'text-accent' : 'text-fg-3'}`} aria-hidden="true" />
                      <span className="min-w-0 flex-1">
                        <span className={`block font-bold ${b.earned ? '' : 'text-fg-2'}`}>{t(`goals.badge.${b.id}`)}</span>
                        <span className="tabular block text-[13px] text-fg-3">{b.earned ? t('goals.earned') : `${b.have} / ${b.need}`}</span>
                      </span>
                    </Panel>
                  </li>
                ))}
              </ul>
            </section>

            <p className="text-[13px] text-fg-3">{t('goals.note')}</p>
          </>
        )}
      </div>
    </div>
  )
}
