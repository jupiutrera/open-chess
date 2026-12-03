import { useTranslation } from 'react-i18next'
import { CaretLeft, CaretRight } from '@phosphor-icons/react'
import { uciLineToSan } from '../../chess/util'
import type { PvLine } from '../../engine/engine'
import { EngineLine } from '../analysis/EngineLine'

/** The stored engine lines for the viewed position; picking one draws its first move. */
export function EngineLines({
  fen,
  lines,
  missing,
  picked,
  step,
  onPick,
  onStep,
}: {
  fen: string
  lines?: PvLine[]
  /** review made before lines were stored */
  missing: boolean
  picked: number | null
  /** moves of the picked line shown on the board */
  step: number
  onPick: (i: number) => void
  onStep: (d: number) => void
}) {
  const { t } = useTranslation()
  if (missing) return <p className="border-b border-line px-4 py-2 text-[12px] text-fg-3">{t('review.engineLinesHint')}</p>
  // game-over positions have nothing to show
  if (!lines?.length) return null
  return (
    <div className="border-b border-line py-1" role="group" aria-label={t('review.engineLines')}>
      {lines.slice(0, 2).map((l, i) => {
        const open = picked === i
        // the picked line shows all its moves, the one on the board in bold
        const sans = uciLineToSan(fen, l.pv, open ? undefined : 6)
        return (
          <div key={i} className={open ? 'bg-raise' : ''}>
            <EngineLine score={l.score} sans={sans} open={open} step={step} pressed={open} onClick={() => onPick(i)} />
            {open && sans.length > 0 && (
              <div className="flex items-center gap-1 pb-1 pl-[76px] pr-2 text-[12px] text-fg-3">
                <span className="tabular" aria-live="polite">
                  {t('review.lineStep', { n: step, total: sans.length })}
                </span>
                <button
                  className="btn btn-ghost btn-icon ml-auto"
                  aria-label={t('review.linePrev')}
                  title={t('review.linePrev')}
                  disabled={step === 0}
                  onClick={() => onStep(-1)}
                >
                  <CaretLeft size={18} weight="bold" />
                </button>
                <button
                  className="btn btn-ghost btn-icon"
                  aria-label={t('review.lineNext')}
                  title={t('review.lineNext')}
                  disabled={step >= sans.length}
                  onClick={() => onStep(1)}
                >
                  <CaretRight size={18} weight="bold" />
                </button>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
