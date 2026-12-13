import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useLiveQuery } from 'dexie-react-hooks'
import { CheckCircle, CaretRight, Fire, LockIcon, Star, Trophy } from '@phosphor-icons/react'
import { PageHeader, Panel } from '../../ui/kit'
import { CATEGORIES, LESSONS } from './lessonData'
import { SYSTEMS, type SystemInfo } from './systems'
import { NodeCircle, Road, PATH_ZIGZAG, PathDots, pathStates } from '../../ui/Path'
import { EXAM_PASS, dueCount, liveStreak, loadMemory, type Streak } from './practice'
import { levelOf, xpTotal } from '../xp'
import { ROAD, STAGE_GLYPHS, evolutionOf, placementFloor, type PawnStyle } from '../evolution/evolution'
import { repairLessonCompletions } from './completion'
import { DRILL_DONE_PREFIX, LESSON_MISTAKES_PREFIX, MISS_PREFIX, hasDrill, partAvailable, repairDrillCompletions } from './systems/drill'

const FAMILIES: SystemInfo['family'][] = ['white-d4', 'white-e4', 'white-flank', 'vs-e4', 'vs-d4', 'beat']
import { db, kvGet, kvSet } from '../../db/db'
import { useSettings } from '../../settings'
import { Board } from '../../board/Board'
import { localize } from '../../i18n/content'
import { fenTurn } from '../../chess/util'

