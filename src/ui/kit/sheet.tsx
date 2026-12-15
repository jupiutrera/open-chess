import { useCallback, useId, useLayoutEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react'
import { create } from 'zustand'
import { useTranslation } from 'react-i18next'
import { X } from '@phosphor-icons/react'
import { focusPageHeading, lastInputWasKey, useDismiss } from './overlay'
import { SectionTitle } from './layout'
import { placeToasts } from './toastLayer'

/*
 * How a sheet moves, chosen when it opens: slides up from the bottom edge on phones, fades and scales on wider
 * screens, only fades with reduced motion, and appears at once when opened from the keyboard.
 */
const SHEET_MOTION =
  'transition-[opacity,translate,scale] duration-150 ease-(--ease-drawer) [&[open]:not([data-closing])]:duration-220 ' +
  'data-[motion=slide]:starting:[translate:0_100%] data-[motion=slide]:data-closing:[translate:0_100%] ' +
  'data-[motion=pop]:starting:opacity-0 data-[motion=pop]:starting:[scale:0.96] data-[motion=pop]:data-closing:opacity-0 data-[motion=pop]:data-closing:[scale:0.96] ' +
  'data-[motion=fade]:starting:opacity-0 data-[motion=fade]:data-closing:opacity-0 ' +
  'data-[motion=none]:transition-none ' +
  'backdrop:bg-black/50 backdrop:transition-opacity backdrop:duration-150 backdrop:ease-(--ease-out) starting:backdrop:opacity-0 data-closing:backdrop:opacity-0 ' +
  'data-[motion=none]:backdrop:transition-none backdrop:overflow-hidden backdrop:overscroll-contain'

function sheetMotion(): 'none' | 'fade' | 'slide' | 'pop' {
  if (lastInputWasKey()) return 'none'
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return 'fade'
  return matchMedia('(min-width: 40rem)').matches ? 'pop' : 'slide'
}

/**
 * A modal sheet on the native <dialog> (showModal gives the focus trap, the inert page and the backdrop).
 * Escape and the Android back button go through the overlay stack; focus returns to the control that opened it,
 * or to `returnFocus` / the page h1 when that control is gone.
 */
export function Sheet({
  open,
  onClose,
  title,
  label,
  children,
  returnFocus,
}: {
  open: boolean
  onClose: () => void
  title?: string
  /** accessible name when there is no visible title */
  label?: string
  children: ReactNode
  /** where focus goes on close when the control that opened the sheet no longer exists */
  returnFocus?: () => HTMLElement | null | undefined
}) {
  const { t } = useTranslation()
  const titleId = useId()
  const ref = useRef<HTMLDialogElement>(null)
  // the content stays mounted while the exit transition runs
  const [mounted, setMounted] = useState(open)
  if (open && !mounted) setMounted(true)
  const latest = useRef({ open, onClose, returnFocus })
  latest.current = { open, onClose, returnFocus }

  // the overlay stack, the dialog's cancel event and its close event can all report one Escape: close once
  const asked = useRef(false)
  const requestClose = useCallback(() => {
    if (asked.current) return
    asked.current = true
    setTimeout(() => (asked.current = false), 0)
    latest.current.onClose()
  }, [])
  useDismiss(open, requestClose)
  // a sheet that goes away while open (a route change) takes the toasts with it: once it is gone they go back to the page
  useLayoutEffect(() => () => queueMicrotask(placeToasts), [])

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    if (open) {
      if (el.open && !el.hasAttribute('data-closing')) return
      el.removeAttribute('data-closing')
      el.dataset.motion = sheetMotion()
      if (!el.open) el.showModal()
      ;(el.querySelector<HTMLElement>('[data-autofocus]') ?? el).focus({ preventScroll: true })
      return
    }
    if (!el.open) return void setMounted(false)
    const finish = () => {
      el.removeAttribute('data-closing')
      el.close()
      setMounted(false)
      // focus left on a control inside the closed dialog, or on one that is gone, counts as lost
      const active = document.activeElement
      if (active && active !== document.body && active.isConnected && !el.contains(active)) return
      const target = latest.current.returnFocus?.()
      if (target) target.focus({ preventScroll: true })
      else focusPageHeading()
    }
    if (el.dataset.motion === 'none') return void finish()
    // the attribute starts the exit transition (shorter than the entry); the dialog leaves the top layer after it
    el.setAttribute('data-closing', '')
    const timer = setTimeout(finish, 150)
    return () => clearTimeout(timer)
  }, [open])

  // a close needs the press and the release outside the box: a text selection that ends on the backdrop does not dismiss
  const pressedOutside = useRef(false)
  const outside = (e: ReactPointerEvent | ReactMouseEvent) => {
    if (e.target !== e.currentTarget) return false
    const r = e.currentTarget.getBoundingClientRect()
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby={title ? titleId : undefined}
      aria-label={title ? undefined : label}
      tabIndex={-1}
      // the dialog takes focus programmatically; it is not a control, so no ring
      style={{ outline: 'none' }}
      onCancel={(e) => {
        e.preventDefault()
        requestClose()
      }}
      onClose={() => latest.current.open && requestClose()}
      onPointerDown={(e) => (pressedOutside.current = outside(e))}
      onClick={(e) => pressedOutside.current && outside(e) && requestClose()}
      className={`mx-0 mt-auto mb-0 max-h-[85dvh] w-full max-w-full overflow-y-auto overscroll-contain rounded-t-xl border-0 bg-panel p-5 pb-[calc(1.25rem+var(--inset-bottom))] text-fg shadow-[0_12px_32px_rgb(0_0_0/0.35)] sm:m-auto sm:max-w-[420px] sm:rounded-xl sm:pb-5 ${SHEET_MOTION}`}
    >
      {mounted && (
        <>
          {title && (
            <div className="mb-3 flex items-center">
              <SectionTitle id={titleId}>{title}</SectionTitle>
              <button className="btn btn-ghost btn-icon ml-auto -mr-2" onClick={requestClose} aria-label={t('common.close')} title={t('common.close')}>
                <X size={20} weight="bold" />
              </button>
            </div>
          )}
          {children}
        </>
      )}
    </dialog>
  )
}

