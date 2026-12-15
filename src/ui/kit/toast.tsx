import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { create } from 'zustand'
import { useTranslation } from 'react-i18next'
import { X } from '@phosphor-icons/react'
import { usePageVisible } from '../usePageVisible'
import { focusPageHeading } from './overlay'
import { ConfirmHost } from './sheet'
import { createToastLayer, placeToasts, setToastLayer, watchModals } from './toastLayer'

/* Toasts */
type ToastTone = 'info' | 'error' | 'success'
interface ToastItem {
  id: number
  text: string
  tone: ToastTone
  /** shows an Undo button; the action it reverses has already happened */
  undo?: () => void
  leaving: boolean
}
interface ToastState {
  items: ToastItem[]
  push: (text: string, tone?: ToastTone, options?: { undo?: () => void }) => number
  dismiss: (id: number) => void
}
let tid = 0
export const useToasts = create<ToastState>((set, get) => ({
  items: [],
  push: (text, tone = 'info', options = {}) => {
    const id = ++tid
    set((s) => ({ items: [...s.items, { id, text, tone, undo: options.undo, leaving: false }] }))
    return id
  },
  dismiss: (id) => {
    if (!get().items.some((i) => i.id === id && !i.leaving)) return
    set((s) => ({ items: s.items.map((i) => (i.id === id ? { ...i, leaving: true } : i)) }))
    // the exit fade runs before the toast leaves the page
    setTimeout(() => set((s) => ({ items: s.items.filter((i) => i.id !== id) })), 150)
  },
}))

/**
 * Information goes away after 4s. Errors and toasts with Undo stay 8s, are announced as alerts and can be closed.
 * Pass `undo` for an action that already happened and can be reversed (deleting a game).
 */
export const toast = (text: string, tone?: ToastTone, options?: { undo?: () => void }) => useToasts.getState().push(text, tone, options)

const urgentToast = (i: ToastItem) => i.tone === 'error' || !!i.undo

function ToastView({ item }: { item: ToastItem }) {
  const { t } = useTranslation()
  const dismiss = useToasts((s) => s.dismiss)
  const visible = usePageVisible()
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const urgent = urgentToast(item)
  const left = useRef(urgent ? 8000 : 4000)
  const box = useRef<HTMLDivElement>(null)

  // the timer stops while the toast is pointed at, focused or the tab is hidden, and resumes with the time left
  const running = visible && !hovered && !focused && !item.leaving
  useEffect(() => {
    if (!running) return
    const start = Date.now()
    const timer = setTimeout(() => dismiss(item.id), left.current)
    return () => {
      clearTimeout(timer)
      left.current -= Date.now() - start
    }
  }, [running, dismiss, item.id])

  // focus on Undo or Close would drop to <body> when the toast goes
  useEffect(() => {
    if (!item.leaving || !box.current?.contains(document.activeElement)) return
    // under a modal dialog the page cannot take focus: the dialog does
    const dialog = box.current.closest('dialog')
    if (dialog) dialog.focus({ preventScroll: true })
    else focusPageHeading()
  }, [item.leaving])

  const tone = item.tone === 'error' ? 'bg-[var(--danger-strong)] text-white' : item.tone === 'success' ? 'bg-[var(--success-strong)] text-white' : 'bg-raise-2 text-fg'
  return (
    <div
      ref={box}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setFocused(false)}
      // on touch screens a plain notice lets taps through to the button under it; with a mouse it takes the pointer so hovering pauses it
      className={`enter flex max-w-md items-center gap-1 rounded-ui-lg pl-4 text-ui font-semibold shadow-lg ${urgent ? 'pointer-events-auto py-1 pr-1' : 'pointer-events-none py-2.5 pr-4 [@media(hover:hover)_and_(pointer:fine)]:pointer-events-auto'} ${tone}`}
      // exit: a 150ms fade, shorter than the entry
      style={item.leaving ? { opacity: 0, transition: 'opacity 150ms var(--ease-out)' } : undefined}
    >
      <span className="min-w-0 flex-1 py-1.5 text-pretty">{item.text}</span>
      {item.undo && (
        <button
          className="btn btn-ghost px-3 text-inherit hover:bg-black/15"
          onClick={() => {
            item.undo?.()
            dismiss(item.id)
          }}
        >
          {t('common.undo')}
        </button>
      )}
      {urgent && (
        <button
          className="btn btn-ghost btn-icon text-inherit hover:bg-black/15"
          onClick={() => dismiss(item.id)}
          aria-label={t('common.close')}
          title={t('common.close')}
        >
          <X size={18} weight="bold" />
        </button>
      )}
    </div>
  )
}

export function Toaster() {
  const items = useToasts((s) => s.items)
  const [layer] = useState(createToastLayer)
  useLayoutEffect(() => {
    setToastLayer(layer)
    placeToasts()
    const observer = watchModals()
    return () => {
      observer.disconnect()
      layer.remove()
      setToastLayer(null)
    }
  }, [layer])
  // a dialog removed while open says nothing: a new toast still finds its place
  useLayoutEffect(() => placeToasts(), [items])
  return (
    <>
      {createPortal(
        <>
          {/* two live regions that stay mounted (screen readers miss regions inserted with their text): errors and Undo interrupt, the rest waits */}
          <div role="status" aria-live="polite" className="flex flex-col items-center gap-2">
            {items
              .filter((i) => !urgentToast(i))
              .map((i) => (
                <ToastView key={i.id} item={i} />
              ))}
          </div>
          <div role="alert" className="flex flex-col items-center gap-2">
            {items.filter(urgentToast).map((i) => (
              <ToastView key={i.id} item={i} />
            ))}
          </div>
        </>,
        layer,
      )}
      <ConfirmHost />
    </>
  )
}
