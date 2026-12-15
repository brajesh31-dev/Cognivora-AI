# Privacy and local data

The hosted Cognivora AI demo generates predefined replies in the browser. It does not send prompts, replies, or saved chat history to a model provider. The [provider adapter](PROVIDERS.md) describes an optional development contract; it is not connected to the public demo.

## What stays where

| Data | Default | When you opt in or export |
| --- | --- | --- |
| Prompts, replies, chat names and pins | Held in this tab's memory; reloading discards unsaved chats | “Save locally” stores the conversation snapshot in browser storage |
| Theme, text size and favourite prompts | Held in memory | Saving preferences writes a separate browser record |
| JSON export | No file is created automatically | The chat is downloaded to a location managed by your browser; anyone with the file can read it |
| Copied response text or code | Nothing is written to your clipboard automatically | The browser clipboard receives the selected content; system clipboard history may retain a copy |

Browser storage is scoped to the site origin and is not encrypted by Cognivora. It is not an account, backup, or synchronization service. Use a separate browser profile for private work and avoid entering personal information or real credentials into public demos. Other code running on the same origin can access that origin's storage.

GitHub Pages serves the application files and handles hosting requests. That is distinct from a chat request. See [GitHub's privacy statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement) for its handling of website traffic.

## Retention and deletion

- **Delete a chat** to remove that conversation from the workspace. If saving is enabled and succeeds, the saved library is updated too.
- **Clear history** to replace the in-memory library with an empty chat and remove the saved history key. This does not reset saved preferences.
- **Turn off history saving** to remove the saved history record while keeping current chats in the active tab.
- **Reset or turn off saved preferences** separately if you also want to remove saved appearance and favourites.
- If the browser reports a storage error, older data can remain. Use the browser's site-data controls for this origin to verify removal. Clearing site data for an origin can also affect other apps using that origin.
- Remove exported files and clipboard history separately if needed. Clearing history in Cognivora does not delete them.

## Verify without using real data

In a fresh browser profile, submit a fictional prompt with saving off, then reload and confirm that it is gone. Repeat with saving enabled and confirm it restores. Clear history, reload and confirm it is gone again. In the Network panel, compare initial static file loads with the requests made when sending the fictional prompt: the local demo should not issue a model request.

See [history management](HISTORY.md), [data formats](DATA_FORMATS.md), and the [security policy](../SECURITY.md).
