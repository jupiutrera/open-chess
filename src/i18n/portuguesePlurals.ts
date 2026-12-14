/** Brazilian Portuguese uses the plural for zero in these count labels, and
 * Intl.PluralRules may select many for exact multiples of a million. Share
 * the other strings with both cases at runtime, preserving catalogue keys. */
export function portuguesePlurals(resource: object): object {
  return Object.fromEntries(Object.entries(resource).flatMap(([key, value]) => {
    const translated = value && typeof value === 'object' && !Array.isArray(value) ? portuguesePlurals(value) : value
    if (!key.endsWith('_other')) return [[key, translated]]
    const base = key.slice(0, -6)
    return [[key, translated], [`${base}_zero`, translated], [`${base}_many`, translated]]
  }))
}
