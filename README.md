# Cognivora AI

**A credential-free conversational AI workspace demonstration.**

Maintained by [Brajesh Kumar](https://github.com/brajesh31-dev) · [Portfolio](https://brajesh31.com)

## Overview

Cognivora AI is a React, Vite and Tailwind CSS chat interface inspired by the question-and-answer workflow of the supplied AI chat project. This initial public implementation is independently written. It demonstrates a question composer, an answer display and an asynchronous local demo provider without sending prompts to external services.

**Demo mode is not live generative AI.** The initial provider returns predefined illustrative responses. A real model integration would require a separately configured, authenticated server-side service. Never put a model API credential in frontend JavaScript, a Vite environment variable, or a Pages artifact.

## Getting started

Use Node.js 22 (at least 22.12) and npm.

```sh
npm ci
npm run dev
npm run build
npm run lint
npm test
```

The npm-generated lockfile is committed. The initial Node.js 22 Linux verification passed dependency installation, dependency-tree validation, ESLint and the production build. [Build and lint workflow](https://github.com/brajesh31-dev/Cognivora-AI/actions/workflows/ci.yml) verifies subsequent revisions. Deployment is not yet claimed.

## Structure

- src/App.jsx: chat workspace and keyboard/scroll controls.
- src/services/history.js: multi-chat library, validation and optional local storage.
- src/services/conversation.js: in-memory multi-turn state, cancellation, retry, editing and regeneration.
- src/components/Answers.jsx: conversation rendering and message actions.
- src/components/FormattedAnswer.jsx: safe formatted replies and copy tools.
- src/services/markdown.js: restricted Markdown parsing and lexical highlighting.
- src/services/demoProvider.js: deterministic local demonstration provider.
- src/services/provider.js: validation, timeout, cancellation and optional same-origin backend contract.
- tests/: provider, conversation, history and Markdown regression tests.
- [Provider architecture](docs/PROVIDERS.md): integration requirements and public-demo constraints.
- src/index.css: interface styles.
- docs/SOURCE_AND_SECURITY.md: source and credential boundary.

## License

New eligible repository code and documentation are licensed under [MIT](LICENSE), copyright Brajesh Kumar. See [license scope](LICENSE_SCOPE.md). The supplied archive is retained separately; no ownership of third-party source or assets is claimed.

## Conversation controls

Enter submits; Shift+Enter inserts a newline; Escape in the composer stops an active reply. The latest question can be edited and resent, and its answer regenerated or retried after stopping or failure. Each thread holds up to 100 turns in memory; earlier turns are preserved but cannot be edited. Regeneration uses the same deterministic demo provider, so an identical answer is expected. Manage up to 20 independent chats, search their text, rename and pin them, export individual conversations as JSON, and delete or clear them. Local persistence is off by default; enable Save chats on this device only if you want unencrypted browser storage. See [conversation behavior](docs/CONVERSATIONS.md) and [local history](docs/HISTORY.md).

## Formatted responses

Assistant replies support headings, simple emphasis, inline code, fenced code, flat lists and tables. Copy response copies the original Markdown; Copy code copies the exact fenced content. Selected languages receive lightweight lexical highlighting. Raw HTML, Markdown links and image syntax are inert text. No answer content is executed or fetched. See [formatting scope and limitations](docs/FORMATTING.md).

## Prompt library and personalization

Choose from 15 templates across coding, learning, writing, productivity and creativity. Search, filter and favourite templates; selecting a template fills the composer without sending it. Dark, light and system appearance and three chat text sizes are available. Settings are memory-only by default, with independent opt-in local persistence and reset. See [personalization](docs/PERSONALIZATION.md).

## Accessibility and responsive layout

The workspace includes a keyboard skip link, labelled controls and scroll regions, response announcements, mobile tools disclosure, adjustable themes and text sizes, reduced-motion support, and visible focus styling. See [Accessibility](ACCESSIBILITY.md) for the verification scope and known limitations.
