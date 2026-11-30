# Printing

**Responsibility:** Owns paper worksheet and answer-key document creation.

## Files

- printing.js — constructs printable pages and picks questions per page.
- Print CSS is currently still mixed with shared/styles/base-and-print.css to preserve the V14 rendering/cascade; print-specific rules can be extracted in a later tested task.

## How to make changes

Edit printing.js for page grouping or problem layouts. Edit print-related selectors in shared/styles/base-and-print.css for physical sizes. Neither should change student on-screen grid settings.

## Check before release

Inspect worksheet and answer-key print previews, including mixed skills and graph-heavy pages.
