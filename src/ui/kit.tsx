import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import { create } from 'zustand'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, CaretRight, WarningCircle, X } from '@phosphor-icons/react'
import { BoardLayout } from '../board/BoardLayout'
import { usePageVisible } from './usePageVisible'

/* Overlays (sheets, menus) stack so Escape and the Android back button close the top one first. */
const overlays: { current: () => void }[] = []

export const overlayOpen = () => overlays.length > 0

/** Closes the topmost open overlay; false when none is open. */
export function closeTopOverlay(): boolean {
  const top = overlays[overlays.length - 1]
  if (!top) return false
  top.current()
  return true
}

/** Registers an open overlay so Escape / back close it. */
export function useDismiss(open: boolean, onClose: () => void) {
  const ref = useRef({ current: onClose })
  ref.current.current = onClose
  useEffect(() => {
    if (!open) return
    const entry = ref.current
    overlays.push(entry)
    return () => {
      const i = overlays.indexOf(entry)
      if (i >= 0) overlays.splice(i, 1)
    }
  }, [open])
}

/* Whether the last input was a key: sheets opened from the keyboard appear without motion. */
let keyboardInput = false

if (typeof window !== 'undefined') {
  // preventing the keydown also stops a native dialog's own cancel, so one Escape closes one overlay
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && closeTopOverlay()) e.preventDefault()
  })
  window.addEventListener('keydown', () => (keyboardInput = true), true)
  window.addEventListener('pointerdown', () => (keyboardInput = false), true)
}

/** Focuses the page's h1 (or <main>): where focus goes when the control that had it is gone. */
export function focusPageHeading() {
  const main = document.getElementById('main')
  const target = main?.querySelector<HTMLElement>('h1') ?? main
  if (!target) return
  if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1')
  target.focus({ preventScroll: true })
}

/** The parent route, for a back button opened from a deep link with no history. */
function parentPath(path: string): string {
  const parts = path.split('/').filter(Boolean)
  return '/' + parts.slice(0, -1).join('/')
}

/** Whether the history has an earlier entry inside the app, so going back stays in it: React Router numbers its entries from 0. */
export const previousIsInApp = () => ((window.history.state as { idx?: number } | null)?.idx ?? 0) > 0

/**
 * `back`: true for the parent route, or the path of the parent section. The arrow goes back in history when the
 * previous entry is inside the app, so the browser's back button and the arrow agree; from a deep link it opens
 * the parent in place of the current entry, which leaves no loop behind.
 */
export function PageHeader({ title, back, right }: { title: string; back?: boolean | string; right?: ReactNode }) {
  const nav = useNavigate()
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const goBack = () => (previousIsInApp() ? nav(-1) : nav(typeof back === 'string' ? back : parentPath(pathname), { replace: true }))
  return (
    <header className="flex items-center gap-2 px-4 pb-3 pt-4 lg:px-6 lg:pt-6">
      {back && (
        <button className="btn btn-ghost btn-icon -ml-2" onClick={goBack} aria-label={t('common.back')} title={t('common.back')}>
          <ArrowLeft size={22} weight="bold" />
        </button>
      )}
      <h1 tabIndex={-1} className="min-w-0 text-xl font-extrabold lg:text-2xl">
        {title}
      </h1>
      <div className="ml-auto flex items-center gap-2">{right}</div>
    </header>
  )
}

export function Panel({ children, className = '', as: Tag = 'section' }: { children: ReactNode; className?: string; as?: 'section' | 'div' | 'li' }) {
  return <Tag className={`rounded-ui-lg bg-panel ${className}`}>{children}</Tag>
}

/** The title of a section or panel (an h2): one size and weight on every page. Spacing comes from `className`. */
export function SectionTitle({ children, className = '', id, tabIndex }: { children: ReactNode; className?: string; id?: string; tabIndex?: number }) {
  return (
    <h2 id={id} tabIndex={tabIndex} className={`text-lg font-bold ${className}`}>
      {children}
    </h2>
  )
}

/** The chevron that ends a row which opens something: one size for every list. */
export function RowChevron() {
  return <CaretRight size={20} className="shrink-0 text-fg-3" aria-hidden />
}

