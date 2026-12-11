import test from 'node:test'
import assert from 'node:assert/strict'
import { ask, createProvider, createBackendAdapter, MAX_PROMPT, MAX_REPLY } from '../src/services/provider.js'

const code = expected => error => error.name === 'ProviderError' && error.code === expected
const json = (value, status = 200) => new Response(JSON.stringify(value), {
  status, headers: { 'Content-Type': 'application/json' },
})
const backend = fetcher => createProvider(createBackendAdapter(fetcher))

test('public demo returns labelled predefined replies without fetch', async () => {
  assert.match(await ask('Explain React code'), /Demo response.*predefined/)
})
test('invalid prompts do not invoke adapter', async () => {
  let called = 0
  const provider = createProvider(async () => { called++; return 'reply' })
  for (const value of ['', '   ', null, 123, 'x'.repeat(MAX_PROMPT + 1)]) {
    await assert.rejects(provider(value), code('INVALID_INPUT'))
  }
  assert.equal(called, 0)
})
test('valid prompt and reply are trimmed', async () => {
  const provider = createProvider(async prompt => { assert.equal(prompt, 'hi'); return ' answer ' })
  assert.equal(await provider(' hi '), 'answer')
})
test('empty, non-text and oversized replies are rejected', async () => {
  for (const value of ['', ' ', {}, null, 'x'.repeat(MAX_REPLY + 1)]) {
    await assert.rejects(createProvider(async () => value)('hi'), code('INVALID_RESPONSE'))
  }
})
test('already cancelled request does not call adapter', async () => {
  const controller = new AbortController()
  controller.abort()
  await assert.rejects(createProvider(() => assert.fail('adapter called'))('hi', { signal: controller.signal }), code('CANCELLED'))
})
test('in-flight cancellation aborts adapter', async () => {
  const controller = new AbortController()
  let upstream
  const provider = createProvider((_, { signal }) => {
    upstream = signal
    return new Promise(() => {})
  })
  const pending = provider('hi', { signal: controller.signal })
  await Promise.resolve()
  controller.abort()
  await assert.rejects(pending, code('CANCELLED'))
  assert.equal(upstream.aborted, true)
})
test('timeout is distinct from cancellation and aborts adapter', async () => {
  let upstream
  const provider = createProvider((_, { signal }) => {
    upstream = signal
    return new Promise(() => {})
  }, { timeoutMs: 10 })
  await assert.rejects(provider('hi'), code('TIMEOUT'))
  assert.equal(upstream.aborted, true)
})
test('raw exceptions are replaced with safe messages', async () => {
  await assert.rejects(createProvider(async () => { throw Error('private upstream detail') })('hi'), error => {
    assert.equal(error.code, 'NETWORK')
    assert.doesNotMatch(error.message, /private/)
    return true
  })
})
test('backend uses only fixed same-origin POST contract', async () => {
  const provider = backend(async (url, options) => {
    assert.equal(url, '/api/chat')
    assert.equal(options.method, 'POST')
    assert.equal(options.credentials, 'same-origin')
    assert.equal(options.redirect, 'error')
    assert.equal(options.cache, 'no-store')
    assert.deepEqual(JSON.parse(options.body), { prompt: 'hi' })
    assert.equal(options.headers.Authorization, undefined)
    return json({ reply: 'answer' })
  })
  assert.equal(await provider('hi'), 'answer')
})
test('backend status errors are classified without retry', async () => {
  for (const [status, expected] of [[401, 'UNAUTHORIZED'], [403, 'UNAUTHORIZED'], [429, 'RATE_LIMIT'], [500, 'UNAVAILABLE']]) {
    let calls = 0
    const provider = backend(async () => { calls++; return json({ detail: 'private' }, status) })
    await assert.rejects(provider('hi'), code(expected))
    assert.equal(calls, 1)
  }
})
test('backend rejects non-json responses', async () => {
  await assert.rejects(backend(async () => new Response('<html>oops</html>'))('hi'), code('INVALID_RESPONSE'))
})
test('backend rejects malformed json and incorrect schema', async () => {
  for (const response of [new Response('{', { headers: { 'Content-Type': 'application/json' } }), json(null), json([]), json({ text: 'wrong' }), json({ reply: 12 })]) {
    await assert.rejects(backend(async () => response)('hi'), code('INVALID_RESPONSE'))
  }
})
test('backend enforces content length and streamed size bounds', async () => {
  const large = new Response('{}', { headers: { 'Content-Type': 'application/json', 'Content-Length': '100001' } })
  await assert.rejects(backend(async () => large)('hi'), code('INVALID_RESPONSE'))
  await assert.rejects(backend(async () => json({ reply: 'x'.repeat(100001) }))('hi'), code('INVALID_RESPONSE'))
})
test('network failures and invalid timeout configuration', async () => {
  await assert.rejects(backend(async () => { throw new TypeError('failed') })('hi'), code('NETWORK'))
  for (const timeoutMs of [0, -1, Infinity, 60001]) assert.throws(() => createProvider(() => '', { timeoutMs }), TypeError)
})
