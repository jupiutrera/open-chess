import { useTranslation } from 'react-i18next'
import { create } from 'zustand'

/** Set by the service worker registration when a new version is waiting. */
export const useUpdate = create<{ apply: (() => void) | null }>(() => ({ apply: null }))

/** A new version is offered instead of reloading by itself, which would cut a game or a Rush short. */
export function UpdateBanner() {
  const { t } = useTranslation()
  const apply = useUpdate((s) => s.apply)
  return (
    <>
      {/* mounted from the start: screen readers only announce changes to a live region they already know */}
      <div role="status" className="sr-only">
        {apply ? t('common.updateReady') : ''}
      </div>
      {apply && <Banner apply={apply} />}
    </>
  )
}

function Banner({ apply }: { apply: () => void }) {
  const { t } = useTranslation()
  return (
    <div
      className="fixed inset-x-0 top-[calc(8px+var(--inset-top))] z-(--z-toast) mx-auto flex w-[min(100%-32px,420px)] items-center gap-3 rounded-lg bg-raise-2 px-4 py-2.5 text-ui font-semibold shadow-lg"
    >
      <span className="flex-1">{t('common.updateReady')}</span>
      <button className="btn btn-ghost" onClick={() => useUpdate.setState({ apply: null })}>
        {t('common.later')}
      </button>
      <button className="btn btn-primary" onClick={apply}>
        {t('common.update')}
      </button>
    </div>
  )
}