/**
 * A yes-or-cancel question about an action that cannot be undone, such as resigning or discarding a saved game.
 * Focus starts on Cancel; the action is red when it destroys something.
 */
export function ConfirmSheet({
  open,
  title,
  body,
  confirmLabel,
  cancelLabel,
  danger = true,
  onConfirm,
  onCancel,
}: {
  open: boolean
  title: string
  body: ReactNode
  confirmLabel: string
  /** defaults to "Cancel" */
  cancelLabel?: string
  /** false for an action that destroys nothing: it then takes the primary colour */
  danger?: boolean
  onConfirm: () => void
  onCancel: () => void
}) {
  const { t } = useTranslation()
  return (
    <Sheet open={open} onClose={onCancel} title={title}>
      <p className="mb-4 text-fg-2 text-pretty">{body}</p>
      {/* side by side while both labels fit, stacked when a translation is long */}
      <div className="flex flex-wrap gap-2">
        <button className="btn flex-1" onClick={onCancel} data-autofocus>
          {cancelLabel ?? t('common.cancel')}
        </button>
        <button className={`btn flex-1 ${danger ? 'btn-danger' : 'btn-primary'}`} onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </Sheet>
  )
}

/* A confirmation asked from code outside React (sync): one at a time, answered through a promise. */
interface ConfirmRequest {
  title: string
  body: string
  confirmLabel: string
  cancelLabel?: string
  danger?: boolean
}
const useConfirm = create<{ request: (ConfirmRequest & { resolve: (ok: boolean) => void }) | null; open: boolean }>(() => ({
  request: null,
  open: false,
}))

/** Asks with a ConfirmSheet; true when confirmed, false when cancelled or dismissed. */
export function confirmSheet(request: ConfirmRequest): Promise<boolean> {
  return new Promise((resolve) => {
    useConfirm.getState().request?.resolve(false)
    useConfirm.setState({ request: { ...request, resolve }, open: true })
  })
}

export function ConfirmHost() {
  const { request, open } = useConfirm()
  if (!request) return null
  // the request stays set after the answer so the sheet keeps its text while it closes
  const answer = (ok: boolean) => {
    if (!useConfirm.getState().open) return
    useConfirm.setState({ open: false })
    request.resolve(ok)
  }
  return (
    <ConfirmSheet
      open={open}
      title={request.title}
      body={request.body}
      confirmLabel={request.confirmLabel}
      cancelLabel={request.cancelLabel}
      danger={request.danger}
      onConfirm={() => answer(true)}
      onCancel={() => answer(false)}
    />
  )
}
