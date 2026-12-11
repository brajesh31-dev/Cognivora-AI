import { PROMPTS } from './prompts.js'

export const PREFERENCES_KEY = 'cognivora.preferences.v1'
export const THEMES = Object.freeze(['dark', 'light', 'system'])
export const FONT_SIZES = Object.freeze(['small', 'medium', 'large'])
const ids = new Set(PROMPTS.map(p => p.id))
const defaults = () => ({ theme: 'dark', fontSize: 'medium', favorites: [] })

export function parsePreferences(raw) {
  if (typeof raw !== 'string' || raw.length > 8192) throw Error('Invalid preferences')
  const data = JSON.parse(raw)
  if (!data || data.version !== 1 || !THEMES.includes(data.theme) ||
      !FONT_SIZES.includes(data.fontSize) || !Array.isArray(data.favorites) ||
      data.favorites.length > PROMPTS.length || data.favorites.some(id => !ids.has(id)) ||
      new Set(data.favorites).size !== data.favorites.length) throw Error('Invalid preferences')
  return { theme: data.theme, fontSize: data.fontSize, favorites: [...data.favorites] }
}

export function createPreferences(storage) {
  let values = defaults()
  let persisted = false
  let warning = ''
  let snapshot
  const listeners = new Set()
  try {
    const raw = storage?.getItem(PREFERENCES_KEY)
    if (raw != null) { values = parsePreferences(raw); persisted = true }
  } catch { warning = 'Saved preferences could not be loaded. They were left untouched.' }

  function publish(save = true) {
    if (save && persisted) {
      try {
        storage.setItem(PREFERENCES_KEY, JSON.stringify({ version: 1, ...values }))
        warning = ''
      } catch { warning = 'Preferences could not be saved. Changes are in memory only.' }
    }
    snapshot = { ...values, persisted, warning }
    for (const listener of listeners) listener()
  }
  function removeSaved() {
    persisted = false
    try {
      if (!storage) throw Error('Unavailable')
      storage.removeItem(PREFERENCES_KEY)
      warning = ''
    } catch { warning = 'Saved preferences could not be removed. Clear site data in browser settings.' }
    publish(false)
    return !warning
  }
  publish(false)
  return {
    getSnapshot: () => snapshot,
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener) },
    setTheme(theme) {
      if (!THEMES.includes(theme)) return false
      values = { ...values, theme }; publish(); return true
    },
    setFontSize(fontSize) {
      if (!FONT_SIZES.includes(fontSize)) return false
      values = { ...values, fontSize }; publish(); return true
    },
    toggleFavorite(id) {
      if (!ids.has(id)) return false
      const favorites = values.favorites.includes(id) ? values.favorites.filter(item => item !== id) : [...values.favorites, id]
      values = { ...values, favorites }; publish(); return true
    },
    setPersistence(enabled) {
      if (!enabled) return removeSaved()
      persisted = true; publish(); return !warning
    },
    reset() { values = defaults(); return removeSaved() },
  }
}
