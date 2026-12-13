import { useTranslation } from 'react-i18next'
import { useLiveQuery } from 'dexie-react-hooks'
import { Trophy, Lightbulb, ArrowUUpLeft, Star, Crosshair, Crown, LockSimple, Medal, Fire, Brain, Book, Shield, Sword, GraduationCap, Rocket, MagnifyingGlass, PawPrint, Horse } from '@phosphor-icons/react'
import { PageHeader, Panel } from '../../ui/kit'
import { ACHIEVEMENTS, promotionCounts, unlockedAchievements, type AchievementId } from './achievements'
import { db } from '../../db/db'
import { xpTotal, levelOf } from '../xp'
import { goalProgress } from '../goals/progress'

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

/**
 * The collection: every achievement, unlocked ones lit with their date, locked ones dimmed with
 * the exact unlock condition — visible progress toward unlocks is the rule (PRD §4b R3), mystery
 * is reserved for nothing: a trainer tells you what to do, a casino hides it.
 */
/** The collection grid, shared with the journey dashboard. */
export function AchievementsGrid({ unlocked }: { unlocked: Partial<Record<AchievementId, number>> | undefined }) {
  const { t } = useTranslation()
  const ids = Object.keys(ACHIEVEMENTS) as AchievementId[]
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {ids.map((id) => {
        const at = unlocked?.[id]
        const Icon = ICONS[ACHIEVEMENTS[id].icon]
        return (
          <Panel key={id} className={`flex flex-col items-center gap-1.5 p-4 text-center ${at ? '' : 'opacity-60'}`}>
            <span className={`grid h-12 w-12 place-items-center rounded-full ${at ? 'bg-warn/20 text-warn' : 'bg-raise text-fg-3'}`}>
              {at ? <Icon size={26} weight="fill" /> : <LockSimple size={22} weight="bold" />}
            </span>
            <p className="text-sm font-bold leading-tight">{t(`achievements.${id}`)}</p>
            <p className="text-xs leading-snug text-fg-3">
              {at ? new Date(at).toLocaleDateString() : t(`achievements.how.${id}`)}
            </p>
          </Panel>
        )
      })}
    </div>
  )
}

export default function Achievements() {
  const { t } = useTranslation()
  const state = useLiveQuery(async () => {
    const [unlocked, games, lessons, xp, attempts, drillRows, allGames, promos] = await Promise.all([
      unlockedAchievements(),
      db.games.filter((g) => !g.deleted).count(),
      db.lessonProgress.filter((l) => !l.deleted && l.completed).count(),
      xpTotal(),
      db.puzzleAttempts.toArray(),
      db.drillAttempts.toArray(),
      db.games.toArray(),
      promotionCounts(),
    ])
    return { unlocked, games, lessons, level: levelOf(xp), streak: goalProgress(attempts, allGames, drillRows).streak, promos }
  }, [])
  const ids = Object.keys(ACHIEVEMENTS) as AchievementId[]
  const earned = state ? ids.filter((id) => state.unlocked[id]).length : 0

  return (
    <div className="mx-auto max-w-3xl pb-8">
      <PageHeader title={t('achievements.title')} right={<span className="tabular text-ui font-semibold text-fg-3">{earned}/{ids.length}</span>} />
      <div className="px-4 lg:px-6">
        {state && (
          <Panel className="tabular mb-5 grid grid-cols-2 gap-x-4 gap-y-1.5 p-4 text-sm sm:grid-cols-4">
            <span className="text-fg-3">{t('achievements.stats.games')}</span>
            <span className="text-right font-bold">{state.games}</span>
            <span className="text-fg-3">{t('achievements.stats.lessons')}</span>
            <span className="text-right font-bold">{state.lessons}</span>
            <span className="text-fg-3">{t('achievements.stats.level')}</span>
            <span className="text-right font-bold">{state.level}</span>
            <span className="text-fg-3">{t('achievements.stats.streak')}</span>
            <span className="text-right font-bold">{state.streak}</span>
            <span className="text-fg-3">{t('achievements.stats.queens')}</span>
            <span className="text-right font-bold">{state.promos.queen}</span>
            <span className="text-fg-3">{t('achievements.stats.underpromotions')}</span>
            <span className="text-right font-bold">{state.promos.knight + state.promos.rook + state.promos.bishop}</span>
          </Panel>
        )}
        <AchievementsGrid unlocked={state?.unlocked} />
      </div>
    </div>
  )
}
