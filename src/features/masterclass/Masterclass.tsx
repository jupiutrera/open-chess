import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useLiveQuery } from 'dexie-react-hooks'
import { CaretRight, CheckCircle } from '@phosphor-icons/react'
import { db } from '../../db/db'
import { PageHeader, Panel, ProgressBar } from '../../ui/kit'
import { LESSONS } from '../lessons/lessonData'
import { localize } from '../../i18n/content'
import type { Lang } from '../../settings'
import type { StyleId } from '../evolution/evolution'

/**
 * Masterclasses: learn principles from the great players' real games. Each teacher is a
 * collector card — real portrait (Wikipedia) in a gold-ringed circle with the text wrapped
 * around it, overall rating badge, four headline stats, bio, known-for / you-will-learn
 * lines, and every lesson of theirs listed full-width below. Lessons are engine-verified
 * real-game moments (depth 24+ offline), not invented puzzles.
 */
interface Teacher {
  id: string
  styleId: StyleId | null
  piece: string
  pilotId?: string
  overall: number
  stats: { attack: number; defence: number; endgame: number; speed: number }
}

const TEACHERS: Teacher[] = [
  { id: 'tal', styleId: 'eldritch', piece: 'pawn', pilotId: 'tal-school-sacrifice', overall: 91, stats: { attack: 97, defence: 62, endgame: 70, speed: 78 } },
  { id: 'carlsen', styleId: 'winter-fairy', piece: 'king', pilotId: 'masterclass-carlsen-closing', overall: 97, stats: { attack: 88, defence: 92, endgame: 99, speed: 85 } },
  { id: 'kasparov', styleId: 'steampunk', piece: 'king', pilotId: 'masterclass-kasparov-fight', overall: 95, stats: { attack: 96, defence: 88, endgame: 90, speed: 82 } },
  { id: 'fischer', styleId: 'summer-fairy', piece: 'king', pilotId: 'masterclass-fischer-clarity', overall: 94, stats: { attack: 92, defence: 85, endgame: 98, speed: 70 } },
  { id: 'sindarov', styleId: null, piece: 'pawn', overall: 87, stats: { attack: 90, defence: 68, endgame: 66, speed: 88 } },
  { id: 'hikaru', styleId: null, piece: 'pawn', overall: 89, stats: { attack: 85, defence: 74, endgame: 70, speed: 99 } },
]

/** All of a teacher's lessons: the hand-built pilot first, then the mined set in order. */
function teacherLessons(teacher: Teacher) {
  const mined = LESSONS.filter((l) => l.id.startsWith(`masterclass-${teacher.id}-`))
  const pilot = teacher.pilotId ? LESSONS.filter((l) => l.id === teacher.pilotId) : []
  return [...pilot, ...mined]
}

function TeacherPhoto({ teacher }: { teacher: Teacher }) {
  const [failed, setFailed] = useState(false)
  const src = failed
    ? teacher.styleId
      ? `${import.meta.env.BASE_URL}pawn/${teacher.styleId}/${teacher.piece}-front.webp?v=2`
      : null
    : `${import.meta.env.BASE_URL}teachers/${teacher.id}.jpg`
  return (
    <span className="relative float-left mr-4 mb-2 shrink-0">
      {src ? (
        <img
          src={src}
          alt=""
          draggable={false}
          onError={() => setFailed(true)}
          className="h-28 w-28 rounded-full object-cover"
          style={{ border: '3px solid var(--warn,#c9a227)' }}
        />
      ) : (
        <span className="grid h-28 w-28 place-items-center rounded-full border-2 border-dashed border-line text-3xl font-black text-fg-3" aria-hidden="true">
          ?
        </span>
      )}
      <span
        className="absolute -bottom-1 -right-1 grid h-11 w-11 place-items-center rounded-full border-2 border-panel text-base font-black text-black"
        style={{ background: 'linear-gradient(135deg,#ffe08a,#d9a400 55%,#9a6f00)' }}
        aria-hidden="true"
      >
        {teacher.overall}
      </span>
    </span>
  )
}

