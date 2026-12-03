import { useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent as ReactMouseEvent, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useDismiss } from '../ui/kit'

export interface PromotionOption {
  id: string
  /** the piece's name, for screen readers */
  label: string
  /** the piece's sprite; it fills the square */
  piece: ReactNode
}

/**
 * The pieces a pawn may become, stacked on its file from the promotion square inwards.
 * A native modal dialog: the page goes inert, focus stays inside and returns on close, and Escape
 * or the back gesture cancels. It renders inside the board's box (which must be positioned) and is
 * laid over that box's file from the top layer.
 */
export function PromotionPicker({
  columns = 8,
  col,
  fromTop,
  options,
  onPick,
}: {
  /** how many files the board has */
  columns?: number
  /** the promotion file, counted from the left as the board is seen */
  col: number
  /** the promotion square is on the top edge as the board is seen */
  fromTop: boolean
  options: PromotionOption[]
  onPick: (id: string | null) => void
}) {
  const { t } = useTranslation()
  const dialog = useRef<HTMLDialogElement>(null)
  const [place, setPlace] = useState<CSSProperties | null>(null)
  // one answer per picker, however it closes (a piece, Escape, the back button, a press outside)
  const answered = useRef(false)
  const answer = (id: string | null) => {
    if (answered.current) return
    answered.current = true
    onPick(id)
  }
  // registered like any sheet: the back button closes it and board keys stay quiet meanwhile
  useDismiss(true, () => answer(null))

  useLayoutEffect(() => {
    const d = dialog.current
    const board = d?.parentElement
    if (!d || !board) return
    // the top layer is laid out against the viewport: follow the board's file there
    const measure = () => {
      const box = board.getBoundingClientRect()
      const w = box.width / columns
      setPlace({
        left: box.left + col * w,
        width: w,
        top: fromTop ? box.top : 'auto',
        bottom: fromTop ? 'auto' : document.documentElement.clientHeight - box.bottom,
      })
    }
    measure()
    d.showModal()
    d.querySelector<HTMLButtonElement>('button')?.focus({ preventScroll: true })
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', measure, true)
    return () => {
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', measure, true)
      // closing (not just removing) gives the focus back to where it was
      if (d.open) d.close()
    }
  }, [columns, col, fromTop])

  // the tap that played the pawn may end on top of the picker it opened: only a press that began
  // here (or the keyboard, which has no press) chooses or cancels
  const pressed = useRef(false)
  const pressedOutside = useRef(false)
  const outside = (e: { clientX: number; clientY: number }) => {
    const r = dialog.current!.getBoundingClientRect()
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
  }
  const own = (e: ReactMouseEvent) => e.detail === 0 || pressed.current
  return (
    <dialog
      ref={dialog}
      aria-label={t('common.promotion')}
      // Escape and the back gesture: the answer is "no piece"; the picker closes when the board drops it
      onCancel={(e) => {
        e.preventDefault()
        answer(null)
      }}
      // a press and release on the backdrop cancels, as tapping beside the column always did
      onPointerDown={(e) => {
        pressed.current = true
        pressedOutside.current = outside(e)
      }}
      onPointerUp={(e) => {
        if (pressedOutside.current && outside(e)) answer(null)
      }}
      className="pop fixed m-0 hidden max-h-none max-w-none flex-col overflow-hidden open:flex rounded-ui border-0 bg-promo p-0 shadow-xl outline-none backdrop:bg-black/50"
      style={{ ...place, right: 'auto', flexDirection: fromTop ? 'column' : 'column-reverse' }}
    >
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          className="cg-wrap aspect-square w-full hover:bg-promo-hover"
          style={{ position: 'relative' }}
          onClick={(e) => own(e) && answer(o.id)}
          aria-label={o.label}
        >
          {o.piece}
        </button>
      ))}
    </dialog>
  )
}
