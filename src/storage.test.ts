import { afterEach, describe, expect, it, vi } from 'vitest'
import { localStore, readJson, readText, removeKey, writeJson, writeText, type Store } from './storage'

/** An in-memory store that can be made to fail like a blocked or full localStorage. */
function fakeStore(fail: { get?: boolean; set?: boolean; remove?: boolean } = {}) {
  const data = new Map<string, string>()
  const store: Store & { data: Map<string, string> } = {
    data,
    getItem: (k) => {
      if (fail.get) throw new DOMException('blocked', 'SecurityError')
      return data.get(k) ?? null
    },
    setItem: (k, v) => {
      if (fail.set) throw new DOMException('full', 'QuotaExceededError')
      data.set(k, String(v))
    },
    removeItem: (k) => {
      if (fail.remove) throw new DOMException('blocked', 'SecurityError')
      data.delete(k)
    },
  }
  return store
}

afterEach(() => vi.unstubAllGlobals())

describe('storage', () => {
  it('writes and reads text and JSON back', () => {
    const s = fakeStore()
    expect(writeText('a', 'hello', s)).toBe(true)
    expect(readText('a', s)).toBe('hello')
    expect(writeJson('b', { n: 1, list: ['x'] }, s)).toBe(true)
    expect(readJson('b', s)).toEqual({ n: 1, list: ['x'] })
    removeKey('b', s)
    expect(readJson('b', s)).toBeUndefined()
  })

  it('reads nothing for a missing key, and keeps a stored JSON null apart from it', () => {
    const s = fakeStore()
    expect(readText('missing', s)).toBeNull()
    expect(readJson('missing', s)).toBeUndefined()
    s.data.set('n', 'null')
    expect(readJson('n', s)).toBeNull()
  })

  it('reads malformed JSON as nothing instead of throwing', () => {
    const s = fakeStore()
    s.data.set('bad', '{"half":')
    expect(readJson('bad', s)).toBeUndefined()
    // the raw text is still there for a caller that wants it
    expect(readText('bad', s)).toBe('{"half":')
  })

  it('reads nothing from blocked storage', () => {
    const s = fakeStore({ get: true })
    expect(readText('a', s)).toBeNull()
    expect(readJson('a', s)).toBeUndefined()
  })

  it('reports a write to full storage as not kept', () => {
    const s = fakeStore({ set: true })
    expect(writeText('a', 'x', s)).toBe(false)
    expect(writeJson('a', { x: 1 }, s)).toBe(false)
  })

  it('keeps nothing that does not stringify to JSON', () => {
    const s = fakeStore()
    const cyclic: Record<string, unknown> = {}
    cyclic.self = cyclic
    expect(writeJson('c', cyclic, s)).toBe(false)
    expect(writeJson('u', undefined, s)).toBe(false)
    expect(writeJson('big', 1n, s)).toBe(false)
    expect(s.data.size).toBe(0)
  })

  it('ignores a remove that storage refuses', () => {
    expect(() => removeKey('a', fakeStore({ remove: true }))).not.toThrow()
  })

  it('works without any storage at all', () => {
    expect(readText('a', undefined)).toBeNull()
    expect(readJson('a', undefined)).toBeUndefined()
    expect(writeText('a', 'x', undefined)).toBe(false)
    expect(() => removeKey('a', undefined)).not.toThrow()
  })

  it('finds no store when reaching localStorage throws, as on a blocked origin', () => {
    vi.stubGlobal('localStorage', undefined)
    expect(localStore()).toBeUndefined()
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get() {
        throw new DOMException('blocked', 'SecurityError')
      },
    })
    expect(localStore()).toBeUndefined()
    expect(readText('a')).toBeNull()
    expect(writeText('a', 'x')).toBe(false)
    delete (globalThis as { localStorage?: unknown }).localStorage
  })
})
