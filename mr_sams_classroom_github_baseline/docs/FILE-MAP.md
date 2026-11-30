# V14 Source Map — Where To Make Changes

## 1. Teacher layout and controls
- `index.html` — teacher settings, Unit 4 skill panels, empty unit/closer sections, student page HTML
- `shared/styles/base-and-print.css` — common screen and print styling; checkbox groups and unit navigation
- `01-teacher-builder/teacher.js` — reads teacher form, remembers settings, displays lesson codes and previews

## 2. Worksheet generation
- `shared/math.js` — common arithmetic, slope helpers, random seed machinery
- `02-math-engine/unit-4/worksheet-generator.js` — assembles and shuffles requested problem types
- `02-math-engine/unit-4/tables.js` — table-puzzle generation, V13 slope/intercept/x-type choices
- `02-math-engine/unit-4/slope.js` — slope candidates, graph constraints
- `02-math-engine/unit-4/slope-generator.js` — balances slope skill worksheets, per-skill answer fields
- `02-math-engine/unit-4/plotting-generator.js` — ordered-pair point lists and orientation selection
- `02-math-engine/unit-4/connections-generator.js` — table/graph/equation connection; middle x=0 option

## 3. Student math UI and feedback
- `03-student-experience/student.js` — one-question-at-a-time navigation, checking and graph display
- `03-student-experience/graphs.js` — grid drawing; optional connectPoints flag (disabled for plotting)
- `03-student-experience/tables.js` — table markup/validation, including undefined and fractional slopes
- `03-student-experience/slope.js` — slope inputs, undefined toggle and grading
- `03-student-experience/plotting.js` — plot individual points without automatically connecting them
- `03-student-experience/connections.js` — graph/table/equation conversion question UI and checking

## 4. Lesson phases
- `05-lesson-activities/vocabulary-data.js` — editable warm-up word banks and teacher unlock words
- `05-lesson-activities/warmup.js` — vocabulary drag and drop
- `shared/storage.js` — local browser lesson progress
- `05-lesson-activities/lesson.js` — warm-up → pause → practice → completion and progress bars
- `03-student-experience/styles/student-graphs.css`, `03-lesson.css`, `04-warmup.css` — detailed student styling

## 5. Class code and printing
- `02-math-engine/core/codes.js` — V13 91-character no-hyphen lesson codes, version 8 math payload, old code decoding
- `04-printing/printing.js` — graph-heavy 4, table-only 6, connection 2 per worksheet page; compact key

## 6. Build and test
- `build.py` — packages local source into standalone teacher HTML and student Google Sites TXT
- `tests/smoke.js` — run `node tests/smoke.js` to check worksheet generation and codes
- `dist/` — deployment outputs, **not** source; regenerate, don't edit directly

## 7. Skill identification
- `shared/skill-registry.js` — permanent `U4-S01` through `U4-S10` labels and file ownership. Edit the display name here, but keep published IDs stable.
- `docs/SKILL-REGISTRY.md` — human-readable reference for issue reporting.
