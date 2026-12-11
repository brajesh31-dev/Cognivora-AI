# Prompt library and personalization

The built-in catalog contains fifteen fixed templates, three in each of Coding, Learning, Writing, Productivity and Creativity. Search matches category, title and template text, case-insensitively. Category and favourite filters intersect. Selecting a template fills the composer but does not send it; replacing a non-empty draft requires confirmation. Favourite buttons toggle stable template IDs. Templates do not imply that a live model is available: replies still come from the predefined local demo.

## Appearance

Dark is the default. Light and System select alternative local CSS palettes; System follows the browser's preferred color scheme. Small, Medium and Large change chat text, composer text and code/table sizing. Settings apply immediately. No font or theme assets are downloaded.

## Storage and privacy

Preferences and chat history use distinct records. Preferences remain in memory unless the user enables Save preferences on this device. The versioned cognivora.preferences.v1 record contains only theme, fontSize and known favourite IDs. It never stores prompts, replies, keys or custom user text. The schema validates known enum values, bounds and unique template IDs. Invalid records remain untouched until reset or explicit replacement. Storage errors are announced. Disabling saving removes the stored preference record while retaining current in-memory choices. Reset restores dark, medium and no favourites, disables saving and attempts to remove the stored record. Neither operation clears chat history.

Settings are browser-origin local, not synchronized across tabs or devices. Clearing chat history does not clear preferences; reset preferences separately. Browser storage can be inspected by anyone with access to the profile.

## Verification

Run npm test, npm run lint and npm run build from npm ci. Unit tests cover catalog filtering, valid and invalid settings, explicit opt-in, restoration, separate storage, reset and storage errors. The local Chromium suite checks interactive template use, draft protection, favourite filters, theme and size choices, saved preference reload and reset on desktop and mobile. Full accessibility and production deployment remain separate gates.
