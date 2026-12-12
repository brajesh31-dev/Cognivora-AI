# Repository governance

## Ownership and scope

Brajesh Kumar is the maintainer of the Cognivora AI repository. The repository contains an independently written, credential-free demonstration. This role does not assert authorship of the separately retained supplied archive or ownership of third-party packages. The [MIT license](LICENSE) covers eligible original contributions within the [license scope](LICENSE_SCOPE.md).

## Maintenance model

Main is the single canonical development branch. The maintainer prefers focused direct commits and exact-commit verification, with no unnecessary persistent branches or open pull requests. This policy describes the project workflow, not a claim that native branch protection or rulesets have been configured. Do not delete branches with unique unmerged work. Preserve real commit authorship; automation must not falsely impersonate a person.

Issues provide the record of proposed changes, reproduction evidence and design decisions. The maintainer approves scope, rights, quality and release readiness. Contributions follow [CONTRIBUTING.md]. Unresolved security or redistribution concerns take precedence over publication.

## Acceptance criteria

| Gate | Required evidence |
| --- | --- |
| Source scope | No private archive, exposed key or unauthorized copied material |
| Licensing | Eligible original code under MIT; third-party obligations retained |
| Dependencies | Consistent manifest and lockfile, review of dependency changes |
| Quality | Locked install, lint, unit tests and production build |
| Browser behavior | Passing relevant local Chromium checks |
| Documentation | Accurate commands, limitations and internal references |
| Security | Required scan results and remediation or recorded release blockers |
| Deployment | Exact-revision Pages artifact and live verification when publishing |
| Release | Reviewed tag, notes and distribution assets |

## Release and change records

Use semantic version identifiers for releases. The [v1.0.0 tag](https://github.com/brajesh31-dev/Cognivora-AI/releases/tag/v1.0.0) is published and pinned to `f2ed65b1fd51073397bc3a450d6d5defc87a4e14`. The tagged manifest retains development version 0.1.0; the Git tag is the release identifier. Do not rewrite the tag or retroactively change application files to align metadata. Record notable changes under Unreleased in [CHANGELOG.md](CHANGELOG.md). Publish release notes only after all applicable gates are verified. Do not move an already published tag to disguise a later change. Keep deployment and release metadata consistent.

If a check fails, record the specific failure, fix it and rerun against final main. Do not claim missing native security settings, browser inspections or publication actions succeeded. The maintainer can postpone publication when required evidence is missing.

## Third-party software

The committed dependency lock identifies package versions, not a full legal audit. Before distributing a built bundle, review applicable license texts and notices for included components. Preserve required notices and record relevant obligations; do not blanket-relicense dependencies. See [dependency licensing guidance](docs/DEPENDENCY_LICENSING.md).
