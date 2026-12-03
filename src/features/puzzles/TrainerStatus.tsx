import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { CheckCircle, XCircle } from '@phosphor-icons/react'
import { PieceIcon } from '../../board/PieceIcon'
import type { PuzzleStatus as Status } from './usePuzzle'

const ICON = { sm: 26, md: 36, lg: 40 } as const

/**
 * The right/wrong notice of every trainer (puzzles, lessons, opening cards). `motion` defaults to a
 * pop for right and a shake for wrong; null keeps a notice still when it only changes its text.
 */
export function TrainerStatus({
  tone,
  title,
  sub,
  motion = tone === 'right' ? 'pop' : 'shake',
  size = 'lg',
  strong = false,
}: {
  tone: 'right' | 'wrong'
  title: ReactNode
  /** a second line; false keeps the two-line title with the line hidden */
  sub?: ReactNode
  motion?: 'pop' | 'shake' | null
  /** sm: one inline line in the tone's colour (lessons); md: opening cards; lg: puzzles */
  size?: keyof typeof ICON
  /** a final verdict, larger than a step's */
  strong?: boolean
}) {
  const Icon = tone === 'right' ? CheckCircle : XCircle
  const color = tone === 'right' ? 'text-accent' : 'text-danger'
  const anim = motion ? `${motion} ` : ''
  if (size === 'sm')
    return (
      <div className={`${anim}flex items-center gap-2 font-bold ${color}`}>
        <Icon size={ICON.sm} weight="fill" />
        <span>{title}</span>
      </div>
    )
  const titleClass = strong ? 'text-[20px] font-extrabold' : sub !== undefined ? 'text-[17px] font-bold' : 'text-[18px] font-bold'
  return (
    <div className={`${anim}flex items-center gap-3`}>
      <Icon size={ICON[size]} weight="fill" className={color} />
      {sub === undefined ? (
        <span className={titleClass}>{title}</span>
      ) : (
        <div>
          <div className={titleClass}>{title}</div>
          {sub && <div className="text-[14px] text-fg-3">{sub}</div>}
        </div>
      )}
    </div>
  )
}

/** Where a puzzle stands: whose turn, checking an alternative, right, wrong, solved or failed. */
export function PuzzleStatus({ status, color }: { status: Status; color: 'w' | 'b' }) {
  const { t } = useTranslation()
  // the keys restart the animation each time a notice comes back
  if (status === 'solved') return <TrainerStatus key="s" tone="right" strong title={t('puzzles.solved')} />
  if (status === 'failed') return <TrainerStatus key="f" tone="wrong" motion="pop" strong title={t('puzzles.failed')} />
  if (status === 'wrong') return <TrainerStatus key="w" tone="wrong" title={t('puzzles.incorrect')} />
  if (status === 'checking')
    return (
      <div className="flex items-center gap-3" aria-live="polite">
        <span className="h-10 w-10 animate-spin rounded-full border-4 border-raise border-t-accent motion-reduce:animate-none" aria-hidden />
        <span className="text-[18px] font-bold">{t('puzzles.checking')}</span>
      </div>
    )
  if (status === 'correct') return <TrainerStatus key="c" tone="right" title={t('puzzles.keepGoing')} />
  return (
    <div className="flex items-center gap-3">
      <span className={`grid h-11 w-11 place-items-center rounded-lg ${color === 'w' ? 'bg-side-white' : 'bg-side-black'}`}>
        <PieceIcon piece="k" color={color} size={34} />
      </span>
      <div>
        <div className="text-[18px] font-extrabold">{color === 'w' ? t('puzzles.yourTurn') : t('puzzles.yourTurnBlack')}</div>
        <div className="text-[14px] text-fg-3">{t('puzzles.findBest')}</div>
      </div>
    </div>
  )
}
