import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { TIME_CONTROLS, timeControl } from './timeControl'

const MIN = { lo: 1, hi: 180 }
const INC = { lo: 0, hi: 60 }

/** Presets plus a custom minutes + increment clock. `onPreset` fires when a preset is tapped (a sheet can close then). */
export function TimeControlPicker({
  value,
  onChange,
  onPreset,
  noClockReason,
}: {
  value: string
  onChange: (id: string) => void
  onPreset?: () => void
  /** why "No clock" can't be picked (a challenge that always plays on a clock) */
  noClockReason?: string
}) {
  const { t } = useTranslation()
  const ids = useId()
  const isPreset = TIME_CONTROLS.some((c) => c.id === value)
  const [custom, setCustom] = useState(!isPreset)
  const current = timeControl(value)
  const [min, setMin] = useState(isPreset ? 10 : current.base / 60)
  const [inc, setInc] = useState(isPreset ? 5 : current.inc)
  const pick = (m: number, i: number) => onChange(timeControl(`${m}+${i}`).id)
  // the fields keep what is typed (even empty); only valid numbers change the clock
  const [minText, setMinText] = useState(String(min))
  const [incText, setIncText] = useState(String(inc))
  // a value brought into range on blur says so, instead of changing silently
  const [adjusted, setAdjusted] = useState<{ min?: number; inc?: number }>({})
  const field = (key: 'min' | 'inc', text: string, setText: (s: string) => void, { lo, hi }: typeof MIN, apply: (v: number) => void) => ({
    value: text,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      setText(e.target.value)
      setAdjusted((a) => ({ ...a, [key]: undefined }))
      const v = Number(e.target.value)
      if (e.target.value !== '' && Number.isInteger(v) && v >= lo && v <= hi) apply(v)
    },
    onBlur: () => {
      const typed = Number(text)
      const v = Math.min(hi, Math.max(lo, Math.round(typed) || lo))
      // an empty field reads as the lowest value: only worth a word when that isn't zero
      if (text.trim() === '' ? lo > 0 : typed !== v) setAdjusted((a) => ({ ...a, [key]: v }))
      setText(String(v))
      apply(v)
    },
  })
  const chip = (active: boolean) =>
    `tabular min-h-10 rounded-md px-2 text-ui font-bold transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-45 ${
      active ? 'bg-raise-2 text-fg ring-2 ring-accent' : 'bg-panel-2 text-fg-2 enabled:hover:bg-raise'
    }`
  const hint = (key: 'min' | 'inc', { lo, hi }: typeof MIN) => (
    <div id={`${ids}-${key}-hint`} className="mt-1 text-xs text-fg-3">
      <p className="tabular">{t('play.range', { min: lo, max: hi })}</p>
      <p aria-live="polite" className="text-fg-2">
        {adjusted[key] !== undefined && t('play.adjusted', { value: adjusted[key] })}
      </p>
    </div>
  )
  return (
    <div>
      {noClockReason && (
        <p id={`${ids}-reason`} className="mb-2 text-sm text-fg-2">
          {noClockReason}
        </p>
      )}
      <div className="grid grid-cols-4 gap-1.5">
        {TIME_CONTROLS.map((c) => {
          const none = c.id === 'none'
          const active = !custom && value === c.id
          return (
            <button
              key={c.id}
              onClick={() => {
                setCustom(false)
                onChange(c.id)
                onPreset?.()
              }}
              // "No clock" is a word, not a number: it takes two cells so every language fits
              className={`${chip(active)} ${none ? 'col-span-2' : ''}`}
              aria-pressed={active}
              disabled={none && !!noClockReason}
              title={none ? noClockReason : undefined}
              aria-describedby={none && noClockReason ? `${ids}-reason` : undefined}
            >
              {none ? t('play.noTime') : c.label}
            </button>
          )
        })}
        <button
          onClick={() => {
            setCustom(true)
            pick(min, inc)
          }}
          className={`${chip(custom)} col-span-4`}
          aria-pressed={custom}
        >
          {t('play.custom')}
        </button>
      </div>
      <p className="mt-2 text-sm text-fg-2">{t('play.clockFormat')}</p>
      {custom && (
        <div className="mt-2 grid grid-cols-2 gap-2">
          <div>
            <label htmlFor={`${ids}-min`} className="text-sm font-semibold text-fg-3">
              {t('play.minutes')}
            </label>
            <input
              id={`${ids}-min`}
              type="number"
              inputMode="numeric"
              min={MIN.lo}
              max={MIN.hi}
              className="field mt-1"
              aria-describedby={`${ids}-min-hint`}
              {...field('min', minText, setMinText, MIN, (v) => {
                setMin(v)
                pick(v, inc)
              })}
            />
            {hint('min', MIN)}
          </div>
          <div>
            <label htmlFor={`${ids}-inc`} className="text-sm font-semibold text-fg-3">
              {t('play.increment')}
            </label>
            <input
              id={`${ids}-inc`}
              type="number"
              inputMode="numeric"
              min={INC.lo}
              max={INC.hi}
              className="field mt-1"
              aria-describedby={`${ids}-inc-hint`}
              {...field('inc', incText, setIncText, INC, (v) => {
                setInc(v)
                pick(min, v)
              })}
            />
            {hint('inc', INC)}
          </div>
        </div>
      )}
    </div>
  )
}
