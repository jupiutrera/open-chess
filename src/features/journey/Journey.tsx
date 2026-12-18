import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { TFunction } from 'i18next'
import { useLiveQuery } from 'dexie-react-hooks'
import { BookOpen, CalendarCheck, CaretRight, ClockCounterClockwise, Crosshair, Crown, Eye, Fire, GraduationCap, Horse, Lightning, PuzzlePiece, Rocket, Sword, Target } from '@phosphor-icons/react'
import { CoinDrop, PageHeader, Panel, ProgressBar, SkeletonText, useNow } from '../../ui/kit'
import { db, kvGet, kvSet } from '../../db/db'
import { useSettings } from '../../settings'
import { localDay } from '../../i18n/format'
import { xpTotal, levelProgress, levelOf } from '../xp'
import { GOAL_IDS, goalProgress } from '../goals/progress'
import { masteryTracks, atlasProgress, type TrackId } from '../mastery/mastery'
import { loadThemeProgress, nextTheme, themeProgress, type ProgressByTheme } from '../puzzles/curriculum'
import { buildPath, pathKey } from '../endgames/path'
import { loadLeague } from '../league/store'
import { dailyPuzzle, triedIn } from '../puzzles/puzzlesData'
import { buildPlan, buildProfile, dayProgress, planIsCurrent, type WeeklyPlan } from '../weaknesses/profile'
import { ACHIEVEMENTS, unlockedAchievements } from '../achievements/achievements'
import { AchievementsGrid } from '../achievements/AchievementsPage'
import { dueCount, loadMemory } from '../lessons/practice'
import { buildJourney, type JourneyStep } from './plan'
import { claimCompletedQuests, questProgress, questsForDay, type QuestKind } from '../quests/quests'
import { STAGE_IDS, STAGE_MIN_LEVEL, STYLE_IDS, evolutionOf, resolveStyle, type PawnStyle } from '../evolution/evolution'
import { PawnAvatar } from '../evolution/PawnAvatar'

/** Every ladder points at the surface that raises it — the same map the Goals atlas uses. */
const TRACK_WHERE: Record<TrackId, string> = {
  training: '/achievements',
  tactics: '/puzzles/rated',
  calculation: '/puzzles',
  openings: '/openings',
  endgames: '/endgames',
  lessons: '/lessons',
  stars: '/lessons',
  competition: '/league',
  botGames: '/play',
  consistency: '/puzzles/daily',
  mistakes: '/puzzles/mistakes',
  notation: '/lessons/notation',
}

const STEP_ICON = {
  streak: Fire,
  daily: CalendarCheck,
  reviews: ClockCounterClockwise,
  weak: Crosshair,
  theme: Lightning,
  endgame: Crown,
  lesson: GraduationCap,
  rush: Rocket,
  play: Horse,
} as const

const QUEST_ICON: Record<QuestKind, typeof Fire> = {
  puzzles: PuzzlePiece,
  cleanPuzzles: Lightning,
  mistakes: Target,
  cards: BookOpen,
  endgames: Crown,
  games: Sword,
  lessons: GraduationCap,
  practice: ClockCounterClockwise,
  gym: Eye,
}

function stepText(step: JourneyStep, themeP: ProgressByTheme, t: TFunction): { title: string; sub?: string } {
  const themeLabel = (id: string) => t(`themes.${id}`, id)
  switch (step.kind) {
    case 'streak':
      return { title: t('journey.step.streak', { count: step.count ?? 0 }), sub: t('journey.step.streakSub') }
    case 'daily':
      return { title: t('puzzles.daily'), sub: t('journey.step.dailySub') }
    case 'reviews':
      return { title: t('journey.step.reviews', { count: step.count ?? 0 }), sub: t('journey.step.reviewsSub') }
    case 'weak':
      return { title: t('journey.step.weak'), sub: t('journey.step.weakSub', { theme: themeLabel(step.theme ?? ''), count: step.count ?? 0 }) }
    case 'theme': {
      const p = themeP.get(step.theme ?? '') ?? themeProgress(0)
      return {
        title: t('home.tacticsPath'),
        sub: `${themeLabel(step.theme ?? '')} · ${t('puzzles.toNextLevel', { solved: p.intoLevel, needed: p.neededForNext, level: p.level + 1 })}`,
      }
    }
    case 'endgame':
      return { title: t('home.endgamePath'), sub: step.patternId ? t(`endgames.patterns.${step.patternId}.name`) : undefined }
    case 'lesson':
      return { title: t('journey.step.lesson'), sub: t('journey.step.lessonSub') }
    case 'rush':
      return { title: t('journey.step.rush'), sub: `${t('puzzles.rush3')} · ${t('puzzles.best')}: ${step.best ?? 0}` }
    case 'play':
      return { title: t('home.playBot'), sub: t('home.playBotSub') }
  }
}

