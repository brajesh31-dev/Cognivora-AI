# Source and security boundaries

The supplied chat archive was inspected locally. Its original interface sends questions to a Gemini endpoint and displays returned text. It contains a hardcoded credential, an import whose casing differs from the component filename, and default template assets. No license declaration is included.

## Credential handling

The original credential is treated as exposed. Revoke or rotate it in Google AI Studio and review usage. It has not been copied, exercised, or committed to this new repository. No environment file, embedded credential, or model endpoint is required by the local demo.

The public implementation uses predefined replies and never transmits questions. A future live integration needs a separately authenticated and rate-limited backend that holds credentials on the server. A static Pages site cannot protect a shared secret. Never use VITE-prefixed variables for private keys.

## Source and branding

The original ZIP remains unchanged and private. The public implementation is independently authored using the same React, Vite and Tailwind stack and general question/answer workflow. It does not contain original template assets or third-party author claims. Brand and maintainer metadata are Cognivora AI and Brajesh Kumar. See LICENSE_SCOPE.md for the MIT boundary.

## Current verification scope

The application files have been added; dependency lock generation, production build, lint, browser testing and security automation are next. Do not claim live Gemini service or a published Pages site before verification.
