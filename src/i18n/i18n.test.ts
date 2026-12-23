import { describe, expect, it } from 'vitest'
import es from './es.json'
import en from './en.json'
import fr from './fr.json'
import itJson from './it.json'
import zh from './zh.json'
import ja from './ja.json'
import pl from './pl.json'
import tr from './tr.json'
import pt from './pt.json'
import de from './de.json'
import contentFr from './content/fr.json'
import contentIt from './content/it.json'
import contentZh from './content/zh.json'
import contentJa from './content/ja.json'
import contentPl from './content/pl.json'
import contentPt from './content/pt.json'
import contentDe from './content/de.json'
import { createInstance } from 'i18next'
import { polishPlurals } from './polishPlurals'
import { portuguesePlurals } from './portuguesePlurals'
import { detectLang } from '../settings'
import { localize, localizeList } from './content'
import { LESSONS } from '../features/lessons/lessonData'
import { BOTS } from '../features/play/bots'
import { POOLS } from '../features/play/botChat'

/** Every leaf path with its value; arrays count as one leaf with their length. */
function leaves(o: unknown, prefix = ''): Map<string, unknown> {
  const out = new Map<string, unknown>()
  if (Array.isArray(o) || typeof o !== 'object' || o === null) return out.set(prefix, Array.isArray(o) ? o.length : o)
  for (const [k, v] of Object.entries(o)) for (const [p, x] of leaves(v, prefix ? `${prefix}.${k}` : k)) out.set(p, x)
  return out
}

const vars = (s: unknown) => (typeof s === 'string' ? [...s.matchAll(/{{(\w+)}}/g)].map((m) => m[1]).sort() : [])

describe('UI translations', () => {
  const base = leaves(en)
  for (const [lang, json] of Object.entries({ es, fr, it: itJson, zh, ja, pl, tr, pt, de })) {
    it(`${lang} has the same keys and placeholders as en`, () => {
      const l = leaves(json)
      expect([...l.keys()].sort()).toEqual([...base.keys()].sort())
      for (const [k, v] of base) expect(vars(l.get(k)), k).toEqual(vars(v))
    })
  }

  it('detects Polish and resolves all Polish plural categories', async () => {
    expect(detectLang(['pl-PL'])).toBe('pl')
    const instance = createInstance()
    await instance.init({ lng: 'pl', resources: { pl: { translation: polishPlurals(pl) } } })
    expect(instance.t('play.movesPlayed', { count: 1 })).toBe('1 ruch')
    for (const count of [2, 5, 12, 22]) expect(instance.t('play.movesPlayed', { count })).toBe(`Liczba ruchów: ${count}`)
  })

  it('detects Brazilian Portuguese and resolves singular, zero, plural and many', async () => {
    expect(detectLang(['pt-BR'])).toBe('pt')
    const instance = createInstance()
    await instance.init({ lng: 'pt', fallbackLng: 'en', resources: { pt: { translation: portuguesePlurals(pt) }, en: { translation: en } } })
    expect(instance.t('play.movesPlayed', { count: 1 })).toBe('1 lance')
    for (const count of [0, 2, 5, 100, 1000000]) expect(instance.t('play.movesPlayed', { count })).toBe(`${count} lances`)
    expect(instance.t('games.count', { count: 1 })).toBe('1 partida')
    expect(instance.t('games.count', { count: 0 })).toBe('0 partidas')
    expect(instance.t('review.progress', { n: 2, total: 10 })).toBe('Lance 2 de 10')
    expect(Object.keys(pt.play)).not.toContain('movesPlayed_zero')
    expect(Object.keys(pt.play)).not.toContain('movesPlayed_many')
  })

  it('preserves the plural catalogue and resolves every Portuguese count pair', async () => {
    const instance = createInstance()
    await instance.init({ lng: 'pt', fallbackLng: 'en', resources: { pt: { translation: portuguesePlurals(pt) }, en: { translation: en } } })
    const catalogue = leaves(pt)
    for (const [key, value] of catalogue) {
      if (!key.endsWith('_other')) continue
      const stem = key.slice(0, -6)
      const one = catalogue.get(`${stem}_one`)
      expect(typeof one, stem).toBe('string')
      const vars = { san: 'Nf3', moves: 10, name: 'Pip' }
      for (const count of [0, 1, 2, 1000000]) {
        const template = String(count === 1 ? one : value)
        const expected = template.replace(/{{(\w+)}}/g, (_, key: string) => String(({ ...vars, count } as Record<string, string | number>)[key]))
        expect(instance.t(stem, { ...vars, count }), `${stem} (${count})`).toBe(expected)
      }
    }
  })

  it('falls back to English for missing Portuguese UI keys', async () => {
    const instance = createInstance()
    await instance.init({ lng: 'pt', fallbackLng: 'en', resources: { pt: { translation: { nav: { home: pt.nav.home } } }, en: { translation: en } } })
    expect(instance.t('nav.home')).toBe('Início')
    expect(instance.t('nav.settings')).toBe(en.nav.settings)
  })

  it('detects German and resolves its plurals', async () => {
    expect(detectLang(['de-CH'])).toBe('de')
    const instance = createInstance()
    await instance.init({ lng: 'de', resources: { de: { translation: de } } })
    expect(instance.t('play.movesPlayed', { count: 1 })).toBe('1 Zug')
    for (const count of [0, 2, 21]) expect(instance.t('play.movesPlayed', { count })).toBe(`${count} Züge`)
  })

  it('detects Turkish and resolves its plurals', async () => {
    expect(detectLang(['tr-TR'])).toBe('tr')
    const instance = createInstance()
    await instance.init({ lng: 'tr', resources: { tr: { translation: tr } } })
    expect(instance.t('play.movesPlayed', { count: 1 })).toBe(tr.play.movesPlayed_one.replace('{{count}}', '1'))
    expect(instance.t('play.movesPlayed', { count: 5 })).toBe(tr.play.movesPlayed_other.replace('{{count}}', '5'))
  })
})

