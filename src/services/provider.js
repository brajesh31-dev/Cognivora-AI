import { askDemo } from './demoProvider.js'

export const MAX_PROMPT = 4000
export const MAX_REPLY = 16000
const MAX_BODY_BYTES = 100000
const messages = {
  INVALID_INPUT: 'Enter a question of 1–4000 characters.',
  CANCELLED: 'Request cancelled.',
  TIMEOUT: 'The response took too long. Please try again.',
  NETWORK: 'Unable to reach the response service. Please try again.',
  RATE_LIMIT: 'Too many requests. Try again later.',
  UNAUTHORIZED: 'The response service requires authorization.',
  UNAVAILABLE: 'The response service is temporarily unavailable.',
  INVALID_RESPONSE: 'The response service returned an invalid answer.',
}

export class ProviderError extends Error {
  constructor(code) {
    super(messages[code] ?? messages.UNAVAILABLE)
    this.name = 'ProviderError'
    this.code = code
  }
}

function validatePrompt(value) {
  if (typeof value !== 'string' || !value.trim() || value.length > MAX_PROMPT) {
    throw new ProviderError('INVALID_INPUT')
  }
  return value.trim()
}

function validateReply(value) {
  if (typeof value !== 'string' || !value.trim() || value.length > MAX_REPLY) {
    throw new ProviderError('INVALID_RESPONSE')
  }
  return value.trim()
}

// Bound the complete request, including response parsing, even if an adapter
// fails to cooperate with cancellation. Never expose raw upstream errors.
export function createProvider(adapter, { timeoutMs = 15000 } = {}) {
  if (typeof adapter !== 'function' || !Number.isInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 60000) {
    throw new TypeError('Invalid provider configuration')
  }
  return async function ask(value, { signal } = {}) {
    const prompt = validatePrompt(value)
    if (signal?.aborted) throw new ProviderError('CANCELLED')
    const controller = new AbortController()
    let timer
    let abort
    try {
      const cancellation = new Promise((_, reject) => {
        abort = () => {
          reject(new ProviderError('CANCELLED'))
          controller.abort()
        }
        signal?.addEventListener('abort', abort, { once: true })
        timer = setTimeout(() => {
          reject(new ProviderError('TIMEOUT'))
          controller.abort()
        }, timeoutMs)
      })
      const response = Promise.resolve().then(() => {
        if (controller.signal.aborted) throw new ProviderError('CANCELLED')
        return adapter(prompt, { signal: controller.signal })
      })
      return validateReply(await Promise.race([cancellation, response]))
    } catch (error) {
      if (error instanceof ProviderError) throw error
      if (signal?.aborted) throw new ProviderError('CANCELLED')
      throw new ProviderError('NETWORK')
    } finally {
      clearTimeout(timer)
      signal?.removeEventListener('abort', abort)
    }
  }
}

// Optional integration contract, not a deployed backend. Fixed same-origin
// path; no client-side API key, endpoint configuration or automatic retry.
export function createBackendAdapter(fetcher = globalThis.fetch) {
  if (typeof fetcher !== 'function') throw new TypeError('Fetch is required')
  return async (prompt, { signal }) => {
    const response = await fetcher('/api/chat', {
      method: 'POST',
      credentials: 'same-origin',
      redirect: 'error',
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ prompt }),
      signal,
    })
    if (response.status === 401 || response.status === 403) throw new ProviderError('UNAUTHORIZED')
    if (response.status === 429) throw new ProviderError('RATE_LIMIT')
    if (!response.ok) throw new ProviderError('UNAVAILABLE')
    const mime = response.headers.get('content-type')?.split(';')[0].trim().toLowerCase()
    const length = Number(response.headers.get('content-length'))
    if (mime !== 'application/json' || length > MAX_BODY_BYTES || !response.body) {
      await response.body?.cancel()
      throw new ProviderError('INVALID_RESPONSE')
    }
    const reader = response.body.getReader()
    const decoder = new TextDecoder('utf-8', { fatal: true })
    let size = 0
    let body = ''
    try {
      for (;;) {
        const { value, done } = await reader.read()
        if (done) break
        size += value.byteLength
        if (size > MAX_BODY_BYTES) throw new ProviderError('INVALID_RESPONSE')
        body += decoder.decode(value, { stream: true })
      }
      body += decoder.decode()
      const data = JSON.parse(body)
      if (!data || Array.isArray(data) || typeof data !== 'object') throw new ProviderError('INVALID_RESPONSE')
      return validateReply(data.reply)
    } catch {
      await reader.cancel().catch(() => {})
      throw new ProviderError('INVALID_RESPONSE')
    } finally {
      reader.releaseLock()
    }
  }
}

// The shipped browser application always uses this local provider.
export const ask = createProvider(askDemo)
