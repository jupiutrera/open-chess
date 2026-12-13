import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowCounterClockwise, PuzzlePiece, WifiSlash } from '@phosphor-icons/react'
import { EmptyState } from '../../ui/kit'
import type { NoPuzzleReason } from './puzzlesData'

/**
 * Why a puzzle screen has nothing to play, with the way out: Retry when the connection is to blame,
 * playing the tried ones again when they ran out (Retry where that cannot be asked), and always Back.
 * Rated and the run modes share it.
 */
export function NoPuzzles({
  reason,
  theme,
  onRetry,
  onIncludePlayed,
}: {
  reason: NoPuzzleReason
  theme?: string
  onRetry: () => void
  /** only where played puzzles can be asked again (rated puzzles, not the daily one) */
  onIncludePlayed?: () => void
}) {
  const { t } = useTranslation()
  const nav = useNavigate()
  const text =
    reason === 'offline' ? t('puzzles.offline') : reason === 'missing' ? t('puzzles.noData') : reason === 'none' ? t('puzzles.themeEmpty') : theme ? t('puzzles.themeExhausted') : t('puzzles.exhausted')
  return (
    <EmptyState icon={reason === 'offline' ? <WifiSlash size={28} weight="bold" /> : <PuzzlePiece size={28} weight="bold" />} text={text}>
      {reason === 'exhausted' && onIncludePlayed && (
        <button className="btn btn-primary" onClick={onIncludePlayed}>
          {t('puzzles.includePlayed')}
        </button>
      )}
      {(reason === 'offline' || (reason === 'exhausted' && !onIncludePlayed)) && (
        <button className="btn btn-primary" onClick={onRetry}>
          <ArrowCounterClockwise size={20} weight="bold" /> {t('common.retry')}
        </button>
      )}
      <button className="btn" onClick={() => nav('/puzzles')}>
        {t('common.back')}
      </button>
    </EmptyState>
  )
}
