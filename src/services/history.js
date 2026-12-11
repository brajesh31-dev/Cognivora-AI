import { createConversation, MAX_TURNS } from './conversation.js'
import { MAX_PROMPT, MAX_REPLY } from './provider.js'

export const STORAGE_KEY = 'cognivora.history.v1'
export const MAX_CHATS = 20
export const MAX_TITLE = 80
const MAX_STORAGE = 1000000
const emptyTitle = 'New chat'
const safeId = id => Number.isSafeInteger(id) && id > 0 && id < 1000000000
const validText = (value, limit) => typeof value === 'string' && value.length <= limit && Boolean(value.trim())

function normalizeTurns(turns) {
  if (!Array.isArray(turns) || turns.length > MAX_TURNS) throw Error('Invalid turns')
  let lastId = 0
  return turns.map(turn => {
    if (!turn || !safeId(turn.id) || turn.id <= lastId || !validText(turn.prompt, MAX_PROMPT) ||
        !['pending', 'complete', 'stopped', 'failed'].includes(turn.status)) throw Error('Invalid turn')
    lastId = turn.id
    const status = turn.status === 'pending' ? 'stopped' : turn.status
    if (status === 'complete' && !validText(turn.reply, MAX_REPLY)) throw Error('Invalid reply')
    return { id: turn.id, prompt: turn.prompt, status,
      reply: status === 'complete' ? turn.reply : '',
      error: status === 'failed' ? 'Previous response failed. Retry to continue.' : '' }
  })
}

export function parseHistory(raw) {
  if (typeof raw !== 'string' || raw.length > MAX_STORAGE) throw Error('Invalid history size')
  const data = JSON.parse(raw)
  if (!data || data.version !== 1 || !Array.isArray(data.chats) || !data.chats.length ||
      data.chats.length > MAX_CHATS) throw Error('Invalid history')
  const ids = new Set()
  const chats = data.chats.map(chat => {
    if (!chat || !safeId(chat.id) || ids.has(chat.id) || !validText(chat.title, MAX_TITLE) ||
        typeof chat.pinned !== 'boolean' || typeof chat.renamed !== 'boolean') throw Error('Invalid chat')
    ids.add(chat.id)
    return { id: chat.id, title: chat.title, pinned: chat.pinned, renamed: chat.renamed,
      turns: normalizeTurns(chat.turns) }
  })
  if (!ids.has(data.activeId)) throw Error('Invalid active chat')
  return { chats, activeId: data.activeId }
}

export function searchChats(chats, query) {
  const term = query.trim().toLowerCase()
  return chats.filter(chat => !term || chat.title.toLowerCase().includes(term) ||
    chat.turns.some(turn => turn.prompt.toLowerCase().includes(term) || turn.reply.toLowerCase().includes(term)))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.id - a.id)
}

export function exportChat(chat) {
  return JSON.stringify({ version: 1, scope: 'local-demo', title: chat.title,
    turns: normalizeTurns(chat.turns) }, null, 2) + '\n'
}

export function createHistory(provider, storage) {
  const listeners = new Set()
  const engines = new Map()
  let chats = []
  let activeId = 0
  let nextId = 0
  let persisted = false
  let warning = ''
  let snapshot
  function view(chat) {
    return { ...chat, ...engines.get(chat.id).engine.getSnapshot() }
  }
  function refresh(save = true) {
    const views = chats.map(view)
    if (save && persisted) {
      try {
        const raw = JSON.stringify({ version: 1, activeId, chats: views.map(chat => ({
          id: chat.id, title: chat.title, pinned: chat.pinned, renamed: chat.renamed,
          turns: normalizeTurns(chat.turns),
        })) })
        if (raw.length > MAX_STORAGE) throw Error('Storage limit')
        storage.setItem(STORAGE_KEY, raw)
        warning = ''
      } catch {
        warning = 'Local history could not be saved. Latest changes are in memory only; earlier saved data may remain.'
      }
    }
    snapshot = { chats: views, activeId, persisted, warning }
    for (const listener of listeners) listener()
  }
  function add(chat) {
    const { turns = [], ...meta } = chat
    const engine = createConversation(provider, turns)
    const unsubscribe = engine.subscribe(() => {
      const first = engine.getSnapshot().turns[0]
      if (first && !meta.renamed) meta.title = first.prompt.replace(/\s+/g, ' ').slice(0, MAX_TITLE)
      refresh()
    })
    chats.push(meta)
    engines.set(meta.id, { engine, unsubscribe })
    nextId = Math.max(nextId, meta.id)
    return meta.id
  }
  function blank() {
    return add({ id: ++nextId, title: emptyTitle, pinned: false, renamed: false })
  }
  function stopActive() { engines.get(activeId)?.engine.stop() }
  function remove(id) {
    const item = engines.get(id)
    item.unsubscribe()
    item.engine.stop()
    engines.delete(id)
    chats = chats.filter(chat => chat.id !== id)
  }
  try {
    const raw = storage?.getItem(STORAGE_KEY)
    if (raw != null) {
      const saved = parseHistory(raw)
      saved.chats.forEach(add)
      activeId = saved.activeId
      persisted = true
    }
  } catch {
    warning = 'Local history could not be loaded. Existing storage was left untouched; clear it explicitly to remove it.'
  }
  if (!chats.length) activeId = blank()
  refresh(false)
  return {
    getSnapshot: () => snapshot,
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener) },
    engine: () => engines.get(activeId).engine,
    newChat() {
      if (chats.length >= MAX_CHATS) return false
      stopActive()
      activeId = blank()
      refresh()
      return true
    },
    select(id) {
      if (!engines.has(id)) return false
      if (id !== activeId) { stopActive(); activeId = id; refresh() }
      return true
    },
    rename(id, value) {
      const chat = chats.find(item => item.id === id)
      if (!chat || !validText(value, MAX_TITLE)) return false
      chat.title = value.trim()
      chat.renamed = true
      refresh()
      return true
    },
    pin(id) {
      const chat = chats.find(item => item.id === id)
      if (!chat) return false
      chat.pinned = !chat.pinned
      refresh()
      return true
    },
    delete(id) {
      if (!engines.has(id)) return false
      remove(id)
      if (activeId === id) activeId = chats.at(-1)?.id ?? blank()
      refresh()
      return true
    },
    setPersistence(enabled) {
      if (enabled) { persisted = true; refresh(); return !warning }
      persisted = false
      try {
        if (!storage) throw Error('Storage unavailable')
        storage.removeItem(STORAGE_KEY)
        warning = ''
      } catch {
        warning = 'Local storage could not be cleared. Remove site data using your browser settings.'
      }
      refresh(false)
      return !warning
    },
    clearAll() {
      for (const id of [...engines.keys()]) remove(id)
      activeId = blank()
      persisted = false
      try {
        if (!storage) throw Error('Storage unavailable')
        storage.removeItem(STORAGE_KEY)
        warning = ''
      } catch {
        warning = 'Saved data could not be removed. Clear site data in your browser settings.'
      }
      refresh(false)
    },
  }
}
