# Local conversation library

The application supports up to 20 chats, each with at most 100 turns. The current chat is independently managed by the conversation engine. New chat preserves the old thread; switching stops an active reply rather than running background generation. Search matches names, prompts and replies; pinned chats appear first. Rename, pin/unpin, export and delete operate on the selected chat. Deletion and clear-all require confirmation. Export downloads a versioned JSON file for the selected conversation only; importing is not supported.

## Privacy and persistence

By default chats exist in memory and disappear on reload. Saving is explicitly opt-in through Save chats on this device. Once enabled, the local browser stores a versioned history record under cognivora.history.v1. Storage is unencrypted, specific to the browser origin, and not synchronized between devices. Anyone with access to the browser profile or same-origin scripts may be able to read it. Do not enter confidential information. No provider requests, analytics or telemetry transmit these chats.

Turn off saving to remove the stored record while retaining the current in-memory chats. Clear all history removes chats and the stored record and disables persistence. Exported downloads are not deleted by clearing history. If browser storage is unavailable, full or cannot be removed, the UI displays a warning; the user may need to clear site data in browser settings. Simultaneous tabs are not synchronized and can overwrite saved history; use one tab when saving.

## Data validation

The versioned schema checks chat and turn counts, unique IDs, titles, prompt and response limits and recognized statuses. Pending turns restored after reload are stopped, not resumed. Unknown or malformed stored records are rejected and left untouched until the user explicitly clears or replaces them. Storage is capped at 1,000,000 JavaScript string characters. The app reports unsaved latest changes when the limit or quota is exceeded. It never silently drops older conversations to make space.

## Verification

The history tests use in-memory storage doubles and cover consent defaults, switching, stale results, search, pinning, restore, validation, quota failure, deletion, export and workspace limits. Local Chromium tests verify user controls and persistence at desktop and mobile viewport sizes. Live deployment is a separate phase.
