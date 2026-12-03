import { useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useLiveQuery } from 'dexie-react-hooks'
import { ArrowsClockwise, CaretRight, CheckCircle, Target, TrendDown, TrendUp } from '@phosphor-icons/react'
import { PageHeader, Panel, SkeletonText } from '../../ui/kit'
import { db, kvGet, kvSet } from '../../db/db'
import { fmtDecimal } from '../../i18n/format'
import { useSettings } from '../../settings'
import { FORM_MIN_GAMES, recentForm, type Form, type FormSample } from './form'
import { PHASES, TREND_GAMES, buildPlan, buildProfile, dayKey, dayProgress, planIsCurrent, weekStart, type PlanDay, type Profile, type WeeklyPlan } from './profile'

/** Below this many reviewed games the profile is mostly noise. */
const MIN_GAMES = 3
const PLAN_KEY = 'weeklyPlan'

export default function Training() {
  const { t } = useTranslation()
  const games = useLiveQuery(() => db.games.filter((g) => !g.deleted && !!g.review && !!g.userColor).toArray(), [])
  const profile = useMemo(() => (games ? buildProfile(games) : undefined), [games])
  const ready = !!profile && profile.games >= MIN_GAMES
  const form = useMemo(() => (games ? recentForm(games) : undefined), [games])

  // the stored plan, live (a sync pull or another tab may write it) and only while it is this week's;
  // a new one is made once the profile can back it
  const stored = useLiveQuery(() => kvGet<WeeklyPlan | null>(PLAN_KEY, null), [])
  const plan = stored === undefined ? undefined : planIsCurrent(stored, new Date()) ? stored : null
  const makePlan = (p: Profile) => void kvSet(PLAN_KEY, buildPlan(p, new Date(), p.mistakes.length > 0))
  useEffect(() => {
    if (plan === null && profile && profile.games >= MIN_GAMES) void kvSet(PLAN_KEY, buildPlan(profile, new Date(), profile.mistakes.length > 0))
  }, [plan, profile])

  return (
    <div className="mx-auto max-w-4xl pb-8">
      <PageHeader title={t('training.title')} />
      <div className="grid gap-4 px-4 lg:px-6">
        {!profile ? (
          <Panel className="space-y-3 p-4">
            <SkeletonText width="60%" />
            <SkeletonText width="80%" />
          </Panel>
        ) : !ready ? (
          <Panel className="flex flex-col items-start gap-3 p-5">
            <Target size={36} weight="duotone" className="text-accent" />
            <p className="text-fg-2">{t('training.empty', { count: MIN_GAMES })}</p>
            <div className="flex flex-wrap gap-2">
              <Link to="/games" className="btn btn-primary">
                {t('training.toGames')}
              </Link>
              <Link to="/import" className="btn">
                {t('training.toImport')}
              </Link>
            </div>
          </Panel>
        ) : (
          <>
            <p className="text-fg-2">{t('training.basedOn', { count: profile.games, moves: profile.moves })}</p>
            <Weaknesses profile={profile} />
            {plan && <Plan plan={plan} onRedo={() => makePlan(profile)} />}
            {form && form.recent.games > 0 && <RecentForm form={form} />}
            <div className="grid gap-4 lg:grid-cols-2">
              <Phases profile={profile} />
              <Openings profile={profile} />
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function Weaknesses({ profile }: { profile: Profile }) {
  const { t } = useTranslation()
  const lang = useSettings((s) => s.lang)
  const date = new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'short' })
  return (
    <section>
      <h2 className="mb-2 text-[18px] font-extrabold">{t('training.weakTitle')}</h2>
      {profile.weaknesses.length === 0 ? (
        <Panel className="p-4 text-fg-2">{t('training.noThemes')}</Panel>
      ) : (
        <div className="grid gap-3 sm:grid-cols-3">
          {profile.weaknesses.map((w, i) => (
            <Panel key={w.theme} className="flex flex-col gap-2 p-4">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[17px] font-extrabold">
                  {i + 1}. {t(`themes.${w.theme}`, w.theme)}
                </span>
                <span className="tabular shrink-0 text-[13px] text-fg-3">{t('training.times', { count: w.count })}</span>
              </div>
              <ul className="space-y-1 text-[14px]">
                {w.examples.map((m) => (
                  <li key={`${m.gameId}:${m.ply}`}>
                    <Link to={`/review/${m.gameId}?ply=${m.ply}`} className="text-fg-2 underline-offset-2 hover:text-fg hover:underline">
                      {t('training.example', { date: date.format(m.date) })}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link to={`/puzzles/rated?theme=${w.theme}`} className="btn mt-auto">
                {t('training.train')}
              </Link>
            </Panel>
          ))}
        </div>
      )}
      {profile.trend && profile.trend.recent.per100 !== profile.trend.before.per100 && <Trend {...profile.trend} />}
    </section>
  )
}

function Trend({ recent, before }: NonNullable<Profile['trend']>) {
  const { t } = useTranslation()
  const better = recent.per100 < before.per100
  const Icon = better ? TrendDown : TrendUp
  return (
    <p className={`mt-3 flex items-center gap-2 text-[14px] ${better ? 'text-accent' : 'text-danger'}`}>
      <Icon size={20} weight="bold" className="shrink-0" />
      {t(better ? 'training.trendBetter' : 'training.trendWorse', { games: TREND_GAMES, recent: fmtDecimal(recent.per100), before: fmtDecimal(before.per100) })}
    </p>
  )
}

/** The last 30 days against the 30 before, and how each colour went. */
function RecentForm({ form }: { form: Form }) {
  const { t } = useTranslation()
  const figure = (s: FormSample) => (s.per100 === null ? '–' : fmtDecimal(s.per100))
  const { change } = form
  const Icon = change !== null && change > 0 ? TrendUp : TrendDown
  return (
    <section>
      <h2 className="mb-2 text-[18px] font-extrabold">{t('training.formTitle')}</h2>
      <Panel className="p-4">
        <div className="flex items-baseline gap-3">
          <span className="tabular text-[28px] font-extrabold leading-none">{figure(form.recent)}</span>
          <span className="min-w-0 text-[13px] text-fg-3">
            {t('training.per100')} · {form.recent.per100 === null ? t('training.formFew') : t('training.games', { count: form.recent.games })}
          </span>
        </div>
        {change === null ? (
          <p className="mt-3 text-[14px] text-fg-3">{t('training.formNoCompare', { games: FORM_MIN_GAMES })}</p>
        ) : change === 0 ? (
          <p className="mt-3 text-[14px] text-fg-2">{t('training.formSame')}</p>
        ) : (
          <p className={`mt-3 flex items-center gap-2 text-[14px] ${change < 0 ? 'text-accent' : 'text-danger'}`}>
            <Icon size={20} weight="bold" className="shrink-0" />
            {t(change < 0 ? 'training.formBetter' : 'training.formWorse', { diff: fmtDecimal(Math.abs(change)) })}
          </p>
        )}
        <ul className="mt-3 divide-y divide-line border-t border-line text-[14px]">
          {(['white', 'black'] as const).map((side) => {
            const s = form[side]
            return (
              <li key={side} className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 py-2 last:pb-0">
                <span className="font-semibold">{t(side === 'white' ? 'training.formWhite' : 'training.formBlack')}</span>
                <span className="tabular min-w-0 flex-1 text-[13px] text-fg-3">{t('training.formRecord', { wins: s.wins, draws: s.draws, losses: s.losses })}</span>
                <span className="tabular shrink-0 text-fg-2">{figure(s)}</span>
              </li>
            )
          })}
        </ul>
      </Panel>
    </section>
  )
}

function Plan({ plan, onRedo }: { plan: WeeklyPlan; onRedo: () => void }) {
  const { t } = useTranslation()
  const lang = useSettings((s) => s.lang)
  const start = weekStart(new Date()).getTime()
  const attempts = useLiveQuery(() => db.puzzleAttempts.where('date').aboveOrEqual(start).toArray(), [start])
  const today = dayKey(new Date())
  const weekday = new Intl.DateTimeFormat(lang, { weekday: 'long' })
  const label = (d: PlanDay) => (d.theme === 'mistakes' ? t('training.mistakesDay') : t(`themes.${d.theme}`, d.theme))
  return (
    <section>
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 className="text-[18px] font-extrabold">{t('training.planTitle')}</h2>
        <button className="btn btn-ghost min-h-9 px-2 text-[14px]" onClick={onRedo}>
          <ArrowsClockwise size={18} weight="bold" /> {t('training.regenerate')}
        </button>
      </div>
      <Panel className="divide-y divide-line overflow-hidden">
        {plan.days.map((d) => {
          const done = Math.min(d.count, dayProgress(d, (attempts ?? []).filter((a) => !a.deleted)))
          const isToday = d.day === today
          const [y, m, day] = d.day.split('-').map(Number)
          return (
            <Link
              key={d.day}
              to={d.theme === 'mistakes' ? '/puzzles/mistakes' : `/puzzles/rated?theme=${d.theme}`}
              className={`flex items-center gap-3 px-4 py-3 transition-colors duration-150 hover:bg-raise ${isToday ? 'bg-raise' : ''}`}
              aria-current={isToday ? 'date' : undefined}
            >
              <span className="w-24 shrink-0 text-[13px] font-semibold capitalize text-fg-3">
                {isToday ? t('training.today') : weekday.format(new Date(y, m - 1, day))}
              </span>
              <span className="min-w-0 flex-1 truncate font-bold">{label(d)}</span>
              {done >= d.count ? (
                <CheckCircle size={22} weight="fill" className="shrink-0 text-accent" aria-label={t('training.dayDone')} />
              ) : (
                <span className="tabular shrink-0 text-[13px] text-fg-3">{t('training.progress', { done, count: d.count })}</span>
              )}
              <CaretRight size={18} className="shrink-0 text-fg-3" />
            </Link>
          )
        })}
      </Panel>
    </section>
  )
}

function Phases({ profile }: { profile: Profile }) {
  const { t } = useTranslation()
  const max = Math.max(1, ...PHASES.map((p) => profile.byPhase[p].per100))
  return (
    <Panel className="p-4">
      <h2 className="mb-1 font-extrabold">{t('training.phaseTitle')}</h2>
      <p className="mb-3 text-[13px] text-fg-3">{t('training.per100')}</p>
      <div className="space-y-2.5">
        {PHASES.map((p) => {
          const r = profile.byPhase[p]
          return (
            <div key={p}>
              <div className="flex justify-between text-[14px]">
                <span className="font-semibold">{t(`themes.${p}`)}</span>
                <span className="tabular text-fg-2">{r.moves ? fmtDecimal(r.per100) : '–'}</span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-panel-2">
                <div className="h-full origin-left rounded-full bg-accent" style={{ transform: `scaleX(${r.per100 / max})` }} />
              </div>
            </div>
          )
        })}
      </div>
    </Panel>
  )
}

function Openings({ profile }: { profile: Profile }) {
  const { t } = useTranslation()
  return (
    <Panel className="p-4">
      <h2 className="mb-1 font-extrabold">{t('training.openingTitle')}</h2>
      <p className="mb-3 text-[13px] text-fg-3">{t('training.per100')}</p>
      {profile.byOpening.length === 0 ? (
        <p className="text-[14px] text-fg-2">{t('training.noOpenings')}</p>
      ) : (
        <ul className="divide-y divide-line text-[14px]">
          {profile.byOpening.slice(0, 5).map((o) => (
            <li key={o.name} className="flex items-baseline gap-2 py-2">
              <span className="min-w-0 flex-1 truncate font-semibold">{o.name}</span>
              <span className="tabular shrink-0 text-[12px] text-fg-3">{t('training.games', { count: o.games })}</span>
              <span className="tabular w-10 shrink-0 text-right text-fg-2">{fmtDecimal(o.per100)}</span>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  )
}
