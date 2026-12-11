# Security verification

## Automated checks

The CI workflow runs a tracked-file credential-pattern and private-artifact scan before installing dependencies. It installs the committed lockfile, checks the dependency tree, runs npm audit with a moderate-or-higher failure threshold, runs ESLint and the service tests, and builds the static application. The production artifact must include THIRD_PARTY_NOTICES.txt and pass the same credential-pattern scan plus checks for unexpected model endpoints. Local Chromium regression remains required.

The scanner checks common Google, GitHub, AWS, model credential and private key patterns and rejects common private archive and environment file types. It prints only the affected path and rule name, never matching credential values. This is a targeted current-tree and artifact scan, not full Git history scanning or a substitute for GitHub native secret scanning. npm audit results depend on advisory availability and do not establish that software is free of vulnerabilities.

## Distribution notices

The Vite build includes a notice generator that identifies packages in Rollup JavaScript chunks and explicitly includes Tailwind CSS. It reads installed package license and notice files, includes the root MIT text and fails on missing license text or a package license outside the reviewed permissive allowlist. The generated notice is emitted in dist, not committed as a duplicate source file. Review the exact production artifact and relevant bundled components before release; automated identification is not a comprehensive legal audit.

## Dependency management

The Dependabot configuration declares npm and GitHub Actions ecosystems with automatic version pull requests disabled to respect the single-main maintenance workflow. This does not disable or verify native security updates, alerting or repository security settings. Review dependencies manually and apply compatible changes only after testing.

## Outstanding gates

CodeQL workflow creation encountered an internal connector error and has not been verified as committed or executed. Native CodeQL, Dependabot and secret-scanning alert endpoints could not be accessed through the available repository connection. Do not interpret these limitations as zero open alerts. Complete native scanning and review before release. A passing npm audit and targeted pattern scan cannot substitute for those missing results.

See [CI](../.github/workflows/ci.yml), [credential scanner](../scripts/check_secrets.py), [notice generator](../scripts/bundle-notices.js), [dependency licensing](DEPENDENCY_LICENSING.md) and [security policy](../SECURITY.md).
