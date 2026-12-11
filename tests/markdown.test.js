import test from 'node:test'
import assert from 'node:assert/strict'
import { parseMarkdown, inlineTokens, highlightCode } from '../src/services/markdown.js'

const ticks = '\x60\x60\x60'
test('headings and paragraphs preserve text and line breaks', () => {
  assert.deepEqual(parseMarkdown('# Title\r\n\r\none\r\ntwo'), [
    { kind: 'heading', level: 1, text: 'Title' },
    { kind: 'paragraph', text: 'one\ntwo' },
  ])
})
test('inline emphasis and code are data tokens', () => {
  assert.deepEqual(inlineTokens('**bold** *italic* \x60x\x60').filter(t => t.kind !== 'text'), [
    { kind: 'strong', text: 'bold' }, { kind: 'em', text: 'italic' }, { kind: 'code', text: 'x' },
  ])
})
test('fenced blocks retain source whitespace and language', () => {
  const [block] = parseMarkdown(ticks + 'JS\n  const x = 1;\n' + ticks)
  assert.deepEqual(block, { kind: 'code', language: 'js', text: '  const x = 1;' })
})
test('unclosed code fences remain inert code', () => {
  assert.equal(parseMarkdown(ticks + '\n<img onerror=alert(1)>')[0].text, '<img onerror=alert(1)>')
})
test('ordered and unordered lists preserve sequence', () => {
  const blocks = parseMarkdown('- a\n- b\n\n3. x\n4. y')
  assert.deepEqual(blocks[0].entries, ['a', 'b'])
  assert.equal(blocks[1].ordered, true)
  assert.equal(blocks[1].start, 3)
})
test('tables recognize headers and aligned separator syntax', () => {
  assert.deepEqual(parseMarkdown('| A | B |\n| :--- | ---: |\n| 1 | 2 |')[0], {
    kind: 'table', headers: ['A', 'B'], rows: [['1', '2']],
  })
})
test('malformed table falls back to text', () => {
  assert.equal(parseMarkdown('A | B\n--- | bad')[0].kind, 'paragraph')
})
test('raw HTML links and remote images remain literal text', () => {
  const text = '<script>alert(1)</script> ![x](https://example.invalid/a) [x](javascript:alert(1))'
  assert.deepEqual(parseMarkdown(text), [{ kind: 'paragraph', text }])
  assert.deepEqual(inlineTokens(text), [{ kind: 'text', text }])
})
test('highlighting preserves every character and identifies token types', () => {
  const code = 'const x = "hello"; // comment\nreturn 42'
  const tokens = highlightCode(code, 'js')
  assert.equal(tokens.map(t => t.text).join(''), code)
  for (const kind of ['keyword', 'string', 'comment', 'number']) assert.ok(tokens.some(t => t.kind === kind))
})
test('unknown language uses plain text without alteration', () => {
  assert.deepEqual(highlightCode('<svg onload=alert(1)>', 'html'), [{ kind: 'plain', text: '<svg onload=alert(1)>' }])
})
