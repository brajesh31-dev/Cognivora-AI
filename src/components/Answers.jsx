import { useState } from 'react'
import FormattedAnswer from './FormattedAnswer.jsx'
import { MAX_PROMPT } from '../services/provider.js'

export default function Answers({ turns, busy, onEdit, onRetry, onRegenerate, onCancelEdit }) {
  const [editing, setEditing] = useState(null)
  const [draft, setDraft] = useState('')
  return (
    <ol className="messages" aria-label="Conversation">
      {turns.map((turn, index) => {
        const latest = index === turns.length - 1
        const canAct = latest && !busy
        return (
          <li className="turn" key={turn.id}>
            <article className="message user">
              <span className="message-role">You</span>
              {editing === turn.id && canAct ? (
                <form className="edit-form" onSubmit={event => {
                  event.preventDefault()
                  if (!draft.trim()) return
                  setEditing(null)
                  onEdit(turn.id, draft)
                }}>
                  <label htmlFor={'edit-' + turn.id}>Edit latest question</label>
                  <textarea id={'edit-' + turn.id} value={draft} maxLength={MAX_PROMPT}
                    onChange={event => setDraft(event.target.value)} rows={3} autoFocus
                    onKeyDown={event => { if (event.key === 'Escape') { event.preventDefault(); setEditing(null); onCancelEdit() } }} />
                  <div className="message-actions">
                    <button type="submit" disabled={!draft.trim()}>Save and resend</button>
                    <button type="button" onClick={() => { setEditing(null); onCancelEdit() }}>Cancel edit</button>
                  </div>
                </form>
              ) : (
                <>
                  <p>{turn.prompt}</p>
                  {canAct && <div className="message-actions"><button type="button" onClick={() => {
                    setDraft(turn.prompt)
                    setEditing(turn.id)
                  }}>Edit latest question</button></div>}
                </>
              )}
            </article>
            <article className="message assistant">
              <h2 className="message-role">Cognivora AI · Demo</h2>
              {turn.status === 'complete' && <FormattedAnswer key={turn.reply} text={turn.reply} />}
              {turn.status === 'pending' && <p className="loading"><span aria-hidden="true" className="loading-dot" />Preparing demo response…</p>}
              {turn.status === 'failed' && <p role="alert">{turn.error}</p>}
              {turn.status === 'stopped' && <p>Response stopped.</p>}
              {canAct && turn.status === 'complete' && <div className="message-actions"><button type="button" onClick={() => {
                setEditing(null)
                onRegenerate(turn.id)
              }}>Regenerate response</button></div>}
              {canAct && ['failed', 'stopped'].includes(turn.status) && <div className="message-actions"><button type="button" onClick={() => {
                setEditing(null)
                onRetry(turn.id)
              }}>Retry response</button></div>}
            </article>
          </li>
        )
      })}
    </ol>
  )
}
