import { useEffect, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { PageHeader, Panel } from './kit'

/**
 * Any route the app doesn't know, e.g. an old or mistyped link. A screen whose record is missing (a deleted game,
 * a lesson that no longer exists) passes its own title, body and a way back to its section.
 */
export function NotFound({ title, body, action }: { title?: string; body?: ReactNode; action?: ReactNode }) {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const heading = title ?? t('common.notFoundTitle')
  // a passive effect runs after Layout's layout-effect title, so this one wins
  useEffect(() => {
    document.title = `${heading} · Open Chess`
  }, [heading, pathname])
  return (
    <div className="mx-auto max-w-2xl pb-8">
      <PageHeader title={heading} />
      <div className="px-4 lg:px-6">
        <Panel className="grid justify-items-start gap-4 p-5">
          <p className="text-base text-fg-2 text-pretty">{body ?? t('common.notFoundBody')}</p>
          {action ?? (
            <Link to="/" className="btn btn-primary">
              {t('common.goHome')}
            </Link>
          )}
        </Panel>
      </div>
    </div>
  )
}
