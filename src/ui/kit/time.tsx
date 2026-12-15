import { useEffect, useState } from 'react'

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
