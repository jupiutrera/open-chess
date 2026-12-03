import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react'
import { create } from 'zustand'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, CaretRight, X } from '@phosphor-icons/react'
import { BoardLayout } from '../board/BoardLayout'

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

if (typeof window !== 'undefined') {
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && closeTopOverlay()) e.preventDefault()
  })
}

/** The parent route, for a back button opened from a deep link with no history. */
function parentPath(path: string): string {
  const parts = path.split('/').filter(Boolean)
  return '/' + parts.slice(0, -1).join('/')
}

/** True when the previous history entry is a screen of the app: React Router numbers its entries from 0. */
const previousIsInApp = () => ((window.history.state as { idx?: number } | null)?.idx ?? 0) > 0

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

export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-ui-lg bg-panel ${className}`}>{children}</section>
}

/** A whole card that is a link: the panel lightens on hover. */
export function LinkCard({ to, className = '', children }: { to: string; className?: string; children: ReactNode }) {
  return (
    <Link to={to} className="group">
      <Panel className={`transition-colors duration-150 group-hover:bg-raise ${className}`}>{children}</Panel>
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
    box: 'grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-raise text-accent',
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
    <div className={`h-2 overflow-hidden rounded-full bg-panel-2 ${className}`} {...a11y}>
      <div
        className="h-full origin-left rounded-full bg-accent transition-transform duration-200 motion-reduce:transition-none"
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
        <button
          key={String(o.value)}
          role="radio"
          aria-checked={o.value === value}
          tabIndex={o.value === value ? 0 : -1}
          onClick={() => onChange(o.value)}
          className={`flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-md px-3 text-ui font-bold transition-colors duration-150 ${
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
    <label className="flex cursor-pointer items-center justify-between gap-4 py-3">
      <span>
        <span className="block font-semibold">{label}</span>
        {hint && <span className="block text-sm text-fg-3">{hint}</span>}
      </span>
      <button
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-7 w-12 shrink-0 rounded-full transition-colors duration-200 ${checked ? 'bg-accent' : 'bg-raise-2'}`}
      >
        <span
          className="absolute left-1 top-1 h-5 w-5 rounded-full bg-white shadow"
          style={{ transform: `translateX(${checked ? 20 : 0}px)`, transition: 'transform 200ms var(--ease-out)' }}
        />
      </button>
    </label>
  )
}

const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'

/** Keeps Tab inside `box` while mounted, focuses it, and gives focus back on unmount. */
export function useFocusTrap(box: React.RefObject<HTMLElement | null>, active: boolean) {
  useEffect(() => {
    if (!active || !box.current) return
    const el = box.current
    const previous = document.activeElement as HTMLElement | null
    ;(el.querySelector<HTMLElement>('[data-autofocus]') ?? el).focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return
      const items = [...el.querySelectorAll<HTMLElement>(FOCUSABLE)]
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && (document.activeElement === first || document.activeElement === el)) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    el.addEventListener('keydown', onKey)
    return () => {
      el.removeEventListener('keydown', onKey)
      previous?.focus?.({ preventScroll: true })
    }
  }, [active, box])
}

export function Sheet({
  open,
  onClose,
  title,
  label,
  children,
}: {
  open: boolean
  onClose: () => void
  title?: string
  /** accessible name when there is no visible title */
  label?: string
  children: ReactNode
}) {
  const { t } = useTranslation()
  const titleId = useId()
  const box = useRef<HTMLDivElement>(null)
  useDismiss(open, onClose)
  useFocusTrap(box, open)
  // closing needs the press to start on the backdrop too: selecting text in an input and releasing outside must not dismiss
  const pressedBackdrop = useRef(false)
  if (!open) return null
  return (
    <div
      className="fixed inset-0 z-(--z-overlay) flex items-end justify-center bg-black/55 sm:items-center"
      onPointerDown={(e) => {
        pressedBackdrop.current = e.target === e.currentTarget
      }}
      onClick={(e) => {
        if (pressedBackdrop.current && e.target === e.currentTarget) onClose()
      }}
    >
      <div
        ref={box}
        role="dialog"
        aria-modal
        aria-labelledby={title ? titleId : undefined}
        aria-label={title ? undefined : label}
        tabIndex={-1}
        className="pop max-h-[85dvh] w-full overflow-y-auto rounded-t-2xl bg-panel p-5 pb-[calc(1.25rem+var(--inset-bottom))] outline-none sm:max-w-md sm:rounded-2xl sm:pb-5"
        onClick={(e) => e.stopPropagation()}
      >
        {title && (
          <div className="mb-3 flex items-center">
            <h2 id={titleId} className="text-lg font-extrabold">
              {title}
            </h2>
            <button className="btn btn-ghost btn-icon ml-auto -mr-2" onClick={onClose} aria-label={t('common.close')}>
              <X size={20} weight="bold" />
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  )
}

/** A yes-or-cancel question about an action, such as resigning or discarding a saved game. */
export function ConfirmSheet({
  open,
  title,
  body,
  confirmLabel,
  onConfirm,
  onCancel,
}: {
  open: boolean
  title: string
  body: ReactNode
  confirmLabel: string
  onConfirm: () => void
  onCancel: () => void
}) {
  const { t } = useTranslation()
  return (
    <Sheet open={open} onClose={onCancel} title={title}>
      <p className="mb-4 text-fg-2">{body}</p>
      <div className="grid grid-cols-2 gap-2">
        <button className="btn" onClick={onCancel}>
          {t('common.cancel')}
        </button>
        <button className="btn btn-primary" onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </Sheet>
  )
}

/* Toasts */
interface ToastState {
  items: { id: number; text: string; tone: 'info' | 'error' | 'success' }[]
  push: (text: string, tone?: 'info' | 'error' | 'success') => void
}
let tid = 0
export const useToasts = create<ToastState>((set) => ({
  items: [],
  push: (text, tone = 'info') => {
    const id = ++tid
    set((s) => ({ items: [...s.items, { id, text, tone }] }))
    setTimeout(() => set((s) => ({ items: s.items.filter((i) => i.id !== id) })), 3200)
  },
}))
export const toast = (text: string, tone?: 'info' | 'error' | 'success') => useToasts.getState().push(text, tone)

export function Toaster() {
  const items = useToasts((s) => s.items)
  return (
    // one live region that stays mounted: screen readers miss regions inserted together with their text
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-[calc(76px+var(--inset-bottom))] z-(--z-toast) flex flex-col items-center gap-2 px-4 lg:bottom-6"
    >
      {items.map((i) => (
        <div
          key={i.id}
          className={`enter rounded-lg px-4 py-2.5 text-ui font-semibold shadow-lg ${
            i.tone === 'error' ? 'bg-[var(--danger-strong)] text-white' : i.tone === 'success' ? 'bg-[var(--success-strong)] text-white' : 'bg-raise-2 text-fg'
          }`}
        >
          {i.text}
        </div>
      ))}
    </div>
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