/**
 * Your journey: the level you have earned, today's personalised next steps, the weekly
 * weakness plan, every learning ladder and the achievement collection — one screen for
 * "where am I and what next", reached from the trophy button beside the level chip.
 * Everything is derived from the training history, like the rest of the gamification.
 */
export default function Journey() {
  const { t } = useTranslation()
  const lang = useSettings((s) => s.lang)
  const now = useNow()
  const [dailyDone, setDailyDone] = useState<boolean | null>(null)
  useEffect(() => {
    let live = true
    void dailyPuzzle()
      .then(async (p) => {
        if (live && p) setDailyDone(await triedIn(p.id, 'daily'))
      })
      .catch(() => {})
    return () => {
      live = false
    }
  }, [])

  const state = useLiveQuery(async () => {
    const [xp, attempts, games, drills, lessonRows, endgameRows, gymDaysRow, rushBest, unlocked, storedPlan, memory, questClaims, learnStreakRow, pawnStyleRow, themeP, league] =
      await Promise.all([
        xpTotal(),
        db.puzzleAttempts.toArray(),
        db.games.filter((g) => !g.deleted).toArray(),
        db.drillAttempts.toArray(),
        db.lessonProgress.filter((l) => !l.deleted).toArray(),
        db.endgames.toArray(),
        db.kv.get('gymDays'),
        kvGet<Record<string, number>>('rushBest', {}),
        unlockedAchievements(),
        kvGet<WeeklyPlan | null>('weeklyPlan', null),
        loadMemory(),
        kvGet<Record<string, string[]>>('questClaims', {}),
        kvGet<{ last: string }>('learnStreak', { last: '' }),
        kvGet<PawnStyle>('pawnStyle', {}),
        loadThemeProgress(),
        loadLeague(),
      ])
    const progress = goalProgress(attempts, games, drills)
    const distinct = <T,>(rows: T[], key: (row: T) => string) => new Set(rows.map(key)).size
    const completions = attempts.filter((a) => !a.deleted && (a.solved || a.completed))
    const correctDrills = drills.filter((d) => d.correct)
    const mastery = masteryTracks({
      xp,
      puzzleCompletions: distinct(completions, (a) => a.puzzleId),
      themeLevels: [...themeP.values()].reduce((n, p) => n + p.level, 0),
      openingRecalls: distinct(correctDrills.filter((d) => d.kind !== 'endgame'), (d) => d.epd),
      endgameBelts: buildPath(pathKey(endgameRows)).reduce((n, node) => n + node.belt, 0),
      lessonsCompleted: lessonRows.filter((l) => l.completed).length,
      lessonStars: lessonRows.reduce((n, l) => n + (l.stars ?? 0), 0),
      leagueRating: league?.rating.rating ?? 0,
      botGames: games.filter((g) => !g.deleted && g.source === 'bot' && g.result !== '*').length,
      longestStreak: progress.longestStreak,
      mistakeSolves: distinct(completions.filter((a) => a.mode === 'mistakes'), (a) => a.puzzleId),
      gymDays: Array.isArray(gymDaysRow?.value) ? gymDaysRow.value.length : 0,
    })
    const profile = buildProfile(games)
    const plan = planIsCurrent(storedPlan, new Date()) ? storedPlan : profile.games >= 3 ? buildPlan(profile, new Date(), profile.mistakes.length > 0) : null
    const planDay = plan?.days.find((d) => d.day === localDay(now)) ?? null
    const frontier = buildPath(pathKey(endgameRows)).find((n) => n.state === 'frontier' || n.state === 'open')
    const todayKey = localDay(now)
    const gymDaysArr = Array.isArray(gymDaysRow?.value) ? (gymDaysRow.value as string[]) : []
    const cleanToday = new Set(attempts.filter((a) => !a.deleted && a.solved && a.puzzleId && localDay(a.date) === todayKey).map((a) => a.puzzleId)).size
    return {
      xp,
      progress,
      mastery,
      themeP,
      unlocked,
      dueReviews: dueCount(memory, now),
      rushBest3: rushBest['3'] ?? 0,
      nextThemeId: nextTheme(themeP)?.id ?? null,
      weakTheme: profile.weaknesses[0]?.theme ?? null,
      weakCount: profile.weaknesses[0]?.count ?? 0,
      endgamePatternId: frontier?.pattern.id ?? null,
      lessonInProgress: lessonRows.filter((l) => !l.completed).sort((a, b) => b.updatedAt - a.updatedAt)[0]?.lessonId ?? null,
      planDay,
      planDone: planDay ? dayProgress(planDay, attempts) : 0,
      questClaims,
      questCounts: {
        puzzles: progress.today.counts.puzzles,
        mistakes: progress.today.counts.mistakes,
        cards: progress.today.counts.cards,
        endgames: progress.today.counts.endgames,
        games: progress.today.counts.games,
        cleanPuzzles: cleanToday,
        lessons: lessonRows.filter((l) => localDay(l.updatedAt) === todayKey).length,
        practice: learnStreakRow.last === todayKey ? 1 : 0,
        gym: gymDaysArr.includes(todayKey) ? 1 : 0,
      },
      pawnStyle: pawnStyleRow,
      masteryTotal: mastery.reduce((sum, tr) => sum + tr.level, 0),
    }
  }, [now])

  const weekday = new Intl.DateTimeFormat(lang, { weekday: 'short' })
  const lp = state ? levelProgress(state.xp) : null
  const steps = state
    ? buildJourney({
        streak: state.progress.streak,
        trainedToday: GOAL_IDS.some((id) => state.progress.today.counts[id] > 0),
        dailyDone,
        dueReviews: state.dueReviews,
        weakTheme: state.weakTheme,
        weakCount: state.weakCount,
        nextThemeId: state.nextThemeId,
        endgamePatternId: state.endgamePatternId,
        lessonInProgress: state.lessonInProgress,
        rushBest3: state.rushBest3,
      })
    : []

  const xpLevel = state ? levelOf(state.xp) : 1
  const stageIdx = state ? evolutionOf(xpLevel, state.pawnStyle.floor ?? 0, state.masteryTotal) : 0
  const styleId = resolveStyle(state?.pawnStyle.style)
  const setStyle = (patchStyle: Partial<PawnStyle>) => void kvSet('pawnStyle', { ...state?.pawnStyle, ...patchStyle })
  const dayKey = localDay(now)
  const questProg = state ? questProgress(questsForDay(dayKey), state.questCounts) : []
  const questGuard = useRef('')
  useEffect(() => {
    if (!state || !questProg.some((p) => p.done)) return
    const guard = `${dayKey}:${(state.questClaims[dayKey] ?? []).join(',')}:${questProg.filter((p) => p.done).map((p) => p.def.id).join(',')}`
    if (questGuard.current === guard) return
    questGuard.current = guard
    void claimCompletedQuests(dayKey, questProg)
  }, [state, dayKey, questProg])

  // quests claimed while watching pay out visibly: the coin drops on the reward label as it flips
  const [freshClaims, setFreshClaims] = useState<readonly string[]>([])
  const prevClaims = useRef<Set<string> | null>(null)
  useEffect(() => {
    if (!state) return
    const today = state.questClaims[dayKey] ?? []
    if (prevClaims.current === null) {
      prevClaims.current = new Set(today)
      return
    }
    const fresh = today.filter((id) => !prevClaims.current!.has(id))
    prevClaims.current = new Set(today)
    if (fresh.length) {
      setFreshClaims(fresh)
      const timer = window.setTimeout(() => setFreshClaims([]), 1600)
      return () => window.clearTimeout(timer)
    }
  }, [state, dayKey])

  return (
    <div className="mx-auto max-w-3xl pb-8">
      <PageHeader
        title={t('journey.title')}
        back="/"
        right={
          state && state.progress.streak > 0 ? (
            <span className="tabular flex items-center gap-1.5 text-sm font-extrabold text-[var(--accent-mark,var(--win-text))]">
              <Fire size={20} weight="fill" aria-hidden="true" />
              {t('goals.streak', { count: state.progress.streak })}
            </span>
          ) : undefined
        }
      />
      <div className="grid gap-5 px-4 lg:px-6">
        {!state || !lp ? (
          <Panel className="space-y-3 p-4">
            <SkeletonText width="60%" />
            <SkeletonText width="80%" />
          </Panel>
        ) : (
          <>
            <Panel className="p-4">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <div className="text-sm font-bold text-fg-3">{t('mastery.playerLevel')}</div>
                  <div className="text-3xl font-black">{t('mastery.level', { level: lp.level })}</div>
                </div>
                <span className="tabular text-sm font-bold text-fg-2">{t('mastery.xp', { xp: state.xp })}</span>
              </div>
              <ProgressBar value={lp.into} max={lp.span} className="mt-3" />
              <div className="mt-1.5 flex items-center justify-between gap-3 text-xs text-fg-3">
                <span className="tabular">
                  {lp.into} / {lp.span}
                </span>
                <span className="tabular">
                  {t('journey.bestStreak', { count: state.progress.longestStreak })}
                </span>
              </div>
              <ol className="mt-4 grid grid-cols-7 gap-1.5" aria-label={t('goals.week')}>
                {state.progress.week.map((d) => (
                  <li
                    key={d.day}
                    className={`flex flex-col items-center gap-1.5 rounded-lg px-1 py-2 ${d.day === state.progress.today.day ? 'bg-raise' : ''}`}
                  >
                    <span className="text-[11px] font-bold text-fg-3">{weekday.format(d.date)}</span>
                    <span className={`h-2.5 w-2.5 rounded-full ${d.met > 0 ? 'bg-accent' : 'bg-line'}`} aria-hidden="true" />
                    <span className="tabular text-[11px] text-fg-3">{d.met}</span>
                  </li>
                ))}
              </ol>
            </Panel>

            <section data-testid="pawn-panel">
              <Panel className="p-4">
                <div className="flex flex-col items-center text-center">
                  <PawnAvatar stage={stageIdx} styleId={styleId} height={172} />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-bold text-fg-3">{t('evolution.title')}</div>
                    <div className={stageIdx === 6 ? 'text-2xl font-black text-[var(--warn,#c9a227)]' : 'text-2xl font-black'}>{t(`evolution.stage.${STAGE_IDS[stageIdx]}`)}</div>
                    {stageIdx < 5 ? (
                      <>
                        <div className="text-xs font-bold text-fg-3">{t('evolution.nextAt', { level: STAGE_MIN_LEVEL[stageIdx + 1] })}</div>
                        <ProgressBar value={Math.max(0, xpLevel - STAGE_MIN_LEVEL[stageIdx])} max={Math.max(1, STAGE_MIN_LEVEL[stageIdx + 1] - STAGE_MIN_LEVEL[stageIdx])} className="mt-2" />
                      </>
                    ) : stageIdx === 5 ? (
                      <div className="text-xs font-bold text-fg-3">{t('evolution.nextGolden')}</div>
                    ) : (
                      <div className="text-xs font-bold text-fg-3">{t('evolution.maxStage')}</div>
                    )}
                  </div>
                </div>
                <div className="mt-4 text-left">
                  <div className="text-sm font-bold">{t('evolution.styleTitle')}</div>
                  <div className="mt-2 flex items-center gap-2">
                    <img src={`${import.meta.env.BASE_URL}pawn/${styleId}/pawn-front.webp?v=2`} alt="" className="h-11 w-11 shrink-0 rounded-full object-contain" />
                    <select
                      aria-label={t('evolution.styleTitle')}
                      value={styleId}
                      onChange={(e) => setStyle({ style: e.target.value })}
                      className="min-h-11 min-w-0 flex-1 rounded-full border-2 border-line bg-panel-2 px-3 text-sm font-bold text-fg"
                    >
                      {STYLE_IDS.map((id) => (
                        <option key={id} value={id}>
                          {t(`evolution.style.${id}`)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <p className="mt-1 text-xs text-fg-3">{t('evolution.rotateHint')}</p>
                </div>
                <div className="mt-4 grid grid-cols-4 gap-2">
                  {(['tactics', 'endgames', 'notation', 'lessons'] as const).map((id) => (
                    <div key={id} className="text-center">
                      <div className="truncate text-[11px] font-bold text-fg-3">{t(`mastery.track.${id}`)}</div>
                      <ProgressBar value={state.mastery.find((tr) => tr.id === id)?.level ?? 0} max={10} className="mt-1" />
                    </div>
                  ))}
                </div>
                              </Panel>
            </section>

            <section data-testid="journey-steps">
              <h2 className="mb-2 text-lg font-extrabold">{t('journey.today')}</h2>
              <Panel className="divide-y divide-line overflow-hidden">
                {steps.map((step, i) => {
                  const Icon = STEP_ICON[step.kind]
                  const { title, sub } = stepText(step, state.themeP, t)
                  return (
                    <Link key={`${step.kind}-${step.to}`} to={step.to} className="block px-4 py-3 transition-colors duration-150 hover:bg-raise">
                      <div className="flex items-center gap-3">
                        <span
                          className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${i === 0 ? 'bg-accent text-white' : 'bg-raise text-fg-2'}`}
                        >
                          <Icon size={20} weight="fill" aria-hidden="true" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-bold">{title}</span>
                          {sub && <span className="tabular block truncate text-sm text-fg-3">{sub}</span>}
                        </span>
                        <CaretRight size={18} className="shrink-0 text-fg-3" />
                      </div>
                    </Link>
                  )
                })}
              </Panel>
            </section>

            <section data-testid="daily-quests">
              <h2 className="mb-2 text-lg font-extrabold">{t('quests.title')}</h2>
              <Panel className="divide-y divide-line overflow-hidden">
                {questProg.map((p) => {
                  const Icon = QUEST_ICON[p.def.kind]
                  const claimed = (state.questClaims[dayKey] ?? []).includes(p.def.id)
                  return (
                    <div key={p.def.id} className="flex items-center gap-3 px-4 py-3">
                      <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${claimed ? 'bg-accent text-white' : 'bg-raise text-fg-2'}`}>
                        <Icon size={20} weight="fill" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-bold">{t(`quests.${p.def.id}.name`, { need: p.def.need })}</span>
                        <span className="mt-1.5 block w-36 sm:w-48">
                          <ProgressBar value={Math.min(p.have, p.def.need)} max={p.def.need} />
                        </span>
                      </span>
                      <span className="tabular shrink-0 text-right">
                        <span className="block text-sm font-bold text-fg-2">
                          {Math.min(p.have, p.def.need)}/{p.def.need}
                        </span>
                        <span className={`relative block text-xs font-bold ${freshClaims.includes(p.def.id) ? 'xp-land ' : ''}${claimed ? 'text-[var(--accent-mark,var(--win-text))]' : 'text-fg-3'}`}>
                          {claimed ? t('quests.claimed') : t('quests.reward', { xp: p.def.reward })}
                          {freshClaims.includes(p.def.id) && (
                            <>
                              <CoinDrop />
                              <span className="xp-float" aria-hidden="true">
                                +{p.def.reward}
                              </span>
                            </>
                          )}
                        </span>
                      </span>
                    </div>
                  )
                })}
              </Panel>
            </section>

            {state.planDay && (
              <section>
                <h2 className="mb-2 text-lg font-extrabold">{t('journey.weekPlan')}</h2>
                <Panel className="overflow-hidden">
                  <Link to="/training" className="block px-4 py-3 transition-colors duration-150 hover:bg-raise">
                    <div className="flex items-center gap-3">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-raise text-fg-2">
                        <Crosshair size={20} weight="fill" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-bold">
                          {state.planDay.theme === 'mistakes' ? t('puzzles.mistakes') : t(`themes.${state.planDay.theme}`, state.planDay.theme)}
                        </span>
                        <span className="tabular block truncate text-sm text-fg-3">
                          {t('journey.weekPlanSub', { done: state.planDone, count: state.planDay.count })}
                        </span>
                      </span>
                      <CaretRight size={18} className="shrink-0 text-fg-3" />
                    </div>
                  </Link>
                </Panel>
              </section>
            )}

            <section data-testid="mastery-atlas">
              <div className="mb-2 flex items-center justify-between gap-2">
                <h2 className="text-lg font-extrabold">{t('mastery.title')}</h2>
                <span className="tabular text-sm font-bold text-fg-3">{t('mastery.atlasProgress', atlasProgress(state.mastery))}</span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {state.mastery.map((track) => (
                  <Link
                    key={track.id}
                    to={TRACK_WHERE[track.id]}
                    className="block rounded-xl transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <Panel className={`h-full p-3 transition-colors duration-150 hover:bg-raise ${track.maxed ? 'border border-warn/50 bg-warn/5' : ''}`}>
                      <div className="flex items-center gap-2">
                        <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-xs font-black ${track.level ? 'bg-accent/15 text-accent' : 'bg-raise text-fg-3'}`}>
                          {track.level}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-extrabold">{t(`mastery.track.${track.id}`)}</div>
                          <div className="tabular text-xs text-fg-3">
                            {track.maxed ? t('mastery.maxed') : t('mastery.next', { value: track.value, next: track.nextAt })}
                          </div>
                        </div>
                      </div>
                      <ProgressBar value={track.ratio} max={1} className="mt-2" />
                    </Panel>
                  </Link>
                ))}
              </div>
            </section>

            <section>
              <div className="mb-2 flex items-center justify-between gap-2">
                <h2 className="text-lg font-extrabold">{t('achievements.title')}</h2>
                <span className="tabular text-sm font-bold text-fg-3">
                  {(Object.keys(ACHIEVEMENTS) as (keyof typeof ACHIEVEMENTS)[]).filter((id) => state.unlocked[id]).length}/{Object.keys(ACHIEVEMENTS).length}
                </span>
              </div>
              <AchievementsGrid unlocked={state.unlocked} />
            </section>
          </>
        )}
      </div>
    </div>
  )
}
