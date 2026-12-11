import test from 'node:test'
import assert from 'node:assert/strict'
import { createHistory, parseHistory, searchChats, exportChat, STORAGE_KEY, MAX_CHATS } from '../src/services/history.js'

const reply = async prompt => 'Demo: ' + prompt
function store(initial) {
  const data = new Map(initial === undefined ? [] : [[STORAGE_KEY, initial]])
  return { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value), removeItem: key => data.delete(key) }
}
const active = history => history.getSnapshot().chats.find(chat => chat.id === history.getSnapshot().activeId)

test('history is memory-only by default and retains independent chats', async () => {
  const storage = store()
  const h = createHistory(reply, storage)
  await h.engine().submit('first question')
  const id = active(h).id
  h.newChat()
  await h.engine().submit('second question')
  assert.equal(storage.getItem(STORAGE_KEY), null)
  assert.equal(h.getSnapshot().persisted, false)
  h.select(id)
  assert.equal(active(h).turns[0].reply, 'Demo: first question')
  assert.equal(h.getSnapshot().chats.length, 2)
})
test('rename pin and search include prompt and answer content', async () => {
  const h = createHistory(reply)
  await h.engine().submit('alpha')
  const id = active(h).id
  assert.equal(h.rename(id, 'Research'), true)
  await h.engine().submit('beta')
  assert.equal(active(h).title, 'Research')
  h.newChat()
  await h.engine().submit('gamma')
  h.pin(id)
  assert.equal(searchChats(h.getSnapshot().chats, '')[0].id, id)
  assert.equal(searchChats(h.getSnapshot().chats, 'BETA')[0].id, id)
  assert.equal(searchChats(h.getSnapshot().chats, 'missing').length, 0)
  assert.equal(h.rename(id, ' '), false)
})
test('switching chats stops a pending request and ignores late reply', async () => {
  let resolve
  const h = createHistory(() => new Promise(done => { resolve = done }))
  const id = active(h).id
  const request = h.engine().submit('pending')
  h.newChat()
  resolve('late')
  await request
  assert.equal(active(h).turns.length, 0)
  h.select(id)
  assert.equal(active(h).turns[0].status, 'stopped')
  assert.equal(active(h).turns[0].reply, '')
})
test('opt-in stores and restores metadata, turns and ID sequence', async () => {
  const storage = store()
  const h = createHistory(reply, storage)
  await h.engine().submit('first')
  const id = active(h).id
  h.rename(id, 'Named')
  h.pin(id)
  assert.equal(h.setPersistence(true), true)
  const loaded = createHistory(reply, storage)
  assert.equal(loaded.getSnapshot().persisted, true)
  assert.equal(active(loaded).title, 'Named')
  assert.equal(active(loaded).pinned, true)
  await loaded.engine().submit('second')
  assert.deepEqual(active(loaded).turns.map(t => t.id), [1, 2])
  assert.equal(loaded.setPersistence(false), true)
  assert.equal(storage.getItem(STORAGE_KEY), null)
  assert.equal(active(loaded).turns.length, 2)
  assert.equal(createHistory(reply, storage).getSnapshot().chats[0].turns.length, 0)
})
test('pending history reloads as stopped, never a running request', async () => {
  const storage = store()
  let resolve
  const h = createHistory(() => new Promise(done => { resolve = done }), storage)
  h.setPersistence(true)
  const request = h.engine().submit('waiting')
  const restored = createHistory(reply, storage)
  assert.equal(active(restored).busy, false)
  assert.equal(active(restored).turns[0].status, 'stopped')
  await restored.engine().retry(active(restored).turns[0].id)
  assert.equal(active(restored).turns[0].status, 'complete')
  h.engine().stop()
  resolve('late')
  await request
})
test('invalid stored payload is rejected without overwriting it', () => {
  const storage = store('{"version":2}')
  const h = createHistory(reply, storage)
  assert.match(h.getSnapshot().warning, /could not be loaded/)
  assert.equal(h.getSnapshot().persisted, false)
  assert.equal(storage.getItem(STORAGE_KEY), '{"version":2}')
  assert.throws(() => parseHistory('x'.repeat(1000001)))
  assert.throws(() => parseHistory('{"version":1,"activeId":1,"chats":[]}'))
})
test('quota errors are visible, memory remains usable', async () => {
  const h = createHistory(reply, { getItem: () => null, setItem: () => { throw Error('quota') }, removeItem() {} })
  assert.equal(h.setPersistence(true), false)
  await h.engine().submit('still works')
  assert.match(h.getSnapshot().warning, /could not be saved/)
  assert.equal(active(h).turns[0].status, 'complete')
})
test('deleting active chat and clear-all remove storage and preserve usable state', async () => {
  const storage = store()
  const h = createHistory(reply, storage)
  h.setPersistence(true)
  await h.engine().submit('one')
  const first = active(h).id
  h.newChat()
  h.delete(active(h).id)
  assert.equal(active(h).id, first)
  h.delete(first)
  assert.equal(active(h).turns.length, 0)
  h.clearAll()
  assert.equal(h.getSnapshot().chats.length, 1)
  assert.equal(h.getSnapshot().persisted, false)
  assert.equal(storage.getItem(STORAGE_KEY), null)
})
test('export contains only chosen demo conversation and validated turns', async () => {
  const h = createHistory(reply)
  await h.engine().submit('private first')
  h.newChat()
  await h.engine().submit('selected second')
  const raw = exportChat(active(h))
  assert.doesNotMatch(raw, /private first/)
  assert.equal(JSON.parse(raw).scope, 'local-demo')
  assert.equal(JSON.parse(raw).turns[0].prompt, 'selected second')
})
test('workspace limit rejects excess chats without losing prior ones', () => {
  const h = createHistory(reply)
  for (let i = 1; i < MAX_CHATS; i++) assert.equal(h.newChat(), true)
  assert.equal(h.newChat(), false)
  assert.equal(h.getSnapshot().chats.length, MAX_CHATS)
})