/**
 * The one "show more" control of a list: a button in a strip at the bottom of the list's panel.
 * `expanded` is for a button that also folds the list back ("Show less").
 */
export function ShowMore({ children, onClick, disabled, expanded }: { children: ReactNode; onClick: () => void; disabled?: boolean; expanded?: boolean }) {
  return (
    <div className="border-t border-line p-3 text-center">
      <button className="btn" aria-expanded={expanded} disabled={disabled} onClick={onClick}>
        {children}
      </button>
    </div>
  )
}

/** What failed, with an icon and, when repeating it can help, Retry. Announced as an alert. */
export function ErrorNotice({ text, onRetry, id, className = '' }: { text: string; onRetry?: () => void; id?: string; className?: string }) {
  const { t } = useTranslation()
  return (
    <div id={id} role="alert" className={`flex flex-wrap items-center gap-x-3 gap-y-2 ${className}`}>
      <p className="flex items-start gap-1.5 text-ui font-semibold text-danger wrap-anywhere">
        <WarningCircle size={18} weight="bold" className="mt-0.5 shrink-0" aria-hidden />
        {text}
      </p>
      {onRetry && (
        <button type="button" className="btn min-h-9 px-3 text-ui" onClick={onRetry}>
          {t('common.retry')}
        </button>
      )}
    </div>
  )
}

/** A whole card that is a link: the panel lightens on hover. */
export function LinkCard({ to, className = '', children }: { to: string; className?: string; children: ReactNode }) {
  return (
    // block and rounded so the focus ring follows the card
    <Link to={to} className="group block h-full rounded-ui-lg">
      <Panel className={`group-hover:bg-raise ${className}`}>{children}</Panel>
    </Link>
  )
}

/* Sizes of LinkRow: `box` wraps the icon (none for compact rows, whose icon stands alone). */
const LINK_ROW = {
  hero: {
    card: 'gap-4 p-5',
    box: 'grid h-16 w-16 shrink-0 place-items-center rounded-xl bg-accent shadow-[0_3px_0_0_var(--accent-lo)]',
    title: 'text-xl font-extrabold',
    sub: 'text-fg-2',
    caret: 24,
  },
  row: {
    card: 'gap-4 p-4',
    box: 'grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-raise text-accent-mark',
    title: 'text-lg font-extrabold',
    sub: 'text-ui text-fg-2',
    caret: 22,
  },
  compact: { card: 'gap-3 p-4', box: '', title: 'font-semibold', sub: 'text-sm text-fg-3', caret: 20 },
} as const

/** A link card laid out as a row: icon, title, optional subtitle and a chevron. */
export function LinkRow({
  to,
  icon,
  title,
  sub,
  size = 'row',
  subClassName = '',
}: {
  to: string
  icon: ReactNode
  title: ReactNode
  sub?: ReactNode
  size?: keyof typeof LINK_ROW
  /** extra classes for the subtitle, e.g. truncate or tabular */
  subClassName?: string
}) {
  const s = LINK_ROW[size]
  return (
    <LinkCard to={to} className={`flex items-center ${s.card}`}>
      {s.box ? <span className={s.box}>{icon}</span> : icon}
      <span className="min-w-0 flex-1">
        <span className={`block ${s.title}`}>{title}</span>
        {sub != null && <span className={`block ${s.sub} ${subClassName}`}>{sub}</span>}
      </span>
      <CaretRight size={s.caret} className="text-fg-3" />
    </LinkCard>
  )
}

/**
 * A thin bar filled to `value / max`. With a `label` it is announced as a progressbar;
 * without one it is decorative, for rows that already show the figure as text.
 */
export function ProgressBar({ value, max = 1, label, className = '' }: { value: number; max?: number; label?: string; className?: string }) {
  const ratio = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0
  const a11y = label ? { role: 'progressbar', 'aria-label': label, 'aria-valuenow': value, 'aria-valuemin': 0, 'aria-valuemax': max } : { 'aria-hidden': true }
  return (
    <div className={`h-2 overflow-hidden rounded-full bg-raise-2 ${className}`} {...a11y}>
      <div
        className="h-full origin-left rounded-full bg-accent-mark transition-transform duration-200 motion-reduce:transition-none"
        style={{ transform: `scaleX(${ratio})` }}
      />
    </div>
  )
}

