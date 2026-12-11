import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import Answers from './components/Answers.jsx'
import History from './components/History.jsx'
import Personalization from './components/Personalization.jsx'
import { createPreferences } from './services/preferences.js'
import { createHistory, MAX_CHATS } from './services/history.js'
import { ask, MAX_PROMPT } from './services/provider.js'
import { MAX_TURNS } from './services/conversation.js'

export default function App() {
  const [history] = useState(() => {
    let storage
    try { storage = window.localStorage } catch { /* storage unavailable */ }
    return createHistory(ask, storage)
  })
  const [preferences] = useState(() => {
    let storage
    try { storage = window.localStorage } catch { /* storage unavailable */ }
    return createPreferences(storage)
  })
  const settings = useSyncExternalStore(preferences.subscribe, preferences.getSnapshot)
  const snapshot = useSyncExternalStore(history.subscribe, history.getSnapshot)
  const engine = history.engine()
  const { turns, busy } = snapshot.chats.find(chat => chat.id === snapshot.activeId)
  const [question, setQuestion] = useState('')
  const [toolsOpen, setToolsOpen] = useState(true)
  const main = useRef(null)
  const thread = useRef(null)
  const input = useRef(null)
  const follow = useRef(true)
  const full = turns.length >= MAX_TURNS
  const latest = turns.at(-1)
  const announcement = busy ? 'Preparing demo response.' : latest?.status === 'complete' ? 'Demo response ready.' : latest?.status === 'stopped' ? 'Response stopped. Retry is available.' : ''

  useEffect(() => () => { engine.stop() }, [engine])
  useEffect(() => {
    const node = thread.current
    if (node && follow.current) node.scrollTop = node.scrollHeight
  }, [turns, busy, snapshot.activeId])

  function submit(event) {
    event.preventDefault()
    if (!question.trim() || busy || full) return
    follow.current = true
    void engine.submit(question)
    setQuestion('')
    input.current?.focus()
  }

  function switchChat(action) {
    if (!action()) return
    setQuestion('')
    follow.current = true
    input.current?.focus()
  }

  function act(action, ...args) {
    follow.current = true
    void action(...args)
    input.current?.focus()
  }

  return (
    <div className="workspace" data-theme={settings.theme} data-font-size={settings.fontSize}>
      <a className="skip" href="#chat" onClick={event => { event.preventDefault(); main.current?.focus() }}>Skip to chat</a>
      <aside className="sidebar" aria-label="Workspace tools" data-expanded={toolsOpen}>
        <div className="brand"><span className="mark" aria-hidden="true">C</span><strong>Cognivora AI</strong></div>
        <button className="new-chat" disabled={snapshot.chats.length >= MAX_CHATS} onClick={() => switchChat(history.newChat)}>+ New chat</button>
        <button className="sidebar-toggle" type="button" aria-expanded={toolsOpen} aria-controls="workspace-tools"
          onClick={() => setToolsOpen(open => !open)}>{toolsOpen ? 'Hide tools' : 'Show tools'}</button>
        <div id="workspace-tools" className="workspace-tools">
        <History history={history} snapshot={snapshot} onSwitch={switchChat} />
        <Personalization preferences={preferences} snapshot={settings} onPrompt={text => {
          if (question.trim() && !window.confirm("Replace your current draft with this template?")) return
          setQuestion(text); input.current?.focus()
        }} />
        <p className="side-note">Local demo workspace<br />No API key required</p>
        <a className="maintainer" href="https://github.com/brajesh31-dev">Brajesh Kumar</a>
        </div>
      </aside>
      <main ref={main} id="chat" className="chat" tabIndex={-1}>
        <header className="top"><h1>AI workspace</h1><span className="mode">Demo mode</span></header>
        <div className="sr-announcement" role="status" aria-atomic="true">{announcement}</div>
        <section ref={thread} className="thread" aria-label="Chat messages" tabIndex={0}
          onScroll={event => {
            const node = event.currentTarget
            follow.current = node.scrollHeight - node.scrollTop - node.clientHeight < 80
          }}>
          {turns.length === 0 && (
            <div className="welcome">
              <span className="eyebrow">YOUR CONVERSATIONAL WORKSPACE</span>
              <h2>What can I help you with?</h2>
              <p>Explore a local question-and-answer demonstration. Replies are illustrative and predefined, not live AI.</p>
              <div className="suggestions">
                {['Explain a concept', 'Write code', 'Plan a project', 'Explore ideas'].map(prompt =>
                  <button key={prompt} onClick={() => { setQuestion(prompt); input.current?.focus() }}>{prompt}</button>
                )}
              </div>
            </div>
          )}
          <Answers key={snapshot.activeId} turns={turns} busy={busy}
            onEdit={(...args) => act(engine.edit, ...args)}
            onRetry={id => act(engine.retry, id)}
            onRegenerate={id => act(engine.regenerate, id)} onCancelEdit={() => input.current?.focus()} />
        </section>
        <form className="composer" onSubmit={submit}>
          <label htmlFor="prompt">Your question</label>
          <textarea ref={input} id="prompt" aria-describedby="composer-help demo-disclaimer" value={question} maxLength={MAX_PROMPT} rows={3}
            onChange={event => setQuestion(event.target.value)} placeholder="Ask a question…"
            onKeyDown={event => {
              if (event.key === 'Escape' && busy) { event.preventDefault(); engine.stop() }
              if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault()
                event.currentTarget.form.requestSubmit()
              }
            }} />
          <div className="composer-actions">
            <span id="composer-help">Enter to send · Shift+Enter for a new line · Escape to stop · {question.length}/{MAX_PROMPT}</span>
            {busy ? <button type="button" onClick={engine.stop}>Stop</button>
              : <button type="submit" disabled={!question.trim() || full}>Send</button>}
          </div>
          {full && <p role="status">This chat has reached {MAX_TURNS} turns. Start a new chat or delete an existing chat to continue.</p>}
        </form>
        <p className="disclaimer" id="demo-disclaimer">Demo only. Each reply is predefined; no live model, contextual reasoning or external prompt transmission.</p>
      </main>
    </div>
  )
}
