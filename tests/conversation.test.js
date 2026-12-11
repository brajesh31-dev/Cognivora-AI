import test from 'node:test'
import assert from 'node:assert/strict'
import { createConversation, MAX_TURNS } from '../src/services/conversation.js'
import { ProviderError, MAX_PROMPT } from '../src/services/provider.js'

const echo = async prompt => 'Demo: ' + prompt
function deferred() {
  let resolve, reject
  const promise = new Promise((yes, no) => { resolve = yes; reject = no })
  return { promise, resolve, reject }
}
test('multiple turns retain order and separate replies', async () => {
  const chat = createConversation(echo)
  await chat.submit(' first ')
  await chat.submit('second')
  assert.deepEqual(chat.getSnapshot().turns.map(t => [t.prompt, t.reply, t.status]), [
    ['first', 'Demo: first', 'complete'], ['second', 'Demo: second', 'complete'],
  ])
})
test('invalid and overlong prompts do not create turns', async () => {
  const chat = createConversation(() => assert.fail('called'))
  for (const prompt of [null, '', '  ', 'x'.repeat(MAX_PROMPT + 1)]) assert.equal(await chat.submit(prompt), false)
  assert.deepEqual(chat.getSnapshot(), { turns: [], busy: false })
})
test('duplicate submit while pending is ignored', async () => {
  const task = deferred()
  const chat = createConversation(() => task.promise)
  const first = chat.submit('one')
  assert.equal(chat.getSnapshot().busy, true)
  assert.equal(await chat.submit('two'), false)
  task.resolve('answer')
  assert.equal(await first, true)
  assert.equal(chat.getSnapshot().turns.length, 1)
})
test('stop aborts and ignores late completion', async () => {
  const task = deferred()
  let signal
  const chat = createConversation((_, options) => { signal = options.signal; return task.promise })
  const pending = chat.submit('one')
  assert.equal(chat.stop(), true)
  assert.equal(signal.aborted, true)
  assert.equal(chat.getSnapshot().turns[0].status, 'stopped')
  task.resolve('late')
  assert.equal(await pending, false)
  assert.equal(chat.getSnapshot().turns[0].reply, '')
})
test('retry after stop preserves one turn and ignores stale reply', async () => {
  const task = deferred()
  let calls = 0
  const chat = createConversation(() => ++calls === 1 ? task.promise : Promise.resolve('fresh'))
  const old = chat.submit('one')
  const id = chat.getSnapshot().turns[0].id
  chat.stop()
  await chat.retry(id)
  task.resolve('late')
  await old
  assert.equal(chat.getSnapshot().turns.length, 1)
  assert.equal(chat.getSnapshot().turns[0].reply, 'fresh')
})
test('clear during generation cannot contaminate new conversation', async () => {
  const old = deferred()
  const chat = createConversation(prompt => prompt === 'old' ? old.promise : Promise.resolve('new answer'))
  const pending = chat.submit('old')
  chat.clear()
  await chat.submit('new')
  old.reject(Error('late failure'))
  await pending
  assert.equal(chat.getSnapshot().turns.length, 1)
  assert.equal(chat.getSnapshot().turns[0].reply, 'new answer')
  assert.equal(chat.getSnapshot().busy, false)
})
test('classified failure is retriable without duplicated prompt', async () => {
  let calls = 0
  const chat = createConversation(async () => {
    if (++calls === 1) throw new ProviderError('TIMEOUT')
    return 'success'
  })
  assert.equal(await chat.submit('one'), false)
  const turn = chat.getSnapshot().turns[0]
  assert.equal(turn.status, 'failed')
  assert.match(turn.error, /too long/)
  assert.equal(await chat.retry(turn.id), true)
  assert.equal(chat.getSnapshot().turns.length, 1)
  assert.equal(chat.getSnapshot().turns[0].error, '')
})
test('unknown exceptions do not leak upstream details', async () => {
  const chat = createConversation(async () => { throw Error('secret raw detail') })
  await chat.submit('one')
  assert.doesNotMatch(chat.getSnapshot().turns[0].error, /secret/)
})
test('regenerate replaces latest answer without appending messages', async () => {
  let calls = 0
  const chat = createConversation(async () => 'answer ' + ++calls)
  await chat.submit('one')
  await chat.submit('two')
  const before = chat.getSnapshot().turns
  assert.equal(await chat.regenerate(before[0].id), false)
  await chat.regenerate(before[1].id)
  assert.equal(chat.getSnapshot().turns.length, 2)
  assert.equal(chat.getSnapshot().turns[0].reply, 'answer 1')
  assert.equal(chat.getSnapshot().turns[1].reply, 'answer 3')
})
test('edit latest prompt replaces it and keeps earlier turns', async () => {
  const chat = createConversation(echo)
  await chat.submit('one')
  await chat.submit('two')
  const [a, b] = chat.getSnapshot().turns
  assert.equal(await chat.edit(a.id, 'not allowed'), false)
  assert.equal(await chat.edit(b.id, '  '), false)
  await chat.edit(b.id, 'corrected')
  assert.deepEqual(chat.getSnapshot().turns.map(t => [t.id, t.prompt, t.reply]), [
    [a.id, 'one', 'Demo: one'], [b.id, 'corrected', 'Demo: corrected'],
  ])
})
test('subscribers receive stable snapshots and can unsubscribe', async () => {
  const chat = createConversation(echo)
  const seen = []
  const unsub = chat.subscribe(() => seen.push(chat.getSnapshot()))
  const initial = chat.getSnapshot()
  assert.equal(chat.getSnapshot(), initial)
  await chat.submit('one')
  assert.deepEqual(seen.map(s => s.busy), [true, false])
  assert.deepEqual(initial.turns, [])
  unsub()
  chat.clear()
  assert.equal(seen.length, 2)
})
test('thread limit prevents unbounded turns and clear resets it', async () => {
  const chat = createConversation(echo)
  for (let i = 0; i < MAX_TURNS; i++) await chat.submit('turn ' + i)
  assert.equal(await chat.submit('too many'), false)
  assert.equal(chat.getSnapshot().turns.length, MAX_TURNS)
  chat.clear()
  assert.equal(await chat.submit('new'), true)
})
