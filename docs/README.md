# Cognivora AI documentation

Start with the [project README](../README.md) for a capability overview and quick start. This directory documents the independently written local demonstration, not a deployed live model.

## User guides

| Document | Contents |
| --- | --- |
| [Conversation controls](CONVERSATIONS.md) | Sending, stopping, editing, retrying and regenerating |
| [History management](HISTORY.md) | Search, pin, rename, export, delete and local saving |
| [Privacy and local data](PRIVACY.md) | Storage, retention, deletion and how to verify the local-only demo |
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
| [Deployment](DEPLOYMENT.md) | Verified Pages workflow, live acceptance and rollback |
| [Source and security](SOURCE_AND_SECURITY.md) | Credential handling and source provenance |
| [Security verification](SECURITY_VERIFICATION.md) | Verified CI, native CodeQL and release security |

## Project assets and rights

See the [branding guide](../assets/branding/README.md), [MIT license](../LICENSE) and [license scope](../LICENSE_SCOPE.md). Private original archives are not public release assets.

## Community and maintenance

See [contributing](../CONTRIBUTING.md), [code of conduct](../CODE_OF_CONDUCT.md), [security policy](../SECURITY.md), [support](../SUPPORT.md), [governance](../GOVERNANCE.md), [changelog](../CHANGELOG.md) and [dependency licensing review](DEPENDENCY_LICENSING.md).

## Verification status

The [v1.0.0 release](https://github.com/brajesh31-dev/Cognivora-AI/releases/tag/v1.0.0) passed 68 combined tests, CI, native CodeQL, source audit and staged/live Pages verification at `f2ed65b1fd51073397bc3a450d6d5defc87a4e14`. See the [completed phase tracker](RELEASE_STATUS.md) and [live demo](https://brajesh31-dev.github.io/Cognivora-AI/). Documentation-only revisions have their own CI results; targeted accessibility checks do not establish comprehensive WCAG conformance.

Maintainer: Brajesh Kumar.
