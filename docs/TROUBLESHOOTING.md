# Troubleshooting and operational FAQ

## Setup and build

| Symptom | Diagnosis and resolution |
| --- | --- |
| npm ci refuses lockfile | Use the committed matching manifest and lockfile; inspect Node version and dependency changes. |
| Module not found | Check case-sensitive import paths, then run npm ci. |
| Vite cannot bind port | Stop the conflicting development process or choose another port for local work. CI uses strict port 4173. |
| Blank static preview | Rebuild, use npm run preview and inspect console and generated asset URLs. Opening index.html directly from the filesystem is not a supported preview. |
| Build works locally but CI fails | Reproduce the Node 22 Ubuntu checks and inspect exact workflow logs. |

## Conversation behavior

Replies are fixed examples. A repeated or generic response does not indicate a failed live model connection. Coding and learning keywords select a response category; prior turns are not passed as context. Stop cancels the current request; retry is available for the latest stopped or failed turn. Regeneration is available for the latest completed turn and can repeat the same text. Editing an earlier turn is deliberately unsupported.

If the thread reaches 100 turns, create a new chat. At 20 chats, delete an unused conversation first. Export important fictional examples before deleting them. Switching chats clears the unsent composer draft and cancels active generation.

## Local data

| Symptom | What to check |
| --- | --- |
| History disappears after reload | Enable Save chats on this device if you accept local unencrypted storage. |
| Settings disappear after reload | Enable the separate preference-saving option. |
| Storage warning | Quota, blocked storage or malformed record; do not assume latest changes were saved. |
| Saved data cannot be removed | Clear site data using browser settings; this may affect other apps at the same origin. |
| Reset does not delete chats | Preferences and chat history are deliberately independent. |
| JSON export cannot be imported | Import is not implemented; inspect the export as text. |

Avoid simultaneous saving in multiple tabs because no synchronization or conflict resolution exists. Downloaded JSON files are not deleted by browser history controls.

## Formatting and accessibility

If Markdown appears literal, check the [supported subset](FORMATTING.md). Active links, HTML, images, nested formatting and code execution are disabled. Clipboard writes require browser permission and a secure context; manually select text if denied. Collapse mobile tools to increase chat space. Adjust appearance and text size in settings. If focus or layout fails, record browser, viewport, theme, reproduction steps and expected behavior, using fictional content.

## Reporting

Include the exact commit, workflow link, environment versions and minimal reproduction. Do not post API keys, private archives, personal chats, browser storage dumps or real customer information. For source licensing and credential boundaries see [source and security](SOURCE_AND_SECURITY.md). For release verification see [testing](TESTING.md) and [deployment](DEPLOYMENT.md).
