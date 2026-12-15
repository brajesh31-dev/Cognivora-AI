# Conversation engine

Cognivora AI maintains up to 20 independent threads of up to 100 turns each. A turn contains a stable numeric ID, user prompt, assistant reply, status and safe error message. The UI subscribes to immutable snapshots through React's useSyncExternalStore. Only the predefined local demo provider is used; multiple displayed turns do not imply a context-aware model.

## Controls

| Action | Behavior |
| --- | --- |
| Send | Validate and append a new turn; reject duplicate submissions during a request. |
| Stop | Cancel the active request and retain the question with a stopped status. |
| Retry response | Retry the latest stopped or failed turn without duplicating the prompt. |
| Regenerate response | Replace the latest completed response. Deterministic demo replies may be identical. |
| Edit latest question | Edit and resend the latest turn; earlier turns are retained unchanged. |
| New chat | Cancel any active request, preserve the old thread and open a new empty chat. |

Editing or regeneration replaces the previous response in that turn. There is no answer version history. Multiple conversations and opt-in local persistence are documented in [local history](HISTORY.md). Editing older turns is intentionally disabled to avoid silently invalidating subsequent responses.

## State and request lifecycle

The conversation engine creates an AbortController per request, tracks its identity, and ignores late success or failure from stopped or superseded requests. Provider-level validation and timeouts remain in provider.js. Only the active request can write a reply. Unknown failures are replaced with safe generic messages.

## Keyboard and scrolling

Enter submits a question; Shift+Enter inserts a new line. Escape in the composer stops the active request. Input-method composition is not intercepted. After submitting, editing, retrying or regenerating, the composer receives focus and the thread follows the latest response. Reading earlier messages disables automatic following until a new send action or returning near the bottom. Loading animation respects reduced motion.

## Verification

Run npm test, npm run lint and npm run build. The conversation tests use injected deterministic or deferred providers to exercise ordering, validation, duplicate submissions, cancellation, retry, late replies, regeneration, editing, subscriptions and the 100-turn boundary. The browser check exercises the built interface in local Chromium at desktop and mobile sizes. Use the [live Pages demo](https://brajesh31-dev.github.io/Cognivora-AI/) or the [local workspace walkthrough](LOCAL_WORKSPACE_WALKTHROUGH.md) to inspect the deployed behavior. A full independent accessibility audit remains separate.
