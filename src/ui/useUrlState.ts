import { useCallback, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'

/**
 * Values kept in the URL's query (filters, tabs), so a reload, a shared link and Back show the same view.
 * A value equal to its default stays out of the URL; an unknown value reads as the default. Changes replace the
 * history entry. Several keys change in one call: React Router's setter does not queue consecutive updates.
 */
export function useUrlRecord<T extends Record<string, string>>(
  defaults: T,
  allowed?: { [K in keyof T]?: readonly T[K][] },
): [T, (patch: Partial<T>) => void] {
  const [params, setParams] = useSearchParams()
  const config = useRef({ defaults, allowed })
  config.current = { defaults, allowed }

  const values = {} as T
  for (const key of Object.keys(defaults) as (keyof T & string)[]) {
    const raw = params.get(key)
    const known = !allowed?.[key] || (allowed[key] as readonly (string | null)[]).includes(raw)
    values[key] = (raw !== null && known ? raw : defaults[key]) as T[typeof key]
  }

  const patch = useCallback(
    (change: Partial<T>) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          for (const [key, value] of Object.entries(change)) {
            if (value === undefined || value === config.current.defaults[key]) next.delete(key)
            else next.set(key, value)
          }
          return next
        },
        { replace: true },
      )
    },
    [setParams],
  )
  return [values, patch]
}

/** One value in the URL's query, e.g. `const [tab, setTab] = useUrlState('tab', 'bots', ['bots', 'challenges'])`. */
export function useUrlState<T extends string>(key: string, fallback: T, allowed?: readonly T[]): [T, (value: T) => void] {
  const [values, patch] = useUrlRecord({ [key]: fallback } as Record<string, T>, allowed ? { [key]: allowed } : undefined)
  const set = useCallback((value: T) => patch({ [key]: value }), [patch, key])
  return [values[key], set]
}
