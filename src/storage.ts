/**
 * Small values kept in localStorage between visits: setups, a game in progress, a review half done.
 * Storage can be missing (tests, some WebViews), blocked (private mode, site settings) or full, and what is
 * stored can be from an older version or hand-edited. None of that may break a screen: reads give
 * nothing and writes are skipped, and each caller decides what nothing means.
 */

export type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

/** The page's storage; undefined where there is none or reaching it throws (a blocked origin). */
export function localStore(): Store | undefined {
  try {
    return typeof localStorage === 'undefined' ? undefined : localStorage
  } catch {
    return undefined
  }
}

/** The stored text, or null when there is none or it can't be read. */
export function readText(key: string, store = localStore()): string | null {
  try {
    return store?.getItem(key) ?? null
  } catch {
    return null
  }
}

/** The stored value parsed as JSON, or undefined when there is none, it can't be read or it isn't JSON. */
export function readJson(key: string, store = localStore()): unknown {
  const raw = readText(key, store)
  if (raw === null) return undefined
  try {
    return JSON.parse(raw) as unknown
  } catch {
    return undefined
  }
}

/** Stores the text; false when it couldn't be (full or blocked), so the value just isn't kept. */
export function writeText(key: string, value: string, store = localStore()): boolean {
  try {
    if (!store) return false
    store.setItem(key, value)
    return true
  } catch {
    return false
  }
}

/** Stores the value as JSON; false when it couldn't be. */
export function writeJson(key: string, value: unknown, store = localStore()): boolean {
  let text: string | undefined
  try {
    text = JSON.stringify(value) as string | undefined
  } catch {
    // a cycle or a BigInt: nothing sensible to keep
    return false
  }
  // undefined or a function stringifies to nothing, which would read back as the text "undefined"
  return text !== undefined && writeText(key, text, store)
}

export function removeKey(key: string, store = localStore()) {
  try {
    store?.removeItem(key)
  } catch {
    // blocked: there was nothing readable to remove
  }
}
