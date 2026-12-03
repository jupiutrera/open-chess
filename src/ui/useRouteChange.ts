import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { routeTitle, titleFromHeading } from './routes'

/**
 * <main> is the one scroll container of every route, so it keeps its scroll position across pages:
 * a new page starts at the top, back/forward return to where that history entry was left.
 */
function useScrollRestoration(main: RefObject<HTMLElement | null>) {
  const { pathname, key } = useLocation()
  const navType = useNavigationType()
  // scrollTop per history entry (location.key)
  const positions = useRef(new Map<string, number>())
  const shown = useRef({ key, pathname })
  // true while a restore is still waiting for the page to be tall enough: the clamped scroll it causes isn't a position to keep
  const restoring = useRef(false)

  useEffect(() => {
    const box = main.current
    if (!box) return
    const onScroll = () => {
      if (!restoring.current) positions.current.set(shown.current.key, box.scrollTop)
    }
    box.addEventListener('scroll', onScroll, { passive: true })
    return () => box.removeEventListener('scroll', onScroll)
  }, [main])

  // a layout effect, so the old page's offset never shows under the new page
  useLayoutEffect(() => {
    const prev = shown.current
    if (prev.key === key) return
    shown.current = { key, pathname }
    const box = main.current
    if (!box) return
    if (prev.pathname === pathname) {
      // only the query changed (a replace): same screen, the entry keeps the position it had
      const kept = positions.current.get(prev.key)
      if (kept !== undefined) positions.current.set(key, kept)
      return
    }
    const target = navType === 'POP' ? (positions.current.get(key) ?? 0) : 0
    positions.current.set(key, target)
    box.scrollTop = target
    if (!target) return
    // lazy screens are shorter than their saved offset until they have rendered: try again for a few frames
    restoring.current = true
    let frames = 0
    let raf = 0
    const apply = () => {
      box.scrollTop = target
      if (Math.abs(box.scrollTop - target) < 2 || ++frames > 40) restoring.current = false
      else raf = requestAnimationFrame(apply)
    }
    raf = requestAnimationFrame(apply)
    return () => {
      cancelAnimationFrame(raf)
      restoring.current = false
    }
  }, [key, pathname, navType, main])
}

const titled = (name: string) => `${name} · Open Chess`

/**
 * A screen whose name is only known once it has loaded (a lesson) sets the tab title itself.
 * A passive effect, so it runs after the shell's layout effect below and wins over it.
 */
export function useDocumentTitle(name: string | undefined) {
  useEffect(() => {
    if (name) document.title = titled(name)
  }, [name])
}

/**
 * Shell work on every navigation: the tab title names the screen (or its section), and focus moves to the
 * new page's h1 so screen readers announce it and Tab starts from the page instead of the link that was clicked.
 */
export function useRouteChange(main: RefObject<HTMLElement | null>) {
  const { t, i18n } = useTranslation()
  const { pathname } = useLocation()
  useScrollRestoration(main)

  // a layout effect, so a page's own passive effect (NotFound, useDocumentTitle) can still override it
  useLayoutEffect(() => {
    // a key built from the URL (a variant's name) may not exist: fall back to the section's
    const key = routeTitle(pathname).find((k) => i18n.exists(k))
    document.title = key ? titled(t(key)) : 'Open Chess'
  }, [pathname, t, i18n])

  // screens named by their own data (a lesson) give the tab their h1, which may render after the code loads
  useEffect(() => {
    const box = main.current
    if (!box || !titleFromHeading(pathname)) return
    const apply = () => {
      const name = box.querySelector('h1')?.textContent?.trim()
      if (name) document.title = titled(name)
      return !!name
    }
    if (apply()) return
    const obs = new MutationObserver(() => apply() && obs.disconnect())
    obs.observe(box, { childList: true, subtree: true })
    return () => obs.disconnect()
  }, [pathname, main, t])

  // compared by path rather than a first-run flag, which StrictMode's double effect run would clear
  const shown = useRef(pathname)
  useEffect(() => {
    // the first page load keeps the browser's default focus
    if (shown.current === pathname) return
    shown.current = pathname
    const box = main.current
    if (!box) return
    const focusHeading = () => {
      const h1 = box.querySelector<HTMLElement>('h1')
      if (!h1) return false
      // a page that already focused something of its own (a search field) keeps it
      if (box.contains(document.activeElement) && document.activeElement !== box) return true
      if (!h1.hasAttribute('tabindex')) h1.setAttribute('tabindex', '-1')
      h1.focus({ preventScroll: true })
      return true
    }
    if (focusHeading()) return
    // lazy screens render their heading after their code loads
    const obs = new MutationObserver(() => focusHeading() && obs.disconnect())
    obs.observe(box, { childList: true, subtree: true })
    const stop = setTimeout(() => obs.disconnect(), 5000)
    return () => {
      obs.disconnect()
      clearTimeout(stop)
    }
  }, [pathname, main])
}
