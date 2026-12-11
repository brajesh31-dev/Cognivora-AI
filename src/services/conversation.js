import { MAX_PROMPT, ProviderError } from './provider.js'

export const MAX_TURNS = 100
const initial = () => ({ turns: [], busy: false })
const valid = value => typeof value === 'string' && value.trim() && value.length <= MAX_PROMPT

// A single in-memory thread. Request identity prevents stale or cancelled replies
// from modifying a newer thread. Restored turns are validated by the workspace.
export function createConversation(provider, restoredTurns = []) {
  let state = { turns: restoredTurns.map(turn => ({ ...turn })), busy: false }
  let active = null
  let nextId = Math.max(0, ...restoredTurns.map(turn => turn.id))
  const listeners = new Set()
  function publish(next) {
    state = next
    for (const listener of listeners) listener()
  }
  function replace(id, patch, busy) {
    publish({ turns: state.turns.map(turn => turn.id === id ? { ...turn, ...patch } : turn), busy })
  }
  async function run(id, prompt) {
    const request = { id, controller: new AbortController() }
    active = request
    replace(id, { status: 'pending', reply: '', error: '' }, true)
    try {
      const reply = await provider(prompt, { signal: request.controller.signal })
      if (active !== request) return false
      active = null
      replace(id, { status: 'complete', reply, error: '' }, false)
      return true
    } catch (error) {
      if (active !== request) return false
      active = null
      const cancelled = request.controller.signal.aborted || (error instanceof ProviderError && error.code === 'CANCELLED')
      replace(id, {
        status: cancelled ? 'stopped' : 'failed',
        error: cancelled ? '' : error instanceof ProviderError ? error.message : 'Unable to prepare a demo response. Try again.',
      }, false)
      return false
    }
  }
  function stop() {
    if (!active) return false
    const request = active
    active = null
    request.controller.abort()
    replace(request.id, { status: 'stopped', error: '' }, false)
    return true
  }
  function latest(id) {
    const turn = state.turns.at(-1)
    return !active && turn?.id === id ? turn : null
  }
  return {
    getSnapshot: () => state,
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    submit(value) {
      if (active || !valid(value) || state.turns.length >= MAX_TURNS) return Promise.resolve(false)
      const prompt = value.trim()
      const id = ++nextId
      // Install the request before notifying subscribers.
      state = { turns: [...state.turns, { id, prompt, reply: '', error: '', status: 'pending' }], busy: true }
      return run(id, prompt)
    },
    retry(id) {
      const turn = latest(id)
      if (!turn || !['failed', 'stopped'].includes(turn.status)) return Promise.resolve(false)
      return run(id, turn.prompt)
    },
    regenerate(id) {
      const turn = latest(id)
      if (!turn || turn.status !== 'complete') return Promise.resolve(false)
      return run(id, turn.prompt)
    },
    edit(id, value) {
      const turn = latest(id)
      if (!turn || !valid(value)) return Promise.resolve(false)
      const prompt = value.trim()
      state = { ...state, turns: state.turns.map(item => item.id === id ? { ...item, prompt } : item) }
      return run(id, prompt)
    },
    stop,
    clear() {
      const request = active
      active = null
      request?.controller.abort()
      publish(initial())
    },
  }
}
