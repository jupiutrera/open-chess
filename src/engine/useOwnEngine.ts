import { useCallback, useEffect, useRef } from 'react'
import { Engine, healthyEngine } from './engine'

/**
 * An engine of the component's own, for continuous analysis beside the shared one: made once
 * `enabled`, destroyed on unmount. The getter returns it (a crashed one replaced), or null
 * before it is made and after unmount.
 */
export function useOwnEngine(enabled: boolean): () => Engine | null {
  const engine = useRef<Engine | null>(null)

  useEffect(() => {
    if (enabled) engine.current ??= new Engine()
  }, [enabled])

  useEffect(
    () => () => {
      engine.current?.destroy()
      engine.current = null
    },
    [],
  )

  return useCallback(() => {
    if (!engine.current) return null
    engine.current = healthyEngine(engine.current)
    return engine.current
  }, [])
}
