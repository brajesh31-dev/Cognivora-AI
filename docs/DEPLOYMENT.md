# Deployment and verification

## Current status

The [v1.0.0 release](https://github.com/brajesh31-dev/Cognivora-AI/releases/tag/v1.0.0) and [live Pages demo](https://brajesh31-dev.github.io/Cognivora-AI/) are verified and pinned to `f2ed65b1fd51073397bc3a450d6d5defc87a4e14`. [Pages 48899236404](https://github.com/brajesh31-dev/Cognivora-AI/actions/runs/48899236404) passed stage, deploy and live jobs after [CI](https://github.com/brajesh31-dev/Cognivora-AI/actions/runs/48895411039) and [native CodeQL](https://github.com/brajesh31-dev/Cognivora-AI/actions/runs/48895411185) passed on the same revision. The homepage points to the verified URL.

The live job matched staged hashes and passed desktop/mobile Chromium. Both generated source archive formats were audited against 66 tracked blobs per release evidence. Subsequent documentation-only commits do not alter the published tag or deployed artifact, and do not require redeployment.

## Target

GitHub Pages is the preferred host because the approved demonstration consists entirely of static client assets. No Render server or database is needed. Vite is configured with base './' for a repository subpath. The verified project URL is https://brajesh31-dev.github.io/Cognivora-AI/.

## Build and preflight

1. Check that main contains only cleared, independently written demo source.
2. Use Node.js 22 and npm ci; run dependency review, lint, unit tests and browser regression.
3. Run npm run build. Inspect dist/index.html, favicon and generated assets.
4. Confirm the bundle contains no private archive, environment file, credential or live model endpoint configuration.
5. Confirm relative asset URLs resolve below the intended Pages path.

## Actions-only publishing procedure

1. Select GitHub Actions as the publishing source in repository Settings > Pages. Do not select a branch-based publishing source.
2. Identify the full current main SHA. Confirm successful [CI](../.github/workflows/ci.yml) and native CodeQL runs on that SHA, including JavaScript/TypeScript, Python and Actions. CI must have retained the artifact named staged-demo-SHA.
3. Review the native code-scanning, Dependabot and secret-scanning alert lists; resolve all outstanding findings. Review the source archive audit output and the installed-package distribution notices in the staged artifact. Record exact-revision review evidence. Do not attest to reviews that were not performed.
4. Run [Deploy reviewed static demo](../.github/workflows/pages.yml) manually on main. Provide the full reviewed_sha, ci_run_id and codeql_run_id; check native_security_clear and distribution_reviewed only when both reviews are complete.
5. The workflow verifies run identity, exact main SHA, required job results, artifact hashes, source-package audit and staged browser behavior before uploading only dist. The deploy job rechecks main and uses the github-pages environment and narrowly scoped Pages permissions.
6. The live job downloads the same staged artifact, compares every published file against its SHA-256 digest and runs the full desktop/mobile interaction and responsive browser suite at the actual HTTPS entry point.

The build enforces a production Content Security Policy with connect-src 'none'. The browser test rejects non-static, foreign-origin and non-GET/HEAD requests. The public app always uses local predefined responses. No private supplied archive or credential belongs in dist or the source package.

## Live acceptance

A successful deploy job alone is insufficient: the live job must also pass. The revision manifest build-info.json and SHA-256 hashes must match the staged artifact. Check the local-reply label, asset paths, keyboard controls, history, formatting, preferences and mobile layout. The workflow verifies the exact published HTTPS URL and all static files. Update About/homepage only after verified deployment. Re-run these gates after any new main commit intended for publication.

The source-package audit uses git archive for exact HEAD and verifies every member against the tracked tree and blob bytes, rejects nonregular entries, private files and targeted credential patterns, and records the archive digest. This validates source identity and the defined safety checks, not a complete legal opinion. The original unlicensed archive remains excluded.

## Recovery and release

If the deployment fails, inspect the Pages workflow build/upload/deploy jobs and settings. Correct the smallest defect, then build and verify the new exact main revision. If a live regression occurs, redeploy a known-cleared revision or temporarily disable publishing as appropriate; do not expose the original ZIP or sensitive files as a workaround. Retain tag integrity if a release is already published.

The v1.0.0 release passed the defined gates. Future releases require exact-SHA CI, security checks, verified live Pages, accurate release notes and reviewed assets. A real AI backend is out of scope; static Pages cannot keep model credentials secret. See [provider requirements](PROVIDERS.md) and [source boundaries](SOURCE_AND_SECURITY.md).
