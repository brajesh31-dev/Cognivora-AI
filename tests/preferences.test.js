import test from 'node:test'
import assert from 'node:assert/strict'
import { PROMPTS, CATEGORIES, filterPrompts } from '../src/services/prompts.js'
import { createPreferences, parsePreferences, PREFERENCES_KEY } from '../src/services/preferences.js'

function storage(initial) {
  const map = new Map(initial === undefined ? [] : [[PREFERENCES_KEY, initial]])
  return { getItem: key => map.get(key) ?? null, setItem: (key, value) => map.set(key, value), removeItem: key => map.delete(key) }
}
test('catalog has fifteen unique bounded templates in five categories', () => {
  assert.equal(PROMPTS.length, 15)
  assert.equal(new Set(PROMPTS.map(p => p.id)).size, 15)
  assert.equal(CATEGORIES.length, 5)
  assert.ok(PROMPTS.every(p => p.text.length > 0 && p.text.length <= 4000))
})
test('search is case insensitive and intersects category and favourites', () => {
  assert.equal(filterPrompts(' DEBUG ', 'Coding').length, 1)
  assert.equal(filterPrompts('', 'Learning').length, 3)
  assert.deepEqual(filterPrompts('', 'Coding', ['coding-debug', 'learn-study'], true).map(p => p.id), ['coding-debug'])
  assert.equal(filterPrompts('nonexistent').length, 0)
})
test('preferences are memory-only by default', () => {
  const s = storage()
  const p = createPreferences(s)
  p.setTheme('light'); p.setFontSize('large'); p.toggleFavorite('coding-debug')
  assert.equal(s.getItem(PREFERENCES_KEY), null)
  assert.equal(p.getSnapshot().persisted, false)
})
test('valid changes publish snapshots, unknown options are rejected', () => {
  const p = createPreferences()
  let count = 0
  const off = p.subscribe(() => count++)
  assert.equal(p.setTheme('bogus'), false)
  assert.equal(p.setFontSize('huge'), false)
  assert.equal(p.toggleFavorite('missing'), false)
  assert.equal(p.setTheme('system'), true)
  assert.equal(count, 1)
  off(); p.setFontSize('small')
  assert.equal(count, 1)
})
test('favourites toggle with no duplicates', () => {
  const p = createPreferences()
  p.toggleFavorite('coding-debug')
  assert.deepEqual(p.getSnapshot().favorites, ['coding-debug'])
  p.toggleFavorite('coding-debug')
  assert.deepEqual(p.getSnapshot().favorites, [])
})
test('opt-in restores settings without chat content', () => {
  const s = storage()
  const p = createPreferences(s)
  p.setTheme('light'); p.setFontSize('large'); p.toggleFavorite('learn-study')
  assert.equal(p.setPersistence(true), true)
  assert.deepEqual(Object.keys(JSON.parse(s.getItem(PREFERENCES_KEY))).sort(), ['favorites','fontSize','theme','version'])
  const restored = createPreferences(s)
  assert.equal(restored.getSnapshot().theme, 'light')
  assert.equal(restored.getSnapshot().fontSize, 'large')
  assert.deepEqual(restored.getSnapshot().favorites, ['learn-study'])
  assert.equal(restored.getSnapshot().persisted, true)
})
test('disable removes stored preferences without changing active settings', () => {
  const s = storage()
  const p = createPreferences(s)
  p.setPersistence(true); p.setTheme('light')
  assert.equal(p.setPersistence(false), true)
  assert.equal(s.getItem(PREFERENCES_KEY), null)
  assert.equal(p.getSnapshot().theme, 'light')
  assert.equal(createPreferences(s).getSnapshot().theme, 'dark')
})
test('reset removes preference data only', () => {
  const s = storage()
  s.setItem('cognivora.history.v1', 'fixture')
  const p = createPreferences(s)
  p.setTheme('light'); p.setPersistence(true); p.reset()
  assert.equal(p.getSnapshot().theme, 'dark')
  assert.equal(p.getSnapshot().fontSize, 'medium')
  assert.equal(p.getSnapshot().persisted, false)
  assert.equal(s.getItem(PREFERENCES_KEY), null)
  assert.equal(s.getItem('cognivora.history.v1'), 'fixture')
})
test('malformed data and unrecognized IDs fail closed', () => {
  const raw = '{"version":2}'
  const s = storage(raw)
  const p = createPreferences(s)
  assert.match(p.getSnapshot().warning, /could not be loaded/)
  assert.equal(s.getItem(PREFERENCES_KEY), raw)
  for (const favorites of [['unknown'], ['coding-debug','coding-debug']]) {
    assert.throws(() => parsePreferences(JSON.stringify({version:1,theme:'dark',fontSize:'medium',favorites})))
  }
  assert.throws(() => parsePreferences('x'.repeat(8193)))
})
test('storage failures warn and leave memory settings usable', () => {
  const p = createPreferences({ getItem: () => null, setItem() { throw Error('quota') }, removeItem() { throw Error('denied') } })
  assert.equal(p.setPersistence(true), false)
  p.setFontSize('large')
  assert.equal(p.getSnapshot().fontSize, 'large')
  assert.match(p.getSnapshot().warning, /could not be saved/)
  assert.equal(p.setPersistence(false), false)
  assert.match(p.getSnapshot().warning, /could not be removed/)
})
