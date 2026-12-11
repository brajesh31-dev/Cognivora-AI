# Internal service reference

These are JavaScript module contracts, not publicly hosted HTTP APIs. Functions are synchronous unless a promise is noted. Snapshot consumers must not mutate returned state.

## Provider

See [provider.js](../src/services/provider.js).

| Export | Contract |
| --- | --- |
| MAX_PROMPT | 4,000 JavaScript string characters |
| MAX_REPLY | 16,000 JavaScript string characters |
| ProviderError(code) | Error with safe message and code |
| createProvider(adapter, options) | Return async ask(value, {signal}) |
| createBackendAdapter(fetcher) | Return optional same-origin adapter; not enabled |
| ask | Default local demo provider |

createProvider accepts a function and timeoutMs, an integer from 1 to 60,000 (default 15,000). Input and output must be nonempty trimmed strings within their bounds. Cancellation or timeout rejects the caller even when an adapter fails to cooperate. Arbitrary upstream exceptions become NETWORK. The controller does not retry automatically.

| Error code | Meaning |
| --- | --- |
| INVALID_INPUT | Invalid prompt |
| CANCELLED | Caller cancellation |
| TIMEOUT | Time limit exceeded |
| NETWORK | Unexpected adapter/network exception |
| RATE_LIMIT | Optional backend HTTP 429 |
| UNAUTHORIZED | Optional backend HTTP 401/403 |
| UNAVAILABLE | Other non-success backend status |
| INVALID_RESPONSE | Invalid MIME, body, JSON or reply |

The optional adapter sends POST /api/chat with JSON containing prompt and expects JSON containing reply. It rejects redirects and bounds the streamed response to 100,000 bytes. It is a client contract only; no real service is supplied.

## Conversation engine

See [conversation.js](../src/services/conversation.js). createConversation(provider, restoredTurns) accepts a provider and optionally previously validated turns. Restore validation belongs to the history layer.

| Method | Behavior |
| --- | --- |
| getSnapshot() | Return turns and busy |
| subscribe(listener) | Register a listener and return unsubscribe |
| submit(value) | Promise of success; append one new turn if valid, idle and below limit |
| retry(id) | Promise; only latest failed or stopped turn |
| regenerate(id) | Promise; only latest completed turn |
| edit(id, value) | Promise; replace latest prompt and request new reply |
| stop() | Boolean; abort active request and mark stopped |
| clear() | Cancel request and empty thread |

A false result can mean an invalid action, cancellation, stale request or provider failure. Read the snapshot to distinguish state. At most 100 turns per engine. Older replies are retained, not regenerated automatically.

## History manager

See [history.js](../src/services/history.js).

| Method or export | Behavior |
| --- | --- |
| createHistory(provider, storage) | Create a multi-chat workspace; optionally restore validated records |
| getSnapshot() | Chats, activeId, persisted and warning |
| subscribe(listener) | Return unsubscribe |
| engine() | Current chat engine |
| newChat() / select(id) | Create or select chat; stop previous request |
| rename(id, value) / pin(id) | Set title or toggle pinned state |
| delete(id) | Delete a chat; ensure at least one chat remains |
| setPersistence(enabled) | Enable saving or remove saved record; return success status |
| clearAll() | Stop and remove all chats, create a blank chat and disable saving |
| parseHistory(raw) | Validate and normalize stored record or throw |
| searchChats(chats, query) | Case-insensitive search sorted pinned first, then newer ID |
| exportChat(chat) | Versioned JSON for selected chat |

Storage may be a test double implementing getItem, setItem and removeItem. Persisted indicates the requested saving state, not a guarantee that the last write succeeded: consult warning.

## Preferences and prompts

See [preferences.js](../src/services/preferences.js) and [prompts.js](../src/services/prompts.js). createPreferences(storage) returns getSnapshot, subscribe, setTheme, setFontSize, toggleFavorite, setPersistence and reset. Setters reject unsupported choices with false. Reset returns to defaults and disables saved settings. parsePreferences validates version, enum values and unique known template IDs. PROMPTS and CATEGORIES expose frozen catalog data; filterPrompts combines text, category and favourite constraints.

## Formatting

See [markdown.js](../src/services/markdown.js). parseMarkdown(value) returns heading, paragraph, list, code and table blocks. inlineTokens(text) returns text, strong, em and code tokens. highlightCode(text, language) returns lexical tokens that preserve source text. None of these functions returns HTML or executes code. See [formatting limitations](FORMATTING.md).