export function Segmented<T extends string | number>({
  value,
  options,
  onChange,
  className = '',
  label,
}: {
  value: T
  options: { value: T; label: ReactNode }[]
  onChange: (v: T) => void
  className?: string
  /** accessible name when no visible heading names the choice */
  label?: string
}) {
  // radio-group keys: arrows move the choice (and keep them from stepping a board behind it)
  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
    if (!step) return
    e.preventDefault()
    e.stopPropagation()
    const i = options.findIndex((o) => o.value === value)
    const next = (i + step + options.length) % options.length
    onChange(options[next].value)
    ;(e.currentTarget.children[next] as HTMLElement | undefined)?.focus()
  }
  return (
    <div className={`flex gap-1 rounded-lg bg-panel-2 p-1 ${className}`} role="radiogroup" aria-label={label} onKeyDown={onKeyDown}>
      {options.map((o) => (
        // 36px buttons in a 4px well; the ::before reaches the well's edges so the hit area is 44px
        <button
          key={String(o.value)}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          tabIndex={o.value === value ? 0 : -1}
          onClick={() => onChange(o.value)}
          className={`relative flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-md px-3 text-ui font-bold before:absolute before:inset-x-0 before:-inset-y-1 before:content-[''] ${
            o.value === value ? 'bg-raise-2 text-fg' : 'text-fg-3 hover:text-fg'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Toggle({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <label className="flex cursor-pointer select-none items-center justify-between gap-4 py-3">
      <span>
        <span className="block font-semibold">{label}</span>
        {hint && <span className="block text-sm text-fg-3">{hint}</span>}
      </span>
      {/* 44×26 track; the border keeps the track's edge at 3:1 in both states (the light accent alone is 2.4:1) */}
      <button
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-[26px] w-11 shrink-0 rounded-full border ${checked ? 'border-accent-lo bg-accent' : 'border-line-strong bg-raise-2'}`}
      >
        <span
          className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ease-(--ease-out) motion-reduce:transition-none"
          style={{ transform: `translateX(${checked ? 18 : 0}px)` }}
        />
      </button>
    </label>
  )
}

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
  if (keyboardInput) return 'none'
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

function ConfirmHost() {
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

/*
 * Where the toasts are drawn. A modal dialog covers the page with its backdrop and leaves everything outside itself
 * inert: no pointer, no focus and nothing for screen readers, and being in the top layer does not change that. So the
 * layer lives inside the topmost modal dialog while one is open and in <body> otherwise. It is a manual popover, which
 * puts it in the top layer: above the dialog, and placed against the viewport whatever the dialog's own transform.
 * A browser without popovers shows a fixed box, which an open dialog still draws above its backdrop.
 */
let toastLayer: HTMLElement | null = null
// which of two open dialogs is on top: the one showModal() was called on last
const modalOrder = new WeakMap<Element, number>()
let modalsOpened = 0

function createToastLayer() {
  const layer = document.createElement('div')
  layer.setAttribute('popover', 'manual')
  // the first line undoes what the browser gives a popover: centred, as wide as its content, opaque and clipped
  layer.className =
    'inset-x-0 top-auto w-auto overflow-visible bg-transparent text-inherit ' +
    'pointer-events-none fixed bottom-[calc(76px+var(--inset-bottom))] z-(--z-toast) flex flex-col items-center gap-2 px-4 lg:bottom-6'
  return layer
}

/** Every dialog of the app is opened with showModal(), so `open` stands for modal (older WebViews do not know :modal). */
function topModal() {
  let top: HTMLElement | null = null
  for (const d of document.querySelectorAll<HTMLElement>('dialog[open]')) {
    if (!top || (modalOrder.get(d) ?? 0) >= (modalOrder.get(top) ?? 0)) top = d
  }
  return top
}

/** Puts the toasts in the topmost modal dialog, or back on the page. `raise`: a dialog has just opened above them. */
function placeToasts(raise = false) {
  const layer = toastLayer
  if (!layer) return
  const host = topModal() ?? document.body
  const popover = 'showPopover' in layer
  if (layer.parentElement === host && !raise && (!popover || layer.matches(':popover-open'))) return
  // the toasts on screen move with the layer: they do not enter again
  layer.dataset.moving = ''
  host.append(layer)
  if (popover) {
    // shown anew it is the last of the top layer, above the dialog (leaving the document has usually closed it already)
    if (layer.matches(':popover-open')) layer.hidePopover()
    layer.showPopover()
  }
  // the styles settle while the entry is off
  void layer.offsetHeight
  delete layer.dataset.moving
}

/** Follows every modal dialog of the page, ours or not: showModal() and close() set and remove `open`. */
function watchModals() {
  const observer = new MutationObserver((records) => {
    let opened = false
    for (const { target } of records) {
      if (!(target instanceof HTMLDialogElement) || !target.open) continue
      modalOrder.set(target, ++modalsOpened)
      opened = true
    }
    placeToasts(opened)
  })
  observer.observe(document.body, { attributes: true, attributeFilter: ['open'], subtree: true })
  return observer
}

export function Toaster() {
  const items = useToasts((s) => s.items)
  const [layer] = useState(createToastLayer)
  useLayoutEffect(() => {
    toastLayer = layer
    placeToasts()
    const observer = watchModals()
    return () => {
      observer.disconnect()
      layer.remove()
      toastLayer = null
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

/* Skeletons: shapes that match the content they stand in for, with a soft shimmer */
export function Skeleton({ className = '', style }: { className?: string; style?: CSSProperties }) {
  return <div className={`skeleton rounded-md ${className}`} style={style} aria-hidden />
}

/** An inline bar the height of a line of text. */
export function SkeletonText({ width = '6ch', className = '' }: { width?: string | number; className?: string }) {
  return <span className={`skeleton inline-block h-[0.8em] translate-y-[0.1em] rounded ${className}`} style={{ width }} aria-hidden />
}

/** Placeholder rows shaped like the game list. */
export function SkeletonRows({ count = 4 }: { count?: number }) {
  return (
    <div className="divide-y divide-line" aria-busy>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex items-center gap-3 px-4 py-3">
          <Skeleton className="h-5 w-5 rounded-full" />
          <div className="min-w-0 flex-1 space-y-1.5">
            <Skeleton className="h-4" style={{ width: `${62 - ((i * 17) % 24)}%` }} />
            <Skeleton className="h-3 w-24" />
          </div>
          <Skeleton className="h-6 w-14" />
        </div>
      ))}
    </div>
  )
}

/** Board screen placeholder: player bars, board and side panel in the real layout. */
export function BoardScreenSkeleton({ side = true }: { side?: boolean }) {
  // BoardLayout pads the bars on phones; the bar's own padding only adds the desktop inset
  const bar = (
    <div className="flex h-12 items-center gap-2.5 lg:px-0.5">
      <Skeleton className="h-10 w-10" />
      <Skeleton className="h-4 w-28" />
      <Skeleton className="ml-auto h-9 w-24" />
    </div>
  )
  return (
    // display: contents keeps the layout as BoardLayout builds it
    <div className="contents" aria-busy>
      <BoardLayout
        top={bar}
        bottom={bar}
        board={<Skeleton className="aspect-square w-full rounded" />}
        side={
          side && (
            <div className="flex flex-col gap-3 rounded-ui-lg bg-panel p-4 lg:h-full">
              <div className="flex items-center gap-3">
                <Skeleton className="h-11 w-11" />
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-48" />
                </div>
              </div>
              {Array.from({ length: 6 }, (_, i) => (
                <Skeleton key={i} className="h-5" style={{ width: `${88 - ((i * 13) % 30)}%` }} />
              ))}
              <div className="mt-auto grid grid-cols-4 gap-2">
                {Array.from({ length: 4 }, (_, i) => (
                  <Skeleton key={i} className="h-14 rounded-ui-lg" />
                ))}
              </div>
            </div>
          )
        }
      />
    </div>
  )
}

/** Hub page placeholder: title, a hero card and a grid of tiles. */
export function HubSkeleton() {
  return (
    <div className="mx-auto max-w-5xl px-4 pb-8 pt-4 lg:px-6 lg:pt-6" aria-busy>
      <Skeleton className="mb-5 h-8 w-48" />
      <Skeleton className="mb-3 h-24 rounded-ui-lg" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-32 rounded-ui-lg" />
        ))}
      </div>
      <div className="mt-4 overflow-hidden rounded-ui-lg bg-panel">
        <SkeletonRows count={4} />
      </div>
    </div>
  )
}

/** Setup screen placeholder (Play, a variant, two players): the start position beside the bot panel, as SetupLayout lays them out. */
export function SetupSkeleton() {
  return (
    <div className="mx-auto flex h-full max-w-6xl flex-col" aria-busy>
      <div className="flex shrink-0 items-center px-4 pb-3 pt-4 lg:px-6 lg:pt-6">
        <Skeleton className="h-8 w-40" />
      </div>
      <div className="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)] gap-5 px-4 pb-4 lg:grid-cols-[minmax(0,1fr)_380px] lg:px-6 lg:pb-6">
        <div className="hidden lg:block">
          <div className="mx-auto max-w-[min(100%,calc(100dvh-160px))]">
            <div className="mb-2 flex h-12 items-center gap-2.5">
              <Skeleton className="h-10 w-10" />
              <Skeleton className="h-4 w-28" />
            </div>
            <Skeleton className="aspect-square w-full rounded" />
          </div>
        </div>
        <div className="flex min-h-0 flex-col overflow-hidden rounded-ui-lg bg-panel">
          <div className="flex shrink-0 items-center gap-3 border-b border-line p-3 lg:gap-4 lg:p-4">
            <Skeleton className="h-14 w-14 shrink-0" />
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-5 w-40 max-w-full" />
              <Skeleton className="h-4 w-full" />
            </div>
          </div>
          <div className="shrink-0 border-b border-line p-2 lg:p-3">
            <Skeleton className="h-11 w-full" />
          </div>
          <div className="min-h-[132px] flex-1 space-y-2 overflow-hidden p-3">
            {Array.from({ length: 5 }, (_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
          <div className="shrink-0 space-y-3 border-t border-line p-3 lg:p-4">
            <Skeleton className="h-11 w-full" />
            <div className="grid grid-cols-2 gap-2">
              <Skeleton className="h-11" />
              <Skeleton className="h-11" />
            </div>
            <Skeleton className="h-14 w-full rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  )
}

export function useOnline() {
  const [online, setOnline] = useState(navigator.onLine)
  useEffect(() => {
    const on = () => setOnline(true)
    const off = () => setOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }, [])
  return online
}

export function timeAgo(ts: number, lang: string): string {
  const rtf = new Intl.RelativeTimeFormat(lang, { numeric: 'auto' })
  const diff = (ts - Date.now()) / 1000
  const abs = Math.abs(diff)
  if (abs < 60) return rtf.format(Math.round(diff), 'second')
  if (abs < 3600) return rtf.format(Math.round(diff / 60), 'minute')
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), 'hour')
  if (abs < 86400 * 30) return rtf.format(Math.round(diff / 86400), 'day')
  return new Date(ts).toLocaleDateString(lang)
}

/** The full date and time, e.g. "3 December 2026, 18:40". */
export const absoluteDate = (ts: number, lang: string) => new Date(ts).toLocaleString(lang, { dateStyle: 'long', timeStyle: 'short' })

/** A relative date ("12 days ago") that gives the exact date in its tooltip and to machines. */
export function TimeAgo({ ts, lang, className }: { ts: number; lang: string; className?: string }) {
  return (
    <time dateTime={new Date(ts).toISOString()} title={absoluteDate(ts, lang)} className={className}>
      {timeAgo(ts, lang)}
    </time>
  )
}

/** What is missing in one line, and the action that fills it. */
export function EmptyState({ icon, text, children, className = '' }: { icon?: ReactNode; text: ReactNode; children?: ReactNode; className?: string }) {
  return (
    <div className={`flex flex-col items-start gap-3 p-4 ${className}`}>
      {icon && (
        <span className="text-fg-3" aria-hidden>
          {icon}
        </span>
      )}
      <p className="text-fg-2 text-pretty">{text}</p>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  )
}

/** The current time, refreshed every minute and when the tab comes back: for what falls due as time passes. */
export function useNow(): number {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const tick = () => document.visibilityState === 'visible' && setNow(Date.now())
    const timer = setInterval(tick, 60_000)
    document.addEventListener('visibilitychange', tick)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [])
  return now
}
