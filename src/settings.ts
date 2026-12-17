import { useSyncExternalStore } from 'react'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const PIECE_SETS = ['staunty', 'fresca', 'tatiana', 'maestro', 'california', 'cardinal', 'gioco', 'chessnut', 'cburnett'] as const
export type PieceSet = (typeof PIECE_SETS)[number]

export const SOUND_SETS = ['wood', 'sfx', 'piano', 'nes', 'futuristic'] as const
export type SoundSet = (typeof SOUND_SETS)[number]

export const LANGS = ['es', 'en', 'fr', 'it', 'zh', 'ja', 'pl', 'tr'] as const
export type Lang = (typeof LANGS)[number]

/** Native name of each language, for the picker. */
export const LANG_NAMES: Record<Lang, string> = { es: 'Español', en: 'English', fr: 'Français', it: 'Italiano', zh: '中文', ja: '日本語', pl: 'Polski', tr: 'Türkçe' }

/** The first browser language the app speaks; English for everyone else. */
export function detectLang(prefs: readonly string[] = typeof navigator === 'undefined' ? [] : (navigator.languages ?? [navigator.language])): Lang {
  for (const p of prefs) {
    const code = (p ?? '').slice(0, 2).toLowerCase()
    if ((LANGS as readonly string[]).includes(code)) return code as Lang
  }
  return 'en'
}

/** 'system' follows the device's light/dark preference. */
export type ThemeChoice = 'system' | 'dark' | 'light' | 'paper'

/** The board colours; each one's squares are set in styles.css under [data-board]. */
export const BOARD_THEMES = ['green', 'brown', 'blue', 'gray', 'purple', 'vintage'] as const
export type BoardTheme = (typeof BOARD_THEMES)[number]

/** In-game help against bots */
export interface AssistSettings {
  eval: boolean
  threats: boolean
  suggest: boolean
  feedback: boolean
  engine: boolean
}

export interface Settings {
  lang: Lang
  theme: ThemeChoice
  board: BoardTheme
  pieces: PieceSet
  sound: boolean
  soundSet: SoundSet
  coords: boolean
  showDests: boolean
  autoQueen: boolean
  animation: boolean
  /** darker accent and danger colours so white text meets WCAG AA */
  highContrast: boolean
  haptics: boolean
  reviewDepth: number
  assist: AssistSettings
  /** optional personal token: the Lichess opening explorer requires one */
  lichessToken: string
  /** live coach verbosity: off, key moments only, or full commentary */
  coach: 'off' | 'key' | 'full'
  /** read coach lines aloud with the device's speech synthesis */
  coachVoice: boolean
  /** a move's written reason also floats on the board beside it (the side panel always has it) */
  boardNotes: boolean
  /** the side you take whenever the app would choose for you: bot games, leagues, variants, endgame practice */
  playAs: 'any' | 'w' | 'b'
  /** opening sparring: bots steer the game into the user's repertoire lines */
  sparring: boolean
  /** the Ask chat button: pre-written glossary answers as a teaching aid */
  chatAssistant: boolean
  /** whose replies the openings drill imitates: masters, or lichess players of a rating band */
  opponentBand: 'masters' | '1200' | '1400' | '1600' | '1800' | '2000' | '2200' | '2500'
  set: (patch: Partial<Omit<Settings, 'set'>>) => void
}

const CHOICES: Partial<Record<keyof Settings, readonly string[]>> = {
  lang: LANGS,
  theme: ['system', 'dark', 'light', 'paper'] satisfies ThemeChoice[],
  board: BOARD_THEMES,
  pieces: PIECE_SETS,
  soundSet: SOUND_SETS,
  coach: ['off', 'key', 'full'],
  playAs: ['any', 'w', 'b'],
  opponentBand: ['masters', '1200', '1400', '1600', '1800', '2000', '2200', '2500'],
}

export const useSettings = create<Settings>()(
  persist(
    (set) => ({
      lang: detectLang(),
      theme: 'system',
      board: 'green',
      pieces: 'staunty',
      sound: true,
      soundSet: 'wood',
      coords: true,
      showDests: true,
      autoQueen: false,
      animation: true,
      highContrast: false,
      haptics: true,
      reviewDepth: 14,
      assist: { eval: false, threats: false, suggest: false, feedback: true, engine: false },
      lichessToken: '',
      coach: 'full',
      coachVoice: false,
      boardNotes: true,
      playAs: 'any',
      sparring: false,
      chatAssistant: false,
      opponentBand: 'masters',
      set: (patch) => set(patch),
    }),
    {
      name: 'oc-settings',
      // v1 added the 'system' theme; older saves need no change, merge validates them all
      version: 1,
      migrate: (persisted) => persisted as Settings,
      merge: (persisted, current) => mergeSettings(persisted, current),
    },
  ),
)

/**
 * The Lichess token's own storage key, apart from the settings blob above: settings schema
 * changes, a corrupt settings save or a backup restore rewrite the blob, and none of them may
 * take the credential with it. The settings value stays the one the UI reads; this key is its
 * durable copy, kept in step by the subscription below.
 */
const TOKEN_KEY = 'oc-lichess-token'

function storedToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

function storeToken(token: string) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token)
    else localStorage.removeItem(TOKEN_KEY)
  } catch {
    /* storage unavailable: the token still works for this session from the settings blob */
  }
}

// seed the token's own key from an existing settings save, then keep it in step
if (!storedToken()) {
  const existing = useSettings.getState().lichessToken
  if (existing) storeToken(existing)
}
useSettings.subscribe((state, prev) => {
  if (state.lichessToken !== prev.lichessToken) storeToken(state.lichessToken)
})

/** Settings that go into a backup: everything but the Lichess token, a personal credential. */
export type BackupSettings = Omit<Settings, 'set' | 'lichessToken'>

export function backupSettings(s: Settings = useSettings.getState()): BackupSettings {
  const out: Record<string, unknown> = { ...s }
  delete out.set
  delete out.lichessToken
  return out as unknown as BackupSettings
}

/** The valid part of backed-up settings, as a patch over `current`; unknown or mistyped values are dropped. */
export function settingsPatch(raw: unknown, current: Settings): Partial<BackupSettings> {
  const patch: Record<string, unknown> = {}
  if (!raw || typeof raw !== 'object') return patch
  for (const [k, v] of Object.entries(raw)) {
    const key = k as keyof Settings
    const now = current[key]
    if (key === 'set' || key === 'lichessToken' || !(key in current) || typeof v !== typeof now) continue
    if (CHOICES[key] && !CHOICES[key].includes(v as string)) continue
    if (typeof now === 'object' && now) {
      // nested flags (assist): only known keys of the same type; a null or non-object backup value can't crash the merge
      if (!v || typeof v !== 'object') continue
      const sub = Object.fromEntries(Object.entries(v).filter(([sk, sv]) => sk in now && typeof sv === typeof (now as unknown as Record<string, unknown>)[sk]))
      patch[key] = { ...now, ...sub }
    } else patch[key] = v
  }
  return patch as Partial<BackupSettings>
}

/**
 * Saved settings over the defaults: nested flags (assist) merge key by key so a new flag gets its default,
 * and values a newer or older version doesn't know are dropped instead of breaking the UI.
 */
export function mergeSettings(persisted: unknown, current: Settings): Settings {
  const token = (persisted as { lichessToken?: unknown } | null)?.lichessToken
  // the token's own key wins over the settings blob: an update rewriting the blob must not lose it
  const kept = storedToken() || (typeof token === 'string' ? token : current.lichessToken)
  return { ...current, ...settingsPatch(persisted, current), lichessToken: kept }
}

const lightQuery = () => (typeof matchMedia === 'undefined' ? null : matchMedia('(prefers-color-scheme: light)'))

function subscribeScheme(cb: () => void) {
  const q = lightQuery()
  q?.addEventListener('change', cb)
  return () => q?.removeEventListener('change', cb)
}

/** The theme actually shown: 'system' resolves to the device preference and follows it live. */
export function useResolvedTheme(): 'dark' | 'light' | 'paper' {
  const choice = useSettings((s) => s.theme)
  const systemLight = useSyncExternalStore(subscribeScheme, () => !!lightQuery()?.matches, () => false)
  return choice === 'system' ? (systemLight ? 'light' : 'dark') : choice
}

const reducedMotionQuery = () => (typeof matchMedia === 'undefined' ? null : matchMedia('(prefers-reduced-motion: reduce)'))

/** The device asks for less motion right now. */
export const prefersReducedMotion = () => !!reducedMotionQuery()?.matches

function subscribeMotion(cb: () => void) {
  const q = reducedMotionQuery()
  q?.addEventListener('change', cb)
  return () => q?.removeEventListener('change', cb)
}

/** The device's reduced-motion preference, followed live (it can change with a game open). */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(subscribeMotion, prefersReducedMotion, () => false)
}

/** Puts the stored settings on <html> before the first render, so a light theme never flashes dark. */
export function applyInitialDocumentSettings() {
  const s = useSettings.getState()
  applyDocumentSettings({ ...s, theme: s.theme === 'system' ? (lightQuery()?.matches ? 'light' : 'dark') : s.theme })
}

export function applyDocumentSettings(s: Pick<Settings, 'board' | 'lang' | 'pieces' | 'highContrast'> & { theme: 'dark' | 'light' | 'paper' }) {
  const root = document.documentElement
  root.dataset.theme = s.theme
  root.dataset.contrast = s.highContrast ? 'high' : 'normal'
  root.dataset.board = s.board
  root.dataset.pieces = s.pieces
  root.lang = s.lang
  // browser chrome (address bar, PWA title bar) follows the rail colour of the theme, read from styles.css
  const meta = document.querySelector('meta[name="theme-color"]')
  const rail = meta && getComputedStyle(root).getPropertyValue('--bg-rail').trim()
  if (rail) meta.setAttribute('content', rail)
}

/** The side to take when the app would otherwise pick one: the player's fixed choice, else `fallback`. */
export function preferredSide(fallback: () => 'w' | 'b'): 'w' | 'b' {
  const p = useSettings.getState().playAs
  return p === 'any' ? fallback() : p
}
