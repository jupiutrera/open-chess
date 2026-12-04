import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { CaretDoubleLeft, CaretDoubleRight, CaretLeft, CaretRight } from '@phosphor-icons/react'

/** A button of the move bar; `titled` adds the label as a tooltip. */
export function NavButton({ label, onClick, titled = false, children }: { label: string; onClick: () => void; titled?: boolean; children: ReactNode }) {
  return (
    <button className="btn px-0" onClick={onClick} aria-label={label} title={titled ? label : undefined}>
      {children}
    </button>
  )
}

/**
 * First, previous, next and last move, for Review and Analysis. On phones it sits right under
 * the board, not after the whole panel. `next` replaces the next-move button, `extra` adds a fifth.
 */
export function MoveNav({
  ply,
  total,
  goto,
  iconSize,
  titled = false,
  next,
  extra,
}: {
  ply: number
  total: number
  goto: (ply: number) => void
  iconSize: number
  titled?: boolean
  next?: ReactNode
  extra?: ReactNode
}) {
  const { t } = useTranslation()
  return (
    <div className={`grid ${extra ? 'grid-cols-5' : 'grid-cols-4'} gap-1.5 border-t border-line p-2.5 max-lg:order-first max-lg:border-b max-lg:border-t-0`}>
      <NavButton label={t('review.first')} titled={titled} onClick={() => goto(0)}>
        <CaretDoubleLeft size={iconSize} weight="bold" />
      </NavButton>
      <NavButton label={t('review.prev')} titled={titled} onClick={() => goto(ply - 1)}>
        <CaretLeft size={iconSize} weight="bold" />
      </NavButton>
      {next ?? (
        <NavButton label={t('review.next')} titled={titled} onClick={() => goto(ply + 1)}>
          <CaretRight size={iconSize} weight="bold" />
        </NavButton>
      )}
      <NavButton label={t('review.last')} titled={titled} onClick={() => goto(total)}>
        <CaretDoubleRight size={iconSize} weight="bold" />
      </NavButton>
      {extra}
    </div>
  )
}
