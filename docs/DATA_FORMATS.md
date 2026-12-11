# Data formats and persistence

## Storage contract

There is no database or server-side session. Browser storage is optional, unencrypted and origin-scoped. The app uses two independent localStorage keys. The following examples are fictional, small illustrations of the current version-1 schema.

### Conversation history

Key: cognivora.history.v1

~~~json
{
  "version": 1,
  "activeId": 1,
  "chats": [
    {
      "id": 1,
      "title": "Example conversation",
      "pinned": false,
      "renamed": true,
      "turns": [
        {
          "id": 1,
          "prompt": "Explain a concept",
          "status": "complete",
          "reply": "Demo response example",
          "error": ""
        }
      ]
    }
  ]
}
~~~

| Field | Rules |
| --- | --- |
| version | Exactly 1 |
| activeId | References an existing chat |
| chats | 1 to 20 entries with unique IDs |
| chat.id | Positive safe integer below 1,000,000,000 |
| title | Nonblank string, maximum 80 characters |
| pinned / renamed | Boolean flags |
| turns | Zero to 100 entries per chat |
| turn.id | Positive safe integer below 1,000,000,000, strictly increasing within chat |
| prompt | Nonblank string, maximum 4,000 characters |
| status | pending, complete, stopped or failed |
| reply | Nonblank string, maximum 16,000 characters when complete |
| error | Normalized safe failure message or empty string |

The serialized history has a 1,000,000-character ceiling. These are JavaScript string lengths, not byte counts. Pending records are restored as stopped, incomplete replies are discarded and failure text is normalized. Invalid saved records are not silently overwritten. Saving failures leave current data in memory and surface a warning; older stored data may remain.

### Export format

The export action creates a JSON download for a single chat, named cognivora-chat-ID.json. It contains version, scope (local-demo), title and normalized turns; it does not contain other chats, preference settings or credentials. Export is not a backup/restore protocol: no import UI exists.

### Preferences

Key: cognivora.preferences.v1

~~~json
{
  "version": 1,
  "theme": "dark",
  "fontSize": "medium",
  "favorites": ["coding-debug"]
}
~~~

Theme must be dark, light or system; fontSize must be small, medium or large. Favourites must be unique known catalog IDs. The parser rejects inputs over 8,192 string characters. Defaults are dark, medium and no favourites. No prompt text is stored by the preferences manager.

## Lifecycle and deletion

| Operation | History | Preferences |
| --- | --- | --- |
| Fresh browser | Memory-only | Memory-only |
| Enable saving | Writes history record | Independently writes settings record |
| Disable saving | Removes history record, retains memory | Removes settings record, retains memory |
| Clear all history | Clears history, disables history saving | Unchanged |
| Reset preferences | Unchanged | Restores defaults, disables settings saving |

If deletion fails, use browser site-data settings. Downloaded exports are outside localStorage and must be deleted separately. Different Pages projects can share an origin; site-data clearing may affect other applications under that origin. Concurrent tabs are not synchronized. Do not use this demonstration as a secure document vault.

Implementation: [history.js](../src/services/history.js), [preferences.js](../src/services/preferences.js). User guidance: [history](HISTORY.md) and [personalization](PERSONALIZATION.md).