describe('content translations', () => {
  const expected = new Map<string, unknown>()
  for (const l of LESSONS) {
    expected.set(`lessons.${l.id}.title`, 'string')
    expected.set(`lessons.${l.id}.intro`, 'string')
    expected.set(`lessons.${l.id}.steps`, l.steps.length)
  }
  for (const b of BOTS) {
    expected.set(`bots.${b.id}.bio`, 'string')
    if (b.title) expected.set(`bots.${b.id}.name`, 'string')
    for (const [ev, lines] of Object.entries(b.says ?? {})) expected.set(`bots.${b.id}.says.${ev}`, lines!.en.length)
  }
  for (const [style, pool] of Object.entries(POOLS)) for (const [ev, lines] of Object.entries(pool)) expected.set(`chat.${style}.${ev}`, lines.en.length)

  for (const [lang, json] of Object.entries({ fr: contentFr, it: contentIt, zh: contentZh, ja: contentJa, pl: contentPl, pt: contentPt, de: contentDe })) {
    it(`${lang} covers every lesson and bot line`, () => {
      const l = leaves(json)
      expect([...l.keys()].sort()).toEqual([...expected.keys()].sort())
      for (const [k, v] of expected) expect(v === 'string' ? typeof l.get(k) : l.get(k), k).toBe(v)
    })
  }

  it('uses Polish lesson and bot overlays', () => {
    expect(localize(LESSONS[0].title, 'pl', `lessons.${LESSONS[0].id}.title`)).toBe(contentPl.lessons['hanging-pieces'].title)
    expect(localizeList(POOLS.kid.greet, 'pl', 'chat.kid.greet')).toEqual(contentPl.chat.kid.greet)
    expect(localize(BOTS[0].bio, 'pl', `bots.${BOTS[0].id}.bio`)).toBe(contentPl.bots.pip.bio)
  })

  it('uses Brazilian Portuguese lesson, bot and chat overlays', () => {
    expect(localize(LESSONS[0].title, 'pt', `lessons.${LESSONS[0].id}.title`)).toBe(contentPt.lessons['hanging-pieces'].title)
    expect(localizeList(POOLS.kid.greet, 'pt', 'chat.kid.greet')).toEqual(contentPt.chat.kid.greet)
    expect(localize(BOTS[0].bio, 'pt', `bots.${BOTS[0].id}.bio`)).toBe(contentPt.bots.pip.bio)
    const lesson = LESSONS[0]
    expect(localize(lesson.steps[0].text, 'pt', `lessons.${lesson.id}.steps.0`)).toBe(contentPt.lessons['hanging-pieces'].steps[0])
  })

  it('falls back to English for missing Portuguese content paths', () => {
    expect(localize(LESSONS[0].title, 'pt', 'lessons.missing.title')).toBe(LESSONS[0].title.en)
    expect(localizeList(POOLS.kid.greet, 'pt', 'chat.missing.greet')).toEqual(POOLS.kid.greet.en)
  })

  it('shows lessons and bots in English for a language with no overlay', () => {
    expect(localize(LESSONS[0].title, 'tr', `lessons.${LESSONS[0].id}.title`)).toBe(LESSONS[0].title.en)
    expect(localizeList(POOLS.kid.greet, 'tr', 'chat.kid.greet')).toEqual(POOLS.kid.greet.en)
  })
})
