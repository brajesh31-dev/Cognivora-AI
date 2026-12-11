import { useState } from 'react'
import { exportChat, MAX_CHATS, MAX_TITLE, searchChats } from '../services/history.js'

function download(chat) {
  const url = URL.createObjectURL(new Blob([exportChat(chat)], { type: 'application/json' }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = 'cognivora-chat-' + chat.id + '.json'
  anchor.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export default function History({ history, snapshot, onSwitch }) {
  const [query, setQuery] = useState('')
  const [renaming, setRenaming] = useState(null)
  const [title, setTitle] = useState('')
  const { chats, activeId, persisted, warning } = snapshot
  const active = chats.find(chat => chat.id === activeId)
  const visible = searchChats(chats, query)
  return (
    <details className="history-panel" open>
      <summary>Conversations ({chats.length}/{MAX_CHATS})</summary>
      <div className="history-body">
        <label htmlFor="history-search">Search conversations</label>
        <input id="history-search" value={query} maxLength={200} onChange={event => setQuery(event.target.value)} placeholder="Search chats…" />
        <ul className="history-list">
          {visible.map(chat => (
            <li key={chat.id}>
              <button type="button" aria-current={chat.id === activeId ? 'true' : undefined}
                onClick={() => { setRenaming(null); onSwitch(() => history.select(chat.id)) }}>
                {chat.pinned ? '★ ' : ''}{chat.title}
              </button>
            </li>
          ))}
        </ul>
        {!visible.length && <p>No matching conversations.</p>}
        {renaming === activeId ? (
          <form className="rename-form" onSubmit={event => {
            event.preventDefault()
            if (history.rename(activeId, title)) setRenaming(null)
          }}>
            <label htmlFor="chat-title">Conversation name</label>
            <input id="chat-title" value={title} maxLength={MAX_TITLE} onChange={event => setTitle(event.target.value)} />
            <button disabled={!title.trim()}>Save name</button>
            <button type="button" onClick={() => setRenaming(null)}>Cancel rename</button>
          </form>
        ) : (
          <div className="history-actions">
            <button type="button" onClick={() => { setRenaming(activeId); setTitle(active.title) }}>Rename chat</button>
            <button type="button" onClick={() => history.pin(activeId)}>{active.pinned ? 'Unpin chat' : 'Pin chat'}</button>
            <button type="button" onClick={() => download(active)}>Export chat</button>
            <button type="button" onClick={() => {
              if (window.confirm('Delete this conversation?')) { setRenaming(null); onSwitch(() => history.delete(activeId)) }
            }}>Delete chat</button>
          </div>
        )}
        <label className="save-choice"><input type="checkbox" checked={persisted}
          onChange={event => history.setPersistence(event.target.checked)} /> Save chats on this device</label>
        <p className="privacy-note">Off by default. Saved chats are unencrypted browser data, not cloud storage. Avoid sensitive information.</p>
        {warning && <p role="alert" className="privacy-note">{warning}</p>}
        <button className="clear-history" type="button" onClick={() => {
          if (window.confirm('Clear all conversations and remove saved history?')) { setRenaming(null); onSwitch(() => { history.clearAll(); return true }) }
        }}>Clear all history</button>
      </div>
    </details>
  )
}
