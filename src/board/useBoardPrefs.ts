import { useShallow } from 'zustand/react/shallow'
import { usePrefersReducedMotion, useSettings } from '../settings'

/** The settings every board follows, with piece animation off whenever the device asks for less motion. */
export function useBoardPrefs(): { coords: boolean; showDests: boolean; animation: boolean } {
  const s = useSettings(useShallow((st) => ({ coords: st.coords, animation: st.animation, showDests: st.showDests })))
  // honour the OS setting even when piece animation is on in the app
  const reducedMotion = usePrefersReducedMotion()
  return { coords: s.coords, showDests: s.showDests, animation: s.animation && !reducedMotion }
}
