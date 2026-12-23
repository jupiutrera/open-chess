import { describe, expect, it } from 'vitest'
import type { TFunction } from 'i18next'
import en from '../i18n/en.json'
import pt from '../i18n/pt.json'
import de from '../i18n/de.json'
import { createInstance } from 'i18next'
import { spokenSan } from './speech'

// enough of i18next for the keys spokenSan uses
const t = ((key: string, vars?: Record<string, string>) => {
  let v: unknown = en
  for (const k of key.split('.')) v = (v as Record<string, unknown>)[k]
  return String(v).replace(/{{(\w+)}}/g, (_, n: string) => vars?.[n] ?? '')
}) as unknown as TFunction

describe('spokenSan', () => {
  it('names the piece and the capture', () => {
    expect(spokenSan('Nf3', t)).toBe('Knight f3')
    expect(spokenSan('Bxe5', t)).toBe('Bishop takes e5')
    expect(spokenSan('exd5', t)).toBe('e takes d5')
    expect(spokenSan('e4', t)).toBe('e4')
  })
  it('says castling, promotion, check and mate', () => {
    expect(spokenSan('O-O', t)).toBe('castles kingside')
    expect(spokenSan('O-O-O+', t)).toBe('castles queenside, check')
    expect(spokenSan('e8=Q+', t)).toBe('e8, promotes to Queen, check')
    expect(spokenSan('Qh7#', t)).toBe('Queen h7, checkmate')
  })
  it('announces standard SAN in Brazilian Portuguese', async () => {
    const instance = createInstance()
    await instance.init({ lng: 'pt', resources: { pt: { translation: pt } } })
    expect(spokenSan('Nxf3+', instance.t)).toBe('Cavalo captura f3, xeque')
    expect(spokenSan('O-O', instance.t)).toBe('faz roque pequeno')
    expect(spokenSan('Qh7#', instance.t)).toBe('Dama h7, xeque-mate')
    expect(spokenSan('e8=Q+', instance.t)).toBe('e8, promove para Dama, xeque')
  })
  it('announces standard SAN in German', async () => {
    const instance = createInstance()
    await instance.init({ lng: 'de', resources: { de: { translation: de } } })
    expect(spokenSan('Nxf3+', instance.t)).toBe('Springer schlägt f3, Schach')
    expect(spokenSan('O-O', instance.t)).toBe('kurze Rochade')
    expect(spokenSan('Qh7#', instance.t)).toBe('Dame h7, Schachmatt')
    expect(spokenSan('e8=Q+', instance.t)).toBe('e8, Umwandlung in Dame, Schach')
  })

  it('names the pieces of a variant by its own letters', () => {
    // capablanca: "a" is the archbishop and "c" the chancellor, not a bishop or a castle
    const names: Record<string, string> = { a: 'Archbishop', c: 'Chancellor', n: 'Knight', k: 'King' }
    const name = (letter: string) => names[letter]
    expect(spokenSan('Ac4', t, name)).toBe('Archbishop c4')
    expect(spokenSan('Cxf3+', t, name)).toBe('Chancellor takes f3, check')
    expect(spokenSan('Nf3', t, name)).toBe('Knight f3')
    expect(spokenSan('e8=A', t, name)).toBe('e8, promotes to Archbishop')
    expect(spokenSan('b4', t, name)).toBe('b4')
    expect(spokenSan('O-O', t, name)).toBe('castles kingside')
  })
  it('does not read a variant letter as a standard piece without the names', () => {
    expect(spokenSan('Ac4', t)).toBe('Ac4')
  })
})
