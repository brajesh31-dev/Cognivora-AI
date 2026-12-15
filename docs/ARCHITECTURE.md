# System architecture

## Scope and design decisions

Cognivora AI is a static React application demonstrating a conversational workflow using deterministic local responses. Vite builds the client bundle, Tailwind CSS and custom CSS implement the interface, and native browser primitives provide persistence, cancellation and clipboard support. The public build requires neither a server nor an API credential. It is not an inference engine, a context-aware model, or a cloud chat service.

## Component boundaries

| Layer | Source | Responsibility |
| --- | --- | --- |
| Bootstrap | [main.jsx](../src/main.jsx) | Mount the React application |
| Shell | [App.jsx](../src/App.jsx) | Subscribe to the two stores; coordinate active chat, composer, focus and scrolling |
| Views | [components](../src/components) | Render messages, history, templates, preferences and formatting |
| History | [history.js](../src/services/history.js) | Own chat metadata, independent engines and optional storage |
| Conversation | [conversation.js](../src/services/conversation.js) | Own turn lifecycle and request identity |
| Provider | [provider.js](../src/services/provider.js) | Validate input/output, enforce timeout and classify failures |
| Local replies | [demoProvider.js](../src/services/demoProvider.js) | Choose one of three fixed response categories |
| Rendering | [markdown.js](../src/services/markdown.js) | Convert supported syntax into data tokens |
| Settings | [preferences.js](../src/services/preferences.js) | Store presentation choices and favourite template IDs |

## Request sequence

~~~mermaid
sequenceDiagram
    participant U as User
    participant A as React workspace
    participant C as Conversation engine
    participant P as Provider controller
    participant D as Local demo
    U->>A: Submit prompt
    A->>C: submit(value)
    C->>C: Validate, append pending turn, assign request identity
    C->>P: ask(prompt, signal)
    P->>P: Validate and race cancellation/timeout
    P->>D: Local deterministic request
    D-->>P: Predefined reply
    P-->>C: Validated text
    C->>C: Confirm request identity, update turn
    C-->>A: Snapshot notification via history
    A-->>U: Render formatted response
~~~

The local provider simulates latency with a 350 ms timer. Coding keywords are checked before learning keywords; unmatched input receives the generic response. Conversation history is displayed but not passed to the provider. Regeneration may therefore produce the same result.

## State ownership

The root component creates history and preference stores through lazy React state initializers. Each store exposes getSnapshot and subscribe for useSyncExternalStore. UI-only state (composer draft, disclosure state, search and editing inputs) is separate from saved domain state. Each chat owns its engine and monotonic turn IDs. Snapshots should be treated as read-only by consumers.

Switching chats stops the previous request. Each request holds a separate AbortController and identity; a stopped or superseded request cannot update the current turn. Only the most recent turn can be edited, retried or regenerated. There is no background generation, streaming or branching transcript history.

## Conversation lifecycle

~~~mermaid
stateDiagram-v2
    [*] --> Pending: Send latest prompt
    Pending --> Complete: Valid reply for current request
    Pending --> Stopped: Stop or switch chats
    Pending --> Failed: Provider failure or timeout
    Complete --> Pending: Regenerate or edit latest prompt
    Stopped --> Pending: Retry or edit latest prompt
    Failed --> Pending: Retry or edit latest prompt
~~~

A late result cannot overwrite the active turn after its request identity has been retired. Persisted **pending** turns restore as **stopped**; a browser reload does not restart work. A saved snapshot contains conversation data, not a controller, timer, clipboard state, or active credentials. See [privacy and local data](PRIVACY.md) for the distinction between memory, browser storage and exported files.

## Data and trust boundaries

User prompts and stored browser records are untrusted. The provider controller limits prompts and replies; the history parser validates stored schemas and normalizes pending turns to stopped. The renderer uses React text children, not raw HTML injection. The optional backend adapter is not wired to the UI. The browser record is neither encrypted nor account-bound.

See [internal contracts](INTERNAL_API.md), [data formats](DATA_FORMATS.md), [provider security](PROVIDERS.md) and [security boundaries](SOURCE_AND_SECURITY.md).

## Extension strategy

Keep provider logic independent of view components. Test a new provider using injection and mocks first. Preserve cancellation and error redaction. An external live service would be a separate reviewed architecture with server-only secrets, authentication, authorization, quotas and privacy controls. It must not silently replace the current local demonstration. Avoid introducing external resource rendering without explicit security review.
