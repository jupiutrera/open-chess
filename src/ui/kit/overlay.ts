import { useEffect, useRef } from 'react'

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

/** Whether the last input was a key rather than a pointer. */
export const lastInputWasKey = () => keyboardInput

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
