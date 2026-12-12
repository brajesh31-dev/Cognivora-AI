# Security verification

## Automated checks

The CI workflow runs a tracked-file credential-pattern and private-artifact scan before installing dependencies. It installs the committed lockfile, checks the dependency tree, runs npm audit with a moderate-or-higher failure threshold, runs ESLint and the service tests, and builds the static application. The production artifact must include THIRD_PARTY_NOTICES.txt and pass the same credential-pattern scan plus checks for unexpected model endpoints. Local Chromium regression remains required.

The scanner checks common Google, GitHub, AWS, model credential and private key patterns and rejects common private archive and environment file types. It prints only the affected path and rule name, never matching credential values. This is a targeted current-tree and artifact scan, not full Git history scanning or a substitute for GitHub native secret scanning. npm audit results depend on advisory availability and do not establish that software is free of vulnerabilities.

## Distribution notices

The Vite build includes a notice generator that identifies packages in Rollup JavaScript chunks and explicitly includes Tailwind CSS. It reads installed package license and notice files, includes the root MIT text and fails on missing license text or a package license outside the reviewed permissive allowlist. The generated notice is emitted in dist, not committed as a duplicate source file. Review the exact production artifact and relevant bundled components before release; automated identification is not a comprehensive legal audit.

## Dependency management

The Dependabot configuration declares npm and GitHub Actions ecosystems with automatic version pull requests disabled to respect the single-main maintenance workflow. This does not disable or verify native security updates, alerting or repository security settings. Review dependencies manually and apply compatible changes only after testing.

## Phase 15 verified checkpoint

Reviewed revision: ff98d4d85521007843d77a315be34a0e8949e80b.

| Evidence | Result |
| --- | --- |
| [CI 48884367949](https://github.com/brajesh31-dev/Cognivora-AI/actions/runs/48884367949) | Verified successful; 56 tests, npm audit zero vulnerabilities, 62 tracked files and 5 production files with zero pattern findings, local Chromium full interaction at 1440x900 and 390x844, five responsive/accessibility viewports |
| [Native CodeQL 48885686855](https://github.com/brajesh31-dev/Cognivora-AI/actions/runs/48885686855) | Verified successful JavaScript/TypeScript, Python and Actions analysis on the same revision |
| Native Dependabot alerts | Maintainer reports zero open alerts |
| Native secret scanning | Maintainer reports no findings |
| Distribution notices | React 19.3.1, React DOM 19.3.1, Scheduler 0.28.0 and Tailwind CSS 4.3.5; build passed |

Native default CodeQL setup replaces the previously unsuccessful attempt to create a custom workflow. Native alert endpoints remain unavailable through the current connection; the two alert observations are attributed to the maintainer, not independently retrieved. Successful CodeQL execution does not by itself prove zero open code-scanning alerts.

Phase 15's testing and security automation implementation is complete at this checkpoint. Before deployment and release, inspect the native code-scanning alert list as well as dependency and secret alerts, resolve any outstanding findings and obtain fresh exact-revision CI and CodeQL evidence. No private supplied archive, live model key or external prompt transmission is allowed. A passing scan is not a guarantee of absence of all vulnerabilities.

## Historical deployment hold — native CodeQL alerts #1 and #2

The maintainer verified two open High findings for incomplete URL substring sanitization in scripts/check_secrets.py on the earlier deployment candidate 33527efc592a58feccd7dcd284736bbba08f69fb. That candidate is not eligible for deployment.

The remediation replaces both URL substring expressions with a conservative literal-byte deny scanner. It rejects either exact provider name anywhere in artifact bytes, including deceptive hostnames, userinfo, paths and malformed input; it does not parse or accept URLs. Literal escaped DNS separators, ASCII case-insensitive matching and an additional percent-decoding pass preserve and extend the previous detection coverage. All existing credential and private-file checks are retained. This is a targeted artifact detector, not a complete URL parser or proof that arbitrary obfuscated network code is absent. The production CSP and browser network regression remain independent controls.

Twelve synthetic-fixture regression tests run in CI, including former matches, case variants, misleading URLs, encoded provider names, unrelated static content, existing credential rules, private files and redacted CLI failures. No original credential was accessed. No alert dismissal, suppression, query exclusion or native scanning configuration change is used.

The hold was lifted for v1.0.0. The maintainer and published release record confirm alerts #1 and #2 closed as fixed, zero open Dependabot alerts and no native secret findings. Native alert lists are not independently accessible through the current connection; closure is attributed to the maintainer and release record.

## Verified v1.0.0 release checkpoint

Released revision: `f2ed65b1fd51073397bc3a450d6d5defc87a4e14`.

| Evidence | Result |
| --- | --- |
| [CI 48895411039](https://github.com/brajesh31-dev/Cognivora-AI/actions/runs/48895411039) | Passed; 56 JavaScript and 12 defensive scanner tests, dependency audit, source and staged artifact checks |
| [Native CodeQL 48895411185](https://github.com/brajesh31-dev/Cognivora-AI/actions/runs/48895411185) | Passed JavaScript/TypeScript, Python and Actions |
| Native alert review | Prior findings fixed; no Dependabot or secret findings, per release evidence |
| [Pages 48899236404](https://github.com/brajesh31-dev/Cognivora-AI/actions/runs/48899236404) | Stage, deploy and live jobs passed, including exact live hashes and desktop/mobile Chromium |
| [Release v1.0.0](https://github.com/brajesh31-dev/Cognivora-AI/releases/tag/v1.0.0) | Published December 12, 2026; both generated archives audited against 66 blobs per release evidence |

Release gates are closed for that revision. Future releases require fresh review; successful CodeQL execution alone is not proof of an empty alert list. The local demo, production connection policy, private-source exclusion and licensing boundaries remain unchanged.

See [CI](../.github/workflows/ci.yml), [credential scanner](../scripts/check_secrets.py), [notice generator](../scripts/bundle-notices.js), [dependency licensing](DEPENDENCY_LICENSING.md) and [security policy](../SECURITY.md).
