import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useLiveQuery } from 'dexie-react-hooks'
import { LockIcon } from '@phosphor-icons/react'
import { Panel, ProgressBar, SkeletonText } from '../../ui/kit'
import { CURRICULUM, loadThemeProgress, tierUnlocked, unlockGap, type ThemeProgress } from './curriculum'
import { THEME_GROUPS } from './puzzlesData'

const EMPTY: ThemeProgress = { solved: 0, level: 0, intoLevel: 0, neededForNext: 5, ratio: 0, maxed: false }

/** Five pips of mastery: filled one per level. The identity of the theme, visible at a glance. */
function LevelPips({ level, maxed }: { level: number; maxed: boolean }) {
  return (
    <span className="flex gap-1" aria-hidden>
      {[0, 1, 2, 3, 4].map((i) => (
        <span key={i} className={`h-1.5 w-3.5 rounded-full ${i < level ? (maxed ? 'text-accent bg-accent' : 'bg-accent') : 'bg-raise'}`} />
      ))}
    </span>
  )
}

/**
 * The tactics path: curriculum themes in pedagogical order, each with its mastery level and a
 * progress bar to the next one. Locked tiers show exactly what opens them — the lock is a
 * curiosity gap, never a punishment: progress toward it is always visible.
 */
export function CurriculumGrid() {
  const { t } = useTranslation()
  const progress = useLiveQuery(() => loadThemeProgress(), [])
  const tiers = [1, 2, 3] as const

  return (
    <Panel className="p-5">
      <h2 className="mb-4 text-lg font-bold">{t('puzzles.path')}</h2>
      <div className="grid gap-5">
        {tiers.map((tier) => {
          const themes = CURRICULUM.filter((c) => c.tier === tier)
          const unlocked = progress ? tierUnlocked(tier, progress) : tier === 1
          return (
            <div key={tier}>
              <h3 className="mb-2 text-ui font-bold text-fg-2">{t(`puzzles.tier${tier}`)}</h3>
              <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {themes.map((c) => {
                  const p = progress?.get(c.id) ?? EMPTY
                  if (!unlocked) {
                    const gap = progress ? unlockGap(tier as 2 | 3, progress) : 0
                    return (
                      <li key={c.id} className="rounded-lg bg-panel-2 p-3 opacity-70" aria-disabled>
                        <div className="flex items-center gap-1.5 font-semibold text-fg-3">
                          <LockIcon size={14} weight="bold" className="shrink-0" />
                          <span className="truncate">{t(`themes.${c.id}`, c.id)}</span>
                        </div>
                        <div className="mt-1 text-xs leading-snug text-fg-3">
                          {t('puzzles.lockedTier', { count: gap, level: 2 })}
                        </div>
                      </li>
                    )
                  }
                  return (
                    <li key={c.id}>
                      <Link
                        to={`/puzzles/rated?theme=${c.id}`}
                        className="block rounded-lg bg-panel-2 p-3 transition-colors hover:bg-raise"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate font-semibold">{t(`themes.${c.id}`, c.id)}</span>
                          <LevelPips level={p.level} maxed={p.maxed} />
                        </div>
                        {p.maxed ? (
                          <div className="mt-1.5 text-xs font-bold text-accent">{t('puzzles.mastered')}</div>
                        ) : (
                          <>
                            <div className="tabular mt-1.5 text-xs text-fg-3">
                              {progress ? t('puzzles.toNextLevel', { solved: p.intoLevel, needed: p.neededForNext, level: p.level + 1 }) : <SkeletonText width="8ch" />}
                            </div>
                            <ProgressBar className="mt-1" value={p.intoLevel} max={p.neededForNext || 1} />
                          </>
                        )}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          )
        })}
      </div>
    </Panel>
  )
}

/** Themes outside the curriculum — meta-themes and rare guests, still trainable, without levels. */
export function MoreThemes() {
  const { t } = useTranslation()
  const inCurriculum = new Set(CURRICULUM.map((c) => c.id))
  const groups = THEME_GROUPS.map((g) => ({ id: g.id, themes: g.themes.filter((th) => !inCurriculum.has(th)) })).filter((g) => g.themes.length)
  if (!groups.length) return null
  return (
    <Panel className="p-5">
      <h2 className="mb-4 text-lg font-bold">{t('puzzles.moreThemes')}</h2>
      <div className="grid gap-5">
        {groups.map((g) => (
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
  )
}
