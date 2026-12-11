# Response formatting

The local demo returns fixed illustrative Markdown, not generated code. Assistant replies are rendered as React elements from structured tokens, without raw HTML injection. User messages remain plain text.

## Supported syntax

- ATX headings with one to four hash marks, displayed as subordinate headings.
- Simple bold, italic and single-backtick inline code.
- Flat ordered and unordered lists.
- Triple-backtick code fences with optional short language labels.
- Simple pipe tables with matching column counts and separator rows.
- Paragraphs and line breaks.

This is a deliberately restricted subset, not full CommonMark or GitHub Flavored Markdown. Nested formatting, nested lists, escaped pipes, advanced fences, blockquotes, math, HTML, active links and images are not supported. Unsupported content remains inert text, though simple emphasis tokens may still be recognized within it. Code is never executed. The renderer never constructs URLs or external resource elements from replies. The optional highlighting recognizes common keywords, strings, numbers and comments for JavaScript, TypeScript, JSX, TSX, Python, JSON and shell labels; it is lightweight lexical coloring rather than a language parser. Unknown languages use plain text.

## Clipboard

Copy response writes the original Markdown string to the clipboard; Copy code writes the fenced content, including indentation and internal newlines. Browser clipboard access requires a supported secure context and may be denied. The UI confirms successful writes or asks the user to select and copy manually on failure. No clipboard content is transmitted.

## Verification

The unit suite checks block and inline parsing, malformed input, literal raw HTML and URL syntax, code fidelity and tokenization. The local Chromium regression suite exercises formatted demo replies, clipboard controls and untrusted restored text, with network interception to reject unexpected external requests. Targeted accessibility checks passed at the Phase 12 checkpoint; comprehensive assistive-technology auditing, dependency scanning and live deployment verification remain separate gates. See [testing](TESTING.md).
