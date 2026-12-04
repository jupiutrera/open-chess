import { useSyncExternalStore } from 'react'

// Tailwind's `lg` breakpoint: the side panel moves beside the board
const QUERY = '(min-width: 64rem)'

const query = () => (typeof matchMedia === 'undefined' ? null : matchMedia(QUERY))

function subscribe(onChange: () => void) {
  const q = query()
  q?.addEventListener('change', onChange)
  return () => q?.removeEventListener('change', onChange)
}

/** Whether the screen is at the desktop layout (`lg` and up), following resizes. */
export function useWide(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => query()?.matches ?? true,
    () => true,
  )
}
