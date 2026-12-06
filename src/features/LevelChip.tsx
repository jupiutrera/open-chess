import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { levelProgress, xpTotal } from './xp'

/**
 * The persistent level as a compact chip: the number big, a hairline fill toward the next level
 * underneath — progress must be visible to be felt. `refreshKey` re-reads the total; XP writes
 * happen inside trainers, so anything that changes per success (the session score) works.
 */
export function LevelChip({ refreshKey }: { refreshKey?: unknown }) {
  const { t } = useTranslation()
  const [xp, setXp] = useState(0)
  useEffect(() => {
    let live = true
    void xpTotal().then((total) => live && setXp(total))
    return () => {
      live = false
    }
  }, [refreshKey])
  const { level, into, span } = levelProgress(xp)
  return (
    <span
      className="flex select-none flex-col items-center justify-center rounded-full bg-accent/15 px-2 py-0.5 text-xs font-extrabold text-accent"
      title={`${t('common.level', { level })} — ${into}/${span}`}
    >
      Lv.{level}
      <span className="mt-0.5 block h-0.5 w-7 overflow-hidden rounded-full bg-accent/25" aria-hidden>
        <span className="block h-full rounded-full bg-accent transition-all duration-500" style={{ width: `${Math.min(100, Math.round((into / span) * 100))}%` }} />
      </span>
    </span>
  )
}
