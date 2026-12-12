# Changelog

Notable changes to the independently written Cognivora AI demonstration are recorded here. Entries describe implemented work; the Unreleased heading does not indicate a published tag.

## Unreleased

- Post-release documentation synchronization only; no application, tag or deployment changes.

## v1.0.0 — 2026-12-12

### Added

- Credential-free React workspace with validated local provider and optional disabled backend adapter contract.
- Bounded conversation engine with cancellation, retry, regeneration and latest-question editing.
- Multiple independent chats, search, pinning, renaming, JSON export and opt-in local history.
- Restricted Markdown rendering, lexical code highlighting and clipboard controls.
- Fifteen prompt templates in five categories, favourites, appearance and chat text-size preferences.
- Responsive mobile tools disclosure, keyboard navigation, live response status and reduced-motion styling.
- Original vector repository branding and comprehensive technical documentation.
- Contribution, support, conduct, security and governance guidance.
- Automated service tests, locked build checks and local Chromium regression.

### Security and privacy

- No embedded model credentials or live model calls in the public demonstration.
- Provider input/output validation, timeout, cancellation, safe error handling and optional adapter response-size bounds.
- Inert response rendering and validation of restored local records.
- Separate memory-first history and preferences with explicit persistence controls.
- Private supplied archive remains outside public distribution; existing third-party terms remain applicable.

### Fixed

- Replaced the two flagged URL-substring checks with conservative artifact detection and added 12 defensive scanner tests. The release record confirms both CodeQL findings closed as fixed.

### Verification and publication

- Published [v1.0.0](https://github.com/brajesh31-dev/Cognivora-AI/releases/tag/v1.0.0) at `f2ed65b1fd51073397bc3a450d6d5defc87a4e14`.
- Exact-revision [CI](https://github.com/brajesh31-dev/Cognivora-AI/actions/runs/48895411039), [CodeQL](https://github.com/brajesh31-dev/Cognivora-AI/actions/runs/48895411185) and [Pages](https://github.com/brajesh31-dev/Cognivora-AI/actions/runs/48899236404) passed. All 68 automated tests passed, including 12 defensive scanner tests.
- Staged and live Chromium tests and asset hashes passed. The release record confirms both source archives audited against 66 Git blobs and no unresolved native security findings.
- [Live static demo](https://brajesh31-dev.github.io/Cognivora-AI/). No live model capability is claimed.
