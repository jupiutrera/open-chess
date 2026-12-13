import { Fragment, useId, useState, type ReactNode, type Ref } from 'react'
import { useTranslation } from 'react-i18next'
import { ArrowsDownUp, CaretLeft, CaretRight, Keyboard, Lightbulb } from '@phosphor-icons/react'
import { MoveList, MoveStrip } from '../../../board/MoveList'
import { MoveInput, type TypedMove } from '../../../board/MoveInput'
import type { Side } from '../../../chess/types'
import { Panel, Sheet } from '../../../ui/kit'
import type { Quality } from '../../review/classify'
import { BotAvatar, type Mood } from '../BotAvatar'
import type { Bot } from '../bots'
import { useWide } from './useWide'

/**
 * The pieces of a game screen's side panel. `ordered` panels put the game actions first on
 * phones, right under the board, and the bot card last.
 */

const cx = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join(' ')

/**
 * A square action button with an icon over its label (hint, undo, draw, resign). A disabled one says
 * why in `reason`: in its tooltip and, for screen readers, as its description.
 */
export function ActionButton({
  icon,
  label,
  onClick,
  disabled,
  reason,
  className = '',
}: {
  icon: ReactNode
  label: string
  onClick: () => void
  disabled?: boolean
  /** why it is disabled, when that isn't obvious */
  reason?: string
  className?: string
}) {
  const id = useId()
  const why = disabled ? reason : undefined
  return (
    <>
      <button
        className={cx('btn min-h-14 flex-col gap-0.5 px-1 py-1.5 text-xs font-semibold', className)}
        onClick={onClick}
        disabled={disabled}
        title={why ?? label}
        aria-describedby={why ? id : undefined}
      >
        {icon}
        <span className="truncate">{label}</span>
      </button>
      {/* outside the button, so the reason is its description and not part of its name */}
      {why && (
        <span id={id} hidden>
          {why}
        </span>
      )}
    </>
  )
}

/** Hint: the engine's best move, for the user's turn at the last move (not while browsing earlier ones, where it would not show). */
export function HintButton({ onClick, yourTurn, atLive }: { onClick: () => void; yourTurn: boolean; atLive: boolean }) {
  const { t } = useTranslation()
  return (
    <ActionButton
      icon={<Lightbulb size={22} weight="bold" />}
      label={t('play.hint')}
      onClick={onClick}
      disabled={!yourTurn || !atLive}
      reason={t(atLive ? 'play.reasonHint' : 'play.reasonHintBack')}
    />
  )
}

/** The title of a game screen at the top of its panel (first on phones too), with the clock's name beside it. */
export function GameHeading({ title, aside, headingRef, children }: { title: string; aside?: ReactNode; headingRef?: Ref<HTMLHeadingElement>; children?: ReactNode }) {
  return (
    <div className="border-b border-line p-3 max-lg:order-first">
      <div className="flex items-baseline gap-2">
        <h1 ref={headingRef} tabIndex={-1} className="min-w-0 flex-1 text-lg font-bold leading-tight text-balance">
          {title}
        </h1>
        {aside}
      </div>
      {children}
    </div>
  )
}

/**
 * The side panel of every game screen. The DOM follows what is seen at each width, so Tab goes the
 * way the eye does: on desktop the card, the moves, the nav row and the actions; on phones the
 * moves strip, the actions right under the board, the nav row, and the card last.
 */
