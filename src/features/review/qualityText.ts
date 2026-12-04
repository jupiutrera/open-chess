import type { Quality } from './classify'

/**
 * Colour for text that names a quality. The plain `--q-*` tones are fills (icons, dots) and fall under 4.5:1 as
 * text, so text uses the theme's `--q-*-text` variant and the body colour where a theme has none.
 */
export const qualityText = (q: Quality) => `var(--q-${q}-text, var(--text))`
