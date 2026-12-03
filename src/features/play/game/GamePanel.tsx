import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { ArrowsDownUp, CaretLeft, CaretRight } from '@phosphor-icons/react'
import { MoveList, MoveStrip } from '../../../board/MoveList'
import type { Quality } from '../../review/classify'
import { BotAvatar, type Mood } from '../BotAvatar'
import type { Bot } from '../bots'

/**
 * The pieces of a game screen's side panel. `ordered` panels put the game actions first on
 * phones, right under the board, and the bot card last.
 */

const cx = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join(' ')

/** A square action button with an icon over its label (hint, undo, draw, resign). */
export function ActionButton({
  icon,
  label,
  onClick,
  disabled,
  className = '',
}: {
  icon: ReactNode
  label: string
  onClick: () => void
  disabled?: boolean
  className?: string
}) {
  return (
    <button className={cx('btn min-h-14 flex-col gap-0.5 px-1 py-1.5 text-[11px] font-semibold', className)} onClick={onClick} disabled={disabled} title={label}>
      {icon}
      <span className="truncate">{label}</span>
    </button>
  )
}

/** The bot (or the game) at the top of the panel; its text goes in `children`. */
export function BotCard({ bot, mood, children, aside }: { bot?: Bot; mood: Mood; children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="flex items-center gap-3 border-b border-line p-3 max-lg:order-4 max-lg:border-b-0 max-lg:border-t">
      {bot && <BotAvatar bot={bot} mood={mood} size={44} />}
      <div className="min-w-0 flex-1">{children}</div>
      {aside}
    </div>
  )
}

/** The bot's name and rating; a rating that moves during the game (`dynamic`) fades in on each change. */
export function BotTitle({ name, elo, dynamic = false }: { name: string; elo: number; dynamic?: boolean }) {
  return (
    <div className="font-bold">
      {name}{' '}
      <span key={elo} className={cx('tabular font-normal text-fg-3', dynamic && 'enter inline-block')}>
        {elo}
      </span>
    </div>
  )
}

/** The moves: a strip on phones, a list on desktop. */
export function GameMoves({
  sans,
  ply,
  onSelect,
  qualities,
  startNumber,
  blackFirst,
  ordered = false,
}: {
  sans: string[]
  ply: number
  onSelect: (ply: number) => void
  qualities?: (Quality | undefined)[]
  startNumber: number
  blackFirst: boolean
  ordered?: boolean
}) {
  const numbering = { startNumber, blackFirst }
  return (
    <>
      <MoveStrip
        sans={sans}
        ply={ply}
        onSelect={onSelect}
        qualities={qualities}
        {...numbering}
        className={cx('border-b border-line', ordered && 'max-lg:order-1', 'lg:hidden')}
      />
      <MoveList sans={sans} ply={ply} onSelect={onSelect} qualities={qualities} {...numbering} className="hidden min-h-[120px] flex-1 py-1 lg:block" />
    </>
  )
}

/** Previous, next and flip. */
export function GameNav({ ply, goto, flip, ordered = false }: { ply: number; goto: (ply: number) => void; flip: () => void; ordered?: boolean }) {
  const { t } = useTranslation()
  return (
    <div className={cx('flex items-center justify-center gap-1 border-t border-line p-2', ordered && 'max-lg:order-3')}>
      <button className="btn btn-ghost btn-icon" onClick={() => goto(ply - 1)} aria-label={t('review.prev')}>
        <CaretLeft size={22} weight="bold" />
      </button>
      <button className="btn btn-ghost btn-icon" onClick={() => goto(ply + 1)} aria-label={t('review.next')}>
        <CaretRight size={22} weight="bold" />
      </button>
      <button className="btn btn-ghost btn-icon" onClick={flip} aria-label={t('common.flip')}>
        <ArrowsDownUp size={22} weight="bold" />
      </button>
    </div>
  )
}

/** The engine failed on the bot's move twice: the user retries by hand. */
export function BotFailedAlert({ onRetry }: { onRetry: () => void }) {
  const { t } = useTranslation()
  return (
    <div className="flex items-center gap-3 border-t border-line p-3 max-lg:order-2" role="alert">
      <p className="min-w-0 flex-1 text-[13px] text-fg-2">{t('play.botFailed')}</p>
      <button className="btn shrink-0" onClick={onRetry}>
        {t('common.retry')}
      </button>
    </div>
  )
}

const COLS = { 2: 'grid-cols-2', 3: 'grid-cols-3', 4: 'grid-cols-4' } as const

/** The row of game actions, or of what to do once the game is over. */
export function ActionRow({ cols, ordered = false, children }: { cols: keyof typeof COLS; ordered?: boolean; children: ReactNode }) {
  return <div className={cx('grid', COLS[cols], 'gap-2 border-t border-line p-3', ordered && 'max-lg:order-2 max-lg:border-t-0')}>{children}</div>
}

/** Inside an ActionRow once the game is over: review it, play again, or pick a new game. */
export function EndActions({ savedId, onReview, onRematch, onNew }: { savedId: string | null; onReview: (id: string) => void; onRematch: () => void; onNew: () => void }) {
  const { t } = useTranslation()
  return (
    <>
      <button className="btn btn-primary col-span-full" disabled={!savedId} onClick={() => savedId && onReview(savedId)}>
        {t('play.gameReview')}
      </button>
      <div className="col-span-full grid grid-cols-2 gap-2">
        <button className="btn" onClick={onRematch}>
          {t('play.rematch')}
        </button>
        <button className="btn" onClick={onNew}>
          {t('play.newGame')}
        </button>
      </div>
    </>
  )
}
