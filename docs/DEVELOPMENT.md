# Development and maintenance guide

## Setup

Use Node.js 22 (22.12 or later within major 22 is the recommended verified family), npm and Git. The manifest also accepts Node.js 20.19 or later within major 20 and later Node versions as specified by its engines range. CI uses Ubuntu and Node.js 22; other environments have not been independently verified.

~~~sh
git clone https://github.com/brajesh31-dev/Cognivora-AI.git
cd Cognivora-AI
npm ci
npm run dev
~~~

Open the address printed by Vite. No API key, .env file, database, account or backend is necessary. Keep private archives and environment files outside the repository.

## Quality loop

~~~sh
npm ci
npm run lint
npm test
npm run build
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
~~~

Run browser tests from another terminal while preview runs; see [testing](TESTING.md). Use Node's native test runner for services and injected storage/provider doubles. Avoid tests that require a paid AI account or real credentials. Use fictional prompts.

## Change workflow

1. Inspect existing contracts and focused tests before editing.
2. Make one coherent change at a time. Keep the local-demo boundary explicit.
3. Add regression cases for invalid input, cancellation, storage errors and UI interactions affected by the change.
4. Run lint, tests and build. Inspect the production bundle locally.
5. Update corresponding user and technical documentation.
6. Verify CI on the exact final commit; report failures rather than treating earlier green checks as current evidence.

Do not regenerate the lockfile incidentally. A deliberate dependency change should update package.json and package-lock.json consistently, followed by npm ci, dependency review and full regression. Never manually paste an API token into client code. The Vite base is relative to support deployment below a repository path.

## File organization

Application components belong under src/components; independent service logic under src/services; unit tests under tests; browser checks under scripts; documentation under docs; original repository illustrations under assets/branding. Only public runtime assets belong under public. Generated dist and node_modules are excluded from version control.

## Debugging and performance

Use browser dev tools to inspect the active chat, request status and layout without logging private prompts. A stopped response should remain stopped even if a delayed adapter resolves. Check the storage warning before assuming changes survived a reload. Test both themes and compact viewports when changing styles. Avoid unbounded lists, automatic network retry or expensive rendering of unvalidated external data.

The fixed demo timer is intentional and is not a model performance benchmark. No throughput, inference latency or production-scale claims are made. See [architecture](ARCHITECTURE.md), [internal API](INTERNAL_API.md) and [troubleshooting](TROUBLESHOOTING.md).
