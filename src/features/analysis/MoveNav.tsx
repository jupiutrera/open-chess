import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { CaretDoubleLeft, CaretDoubleRight, CaretLeft, CaretRight } from '@phosphor-icons/react'

/** The icons of the move bar, one size wherever it is shown. */
export const NAV_ICON = 22

/** A button of the move bar: an icon, with its name as the label and the tooltip. */
export function NavButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: ReactNode }) {
  return (
    <button className="btn px-0" onClick={onClick} aria-label={label} title={label} disabled={disabled}>
      {children}
    </button>
  )
}

/**
 * First, previous, next and last move: the same bar in Review, Analysis and the openings explorer. On phones
 * it sits right under the board, not after the whole panel. `next` replaces the next-move button, `extra` adds a fifth.
 */
export function MoveNav({
  ply,
  total,
  goto,
  next,
  extra,
}: {
  ply: number
  total: number
  goto: (ply: number) => void
  next?: ReactNode
  extra?: ReactNode
}) {
  const { t } = useTranslation()
  return (
    <div className={`grid ${extra ? 'grid-cols-5' : 'grid-cols-4'} gap-1.5 border-t border-line p-2.5 max-lg:order-first max-lg:border-b max-lg:border-t-0`}>
      <NavButton label={t('review.first')} onClick={() => goto(0)}>
        <CaretDoubleLeft size={NAV_ICON} weight="bold" />
      </NavButton>
      <NavButton label={t('review.prev')} onClick={() => goto(ply - 1)}>
        <CaretLeft size={NAV_ICON} weight="bold" />
      </NavButton>
      {next ?? (
        <NavButton label={t('review.next')} onClick={() => goto(ply + 1)}>
          <CaretRight size={NAV_ICON} weight="bold" />
        </NavButton>
      )}
      <NavButton label={t('review.last')} onClick={() => goto(total)}>
        <CaretDoubleRight size={NAV_ICON} weight="bold" />
      </NavButton>
      {extra}
    </div>
  )
}
