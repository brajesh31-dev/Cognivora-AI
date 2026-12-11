# Changelog

Notable changes to the independently written Cognivora AI demonstration are recorded here. Entries describe implemented work; the Unreleased heading does not indicate a published tag.

## Unreleased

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

### Verification and outstanding gates

The Phase 13 checkpoint passed 56 unit tests, ESLint, production build and local Chromium checks. See [testing](docs/TESTING.md) and current CI for exact revision results. Full security scanning, Pages deployment, live-site verification and the final v1.0.0 release remain pending. No live generative AI capability is claimed.
