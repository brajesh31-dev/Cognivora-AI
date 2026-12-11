// Deliberately restricted Markdown subset. Produces data, never HTML or URLs.
const fence = /^ {0,3}\x60{3,}([a-zA-Z0-9_+-]{0,24})\s*$/
const heading = /^(#{1,4})\s+(.+)$/
const item = /^\s*(?:(-|\*|\+)|(\d{1,6})\.)\s+(.+)$/
const cells = line => line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(cell => cell.trim())
const separator = line => Boolean(line && line.includes('|') && cells(line).every(cell => /^:?-{3,}:?$/.test(cell)))
const tableStart = (lines, i) => lines[i].includes('|') && separator(lines[i + 1]) && cells(lines[i]).length === cells(lines[i + 1]).length

export function inlineTokens(text) {
  const pattern = /\x60([^\x60\n]+)\x60|\*\*([^*\n]+)\*\*|\*([^*\n]+)\*/g
  const result = []
  let end = 0
  for (const match of text.matchAll(pattern)) {
    if (match.index > end) result.push({ kind: 'text', text: text.slice(end, match.index) })
    result.push({ kind: match[1] !== undefined ? 'code' : match[2] !== undefined ? 'strong' : 'em', text: match[1] ?? match[2] ?? match[3] })
    end = match.index + match[0].length
  }
  if (end < text.length) result.push({ kind: 'text', text: text.slice(end) })
  return result
}

export function parseMarkdown(value) {
  const lines = String(value).replace(/\r\n?/g, '\n').split('\n')
  const blocks = []
  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    if (!line.trim()) { i++; continue }
    const opening = line.match(fence)
    if (opening) {
      const code = []
      i++
      while (i < lines.length && !/^ {0,3}\x60{3,}\s*$/.test(lines[i])) code.push(lines[i++])
      if (i < lines.length) i++
      blocks.push({ kind: 'code', language: opening[1].toLowerCase(), text: code.join('\n') })
      continue
    }
    const h = line.match(heading)
    if (h) { blocks.push({ kind: 'heading', level: h[1].length, text: h[2] }); i++; continue }
    if (tableStart(lines, i)) {
      const headers = cells(line)
      const rows = []
      i += 2
      while (i < lines.length && lines[i].includes('|') && lines[i].trim() && cells(lines[i]).length === headers.length) {
        rows.push(cells(lines[i++]))
      }
      blocks.push({ kind: 'table', headers, rows })
      continue
    }
    const entry = line.match(item)
    if (entry) {
      const ordered = Boolean(entry[2])
      const entries = [entry[3]]
      i++
      while (i < lines.length) {
        const next = lines[i].match(item)
        if (!next || Boolean(next[2]) !== ordered) break
        entries.push(next[3]); i++
      }
      blocks.push({ kind: 'list', ordered, start: ordered ? Number(entry[2]) : undefined, entries })
      continue
    }
    const paragraph = [line]
    i++
    while (i < lines.length && lines[i].trim() && !fence.test(lines[i]) &&
           !heading.test(lines[i]) && !item.test(lines[i]) && !tableStart(lines, i)) paragraph.push(lines[i++])
    blocks.push({ kind: 'paragraph', text: paragraph.join('\n') })
  }
  return blocks
}

// Lightweight lexical coloring for selected languages, not a compiler.
const supported = new Set(['js', 'javascript', 'ts', 'typescript', 'jsx', 'tsx', 'py', 'python', 'json', 'sh', 'bash'])
const keywords = new Set('const let var function return if else for while class new async await import export from try catch throw true false null undefined def print in None True False elif with as pass break continue yield'.split(' '))
export function highlightCode(text, language) {
  if (!supported.has(language)) return [{ kind: 'plain', text }]
  const pattern = /(?:\/\/|#)[^\n]*|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\b\d+(?:\.\d+)?\b|\b[A-Za-z_$][\w$]*\b/g
  const tokens = []
  let end = 0
  for (const match of text.matchAll(pattern)) {
    if (match.index > end) tokens.push({ kind: 'plain', text: text.slice(end, match.index) })
    const word = match[0]
    const kind = word.startsWith('//') || word.startsWith('#') ? 'comment' :
      word.startsWith('"') || word.startsWith("'") ? 'string' :
      /^\d/.test(word) ? 'number' : keywords.has(word) ? 'keyword' : 'plain'
    tokens.push({ kind, text: word })
    end = match.index + word.length
  }
  if (end < text.length) tokens.push({ kind: 'plain', text: text.slice(end) })
  return tokens
}
