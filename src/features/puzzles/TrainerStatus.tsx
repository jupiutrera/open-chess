import { useEffect, useRef, useState, type ReactNode } from 'react'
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
  const titleClass = strong ? 'text-xl font-extrabold' : sub !== undefined ? 'text-lg font-bold' : 'text-lg font-bold'
  return (
    <div className={`${anim}flex items-center gap-3`}>
      <Icon size={ICON[size]} weight="fill" className={color} />
      {sub === undefined ? (
        <span className={titleClass}>{title}</span>
      ) : (
        <div>
          <div className={titleClass}>{title}</div>
          {sub && <div className="text-ui text-fg-3">{sub}</div>}
        </div>
      )}
    </div>
  )
}

/**
 * True once `active` has lasted `delay` ms, and then for at least `min` ms: a check that ends quickly
 * shows nothing, one that is slow shows a spinner that does not blink.
 */
function useLingering(active: boolean, delay: number, min: number): boolean {
  const [shown, setShown] = useState(false)
  const since = useRef(0)
  useEffect(() => {
    if (active) {
      const timer = setTimeout(() => {
        since.current = Date.now()
        setShown(true)
      }, delay)
      return () => clearTimeout(timer)
    }
    const timer = setTimeout(() => setShown(false), Math.max(0, min - (Date.now() - since.current)))
    return () => clearTimeout(timer)
  }, [active, delay, min])
  return shown
}

/**
 * Where a puzzle stands: whose turn, checking an alternative, right, wrong, solved or failed.
 * The verdicts sit in a polite live region that stays mounted, so screen readers announce each one.
 */
export function PuzzleStatus({ status, color }: { status: Status; color: 'w' | 'b' }) {
  const { t } = useTranslation()
  const spinner = useLingering(status === 'checking', 200, 400)
  // the keys restart the animation each time a notice comes back
  const notice = spinner ? (
    <div className="flex items-center gap-3">
      <span className="h-10 w-10 animate-spin rounded-full border-4 border-raise border-t-accent motion-reduce:animate-none" aria-hidden />
      <span className="text-lg font-bold">{t('puzzles.checking')}</span>
    </div>
  ) : status === 'solved' ? (
    <TrainerStatus key="s" tone="right" strong title={t('puzzles.solved')} />
  ) : status === 'failed' ? (
    <TrainerStatus key="f" tone="wrong" motion="pop" strong title={t('puzzles.failed')} />
  ) : status === 'wrong' ? (
    <TrainerStatus key="w" tone="wrong" title={t('puzzles.incorrect')} />
  ) : status === 'correct' ? (
    <TrainerStatus key="c" tone="right" title={t('puzzles.keepGoing')} />
  ) : null
  // a check still under 200 ms shows nothing; the panel keeps its height
  const turn = !notice && status !== 'checking'
  return (
    <div>
      <div role="status">{notice}</div>
      {turn && (
        <div className="flex items-center gap-3">
          <span className={`grid h-11 w-11 place-items-center rounded-lg ${color === 'w' ? 'bg-side-white' : 'bg-side-black'}`}>
            <PieceIcon piece="k" color={color} size={34} />
          </span>
          <div>
            <div className="text-lg font-extrabold">{color === 'w' ? t('puzzles.yourTurn') : t('puzzles.yourTurnBlack')}</div>
            <div className="text-ui text-fg-3">{t('puzzles.findBest')}</div>
          </div>
        </div>
      )}
    </div>
  )
}

/** The status row of a puzzle panel: shorter on a phone, so the buttons below are not pushed under the tab bar. */
export function StatusBlock({ status, color }: { status: Status; color: 'w' | 'b' }) {
  return (
    <div className="flex min-h-[80px] items-center gap-3 p-4 lg:min-h-[132px]">
      <PuzzleStatus status={status} color={color} />
    </div>
  )
}
