import { useEffect, useRef } from 'react'

/**
 * Wires the two input idioms of takebacks:
 * - desktop: Cmd+Z / Ctrl+Z undoes, Cmd+Shift+Z / Ctrl+Shift+Z (or Ctrl+Y) redoes
 * - touch: a fast horizontal flick — left undoes, right redoes
 *
 * The flick is deliberately strict (dominant horizontal, quick, long enough) so piece drags and
 * scrolls never trigger it: a drag meanders, a flick is a straight fast line. Text inputs keep
 * their native undo — the shortcut only fires from the board context these screens are.
 */
export function useUndoRedoInput(undo: () => void, redo: () => void) {
  const undoRef = useRef(undo)
  undoRef.current = undo
  const redoRef = useRef(redo)
  redoRef.current = redo

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'z') {
        if (e.ctrlKey && e.key.toLowerCase() === 'y') {
          e.preventDefault()
          redoRef.current()
        }
        return
      }
      e.preventDefault()
      if (e.shiftKey) redoRef.current()
      else undoRef.current()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    let startX = 0
    let startY = 0
    let startT = 0
    let tracking = false
    const onStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) {
        tracking = false
        return
      }
      startX = e.touches[0].clientX
      startY = e.touches[0].clientY
      startT = performance.now()
      tracking = true
    }
    const onEnd = (e: TouchEvent) => {
      if (!tracking) return
      tracking = false
      const t = e.changedTouches[0]
      const dx = t.clientX - startX
      const dy = t.clientY - startY
      const ms = performance.now() - startT
      // a flick: fast, long, overwhelmingly horizontal — anything gentler is board business
      if (ms > 350 || Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 2) return
      if (dx < 0) undoRef.current()
      else redoRef.current()
    }
    window.addEventListener('touchstart', onStart, { passive: true })
    window.addEventListener('touchend', onEnd, { passive: true })
    return () => {
      window.removeEventListener('touchstart', onStart)
      window.removeEventListener('touchend', onEnd)
    }
  }, [])
}