export function GameSidePanel({
  heading,
  card,
  extra,
  moves,
  nav,
  alert,
  actions,
}: {
  heading?: ReactNode
  card?: ReactNode
  /** engine lines and the like: under the card */
  extra?: ReactNode
  moves: ReactNode
  nav: ReactNode
  alert?: ReactNode
  actions: ReactNode
}) {
  const wide = useWide()
  const parts: [string, ReactNode][] = wide
    ? [
        ['heading', heading],
        ['card', card],
        ['extra', extra],
        ['moves', moves],
        ['nav', nav],
        ['alert', alert],
        ['actions', actions],
      ]
    : [
        ['heading', heading],
        ['moves', moves],
        ['alert', alert],
        ['actions', actions],
        ['nav', nav],
        ['card', card],
        ['extra', extra],
      ]
  return (
    <Panel className="flex flex-col lg:h-full">
      {/* keyed, so a resize moves the parts instead of remounting them */}
      {parts.map(([key, node]) => (
        <Fragment key={key}>{node}</Fragment>
      ))}
    </Panel>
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

/** What GameNav needs to take typed moves: the live position (or a parser for variants) and the move handler. */
export interface Typing {
  fen?: string
  parse?: (text: string) => TypedMove | null
  /** not the user's move: a typed move waits */
  disabled?: boolean
  onMove: (from: string, to: string, promotion?: string) => void
}

/**
 * Previous, next and flip; with `typing`, the field for typed moves too. From desktop up the field
 * sits above the row; on phones a "Type a move" button in the row opens it under the row, so the
 * button stays where it was pressed.
 */
export function GameNav({ ply, goto, flip, ordered = false, typing }: { ply: number; goto: (ply: number) => void; flip: () => void; ordered?: boolean; typing?: Typing }) {
  const { t } = useTranslation()
  const fieldId = useId()
  const [typingOpen, setTypingOpen] = useState(false)
  return (
    <div className={cx('flex flex-col max-lg:flex-col-reverse', ordered && 'max-lg:order-3')}>
      {typing && <MoveInput {...typing} id={fieldId} open={typingOpen} className="border-t border-line p-3" />}
      <div className="flex items-center justify-center gap-2 border-t border-line p-2">
        <button className="btn btn-ghost btn-icon" onClick={() => goto(ply - 1)} aria-label={t('review.prev')}>
          <CaretLeft size={22} weight="bold" />
        </button>
        <button className="btn btn-ghost btn-icon" onClick={() => goto(ply + 1)} aria-label={t('review.next')}>
          <CaretRight size={22} weight="bold" />
        </button>
        <button className="btn btn-ghost btn-icon" onClick={flip} aria-label={t('common.flip')}>
          <ArrowsDownUp size={22} weight="bold" />
        </button>
        {typing && (
          <button
            className="btn btn-ghost btn-icon lg:hidden"
            onClick={() => setTypingOpen((o) => !o)}
            aria-expanded={typingOpen}
            aria-controls={fieldId}
            aria-label={t('play.typeMoveButton')}
            title={t('play.typeMoveButton')}
          >
            <Keyboard size={22} weight="bold" />
          </button>
        )}
      </div>
    </div>
  )
}

/** The engine failed on the bot's move twice: the user retries by hand. */
export function BotFailedAlert({ onRetry }: { onRetry: () => void }) {
  const { t } = useTranslation()
  return (
    <div className="flex items-center gap-3 border-t border-line p-3 max-lg:order-2" role="alert">
      <p className="min-w-0 flex-1 text-sm text-fg-2">{t('play.botFailed')}</p>
      <button className="btn shrink-0" onClick={onRetry}>
        {t('common.retry')}
      </button>
    </div>
  )
}

const COLS = { 2: 'grid-cols-2', 3: 'grid-cols-3', 4: 'grid-cols-4' } as const

/** The row of game actions, or of what to do once the game is over; `note` is a line under it about what the row allows now. */
export function ActionRow({ cols, ordered = false, note, children }: { cols: keyof typeof COLS; ordered?: boolean; note?: string; children: ReactNode }) {
  return (
    <div className={cx('grid', COLS[cols], 'gap-2 border-t border-line p-3', ordered && 'max-lg:order-2 max-lg:border-t-0')}>
      {children}
      {note && <p className="col-span-full text-sm text-fg-3 text-pretty">{note}</p>}
    </div>
  )
}

/** Two players at one screen: either side may resign, whoever's turn it is. */
export function ResignSidesSheet({ open, onResign, onCancel }: { open: boolean; onResign: (side: Side) => void; onCancel: () => void }) {
  const { t } = useTranslation()
  return (
    <Sheet open={open} onClose={onCancel} title={t('play.resign')}>
      <p className="mb-4 text-fg-2 text-pretty">{t('play.resignWhich')}</p>
      <div className="grid grid-cols-2 gap-2">
        <button className="btn btn-danger" onClick={() => onResign('w')}>
          {t('play.whiteResigns')}
        </button>
        <button className="btn btn-danger" onClick={() => onResign('b')}>
          {t('play.blackResigns')}
        </button>
        <button className="btn col-span-2" onClick={onCancel} data-autofocus>
          {t('common.cancel')}
        </button>
      </div>
    </Sheet>
  )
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
