# Testing and verification

## Verified baseline

The Phase 12 checkpoint at commit 139fbb0eed4c0d0c6e44cf7fae716a6cea4a9ceb passed [workflow 48878929973](https://github.com/brajesh31-dev/Cognivora-AI/actions/runs/48878929973). This is historical evidence; later revisions require their own results.

| Unit suite | Tests | Scope |
| --- | ---: | --- |
| [Provider](../tests/provider.test.js) | 14 | Validation, mock HTTP contract, cancellation, timeout, errors |
| [Conversation](../tests/conversation.test.js) | 12 | Order, editing, retry, stale requests, limits |
| [History](../tests/history.test.js) | 10 | Chat isolation, search, persistence, invalid records, deletion |
| [Markdown](../tests/markdown.test.js) | 10 | Blocks, inline tokens, code fidelity, inert text |
| [Preferences](../tests/preferences.test.js) | 10 | Catalog, filters, validation, opt-in and reset |
| Total | 56 | Deterministic automated tests |

## Reproduce the CI checks

~~~sh
npm ci --no-audit --no-fund
npm ls --all
npm run lint
npm test
npm run build
~~~

Confirm dist/index.html, dist/favicon.svg and dist/assets exist. The CI workflow then provisions Python 3.12 and Playwright 1.65.3 with Chromium.

~~~sh
python -m pip install playwright==1.65.3
python -m playwright install chromium
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
~~~

In a separate terminal, from the repository directory:

~~~sh
python scripts/check_chat.py http://127.0.0.1:4173/
~~~

On a Linux runner without browser system libraries, install Chromium using python -m playwright install --with-deps chromium as the workflow does. Tool installation needs network access, but the application's local demonstration requires no external model calls.

## Browser acceptance matrix

| Check | Viewports |
| --- | --- |
| Full interaction regression | 1440 x 900 and 390 x 844 |
| Layout, landmarks, focus and selected contrast | 1440 x 900, 768 x 1024, 390 x 844, 320 x 568, 667 x 375 |

The full interaction suite checks send, regenerate, stop, retry, edit, history selection, search, rename, pin, JSON download, persistence and reload, formatting, clipboard, inert restored untrusted content, template draft protection, preferences, theme and reset. Its request interceptor rejects unexpected foreign-origin requests during that test. The targeted accessibility suite checks the five viewports and selected computed palette ratios; it is not a complete assistive-technology audit.

## CI semantics

The [workflow](../.github/workflows/ci.yml) triggers for main pushes, pull requests targeting main and manual dispatch. It uses read-only repository permissions and disables persisted checkout credentials. A successful run requires locked install, dependency tree validation, lint, unit tests, production build, artifact checks and the local Chromium script. Each stage must succeed on the final commit.

## Release evidence still required

Full dependency vulnerability analysis, native security scanning, published Pages verification and release artifact review are later gates. Local preview results do not establish a live site. Targeted accessibility checks do not establish comprehensive WCAG compliance. A test count alone is not a security guarantee. See [accessibility](../ACCESSIBILITY.md) and [deployment plan](DEPLOYMENT.md).
