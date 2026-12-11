# Cognivora AI documentation

Start with the [project README](../README.md) for a capability overview and quick start. This directory documents the independently written local demonstration, not a deployed live model.

## User guides

| Document | Contents |
| --- | --- |
| [Conversation controls](CONVERSATIONS.md) | Sending, stopping, editing, retrying and regenerating |
| [History management](HISTORY.md) | Search, pin, rename, export, delete and local saving |
| [Formatting](FORMATTING.md) | Markdown subset, code highlighting and clipboard |
| [Personalization](PERSONALIZATION.md) | Prompt catalog, favourites, appearance and preferences |
| [Accessibility](../ACCESSIBILITY.md) | Keyboard, touch, responsive design and verification limitations |
| [Troubleshooting](TROUBLESHOOTING.md) | Common problems and safe reporting |

## Engineering reference

| Document | Contents |
| --- | --- |
| [Architecture](ARCHITECTURE.md) | Component boundaries, state ownership, sequence and trust model |
| [Internal API](INTERNAL_API.md) | JavaScript service contracts, return behavior and errors |
| [Data formats](DATA_FORMATS.md) | Local versioned schemas, export and deletion |
| [Provider architecture](PROVIDERS.md) | Local provider and disabled optional backend contract |
| [Development](DEVELOPMENT.md) | Environment setup, quality loop and maintenance |
| [Testing](TESTING.md) | Test coverage, commands and CI evidence |
| [Deployment](DEPLOYMENT.md) | Planned Pages workflow, live acceptance and rollback |
| [Source and security](SOURCE_AND_SECURITY.md) | Credential handling and source provenance |
| [Security verification](SECURITY_VERIFICATION.md) | Verified CI, native CodeQL and remaining release gates |

## Project assets and rights

See the [branding guide](../assets/branding/README.md), [MIT license](../LICENSE) and [license scope](../LICENSE_SCOPE.md). Private original archives are not public release assets.

## Community and maintenance

See [contributing](../CONTRIBUTING.md), [code of conduct](../CODE_OF_CONDUCT.md), [security policy](../SECURITY.md), [support](../SUPPORT.md), [governance](../GOVERNANCE.md), [changelog](../CHANGELOG.md) and [dependency licensing review](DEPENDENCY_LICENSING.md).

## Verification status

The Phase 13 checkpoint passed 56 unit tests, lint, locked production build and local Chromium regression. Consult the [CI workflow](https://github.com/brajesh31-dev/Cognivora-AI/actions/workflows/ci.yml) for exact-revision results. Security automation is implemented; fresh native alert review, live Pages and publication are separate gates. Documentation is not proof of deployment or complete accessibility conformance.

Maintainer: Brajesh Kumar.
