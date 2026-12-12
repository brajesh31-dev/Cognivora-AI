# Dependency licensing and distribution review

## Scope

The repository MIT license applies to eligible independently written project contributions, not to installed third-party packages, the separately held private supplied archive or any material lacking redistribution permission. This document is a review procedure, not a legal determination or a completed inventory of all license obligations.

## Identify dependencies

Use [package.json](../package.json) for direct dependencies and [package-lock.json](../package-lock.json) for resolved versions. The lockfile may contain license metadata; such metadata is a starting point and may be incomplete. Installed packages can include separate LICENSE, COPYING, NOTICE and documentation files. Development tools and production bundle content have different distribution contexts.

## Review before distribution

1. Install the committed dependency graph using npm ci in a clean environment.
2. Identify packages and assets included in the actual built distributable; do not assume all installed packages are shipped.
3. Inspect applicable license texts and notices for those exact versions, including bundled or vendored components where relevant.
4. Preserve all required copyright, license and attribution notices in distributed artifacts. Record obligations and any unresolved questions.
5. Review license changes when updating a dependency or changing the bundle. Do not remove notices to achieve uniform branding.
6. Block distribution of material with unresolved rights or incompatible obligations until reviewed.

The public repository uses original local vector artwork documented in the [branding guide](../assets/branding/README.md). External badge images in the README are references, not vendored project artwork. The original supplied archive stays private, with its original license status unchanged.

## Current status

The root MIT text and [scope statement](../LICENSE_SCOPE.md) are in place. The v1.0.0 production build generated distribution notices for React 19.3.1, React DOM 19.3.1, Scheduler 0.28.0 and Tailwind CSS 4.3.5. The release record confirms the reviewed static build and both source archive audits. Repeat distribution review for future releases. Do not infer that the dependency tree is entirely MIT or that a vulnerability scan establishes legal compliance. Record actual evidence in release preparation.
