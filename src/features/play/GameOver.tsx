import { useTranslation } from 'react-i18next'
import type { TFunction } from 'i18next'
import { Trophy, Handshake, SmileySad, ChartLineUp } from '@phosphor-icons/react'
import { Sheet } from '../../ui/kit'
import type { GameEnd } from '../../chess/types'
import { formatResult } from '../../chess/util'
import { userOutcome } from './game/result'

export type { GameEnd }

/** "You won!", "Draw", "White wins"… for the finished game; userColor is undefined for two-player games. */
export function endTitle(end: GameEnd, userColor: 'w' | 'b' | undefined, t: TFunction): string {
  if (end.result === '1/2-1/2') return t('play.draw_')
  if (userColor) return userOutcome(end.result, userColor) === 'win' ? t('play.youWin') : t('play.youLose')
  return end.result === '1-0' ? t('play.whiteWins') : t('play.blackWins')
}

/** The result as a sentence, for screen readers: "You won! by checkmate". */
export function endAnnouncement(end: GameEnd, userColor: 'w' | 'b' | undefined, t: TFunction): string {
  return `${endTitle(end, userColor, t)} ${t(`play.by.${end.reason}`)}`
}

/**
 * The first enabled panel button with one of these labels, outside any dialog: where focus goes when the
 * end-of-game dialog closes, since the control that was focused before it (Resign) left with the game.
 */
function panelButton(labels: string[]): HTMLElement | null {
  const buttons = [...document.querySelectorAll<HTMLButtonElement>('#main button:not(:disabled)')].filter((b) => !b.closest('dialog'))
  for (const label of labels) {
    const found = buttons.find((b) => b.textContent?.trim() === label)
    if (found) return found
  }
  return null
}

export function GameOverDialog({
  end,
  userColor,
  open,
  onClose,
  onReview,
  onRematch,
  onNew,
  reviewReady = true,
  ratingChange,
}: {
  end: GameEnd
  /** undefined for two-player games */
  userColor?: 'w' | 'b'
  open: boolean
  onClose: () => void
  /** left out where the game is not saved to be reviewed */
  onReview?: () => void
  onRematch?: () => void
  onNew?: () => void
  reviewReady?: boolean
  /** league games: the user's rating before and after */
  ratingChange?: { before: number; after: number } | null
}) {
  const { t } = useTranslation()
  const draw = end.result === '1/2-1/2'
  const userWon = !!userColor && userOutcome(end.result, userColor) === 'win'
  const title = endTitle(end, userColor, t)
  const Icon = draw ? Handshake : userColor && !userWon ? SmileySad : Trophy
  return (
    <Sheet open={open} onClose={onClose} label={title} returnFocus={() => panelButton([t('play.gameReview'), t('play.rematch'), t('play.newGame')])}>
      <div className="flex flex-col items-center gap-1 pb-2 pt-1 text-center">
        <span className={`mb-1 grid h-14 w-14 place-items-center rounded-full ${userWon || (!userColor && !draw) ? 'bg-accent text-white' : 'bg-raise-2 text-fg'}`}>
          <Icon size={30} weight="fill" />
        </span>
        <h2 className="text-2xl font-extrabold">{title}</h2>
        <p className="text-fg-2">{t(`play.by.${end.reason}`)}</p>
        <p className="tabular mt-1 font-mono text-lg font-bold text-fg-3">{formatResult(end.result)}</p>
        {ratingChange && (
          <p className="tabular mt-1 text-base font-semibold" data-testid="rating-change">
            {t('league.ratingChange', { before: ratingChange.before, after: ratingChange.after })}{' '}
            <span className={ratingChange.after >= ratingChange.before ? 'text-accent' : 'text-fg-3'}>
              ({ratingChange.after >= ratingChange.before ? '+' : '−'}
              {Math.abs(ratingChange.after - ratingChange.before)})
            </span>
          </p>
        )}
      </div>
      <div className="mt-4 grid gap-2">
        {onReview && (
          <button className="btn btn-primary btn-lg w-full" onClick={onReview} disabled={!reviewReady}>
            {/* the review's own icon: the magnifying glass is the analysis board */}
            <ChartLineUp size={22} weight="bold" /> {t('play.gameReview')}
          </button>
        )}
        <div className="grid grid-cols-2 gap-2">
          {onRematch && (
            <button className="btn" onClick={onRematch}>
              {t('play.rematch')}
            </button>
          )}
          {onNew && (
            <button className="btn" onClick={onNew}>
              {t('play.newGame')}
            </button>
          )}
        </div>
      </div>
    </Sheet>
  )
}
