# V13 Implementation and change map

Unit 4 is active; all other unit sections are placeholders.

- Warm-up: renamed Digital warm-up, word-problem vocabulary less answer-revealing. Duolingo-style interactions are future work.
- Teacher settings: checkbox masks for extend-table slope/intercept types, output-table slope/intercept and x placement, graph intercepts and slope movement, plot layout, per-slope-skill options.
- Grid uses a two-choice toggle.
- Connections: checkbox for middle-column x=0 (requires negative and positive additional points).
- Plotting: point markers only; graph no longer auto-connects a pair of clicks in plotting problems.
- Printing: graph-heavy 4, table-only 6 per document page; two connection questions per page; keys remove empty workspaces.
- Future closer options and Units 1, 2, 5, 6, 7 listed in nonfunctional collapsibles.

## Future work intentionally not implemented

Duolingo-inspired extra warm-up game modes, basic skill practice engines, minigame closer links, rate-of-change word problems, and generators for other units.

## Where to edit

- Teacher controls and placeholder units: `index.html`
- Teacher settings / restoring choices: `01-teacher-builder/teacher.js`
- Seed code transport / legacy decoding: `02-math-engine/core/codes.js`
- Tables: `02-math-engine/unit-4/tables.js`
- Slope questions: `02-math-engine/unit-4/slope-generator.js`
- Graphing: `02-math-engine/unit-4/slope.js`, `03-student-experience/graphs.js`
- Connections: `02-math-engine/unit-4/connections-generator.js`
- Print: `04-printing/printing.js`, `shared/styles/base-and-print.css`
- Vocabulary: `05-lesson-activities/vocabulary-data.js`

`dist/` is rebuilt by `python build.py`; don't edit dist directly.
