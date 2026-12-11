import { useState } from 'react'
import { highlightCode, inlineTokens, parseMarkdown } from '../services/markdown.js'

function Inline({ text }) {
  return inlineTokens(text).map((token, i) => {
    if (token.kind === 'strong') return <strong key={i}>{token.text}</strong>
    if (token.kind === 'em') return <em key={i}>{token.text}</em>
    if (token.kind === 'code') return <code key={i}>{token.text}</code>
    return <span key={i}>{token.text}</span>
  })
}

function CopyButton({ text, label }) {
  const [status, setStatus] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setStatus('Copied.')
    } catch {
      setStatus('Clipboard unavailable. Select and copy the text manually.')
    }
  }
  return <div className="copy-control"><button type="button" onClick={copy}>{label}</button>
    <span role="status">{status}</span></div>
}

function CodeBlock({ block }) {
  return <div className="code-block">
    <div className="code-header"><span>{block.language || 'text'}</span><CopyButton text={block.text} label="Copy code" /></div>
    <pre tabIndex={0} role="region" aria-label={(block.language || 'Text') + ' code example'}><code>{highlightCode(block.text, block.language).map((token, i) =>
      <span key={i} className={'syntax-' + token.kind}>{token.text}</span>)}</code></pre>
  </div>
}

export default function FormattedAnswer({ text }) {
  return <>
    <div className="formatted-answer">
      {parseMarkdown(text).map((block, index) => {
        if (block.kind === 'code') return <CodeBlock key={index} block={block} />
        if (block.kind === 'heading') {
          const Tag = 'h3'
          return <Tag key={index}><Inline text={block.text} /></Tag>
        }
        if (block.kind === 'list') {
          const Tag = block.ordered ? 'ol' : 'ul'
          return <Tag key={index} start={block.start}>{block.entries.map((entry, i) => <li key={i}><Inline text={entry} /></li>)}</Tag>
        }
        if (block.kind === 'table') return <div key={index} className="answer-table" tabIndex={0} role="region" aria-label="Response table">
          <table><thead><tr>{block.headers.map((cell, i) => <th key={i} scope="col"><Inline text={cell} /></th>)}</tr></thead>
            <tbody>{block.rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j}><Inline text={cell} /></td>)}</tr>)}</tbody>
          </table></div>
        return <p key={index}><Inline text={block.text} /></p>
      })}
    </div>
    <CopyButton text={text} label="Copy response" />
  </>
}
