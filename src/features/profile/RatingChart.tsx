import { useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'

export interface RatingPoint {
  date: number
  rating: number
}

/** The mark colour: 3:1 on the panel in both themes (the light accent is only 2.4:1 on white). */
const MARK = 'var(--accent-mark, var(--win-text))'

/**
 * A rating over time, for the profile and the league: one series, a value axis and the first and last
 * dates. Every value is reachable by pointer, by tap and by keyboard (the plot is a slider: arrows,
 * Home, End), and the whole series is in a visually hidden table with a summary for screen readers.
 * `compact` drops the axes for small places; `label` names the series (puzzle rating by default).
 */
export function RatingChart({
  points,
  lang,
  label,
  height = 180,
  compact = false,
}: {
  points: RatingPoint[]
  lang: string
  label?: string
  height?: number
  compact?: boolean
}) {
  const { t } = useTranslation()
  const name = label ?? t('profile.puzzleRating')
  const summaryId = useId()
  const plot = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState<number | null>(null)
  const W = 640
  const H = height
  // the svg is H px tall, so vertical units are pixels; labels sit in a gutter outside it
  const pad = { t: 10, b: 10 }
  const n = points.length

  const num = useMemo(() => new Intl.NumberFormat(lang, { maximumFractionDigits: 0, useGrouping: false }), [lang])
  const day = useMemo(() => new Intl.DateTimeFormat(lang, { dateStyle: 'medium' }), [lang])

  const { path, xs, ys, ticks, y, summary, table } = useMemo(() => {
    const vals = points.map((p) => p.rating)
    const lo = Math.floor((Math.min(...vals) - 20) / 50) * 50
    const hi = Math.ceil((Math.max(...vals) + 20) / 50) * 50
    const y = (v: number) => pad.t + (1 - (v - lo) / Math.max(1, hi - lo)) * (H - pad.t - pad.b)
    const xs = points.map((_, i) => (i / Math.max(1, n - 1)) * W)
    const ys = vals.map(y)
    const path = xs.map((x, i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${ys[i].toFixed(1)}`).join(' ')
    const step = Math.max(50, Math.round((hi - lo) / 4 / 50) * 50)
    const ticks: number[] = []
    for (let v = lo; v <= hi; v += step) ticks.push(v)
    const summary = n
      ? t('profile.chartSummary', {
          from: day.format(points[0].date),
          to: day.format(points[n - 1].date),
          first: num.format(vals[0]),
          last: num.format(vals[n - 1]),
          min: num.format(Math.min(...vals)),
          max: num.format(Math.max(...vals)),
        })
      : ''
    const table = (
      <table className="sr-only">
        <caption>{name}</caption>
        <thead>
          <tr>
            <th scope="col">{t('profile.date')}</th>
            <th scope="col">{t('common.rating')}</th>
          </tr>
        </thead>
        <tbody>
          {points.map((p, i) => (
            <tr key={i}>
              <td>{day.format(p.date)}</td>
              <td>{num.format(p.rating)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    )
    return { path, xs, ys, ticks, y, summary, table }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [points, H, num, day, name, t])

  if (!n) return null

  const pick = (clientX: number) => {
    const r = plot.current!.getBoundingClientRect()
    const x = ((clientX - r.left) / r.width) * W
    let best = 0
    for (let i = 1; i < xs.length; i++) if (Math.abs(xs[i] - x) < Math.abs(xs[best] - x)) best = i
    setActive(best)
  }
  const onKeyDown = (e: KeyboardEvent) => {
    const at = active ?? n - 1
    const page = Math.max(1, Math.round(n / 10))
    const to =
      e.key === 'ArrowLeft' || e.key === 'ArrowDown'
        ? at - 1
        : e.key === 'ArrowRight' || e.key === 'ArrowUp'
          ? at + 1
          : e.key === 'PageDown'
            ? at - page
            : e.key === 'PageUp'
              ? at + page
              : e.key === 'Home'
                ? 0
                : e.key === 'End'
                  ? n - 1
                  : null
    if (to === null) return
    e.preventDefault()
    e.stopPropagation()
    setActive(Math.max(0, Math.min(n - 1, to)))
  }
  // a mouse that leaves hides the value; a finger lifts before "leave", so a tap keeps it until focus moves
  const onLeave = (e: PointerEvent) => {
    if (e.pointerType === 'mouse') setActive(null)
  }

  const shown = active ?? n - 1
  const valueText = `${num.format(points[shown].rating)}, ${day.format(points[shown].date)}`
  const left = (i: number) => `${(xs[i] / W) * 100}%`

  return (
    <div className={`relative ${compact ? '' : 'pl-10'}`}>
      {!compact &&
        ticks.map((v) => (
          <span key={v} className="tabular pointer-events-none absolute left-0 w-8 -translate-y-1/2 text-right text-xs text-fg-3" style={{ top: y(v) }} aria-hidden>
            {num.format(v)}
          </span>
        ))}
      <div
        ref={plot}
        className="relative cursor-crosshair touch-pan-y rounded-ui"
        role="slider"
        tabIndex={0}
        aria-label={name}
        aria-describedby={summaryId}
        aria-valuemin={1}
        aria-valuemax={n}
        aria-valuenow={shown + 1}
        aria-valuetext={valueText}
        onKeyDown={onKeyDown}
        onFocus={() => setActive((a) => a ?? n - 1)}
        onBlur={() => setActive(null)}
        onPointerMove={(e) => pick(e.clientX)}
        onPointerDown={(e) => pick(e.clientX)}
        onPointerLeave={onLeave}
      >
        <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" style={{ height: H }} preserveAspectRatio="none" aria-hidden>
          {!compact &&
            ticks.map((v) => (
              <line key={v} x1={0} x2={W} y1={y(v)} y2={y(v)} stroke="var(--line)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
            ))}
          <path d={path} fill="none" stroke={MARK} strokeWidth={2} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          {active !== null && (
            <line x1={xs[active]} x2={xs[active]} y1={pad.t} y2={H - pad.b} stroke="var(--text-3)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
          )}
        </svg>
        {active !== null && (
          <>
            <span
              className="pointer-events-none absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-panel"
              style={{ left: left(active), top: ys[active], background: MARK }}
              aria-hidden
            />
            {/* inside the plot, above the point (below it near the top), so it never covers the panel title */}
            <div
              className={`pointer-events-none absolute z-(--z-sticky) -translate-x-1/2 whitespace-nowrap rounded-ui bg-raise-2 px-2 py-1 text-xs font-semibold shadow-lg ${
                ys[active] > 44 ? '-translate-y-full' : ''
              }`}
              style={{
                left: `${Math.min(88, Math.max(12, (xs[active] / W) * 100))}%`,
                top: ys[active] > 44 ? ys[active] - 10 : ys[active] + 10,
              }}
              aria-hidden
            >
              <span className="tabular">{num.format(points[active].rating)}</span>
              <span className="ml-2 text-fg-3">{day.format(points[active].date)}</span>
            </div>
          </>
        )}
      </div>
      {!compact && (
        <div className="tabular mt-1 flex justify-between gap-2 text-xs text-fg-3" aria-hidden>
          <span>{day.format(points[0].date)}</span>
          {n > 1 && <span>{day.format(points[n - 1].date)}</span>}
        </div>
      )}
      <p id={summaryId} className="sr-only">
        {summary}
      </p>
      {table}
    </div>
  )
}