export default function Lessons() {
  const { t } = useTranslation()
  // rows written before closing recaps stopped being a completion gate are repaired here, where
  // the lesson data is already loaded; liveQuery repaints the check marks as the repair lands
  useEffect(() => {
    void Promise.all([repairLessonCompletions(), repairDrillCompletions()])
  }, [])
  const lang = useSettings((s) => s.lang)
  const progress = useLiveQuery(() => db.lessonProgress.filter((p) => !p.deleted).toArray(), [])
  const done = new Set(progress?.filter((p) => p.completed).map((p) => p.lessonId))
  const starsOf = new Map(progress?.map((p) => [p.lessonId, p.stars ?? 0]))
  // what is waiting to be fixed: missed drill positions per system, unfixed lesson mistakes per lesson
  const waiting = useLiveQuery(async () => {
    const rows = await db.kv.filter((r) => r.id.startsWith(MISS_PREFIX) || r.id.startsWith(LESSON_MISTAKES_PREFIX)).toArray()
    return new Map(rows.map((r) => [r.id, Array.isArray(r.value) ? r.value.length : 0]))
  }, [])
  const drillMisses = (system: string) => waiting?.get(MISS_PREFIX + system) ?? 0
  // the memory layer: reviews due today, the learning streak, each system's best exam score
  const memo = useLiveQuery(async () => {
    const [memory, streak, exams, drillDoneRows] = await Promise.all([
      loadMemory(),
      db.kv.get('learnStreak'),
      db.kv.filter((r) => r.id.startsWith('examBest:')).toArray(),
      db.kv.filter((r) => r.id.startsWith(DRILL_DONE_PREFIX) && !r.deleted).toArray(),
    ])
    const due = dueCount(memory)
    return { due, streak: liveStreak((streak?.value as Streak | undefined) ?? { last: '', count: 0, best: 0 }), exams: new Map(exams.map((r) => [r.id.slice('examBest:'.length), r.value as number])), drillDone: new Set(drillDoneRows.map((r) => r.id.slice(DRILL_DONE_PREFIX.length))) }
  }, [])
  const pawnStyle = useLiveQuery(() => kvGet<PawnStyle>('pawnStyle', {}), [])
  const [roadOpen, setRoadOpen] = useState(false)
  const xpLevel = useLiveQuery(() => xpTotal().then(levelOf), [])
  const lessonMisses = (id: string) => waiting?.get(LESSON_MISTAKES_PREFIX + id) ?? 0
  const total = LESSONS.length
  const completed = LESSONS.filter((l) => done.has(l.id)).length
  const showPlacement = pawnStyle !== undefined && !pawnStyle.floor && (xpLevel ?? 0) < 3 && completed === 0
  const roadStage = evolutionOf(xpLevel ?? 1, pawnStyle?.floor ?? 0)
  const next = LESSONS.find((l) => !done.has(l.id))

  return (
    <div className="mx-auto max-w-5xl pb-8">
      <PageHeader title={t('lessons.title')} right={<span className="tabular text-ui font-semibold text-fg-3">{completed}/{total}</span>} />
      <div className="px-4 lg:px-6">
        {/* the daily habit: spaced reviews of everything practised, and the streak that keeps them going */}
        {showPlacement && (
          <Panel className="mb-5 p-4" data-testid="pawn-placement">
            <h2 className="text-lg font-extrabold">{t('evolution.placementTitle')}</h2>
            <p className="mt-1 text-sm text-fg-3">{t('evolution.placementSub')}</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {(['new', 'knows', 'regular'] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  className="btn btn-lg"
                  onClick={() => void kvSet('pawnStyle', { ...pawnStyle, floor: placementFloor(c, { xpLevel: xpLevel ?? 1, lessonsDone: completed }) })}
                >
                  {t(`evolution.opt.${c}`)}
                </button>
              ))}
            </div>
          </Panel>
        )}
        <Panel className="mb-5 flex flex-wrap items-center gap-3 p-4" data-testid="daily-review">
          <span className="flex items-center gap-1 text-lg font-extrabold text-orange-500">
            <Fire size={24} weight="fill" /> {memo?.streak ?? 0}
          </span>
          <div className="min-w-0 flex-1">
            <div className="font-extrabold">{t('practice.review')}</div>
            <div className="text-sm text-fg-2">{memo?.due ? t('practice.due', { count: memo.due }) : t('practice.nothingDue')}</div>
          </div>
          {!!memo?.due && (
            <Link to="/practice/review" className="btn btn-primary min-h-11">
              {t('practice.start')}
            </Link>
          )}
        </Panel>
        {next && (
          <Link to={`/lessons/${next.id}`} className="group mb-5 block">
            <Panel className="grid items-center gap-4 overflow-hidden p-4 transition-colors duration-150 group-hover:bg-raise sm:grid-cols-[180px_1fr]">
              <div className="pointer-events-none hidden sm:block">
                <Board fen={next.steps[0].fen} orientation={fenTurn(next.steps[0].fen)} />
              </div>
              <div>
                <div className="text-sm font-bold text-fg-3">{t(`lessons.category.${next.category}`)}</div>
                <div className="text-xl font-extrabold">{localize(next.title, lang, `lessons.${next.id}.title`)}</div>
                <p className="mt-1 max-w-[60ch] text-fg-2">{localize(next.intro, lang, `lessons.${next.id}.intro`)}</p>
                <span className="btn btn-primary mt-3">{completed ? t('lessons.continue') : t('lessons.start')}</span>
              </div>
            </Panel>
          </Link>
        )}
        <Link to="/lessons/glossary" className="group mb-3 block" data-testid="glossary-card">
          <Panel className="flex items-center gap-4 p-4 transition-colors duration-150 group-hover:bg-raise">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-ui-lg bg-accent/15 text-xl font-black text-accent">A–Z</div>
            <div className="min-w-0 flex-1">
              <div className="text-base font-extrabold">{t('glossary.title')}</div>
              <p className="text-sm text-fg-2">{t('glossary.card')}</p>
            </div>
            <CaretRight size={20} weight="bold" className="shrink-0 text-fg-3" />
          </Panel>
        </Link>
        <Link to="/lessons/notation" className="group mb-5 block">
          <Panel className="flex items-center gap-4 p-4 transition-colors duration-150 group-hover:bg-raise">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-ui-lg bg-accent/15 text-2xl font-black text-accent">e4</div>
            <div className="min-w-0 flex-1">
              <div className="text-base font-extrabold">{t('notation.card.title')}</div>
              <p className="text-sm text-fg-2">{t('notation.card.blurb')}</p>
            </div>
            <CaretRight size={20} weight="bold" className="shrink-0 text-fg-3" />
          </Panel>
        </Link>
        <section className="mb-5" data-testid="systems">
          <h2 className="text-base font-extrabold">{t('lessons.systems.title')}</h2>
          <p className="mb-2 max-w-[70ch] text-sm text-fg-2">{t('lessons.systems.sub')}</p>
          {FAMILIES.filter((fam) => SYSTEMS.some((s) => s.family === fam)).map((fam) => {
            const road = SYSTEMS.filter((s) => s.family === fam).map((sys) => {
              const levels = LESSONS.filter((l) => l.system === sys.id).sort((a, b) => a.level! - b.level!)
              return { sys, levels, doneCount: levels.filter((l) => done.has(l.id)).length }
            })
            const states = pathStates(road.map((r) => ({ passed: r.doneCount > 0, mastered: r.doneCount === r.levels.length && r.levels.length > 0 })))
            return (
              <div key={fam} className="mx-auto mb-3 max-w-2xl">
                <h3 className="mb-1.5 text-xs font-bold uppercase tracking-wide text-fg-3">{t(`lessons.systems.family.${fam}`)}</h3>
                <Road lit={road.map((r) => r.doneCount > 0)} className="grid gap-2 pb-2">
                  {road.map((r, i) => {
                    const { sys, levels, doneCount } = r
                    const state = states[i]
                    const locked = state === 'locked'
                    const nextLevel = levels.find((l) => !done.has(l.id)) ?? levels[0]
                    const showcase = levels[0].steps[1]?.fen ?? levels[0].steps[0].fen
                    const name = localize(sys.name, lang, `systems.${sys.id}.name`)
                    return (
                      <li key={sys.id} className={`relative flex ${PATH_ZIGZAG[i % PATH_ZIGZAG.length]}`}>
                        <div className={`flex w-full max-w-xl items-start gap-3 rounded-2xl border border-line bg-panel p-4 pe-5 ${locked ? 'opacity-70' : ''}`}>
                          <NodeCircle state={state}>
                            {locked ? (
                              <LockIcon size={20} weight="bold" className="text-fg-3" />
                            ) : (
                              <span className="pointer-events-none absolute inset-0 overflow-hidden rounded-full" aria-hidden>
                                <Board fen={showcase} orientation={sys.side} />
                              </span>
                            )}
                            {state === 'mastered' && (
                              <span className="absolute -bottom-1 -right-1 grid h-5 w-5 place-items-center rounded-full bg-panel">
                                <CheckCircle size={18} weight="fill" className="text-accent" />
                              </span>
                            )}
                          </NodeCircle>
                          <div className="min-w-0 flex-1">
                            {locked ? (
                              <>
                                <div className="text-base font-extrabold leading-tight text-fg-3">{name}</div>
                                <div className="text-xs text-fg-3">{t('lessons.lockedHint')}</div>
                              </>
                            ) : (
                              <>
                                <Link to={`/lessons/${nextLevel.id}`} className="block">
                                  <div className="text-base font-extrabold leading-tight">
                                    {name}
                                    {state === 'frontier' && (
                                      <span className="ml-2 inline-block rounded-full bg-accent/15 px-2 py-0.5 text-xs font-bold whitespace-nowrap text-accent">
                                        {t('endgames.startHere')}
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-2 text-xs font-bold text-fg-3">
                                    <span>
                                      {t(sys.side === 'w' ? 'lessons.systems.white' : 'lessons.systems.black')} · {t('lessons.systems.levels', { done: doneCount, total: levels.length })}
                                    </span>
                                    <PathDots filled={doneCount} total={levels.length} label={t('lessons.systems.levels', { done: doneCount, total: levels.length })} />
                                  </div>
                                  <p className="mt-1 text-sm leading-snug text-fg-2">{localize(sys.tagline, lang, `systems.${sys.id}.tagline`)}</p>
                                </Link>
                                <div className="mt-2 flex flex-wrap gap-1.5">
                                  {levels.map((l, li) => {
                                    const stars = starsOf.get(l.id) ?? 0
                                    if (levels.slice(0, li).some((prev) => !done.has(prev.id))) {
                                      return (
                                        <span
                                          key={l.id}
                                          aria-disabled
                                          title={t('lessons.lockedHint')}
                                          className="flex min-h-9 items-center gap-1 rounded-ui bg-panel-2 px-2.5 text-xs font-bold text-fg-3 opacity-70"
                                        >
                                          <LockIcon size={12} weight="bold" /> {t('lessons.level', { n: l.level })}
                                        </span>
                                      )
                                    }
                                    return (
                                      <Link
                                        key={l.id}
                                        to={`/lessons/${l.id}`}
                                        title={localize(l.title, lang, `lessons.${l.id}.title`)}
                                        className={`flex min-h-9 items-center gap-1 rounded-ui px-2.5 text-xs font-bold transition-colors duration-150 ${done.has(l.id) ? 'bg-accent/15 text-accent' : l === nextLevel ? 'bg-accent text-white' : 'bg-panel-2 text-fg-2 hover:bg-raise'}`}
                                      >
                                        {t('lessons.level', { n: l.level })}
                                        {done.has(l.id) && stars > 0 && <span className="tabular">{'★'.repeat(stars)}</span>}
                                        {lessonMisses(l.id) > 0 && (
                                          <span className="tabular rounded-full bg-danger px-1.5 text-[11px] text-white" aria-label={t('lessons.fix.waiting', { count: lessonMisses(l.id) })}>
                                            {lessonMisses(l.id)}
                                          </span>
                                        )}
                                      </Link>
                                    )
                                  })}
                                </div>
                                {hasDrill(sys.id) && (
                                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5" data-testid={`drill-${sys.id}`}>
                                    <span className="text-xs font-bold text-fg-3">{t('lessons.drill.title')}</span>
                                    {(['1', '2', 'full'] as const)
                                      .filter((part) => partAvailable(sys.id, part))
                                      .map((part) => {
                                        const donePart =
                                          part === 'full'
                                            ? memo?.drillDone.has(`${sys.id}:full`) || (memo?.drillDone.has(`${sys.id}:1`) && memo?.drillDone.has(`${sys.id}:2`))
                                            : memo?.drillDone.has(`${sys.id}:${part}`)
                                        return (
                                          <Link
                                            key={part}
                                            to={`/openings/trainer/${sys.side}?system=${sys.id}&part=${part}`}
                                            className={donePart ? 'flex min-h-9 items-center gap-1 rounded-ui border border-success-strong bg-success-strong/15 px-2.5 text-xs font-bold text-fg transition-colors duration-150 hover:bg-raise' : 'flex min-h-9 items-center rounded-ui border border-line px-2.5 text-xs font-bold text-fg-2 transition-colors duration-150 hover:bg-raise'}
                                            title={donePart ? t('lessons.completed') : undefined}
                                            aria-label={donePart ? `${t(`lessons.drill.chip.${part}`)} — ${t('lessons.completed')}` : undefined}
                                            data-testid={`drill-${sys.id}-${part}`}
                                          >
                                            {donePart && <CheckCircle size={14} weight="fill" className="shrink-0 text-accent" />}
                                            {t(`lessons.drill.chip.${part}`)}
                                          </Link>
                                        )
                                      })}
                                    {drillMisses(sys.id) > 0 && (
                                      <Link
                                        to={`/openings/trainer/${sys.side}?system=${sys.id}&part=mistakes`}
                                        className="flex min-h-9 items-center gap-1 rounded-ui border-2 border-danger/60 bg-danger/10 px-2.5 text-xs font-extrabold text-fg"
                                        data-testid={`drill-mistakes-${sys.id}`}
                                      >
                                        {t('lessons.drill.chip.mistakes', { count: drillMisses(sys.id) })}
                                      </Link>
                                    )}
                                  </div>
                                )}
                                <Link
                                  to={`/practice/exam/${sys.id}`}
                                  className={`mt-1.5 inline-flex min-h-9 items-center gap-1 rounded-ui border px-2.5 text-xs font-extrabold ${(memo?.exams.get(sys.id) ?? 0) >= EXAM_PASS ? 'border-success-strong bg-success-strong/15 text-fg' : 'border-warn/60 bg-warn/10 text-fg'}`}
                                  data-testid={`exam-${sys.id}`}
                                >
                                  <Trophy size={14} weight="fill" className="text-warn" /> {t('practice.exam')}
                                  {memo?.exams.has(sys.id) && <span className="tabular font-bold text-fg-2">· {t('practice.best', { score: Math.round((memo.exams.get(sys.id) ?? 0) * 100) })}</span>}
                                </Link>
                              </>
                            )}
                          </div>
                        </div>
                      </li>
                    )
                  })}
                </Road>
              </div>
            )
          })}
        </section>
        {CATEGORIES.filter((cat) => LESSONS.some((l) => l.category === cat)).map((cat) => {
          const road = LESSONS.filter((l) => l.category === cat)
          const states = pathStates(road.map((l) => ({ passed: done.has(l.id), mastered: done.has(l.id) })))
          return (
            <section key={cat} className="mb-5">
              <h2 className="mx-auto mb-2 max-w-2xl text-base font-extrabold">{t(`lessons.category.${cat}`)}</h2>
              <Road lit={road.map((l) => done.has(l.id))} className="mx-auto grid max-w-2xl gap-2 pb-2">
                {road.map((l, i) => {
                  const state = states[i]
                  const locked = state === 'locked'
                  const stars = starsOf.get(l.id) ?? 0
                  const circle = (
                    <NodeCircle state={state}>
                      {state === 'mastered' ? (
                        <CheckCircle size={24} weight="fill" className="text-accent" />
                      ) : locked ? (
                        <LockIcon size={20} weight="bold" className="text-fg-3" />
                      ) : (
                        <span className={`tabular text-lg font-extrabold ${state === 'frontier' ? 'text-accent' : 'text-fg-2'}`}>{i + 1}</span>
                      )}
                    </NodeCircle>
                  )
                  const meta = (
                    <span className="grid min-w-0 flex-1">
                      <span className={`font-bold leading-tight ${locked ? 'text-fg-3' : ''}`}>
                        {localize(l.title, lang, `lessons.${l.id}.title`)}
                        {state === 'frontier' && (
                          <span className="ml-2 inline-block rounded-full bg-accent/15 px-2 py-0.5 text-xs font-bold whitespace-nowrap text-accent">{t('endgames.startHere')}</span>
                        )}
                      </span>
                      <span className="truncate text-sm text-fg-3">{localize(l.intro, lang, `lessons.${l.id}.intro`)}</span>
                      {locked && <span className="text-xs text-fg-3">{t('lessons.lockedHint')}</span>}
                    </span>
                  )
                  const starsWidget = done.has(l.id) && stars > 0 ? (
                    <span className="flex shrink-0 items-center gap-0.5" aria-label={t('lessons.stars', { count: starsOf.get(l.id) })}>
                      {[1, 2, 3].map((s) => (
                        <Star key={s} size={14} weight={s <= (starsOf.get(l.id) ?? 0) ? 'fill' : 'bold'} className={s <= (starsOf.get(l.id) ?? 0) ? 'text-warn' : 'text-fg-3 opacity-40'} />
                      ))}
                    </span>
                  ) : locked ? null : (
                    <span className="tabular text-xs text-fg-3">{l.steps.length}</span>
                  )
                  const cls = `flex w-full max-w-xl items-center gap-3 rounded-2xl border border-line bg-panel p-4 pe-5 ${locked ? 'opacity-70' : 'transition-colors hover:bg-raise'}`
                  return (
                    <li key={l.id} className={`relative flex ${PATH_ZIGZAG[i % PATH_ZIGZAG.length]}`}>
                      {locked ? (
                        <div className={cls} aria-disabled title={t('lessons.lockedHint')}>
                          {circle}
                          {meta}
                          {starsWidget}
                        </div>
                      ) : (
                        <Link to={`/lessons/${l.id}`} className={cls}>
                          {circle}
                          {meta}
                          {starsWidget}
                        </Link>
                      )}
                    </li>
                  )
                })}
              </Road>
            </section>
          )
        })}
        <div className="mb-5">
          <Link to="/masterclass" className="btn btn-lg w-full sm:w-auto">
            {t('masterclass.title')}
          </Link>
        </div>
        <Panel className="mb-5 p-4" data-testid="pawn-road">
          <button
            type="button"
            className="flex min-h-11 w-full items-center gap-2 text-left"
            aria-expanded={roadOpen}
            onClick={() => setRoadOpen((o) => !o)}
          >
            <CaretRight size={18} className={`shrink-0 text-fg-3 transition-transform duration-150 ${roadOpen ? 'rotate-90' : ''}`} aria-hidden="true" />
            <span className="text-lg font-extrabold">{t('evolution.roadTitle')}</span>
            <span className="text-sm font-bold text-accent">{t(`evolution.stage.${ROAD[roadStage].stage}`)}</span>
            <span className="text-xs font-bold text-fg-3">{t('evolution.youAreHere')}</span>
          </button>
          {roadOpen && (
            <ol className="mt-3 space-y-3">
            {ROAD.map((row, i) => (
              <li key={row.stage} className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
                <span className="text-xl leading-none" aria-hidden="true">{STAGE_GLYPHS[i]}</span>
                <span className={i === roadStage ? 'font-extrabold text-accent' : 'font-bold'}>{t(`evolution.stage.${row.stage}`)}</span>
                {i === roadStage && <span className="text-xs font-bold text-fg-3">{t('evolution.youAreHere')}</span>}
                {i < roadStage && <span className="text-xs font-extrabold text-accent" aria-hidden="true">✓</span>}
                <span className="flex flex-wrap gap-1.5">
                  {row.steps.map((s) => (
                    <Link key={`${row.stage}-${s.label}`} to={s.to} className="btn min-h-11">
                      {t(`evolution.road.${s.label}`)}
                    </Link>
                  ))}
                </span>
              </li>
            ))}
            </ol>
          )}
        </Panel>
      </div>
    </div>
  )
}
