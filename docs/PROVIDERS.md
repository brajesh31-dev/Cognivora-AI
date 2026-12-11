# Provider architecture and security

Cognivora AI currently ships a credential-free demonstration. The visible application imports the default ask function, which always invokes the local predefined-reply provider. No model endpoint is called, no prompt is transmitted, and no key is required. This is not generative AI.

## Contract

createProvider(adapter, options) accepts an asynchronous adapter receiving a trimmed prompt and an AbortSignal. It returns a validated reply string. Input is limited to 4,000 characters and output to 16,000 characters. The default timeout is 15 seconds and applies to the complete operation; cancellation and timeout abort the adapter and reject the caller even if the adapter does not cooperate. Error codes identify invalid input, cancellation, timeout, network failure, authorization, rate limiting, unavailable service, and invalid response. Upstream errors are not displayed.

## Optional backend adapter

The separate createBackendAdapter function is an integration contract, not an enabled service. It sends POST /api/chat on the same origin with JSON {prompt: string}, expects application/json with {reply: string}, limits the response body to 100,000 bytes, rejects redirects and does not retry automatically. It never accepts a client API key or an arbitrary external URL. Tests use injected mock fetch implementations only.

A future deployment using this adapter must implement its own authenticated, HTTPS same-origin backend with authorization, CSRF protection where applicable, server-side input/output limits, rate and spend limits, request cancellation, privacy controls, and server-managed model credentials. The backend must not echo raw provider errors or secrets. The client is not a replacement for server enforcement. Never put a secret in VITE-prefixed variables or browser storage.

GitHub Pages cannot run such a backend. The Pages build must retain the local provider only; do not enable the adapter without separately reviewing the backend and privacy implications.

## Verification

Run npm test, npm run lint and npm run build from a locked npm ci install. The tests exercise the local provider, validation, cancellation, timeout, error redaction, fixed-route HTTP contract, response limits and status handling. No real Gemini credential, network service or backend deployment is required. Live model integration is explicitly outside the current public demo scope.
