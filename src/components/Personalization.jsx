import { useState } from 'react'
import { CATEGORIES, filterPrompts } from '../services/prompts.js'

export default function Personalization({ preferences, snapshot, onPrompt }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [onlyFavorites, setOnlyFavorites] = useState(false)
  const visible = filterPrompts(query, category, snapshot.favorites, onlyFavorites)
  return (
    <>
      <details className="personal-panel">
        <summary>Prompt library</summary>
        <div className="personal-body">
          <label htmlFor="prompt-search">Search prompt templates</label>
          <input id="prompt-search" value={query} maxLength={200} onChange={e => setQuery(e.target.value)} placeholder="Search prompts…" />
          <label htmlFor="prompt-category">Prompt category</label>
          <select id="prompt-category" value={category} onChange={e => setCategory(e.target.value)}>
            {['All', ...CATEGORIES].map(name => <option key={name}>{name}</option>)}
          </select>
          <label className="save-choice"><input type="checkbox" checked={onlyFavorites} onChange={e => setOnlyFavorites(e.target.checked)} /> Favourites only</label>
          <p className="privacy-note" role="status">{visible.length} templates</p>
          <ul className="prompt-list">
            {visible.map(prompt => <li key={prompt.id}>
              <button type="button" className="prompt-use" onClick={() => onPrompt(prompt.text)}>{prompt.title}<small>{prompt.category}</small></button>
              <button type="button" className="favorite" aria-label={'Favourite ' + prompt.title} aria-pressed={snapshot.favorites.includes(prompt.id)}
                onClick={() => preferences.toggleFavorite(prompt.id)}>{snapshot.favorites.includes(prompt.id) ? '★' : '☆'}</button>
            </li>)}
          </ul>
          {!visible.length && <p>No matching templates.</p>}
          <p className="privacy-note">Templates fill the composer; nothing is sent automatically.</p>
        </div>
      </details>
      <details className="personal-panel">
        <summary>Appearance and settings</summary>
        <div className="personal-body">
          <label htmlFor="theme-choice">Appearance</label>
          <select id="theme-choice" value={snapshot.theme} onChange={e => preferences.setTheme(e.target.value)}>
            <option value="dark">Dark</option><option value="light">Light</option><option value="system">System</option>
          </select>
          <label htmlFor="font-choice">Chat text size</label>
          <select id="font-choice" value={snapshot.fontSize} onChange={e => preferences.setFontSize(e.target.value)}>
            <option value="small">Small</option><option value="medium">Medium</option><option value="large">Large</option>
          </select>
          <label className="save-choice"><input type="checkbox" checked={snapshot.persisted} onChange={e => preferences.setPersistence(e.target.checked)} /> Save preferences on this device</label>
          <p className="privacy-note">Off by default. Saves theme, text size and template IDs only, separately from chat history.</p>
          {snapshot.warning && <p className="privacy-note" role="alert">{snapshot.warning}</p>}
          <button type="button" onClick={() => preferences.reset()}>Reset preferences</button>
        </div>
      </details>
    </>
  )
}
