# Source and security boundaries

The supplied chat archive was inspected locally. Its original interface sends questions to a Gemini endpoint and displays returned text. It contains a hardcoded credential, an import whose casing differs from the component filename, and default template assets. No license declaration is included.

## Credential handling

The original credential is treated as exposed. Revoke or rotate it in Google AI Studio and review usage. It has not been copied, exercised, or committed to this new repository. No environment file, embedded credential, or model endpoint is required by the local demo.

The public implementation uses predefined replies and never transmits questions. A future live integration needs a separately authenticated and rate-limited backend that holds credentials on the server. A static Pages site cannot protect a shared secret. Never use VITE-prefixed variables for private keys.

## Source and branding

The original ZIP remains unchanged and private. The public implementation is independently authored using the same React, Vite and Tailwind stack and general question/answer workflow. It does not contain original template assets or third-party author claims. Brand and maintainer metadata are Cognivora AI and Brajesh Kumar. See [license scope](../LICENSE_SCOPE.md) for the MIT boundary.

## Current verification scope

The npm-generated dependency lockfile is committed; initial Node.js 22 Linux dependency checks, ESLint and the Vite production build passed. The public demo now uses a validated, timeout-bounded provider. The optional same-origin backend adapter is tested using mock responses and is not enabled in the public app. See [provider architecture](PROVIDERS.md). The Phase 12 checkpoint passed local production Chromium regression and targeted responsive/accessibility checks: see [testing evidence](TESTING.md). The v1.0.0 release passed security automation and live Pages verification on `f2ed65b1fd51073397bc3a450d6d5defc87a4e14`. See [security verification](SECURITY_VERIFICATION.md) and [deployment](DEPLOYMENT.md). The published site remains a local demonstration, not a live Gemini service.

## Phase 03 completion gate

The original 16-file ZIP was reopened and passed its archive integrity check. A separate private working copy preserves the source layout and 12 files byte-for-byte. Only the original App.jsx, Answers.jsx, constants.js and README.md were changed: the hardcoded credential and direct API request were replaced with a clearly labeled fixed local reply, the case-sensitive import and reserved React key handling were corrected, and safe usage was documented. The sanitized archive was checked for the exposed credential pattern and original API endpoint; neither is present. The private copy was not uploaded to GitHub. Its original license status is unchanged, and its build has not yet been executed.

The public repository is a separately authored demo, not a claim that the supplied source was republished. The maintainer confirmed revocation or rotation of the original credential and approved continuing with the independently written public implementation, keeping the original source private. Phase 03 is complete within that scope. Credential revocation was confirmed by the maintainer, not independently tested. The right to redistribute the original code remains unestablished; do not incorporate it into this repository.
