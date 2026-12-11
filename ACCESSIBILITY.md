# Accessibility

Cognivora AI is designed for keyboard and touch interaction, responsive layouts and adjustable presentation. This statement describes implemented features and targeted verification; it is not a certification of WCAG conformance.

## Navigation and layout

The Skip to chat link moves keyboard focus to the main landmark. Workspace tools are identified by an accessible label. On small screens the tools panel can be collapsed to provide more chat space; its disclosure communicates expanded state and removes hidden controls from navigation. A short-height layout allows page scrolling rather than clipping the composer. Code and wide tables scroll within labelled focusable regions. The chat interface retains visible focus indicators, and mobile buttons and summaries have a minimum 44-pixel height when enabled.

## Keyboard and feedback

Use Tab and Shift+Tab to navigate, Enter to send, Shift+Enter for a newline, and Escape in the composer to stop a reply. Escape also cancels latest-question editing and returns focus to the composer. Responses are announced through a persistent polite live status; failures use alert text. Clipboard operations provide success and failure feedback. Form controls have labels and the composer references keyboard instructions and the demo disclaimer. Native confirmation dialogs protect deletion and replacement actions.

## Presentation preferences

Dark, light and system themes use local CSS colors. The targeted palette checks require 4.5:1 for selected text pairs and 3:1 for selected control boundaries. Chat text sizes can be changed independently of browser zoom. Reduced-motion preferences disable nonessential animations and transitions. Forced-colors styling improves keyboard focus and selected-state visibility.

## Verification

The CI browser suite exercises the built interface at 1440×900, 768×1024, 390×844, 320×568 and 667×375, including portrait and short landscape layouts. Tests check horizontal overflow, landmarks, skip-link focus, mobile disclosure, composer labelling, response status, labelled code/table regions, editing cancellation and selected light/dark palette contrast. Existing chat, history, formatting and personalization regression checks remain required. Final evidence is the successful exact-commit CI workflow, not this document alone.

## Known limitations

Targeted Chromium checks do not establish complete WCAG 2.2 AA compliance. Manual assistive-technology testing (including screen-reader interaction and announcement timing), a broader contrast and reflow audit, zoom testing, additional browsers and user testing remain valuable. The application is a local demonstration, not a live AI service. Report accessibility issues through the repository issue tracker with browser, viewport, steps and expected behavior. Avoid including sensitive conversation text.
