import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Trophy, Lightbulb, ArrowUUpLeft, Star, Crosshair, Crown, PawPrint, Medal, Fire, Brain, Book, Shield, Sword, GraduationCap, Rocket, MagnifyingGlass, Horse } from '@phosphor-icons/react'
import { onAchievement, type AchievementId } from './achievements'

const ICONS = {
  trophy: Trophy,
  'lightbulb-off': Lightbulb,
  'undo-off': ArrowUUpLeft,
  star: Star,
  target: Crosshair,
  crown: Crown,
  pawn: PawPrint,
  medal: Medal,
  fire: Fire,
  brain: Brain,
  book: Book,
  shield: Shield,
  sword: Sword,
  graduation: GraduationCap,
  rocket: Rocket,
  search: MagnifyingGlass,
  knight: Horse,
} as const

import { ACHIEVEMENTS } from './achievements'

interface Shown {
  id: AchievementId
  key: number
}

/**
 * The slide-down achievement card: drops over the board from the top with a small overshoot,
 * stays long enough to read (and feel), leaves on its own. One at a time — a streak of unlocks
 * queues rather than stacks. This is the celebration the user keeps pointing at in Dr. Wolf.
 */
export function AchievementHost() {
  const { t } = useTranslation()
  const [queue, setQueue] = useState<Shown[]>([])
  useEffect(
    () =>
      onAchievement((id) => {
        setQueue((q) => [...q, { id, key: Date.now() + Math.random() }])
      }),
    [],
  )
  const shown = queue[0]
  useEffect(() => {
    if (!shown) return
    const timer = window.setTimeout(() => setQueue((q) => q.slice(1)), 3600)
    return () => window.clearTimeout(timer)
  }, [shown])
  if (!shown) return null
  const def = ACHIEVEMENTS[shown.id]
  const Icon = ICONS[def.icon]
  return (
    <div className="pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center px-4" key={shown.key}>
      <div className="achievement-pop pointer-events-auto flex items-center gap-3 rounded-2xl border border-warn/40 bg-panel px-5 py-4 shadow-2xl">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-warn/20 text-warn">
          <Icon size={28} weight="fill" />
        </span>
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-fg-3">{t('achievements.label')}</p>
          <p className="text-lg font-extrabold leading-tight">{t(`achievements.${shown.id}`)}</p>
        </div>
      </div>
    </div>
  )
}
