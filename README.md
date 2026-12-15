<p align="center">
  <img src="assets/branding/banner.svg" alt="Cognivora AI — local conversational workspace, maintained by Brajesh Kumar" width="100%" />
</p>

<h1 align="center">Cognivora AI</h1>
<p align="center"><strong>A privacy-conscious, credential-free conversational workspace demonstration.</strong></p>
<p align="center">
  <a href="https://github.com/brajesh31-dev/Cognivora-AI/actions/workflows/ci.yml"><img src="https://github.com/brajesh31-dev/Cognivora-AI/actions/workflows/ci.yml/badge.svg?branch=main" alt="Build and lint CI status" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-6eaa78?style=flat-square" alt="MIT license" /></a>
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&amp;logo=react&amp;logoColor=20232a" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite-7-9070ff?style=flat-square&amp;logo=vite&amp;logoColor=white" alt="Vite 7" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-38BDF8?style=flat-square&amp;logo=tailwindcss&amp;logoColor=white" alt="Tailwind CSS 4" />
</p>
> **Local demonstration only.** Responses are predefined illustrations, not live generative AI. No Gemini credential, live backend, model invocation or cloud synchronization is required. [💬 Open the live demo](https://brajesh31-dev.github.io/Cognivora-AI/) · [Download v1.0.0](https://github.com/brajesh31-dev/Cognivora-AI/releases/tag/v1.0.0).

## Contents

- [Overview](#overview)
- [Capabilities](#capabilities)
  - [Conversation experience](#conversation-experience)
  - [Organize your workspace](#organize-your-workspace)
  - [Developer-oriented responses](#developer-oriented-responses)
  - [Prompt library](#prompt-library)
  - [Presentation and accessibility](#presentation-and-accessibility)
- [Quick start](#quick-start)
- [Try a local conversation and export it](docs/LOCAL_WORKSPACE_WALKTHROUGH.md)
- [Architecture](#architecture)
- [Privacy and storage](docs/PRIVACY.md)
- [Verification](#verification)
- [Documentation](#documentation)

## Overview

Cognivora AI explores how a conversational application can organize messages, developer-oriented responses, templates and preferences in a coherent browser workspace. Its independently written React interface retains the general question-and-answer purpose of the supplied project while removing the need for client-side model credentials.

The project separates interface state, request execution, local history, response formatting and preferences. That separation enables targeted testing without a live model or a network service. The public implementation is intentionally a deterministic demonstration.

| Workspace at a glance | Current scope |
| --- | --- |
| Conversation library | Up to 20 independent chats, 100 turns per chat |
| Prompt library | 15 templates across five categories |
| Appearance | Dark, light and system; three chat text sizes |
| Automated unit tests | 56 JavaScript tests across five suites, plus 12 defensive scanner tests |
| Browser coverage | Two full interaction viewports and five targeted layout/accessibility viewports |
| Runtime | React, Vite, Tailwind CSS; static frontend |
| Persistence | Explicit opt-in, separate history and preferences records |
| Maintainer | [Brajesh Kumar](https://github.com/brajesh31-dev) |

## Capabilities

![Illustrated overview of six implemented capabilities: chat, history, templates, formatting, appearance and privacy](assets/branding/features.svg)

*Feature illustration, not a browser screenshot.*

### Conversation experience

- Send a prompt, stop an active response, retry a failed or stopped turn, and regenerate a completed latest response.
- Edit and resend the latest question while retaining earlier turns.
- Switch between independent conversations; switching cancels active generation.
- Request identity and abort handling prevent stale results from contaminating a newer thread.
- New chat retains the prior conversation in the in-memory library.

### Organize your workspace

Search conversation titles, prompts and replies; pin frequently used chats, rename them and export individual threads as versioned JSON. Delete individual conversations or clear the entire history with confirmation. Saving locally is optional and disabled by default.

### Developer-oriented responses

The restricted Markdown renderer supports simple headings, emphasis, inline code, fenced code, lists and tables. Lightweight lexical highlighting is available for JavaScript, TypeScript, JSX, TSX, Python, JSON and shell labels. Copy code or copy the original response Markdown using browser clipboard controls. Unknown languages remain plain text. No response code is executed.

### Prompt library

| Category | Templates |
| --- | --- |
| Coding | Build a small example, Debug a function, Review code |
| Learning | Understand a concept, Study plan, Practice quiz |
| Writing | Article outline, Professional email, Improve a draft |
| Productivity | Project roadmap, Weekly priorities, Meeting agenda |
| Creativity | Brainstorm ideas, Story starter, Design exploration |

Search by title, category or template text; filter favourites. A selected template fills the composer without submitting it. Replacing a nonempty draft requires confirmation.

### Presentation and accessibility

Dark, light and system appearance, adjustable chat typography, reduced motion and forced-colour styling are supported. A collapsible tools panel helps mobile users. Keyboard focus indicators, a skip link, labelled controls and scroll regions, response status announcements and selected palette-contrast checks form the current accessibility baseline. See [Accessibility](ACCESSIBILITY.md) for tested scope and remaining limitations.

## Quick start

### Prerequisites

Node.js 22 (at least 22.12), npm and Git. The package engine also permits Node.js 20.19+ within major 20. The verified CI configuration uses Node.js 22 on Ubuntu.

```bash
git clone https://github.com/brajesh31-dev/Cognivora-AI.git
cd Cognivora-AI
npm ci
npm run dev
```

Open the local address reported by Vite. No environment file or API key is required.

| Command | Purpose |
| --- | --- |
| `npm ci` | Install dependencies from the committed lockfile |
| `npm run dev` | Start the development server |
| `npm test` | Run the Node.js test suites |
| `npm run lint` | Run ESLint |
| `npm run build` | Generate the production build in dist/ |
| `npm run preview` | Preview the production build locally |

### Suggested walkthrough

1. Select Write code and send the prompt to explore formatted fixed responses.
2. Copy the example code, edit the latest question and regenerate the reply.
3. Create another chat, then return to the first through the conversation list.
4. Rename or pin a chat and export it as JSON.
5. Explore the prompt library and change appearance or chat text size.
6. Enable local saving only if desired. Reload to verify restoration; clear history and reset preferences separately.

## Architecture

```mermaid
flowchart TD
    U[React workspace] --> H[History manager]
    H --> C[Conversation engine]
    C --> P[Validated provider controller]
    P --> D[Local predefined replies]
    D --> P
    P --> C
    C --> F[Structured response renderer]
    U --> L[Prompt catalog]
    U --> S[Preferences manager]
    H -. Explicit opt-in .-> B[Browser localStorage]
    S -. Separate opt-in .-> B
    P -. Optional adapter not enabled .-> A[Same-origin backend contract]
```

The optional backend adapter is a tested client-side contract, not a deployed service. The public demo always uses the local provider. A future live integration requires independently reviewed authentication, authorization, rate limits, HTTPS, privacy controls and server-held model credentials.

| Module | Responsibility |
| --- | --- |
| `src/App.jsx` | Application composition, controls and keyboard/scroll behavior |
| `src/services/conversation.js` | Turn lifecycle, cancellation, retry and editing |
| `src/services/history.js` | Multiple conversations, validation and optional persistence |
| `src/services/provider.js` | Request bounds, timeouts, safe errors and optional backend contract |
| `src/services/demoProvider.js` | Local deterministic response examples |
| `src/services/markdown.js` | Restricted Markdown tokenization and lexical highlighting |
| `src/services/prompts.js` | Fixed template catalog and search |
| `src/services/preferences.js` | Appearance, text size and favourite IDs |
| `src/components/` | Conversation, history, formatting and personalization views |

## Technology stack

| Layer | Technology | Purpose |
| --- | --- | --- |
| UI | React 19.3.1 | Component-driven workspace |
| Build | Vite 7.3.8 | Development and static production bundle |
| Styles | Tailwind CSS 4.3.5 + CSS | Theme tokens and responsive presentation |
| Quality | ESLint 9.39.5 | Static analysis |
| Unit testing | Node.js test runner | Deterministic service contracts |
| Browser testing | Playwright + Chromium | Production interaction regression |
| Automation | GitHub Actions | Locked build, lint, test and browser gates |

Versions above reflect the committed dependency lock, not claims about the newest available versions.

## Repository structure

```text
Cognivora-AI/
├── .github/workflows/ci.yml
├── assets/branding/
│   ├── banner.svg
│   ├── features.svg
│   └── README.md
├── docs/                 # User guides and engineering reference
│   ├── README.md         # Documentation index
│   ├── ARCHITECTURE.md
│   ├── INTERNAL_API.md
│   ├── DATA_FORMATS.md
│   ├── DEVELOPMENT.md
│   ├── TESTING.md
│   ├── DEPLOYMENT.md
│   ├── TROUBLESHOOTING.md
│   └── ...
├── public/favicon.svg
├── scripts/check_chat.py
├── src/
│   ├── components/
│   ├── services/
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── tests/
├── ACCESSIBILITY.md
├── LICENSE
├── LICENSE_SCOPE.md
├── package.json
├── package-lock.json
└── vite.config.js
```

## Keyboard controls

| Action | Shortcut |
| --- | --- |
| Navigate controls | Tab / Shift+Tab |
| Send from composer | Enter |
| Insert newline | Shift+Enter |
| Stop from composer | Escape |
| Cancel latest-question edit | Escape |
| Skip to main content | Tab to Skip to chat, then Enter |

## Privacy and security boundaries

The public demo does not call a model endpoint or send prompts to external services. Chats are kept in memory by default. Browser storage is unencrypted and origin-local; avoid confidential text and do not share exported conversations unintentionally.

| Control | Boundary |
| --- | --- |
| Request validation | 4,000-character maximum prompt |
| Reply validation | 16,000-character maximum reply |
| Request timeout | 15 seconds by default |
| Optional backend response | 100,000-byte maximum body |
| Rendering | React text and structured elements; no raw HTML insertion |
| Chat storage | Opt-in, up to 1,000,000 string characters |
| Preference storage | Independent opt-in; theme, size and known template IDs only |
| External requests | No model calls in the shipped demo |

The original archive remains private. Its exposed credential was removed from a private working copy; revocation or rotation was confirmed by the maintainer, not independently tested. See [source and security boundaries](docs/SOURCE_AND_SECURITY.md) and [license scope](LICENSE_SCOPE.md). Dependency audit, current-tree and artifact credential-pattern checks and native CodeQL have been verified at the Phase 15 checkpoint. See [security verification](docs/SECURITY_VERIFICATION.md). At v1.0.0, both prior native CodeQL findings were reported closed as fixed; Dependabot and native secret scanning showed no findings. Fresh review is required for future releases.

## Verification

The [v1.0.0 release](https://github.com/brajesh31-dev/Cognivora-AI/releases/tag/v1.0.0) was published December 12, 2026 at commit `f2ed65b1fd51073397bc3a450d6d5defc87a4e14`. [CI](https://github.com/brajesh31-dev/Cognivora-AI/actions/runs/48895411039), [native CodeQL](https://github.com/brajesh31-dev/Cognivora-AI/actions/runs/48895411185) and [Pages deployment](https://github.com/brajesh31-dev/Cognivora-AI/actions/runs/48899236404) all passed on that revision. Both generated source archive formats were audited against the 66 tracked blobs, as recorded in the release evidence.

| Unit suite | Tests at release |
| --- | ---: |
| Provider | 14 |
| Conversation engine | 12 |
| History | 10 |
| Markdown | 10 |
| Preferences | 10 |
| JavaScript total | 56 |
| Defensive scanner (Python) | 12 |
| Combined total | 68 |

Full interaction checks cover 1440 × 900 and 390 × 844. Targeted responsive and accessibility checks also exercise 768 × 1024, 320 × 568 and 667 × 375. The staged and live production-build checks passed at the actual Pages entry path, including live asset hash matching. These targeted checks are not comprehensive WCAG certification.

The release tag and deployed artifact remain pinned to the release revision; later documentation-only changes on main do not redeploy or change the tag. For the current revision, see the [CI workflow](https://github.com/brajesh31-dev/Cognivora-AI/actions/workflows/ci.yml). Earlier checkpoint evidence is not a substitute for exact-revision verification.

## Documentation

Browse the [complete documentation index](docs/README.md).

| Guide | Focus |
| --- | --- |
| [Architecture](docs/ARCHITECTURE.md) | Components, sequence and state ownership |
| [Internal API](docs/INTERNAL_API.md) | Service contracts and error handling |
| [Data formats](docs/DATA_FORMATS.md) | Versioned local storage and export |
| [Development](docs/DEVELOPMENT.md) | Setup and maintenance |
| [Testing](docs/TESTING.md) | Reproduction and verification evidence |
| [Deployment](docs/DEPLOYMENT.md) | Verified static hosting and future release acceptance |
| [Troubleshooting](docs/TROUBLESHOOTING.md) | Operational FAQ |
| [Conversation engine](docs/CONVERSATIONS.md) | State transitions and controls |
| [History](docs/HISTORY.md) | Local storage, export and deletion |
| [Provider architecture](docs/PROVIDERS.md) | Request contract and security boundaries |
| [Formatting](docs/FORMATTING.md) | Supported Markdown and clipboard limitations |
| [Personalization](docs/PERSONALIZATION.md) | Templates, themes and preferences |
| [Source and security](docs/SOURCE_AND_SECURITY.md) | Original-source preservation and credential handling |
| [Accessibility](ACCESSIBILITY.md) | Interaction, responsive checks and limitations |
| [Brand assets](assets/branding/README.md) | Local artwork and visual identity |
| [License scope](LICENSE_SCOPE.md) | Rights and distribution boundary |

## Troubleshooting

| Problem | Suggested check |
| --- | --- |
| Dependency install fails | Check the Node.js engine and use npm ci with the committed lockfile. |
| Replies seem repetitive | Expected: the provider returns predefined demo responses. |
| Clipboard copy fails | Use a supported secure context or select and copy the text manually. |
| Chats disappear after reload | History is memory-only unless saving is enabled. |
| Browser storage is full | Export relevant conversations, delete unused ones or disable persistence. |
| Reset appearance does not clear chats | Preferences and history are independent. Use the separate history controls. |

## Roadmap

All 18 development and release phases are complete for the credential-free v1.0.0 demonstration. See the [completed phase tracker](docs/RELEASE_STATUS.md). Future changes follow the documented verification and publication gates. Live generative AI is outside the approved public demonstration scope.

## Community and maintenance

| Policy | Purpose |
| --- | --- |
| [Contributing](CONTRIBUTING.md) | Development and contribution standards |
| [Code of conduct](CODE_OF_CONDUCT.md) | Respectful participation |
| [Security](SECURITY.md) | Responsible vulnerability reporting |
| [Support](SUPPORT.md) | Safe troubleshooting and help |
| [Governance](GOVERNANCE.md) | Single-main workflow and release gates |
| [Changelog](CHANGELOG.md) | Versioned release and development record |
| [Dependency licensing](docs/DEPENDENCY_LICENSING.md) | Distribution review and notices |

## Maintainer and license

**Brajesh Kumar** — [GitHub](https://github.com/brajesh31-dev) · [Portfolio](https://brajesh31.com)

Eligible original repository code and documentation are distributed under the [MIT License](LICENSE), copyright 2026 Brajesh Kumar. The private supplied archive is not redistributed or relicensed here; third-party dependencies retain their original terms. See [LICENSE_SCOPE.md](LICENSE_SCOPE.md).

<p align="center"><strong>Cognivora AI</strong> · A local conversational workspace · Maintained by Brajesh Kumar</p>
