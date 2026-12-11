# Deployment plan

## Current status

The repository currently provides a verified static production build and local Chromium regression. A public GitHub Pages deployment and a published release are not yet verified. The following is a deployment plan, not evidence of a live site.

## Target

GitHub Pages is the preferred host because the approved demonstration consists entirely of static client assets. No Render server or database is needed. Vite is configured with base './' for a repository subpath. The anticipated project URL is https://brajesh31-dev.github.io/Cognivora-AI/; availability must be verified before adding it as a live link in repository metadata.

## Build and preflight

1. Check that main contains only cleared, independently written demo source.
2. Use Node.js 22 and npm ci; run dependency review, lint, unit tests and browser regression.
3. Run npm run build. Inspect dist/index.html, favicon and generated assets.
4. Confirm the bundle contains no private archive, environment file, credential or live model endpoint configuration.
5. Confirm relative asset URLs resolve below the intended Pages path.

## Planned Pages workflow

In repository Settings > Pages, select GitHub Actions as the publishing source. The deployment workflow should build the exact eligible main revision, upload only dist as a Pages artifact and deploy through the github-pages environment. Grant only the required permissions for the deployment job (pages: write and id-token: write); keep ordinary CI read-only. Do not commit generated dist to main or create a separate deployment branch. Workflow configuration, settings and deployment actions belong to Phase 16.

## Live acceptance

After a successful deployment, verify the exact deployed revision and actual HTTPS URL. Check index, favicon and asset loads; send a fictional prompt; test Markdown, stop/retry, history, preference reset and mobile layout. Review console errors, unexpected external requests and the clear demo label. Verify About/homepage points to the real live URL only after those checks.

## Recovery and release

If the deployment fails, inspect the Pages workflow build/upload/deploy jobs and settings. Correct the smallest defect, then build and verify the new exact main revision. If a live regression occurs, redeploy a known-cleared revision or temporarily disable publishing as appropriate; do not expose the original ZIP or sensitive files as a workaround. Retain tag integrity if a release is already published.

The final v1.0.0 release requires passing exact-SHA CI, security checks, verified live Pages, accurate release notes and reviewed assets. A real AI backend is out of scope; static Pages cannot keep model credentials secret. See [provider requirements](PROVIDERS.md) and [source boundaries](SOURCE_AND_SECURITY.md).
