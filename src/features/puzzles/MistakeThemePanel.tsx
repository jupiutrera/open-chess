import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Target } from '@phosphor-icons/react'
import { Panel } from '../../ui/kit'
import { mistakeThemeCounts, type MistakeThemeCount } from './mistakeThemes'
import { THEMES } from './puzzlesData'

/** The learner's recurring mistake themes from reviewed games, each with targeted training. */
export default function MistakeThemes() {
  const { t } = useTranslation()
  const [counts, setCounts] = useState<MistakeThemeCount[] | null>(null)
  useEffect(() => {
    void mistakeThemeCounts().then(setCounts)
  }, [])
  if (!counts?.length) return null
  return (
    <Panel className="mb-4 p-5" data-testid="mistake-themes">
      <h2 className="mb-1 text-lg font-bold">{t('puzzles.mistakeThemes.title')}</h2>
      <p className="mb-3 text-sm text-fg-2">{t('puzzles.mistakeThemes.sub')}</p>
      <div className="grid gap-2">
        {counts.map(({ theme, count }) => {
          const concrete = THEMES.includes(theme)
          const label = concrete ? t(`themes.${theme}`, theme) : t(`puzzles.mistakeThemes.${theme}`)
          return (
            <div key={theme} className="flex flex-wrap items-center gap-2" data-testid={`mistake-theme-${theme}`}>
              <Target size={16} weight="bold" className="shrink-0 text-accent" aria-hidden />
              <span className="font-semibold">{label}</span>
              <span className="tabular text-sm text-fg-3">{t('puzzles.mistakeThemes.count', { count })}</span>
              <span className="ml-auto flex gap-1.5">
                <Link to={`/puzzles/mistakes?theme=${theme}`} className="btn btn-primary min-h-9 px-3">
                  {t('puzzles.mistakeThemes.train')}
                </Link>
                {concrete && (
                  <Link to={`/puzzles/rated?theme=${theme}`} className="btn min-h-9 px-3">
                    {t('puzzles.mistakeThemes.trainer')}
                  </Link>
                )}
              </span>
            </div>
          )
        })}
      </div>
    </Panel>
  )
}
