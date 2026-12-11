import { useEffect, useRef, useState } from 'react'
import Answers from './components/Answers.jsx'
import { ask, ProviderError } from './services/provider.js'

export default function App() {
  const [question, setQuestion] = useState('')
  const [messages, setMessages] = useState([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const active = useRef(null)
  const nextId = useRef(0)
  useEffect(() => () => active.current?.abort(), [])

  async function submit(event) {
    event.preventDefault()
    const prompt = question.trim()
    if (!prompt || active.current) return
    const controller = new AbortController()
    active.current = controller
    setBusy(true)
    setError('')
    setQuestion('')
    const id = ++nextId.current
    setMessages(previous => [...previous, { id, role: 'user', text: prompt }])
    try {
      const reply = await ask(prompt, { signal: controller.signal })
      if (!controller.signal.aborted) {
        const answerId = ++nextId.current
        setMessages(previous => [...previous, { id: answerId, role: 'assistant', text: reply }])
      }
    } catch (err) {
      if (!controller.signal.aborted) setError(err instanceof ProviderError ? err.message : 'Unable to display the demo response. Try again.')
    } finally {
      if (active.current === controller) {
        active.current = null
        setBusy(false)
      }
    }
  }

  function clear() {
    active.current?.abort()
    active.current = null
    setBusy(false)
    setMessages([])
    setError('')
    setQuestion('')
  }

  return (
    <div className="workspace">
      <a className="skip" href="#chat">Skip to chat</a>
      <aside className="sidebar">
        <div className="brand"><span className="mark" aria-hidden="true">C</span><strong>Cognivora AI</strong></div>
        <button className="new-chat" onClick={clear}>+ New chat</button>
        <p className="side-note">Local demo workspace<br />No API key required</p>
        <a className="maintainer" href="https://github.com/brajesh31-dev">Brajesh Kumar</a>
      </aside>
      <main id="chat" className="chat">
        <header className="top"><strong>AI workspace</strong><span className="mode">Demo mode</span></header>
        <section className="thread" aria-label="Chat messages">
          {messages.length === 0 && (
            <div className="welcome">
              <span className="eyebrow">YOUR CONVERSATIONAL WORKSPACE</span>
              <h1>What can I help you with?</h1>
              <p>Explore a local question-and-answer demonstration. Replies are illustrative and predefined, not live AI.</p>
              <div className="suggestions">
                {['Explain a concept', 'Write code', 'Plan a project', 'Explore ideas'].map(prompt =>
                  <button key={prompt} onClick={() => setQuestion(prompt)}>{prompt}</button>
                )}
              </div>
            </div>
          )}
          <Answers messages={messages} />
          {busy && <p role="status">Preparing demo response…</p>}
          {error && <p role="alert">{error}</p>}
        </section>
        <form className="composer" onSubmit={submit}>
          <label htmlFor="prompt">Your question</label>
          <textarea id="prompt" value={question} maxLength={4000} rows={3}
            onChange={event => setQuestion(event.target.value)} placeholder="Ask a question…" />
          <div className="composer-actions">
            <span>Predefined local replies</span>
            {busy ? <button type="button" onClick={() => active.current?.abort()}>Stop</button>
              : <button type="submit" disabled={!question.trim()}>Send</button>}
          </div>
        </form>
        <p className="disclaimer">Demo only. No live model or external prompt transmission.</p>
      </main>
    </div>
  )
}
