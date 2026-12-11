# Contributing to Cognivora AI

Thank you for helping improve the local conversational workspace maintained by Brajesh Kumar. This repository is an independently written demonstration, not a hosted generative model. Read the [project README](README.md), [license scope](LICENSE_SCOPE.md) and [development guide](docs/DEVELOPMENT.md) before proposing changes.

## Propose a change

Open an issue describing the problem, expected behavior, scope and acceptance criteria. Use fictional prompts and small reproducible examples. Never attach private archives, access tokens, real conversations or browser storage dumps. Security vulnerabilities require the separate [security reporting process](SECURITY.md).

The maintainer manages this project on one canonical branch, main. For routine maintainer work, prefer focused direct commits, one coherent change per commit, followed by exact-revision CI. External contributors should discuss changes through an issue before submitting code; the maintainer will specify an appropriate contribution path. Do not create unnecessary branches or pull requests in the maintained repository. Do not rewrite published history or delete unique unmerged work.

## Development checks

Use Node.js 22, npm and Git. Install from the committed lockfile.

~~~sh
npm ci
npm run lint
npm test
npm run build
~~~

Run the local Chromium regression using [testing instructions](docs/TESTING.md). Changes to themes, components and controls should be tested on desktop and mobile; storage or provider changes require focused invalid-input, failure and cancellation tests. Update documentation whenever behavior changes. Never use real model credentials or external model calls in the public demo.

## Review criteria

- Preserve the deterministic local-provider scope and visible demo label.
- Keep input validation, safe errors, request identity, cancellation and limits intact.
- Keep storage opt-in and separate history from preferences.
- Keep response text inert; no unreviewed active HTML, images or external URLs.
- Preserve keyboard focus, accessible names and responsive layout.
- Explain intentional dependency changes and update the lockfile consistently.
- Keep source, assets and notices eligible for redistribution. Do not copy the private supplied project or strip applicable attribution.
- Use descriptive commit messages and truthful authorship; never fabricate a contributor identity or verification result.

Contributions must be submitted with the necessary rights and permission to distribute them under the applicable repository license. Retain third-party license terms and notices. Do not assume all npm dependencies are MIT licensed.

## Acceptance and release

The maintainer reviews scope, correctness, rights, tests and documentation. A green historical run does not establish a current green build. Changes are accepted only after the required checks for the exact revision succeed. Follow the [governance guide](GOVERNANCE.md) and [code of conduct](CODE_OF_CONDUCT.md).
