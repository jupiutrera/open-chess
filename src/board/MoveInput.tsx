import { useEffect, useId, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Keyboard } from '@phosphor-icons/react'
import { parseMoveInput } from './parseMove'

/** A typed move as the board takes it. */
export type TypedMove = { from: string; to: string; promotion?: string }

/**
 * Keyboard move entry: a move typed in SAN or UCI goes through the same handler as one played
 * on the board. The field is always shown from desktop up; on phones it opens on demand, so a
 * keyboard can play at every width without the on-screen keyboard popping up unasked.
 */
export function MoveInput({
  fen,
  parse,
  disabled,
  onMove,
  open,
  id: idProp,
  className = '',
}: {
  /** the live position (standard chess) */
  fen?: string
  /** reads a typed move where chess.js can't (variant boards); null when it isn't legal */
  parse?: (text: string) => TypedMove | null
  /** not the user's move: a typed move waits (Enter again once it is) */
  disabled?: boolean
  onMove: (from: string, to: string, promotion?: string) => void
  /**
   * Phones: whether the field shows, when a button elsewhere opens it (GameNav). Left out, the
   * field carries its own "Type a move" button.
   */
  open?: boolean
  /** id of the field's box, for the aria-controls of the button that opens it */
  id?: string
  className?: string
}) {
  const { t } = useTranslation()
  const ownId = useId()
  const id = idProp ?? `${ownId}-box`
  const inputId = `${ownId}-input`
  const [text, setText] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [ownOpen, setOwnOpen] = useState(false)
  const standalone = open === undefined
  const shown = open ?? ownOpen
  const input = useRef<HTMLInputElement>(null)
  // opened from its button: the field takes the focus, so typing starts at once
  useEffect(() => {
    if (shown) input.current?.focus()
  }, [shown])

  return (
    // on its own in a phone's panel it sits with the move navigation, after the game actions
    <div className={`${className} ${standalone ? 'max-lg:order-3' : shown ? '' : 'max-lg:hidden'}`}>
      {standalone && (
        <button
          type="button"
          className="btn btn-ghost w-full justify-start gap-2 lg:hidden"
          aria-expanded={ownOpen}
          aria-controls={id}
          onClick={() => setOwnOpen((o) => !o)}
        >
          <Keyboard size={20} weight="bold" aria-hidden />
          <span className="truncate">{t('play.typeMove')}</span>
        </button>
      )}
      <form
        id={id}
        className={shown ? (standalone ? 'max-lg:mt-2' : '') : 'max-lg:hidden'}
        onSubmit={(e) => {
          e.preventDefault()
          if (disabled || !text.trim()) return
          const m = parse ? parse(text) : fen ? parseMoveInput(fen, text) : null
          if (!m) {
            setError(t('play.illegalMove', { move: text.trim() }))
            return
          }
          setText('')
          setError(null)
          onMove(m.from, m.to, m.promotion)
        }}
      >
        <label htmlFor={inputId} className="sr-only">
          {t('play.typeMove')}
        </label>
        <input
          ref={input}
          id={inputId}
          className="field font-mono text-ui"
          value={text}
          onChange={(e) => {
            setText(e.target.value)
            setError(null)
          }}
          placeholder={t('play.typeMove')}
          // not `disabled`: that would drop focus every time the opponent is to move
          aria-disabled={disabled || undefined}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          enterKeyHint="send"
          aria-invalid={!!error}
          aria-describedby={error ? `${inputId}-error` : undefined}
        />
        {error && (
          <p id={`${inputId}-error`} role="alert" className="mt-1 text-xs font-semibold text-danger">
            {error}
          </p>
        )}
      </form>
    </div>
  )
}