export default function Masterclass() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language as Lang
  const progress = useLiveQuery(() => db.lessonProgress.toArray(), [])
  const progressById = new Map((progress ?? []).map((r) => [r.lessonId, r]))
  const [openTeacher, setOpenTeacher] = useState<string | null>(null)
  return (
    <div className="mx-auto max-w-3xl pb-8">
      <PageHeader title={t('masterclass.title')} back="/lessons" />
      <div className="grid gap-5 px-4 lg:px-6">
        <p className="text-sm font-semibold text-fg-2">{t('masterclass.intro')}</p>
        {TEACHERS.map((teacher) => {
          const lessons = teacherLessons(teacher)
          return (
            <div
              key={teacher.id}
              className="min-w-0 rounded-3xl p-[2px]"
              style={{ background: 'linear-gradient(135deg,var(--warn,#c9a227),transparent 45%,var(--warn,#c9a227))' }}
            >
              <Panel className="rounded-[22px] p-4 pr-4 pb-4" data-testid={`teacher-${teacher.id}`}>
                <div>
                  <TeacherPhoto teacher={teacher} />
                  <div className="text-xs font-bold text-fg-3">
                    {t(`masterclass.teachers.${teacher.id}.years`)} · {t(`masterclass.teachers.${teacher.id}.epithet`)}
                  </div>
                  <h2 className="text-xl font-extrabold">{t(`masterclass.teachers.${teacher.id}.name`)}</h2>
                  <p className="mt-1 text-sm font-semibold text-fg-2">{t(`masterclass.teachers.${teacher.id}.bio`)}</p>
                  <p className="mt-2 text-sm">
                    <span className="font-extrabold">{t('masterclass.knownFor')}: </span>
                    {t(`masterclass.teachers.${teacher.id}.knownFor`)}
                  </p>
                  <p className="mt-1 text-sm">
                    <span className="font-extrabold">{t('masterclass.learn')}: </span>
                    {t(`masterclass.teachers.${teacher.id}.learns`)}
                  </p>
                </div>
                <div className="clear-both mt-3 grid grid-cols-4 gap-2">
                  {(['attack', 'defence', 'endgame', 'speed'] as const).map((k) => (
                    <div key={k} className="text-center">
                      <div className="truncate text-[11px] font-bold text-fg-3">{t(`masterclass.stats.${k}`)}</div>
                      <div className="text-sm font-extrabold tabular">{teacher.stats[k]}</div>
                      <ProgressBar value={teacher.stats[k]} max={100} className="mt-1" />
                    </div>
                  ))}
                </div>
                {lessons.length ? (
                  <div className="mt-3">
                    <button
                      type="button"
                      className="flex min-h-11 w-full items-center gap-2 text-left"
                      aria-expanded={openTeacher === teacher.id}
                      onClick={() => setOpenTeacher(openTeacher === teacher.id ? null : teacher.id)}
                    >
                      <span className="shrink-0 text-sm font-extrabold">{t('masterclass.lessons')}</span>
                      <span className="tabular shrink-0 text-xs font-bold text-fg-3">
                        {lessons.filter((l) => progressById.get(l.id)?.completed).length}/{lessons.length}
                      </span>
                      <ProgressBar
                        value={lessons.filter((l) => progressById.get(l.id)?.completed).length}
                        max={lessons.length}
                        className="min-w-0 flex-1"
                      />
                      <CaretRight
                        size={18}
                        className={`shrink-0 text-fg-3 transition-transform duration-150 ${openTeacher === teacher.id ? 'rotate-90' : ''}`}
                        aria-hidden="true"
                      />
                    </button>
                    {openTeacher === teacher.id && (
                      <div className="mt-2 grid gap-2">
                        {lessons.map((lesson) => {
                          const row = progressById.get(lesson.id)
                          const fullTitle = localize(lesson.title, lang, `lessons.${lesson.id}.title`)
                          const shortTitle = fullTitle.replace(/^[^:]{3,40}:\s*/, '')
                          return (
                            <Link
                              key={lesson.id}
                              to={`/lessons/${lesson.id}`}
                              className="btn min-h-11 w-full justify-start whitespace-normal text-left leading-snug"
                            >
                              {row?.completed && <CheckCircle size={18} weight="fill" className="mr-1.5 shrink-0 text-accent" aria-hidden="true" />}
                              {shortTitle}
                            </Link>
                          )
                        })}
                      </div>
                    )}
                  </div>
                ) : (
                  <span className="mt-3 inline-flex min-h-11 items-center rounded-full bg-panel-2 px-4 text-xs font-extrabold uppercase tracking-wide text-fg-3">
                    {t('masterclass.comingSoon')}
                  </span>
                )}
              </Panel>
            </div>
          )
        })}
      </div>
    </div>
  )
}
