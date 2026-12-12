# Security policy

## Supported scope

Cognivora AI currently maintains the independently written, credential-free local demonstration on main. The stable [v1.0.0 release](https://github.com/brajesh31-dev/Cognivora-AI/releases/tag/v1.0.0) was published on December 12, 2026. Earlier private supplied archives are not supported public releases. The optional same-origin backend adapter is an unenabled integration contract, not a deployed service.

| Area | Current policy |
| --- | --- |
| Main branch local demonstration | Maintained and eligible for reports |
| Published release versions | v1.0.0, eligible for reports |
| Live model services or external accounts | Outside the current demonstration |
| Private original archive | Excluded from public redistribution |

## Report a vulnerability

Use GitHub's private vulnerability reporting option on the repository Security tab if it is available. Otherwise contact the maintainer through an available private contact channel on the [maintainer profile](https://github.com/brajesh31-dev). Private vulnerability reporting settings have not been independently verified. If no private channel is available, raise only a non-sensitive request for a private reporting route, without exploit details.

Provide the affected commit or version, component, impact, minimal fictional reproduction, expected behavior and suggested mitigation if known. Do not include credentials, private archives, actual conversation records, personal information or live-service access details. Do not test third-party systems or accounts without authorization.

## Handling reports

The maintainer will review scope and reproducibility, investigate using local fixtures or mocks, assess impact, implement a correction, add regression coverage and verify the affected exact revision. Coordinate disclosure before publishing technical details. No fixed response-time SLA is promised.

## Data and credential boundaries

The public application never requires a model key. History and preference storage are separate and opt-in. Browser storage is unencrypted; exports are local downloads and may contain entered text. Never use this demo for confidential conversations. Keep credentials server-side in any future separately reviewed integration, never in browser code or VITE-prefixed environment variables.

If a credential is exposed, revoke or rotate it with its provider and review usage; removing a file does not revoke a credential. Do not reproduce exposed keys in reports or commits. For the current source boundary see [source and security](docs/SOURCE_AND_SECURITY.md).

## Verification and releases

The current CI verifies locked install, lint, unit tests, production build and local Chromium regression. Dependency vulnerability scanning and targeted source/bundle checks are integrated into CI. Native CodeQL and the maintainer's alert observations are recorded in [security verification](docs/SECURITY_VERIFICATION.md). The v1.0.0 release passed exact-SHA CI, native CodeQL and live deployment checks. The maintainer and release record confirm both prior findings fixed and no Dependabot or secret findings. Fresh checks remain mandatory for future releases. A passing test suite is not a guarantee of absence of vulnerabilities. Release only cleared code and artifacts after the [governance](GOVERNANCE.md) acceptance criteria are met.
