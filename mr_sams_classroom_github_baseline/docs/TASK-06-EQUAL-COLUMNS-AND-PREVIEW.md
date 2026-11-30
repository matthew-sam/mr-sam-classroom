# Task 06 — Equal builder columns, consistent headings, final worksheet preview

- Warm-up, Worksheet, and Closer take equal widths on wide desktop displays.
- Layout gracefully stacks on smaller screens.
- All three stage headings and nested Unit 4 labels use consistent font weights.
- Lesson code, copy/print buttons and unlock word are displayed after the settings; worksheet question preview is the last teacher-page section.
- This is presentation-only: no changes to IDs, generator math, settings, codes, or student UI.

## Modified source files
- `index.html`: move the existing `#publishArea` before the final `worksheet-preview-panel` without changing either element's IDs.
- `shared/styles/base-and-print.css`: equal desktop task columns, uniform headings, responsive settings.

## Checks
- `python build.py`
- `node tests/smoke.js`
- `node tests/registry.js`
- `python tests/verify-file-map.py`

Note: browser-level smoke test is not guaranteed; review teacher page in the Chrome/Chromebook environment before publishing.
