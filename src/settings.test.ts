import { afterEach, describe, expect, it, vi } from 'vitest'
import { backupSettings, detectLang, mergeSettings, settingsPatch, useSettings } from './settings'

describe('settings in backups', () => {
  const current = { ...useSettings.getState(), lichessToken: 'lip_secret' }

  it('leaves the Lichess token out of a backup', () => {
    const b = backupSettings(current) as unknown as Record<string, unknown>
    expect(b.lichessToken).toBeUndefined()
    expect(b.set).toBeUndefined()
    expect(b.board).toBe(current.board)
  })

  it('restores only known, well-typed values and never the token', () => {
    const patch = settingsPatch(
      { board: 'blue', pieces: 'no-such-set', sound: 'yes', reviewDepth: 18, lichessToken: 'evil', extra: 1, assist: { eval: true, bogus: true, threats: 1 } },
      current,
    )
    expect(patch).toEqual({ board: 'blue', reviewDepth: 18, assist: { ...current.assist, eval: true } })
  })

  it('ignores a backup without settings', () => {
    expect(settingsPatch(undefined, current)).toEqual({})
  })
})

describe('saved settings on load', () => {
  const defaults = useSettings.getState()

  it('keeps new assist flags at their default when an old save lacks them', () => {
    const merged = mergeSettings({ assist: { eval: true }, board: 'brown' }, defaults)
    expect(merged.assist).toEqual({ ...defaults.assist, eval: true })
    expect(merged.board).toBe('brown')
  })

  it('drops values this version does not know, keeping the token and the setter', () => {
    const merged = mergeSettings({ pieces: 'gone-set', soundSet: 42, theme: 'sepia', lang: 'nl', lichessToken: 'lip_x' }, defaults)
    expect(merged.pieces).toBe(defaults.pieces)
    expect(merged.soundSet).toBe(defaults.soundSet)
    expect(merged.theme).toBe(defaults.theme)
    expect(merged.lang).toBe(defaults.lang)
    expect(merged.lichessToken).toBe('lip_x')
    expect(merged.set).toBe(defaults.set)
  })

  it('accepts German in saved settings and backups', () => {
    expect(mergeSettings({ lang: 'de' }, defaults).lang).toBe('de')
    expect(settingsPatch({ lang: 'de' }, defaults)).toEqual({ lang: 'de' })
  })

  it('accepts Portuguese in saved settings and backups', () => {
    expect(mergeSettings({ lang: 'pt' }, defaults).lang).toBe('pt')
    expect(settingsPatch({ lang: 'pt' }, defaults)).toEqual({ lang: 'pt' })
  })

  it('survives a missing or corrupt save', () => {
    expect(mergeSettings(undefined, defaults)).toEqual(defaults)
    expect(mergeSettings('garbage', defaults)).toEqual(defaults)
    expect(mergeSettings({ assist: null, board: 'blue' }, defaults)).toEqual({ ...defaults, board: 'blue' })
  })

  it('new users follow the system theme', () => {
    expect(defaults.theme).toBe('system')
    expect(mergeSettings({ theme: 'light' }, defaults).theme).toBe('light')
  })
})

describe('settings kept in the browser', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.resetModules()
  })

  // the store reads localStorage while the module is still being evaluated
  it('are back after a reload', async () => {
    const saved = new Map([['oc-settings', JSON.stringify({ state: { board: 'blue', sound: false, assist: { eval: true } }, version: 1 })]])
    vi.stubGlobal('window', {
      localStorage: {
        getItem: (k: string) => saved.get(k) ?? null,
        setItem: (k: string, v: string) => void saved.set(k, v),
        removeItem: (k: string) => void saved.delete(k),
      },
    })
    vi.resetModules()
    const fresh = (await import('./settings')).useSettings.getState()
    expect(fresh.board).toBe('blue')
    expect(fresh.sound).toBe(false)
    expect(fresh.assist.eval).toBe(true)
    expect(fresh.assist.feedback).toBe(true)
  })
})

describe('browser language', () => {
  it('picks the first language the app speaks', () => {
    expect(detectLang(['es-ES'])).toBe('es')
    expect(detectLang(['nl-NL', 'fr-FR'])).toBe('fr')
    expect(detectLang(['ja'])).toBe('ja')
    expect(detectLang(['nl-NL', 'pt-BR'])).toBe('pt')
    expect(detectLang(['pt-PT', 'en-US'])).toBe('pt')
    expect(detectLang(['de-AT', 'en-US'])).toBe('de')
    expect(detectLang(['fr-FR', 'pt-BR'])).toBe('fr')
  })

  it('falls back to English', () => {
    expect(detectLang(['sv-SE', 'nl-NL'])).toBe('en')
    expect(detectLang([])).toBe('en')
  })
})
