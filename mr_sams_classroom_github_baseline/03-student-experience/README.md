# Student Experience

**Responsibility:** Owns problem presentation, interactive graphs, answer inputs, and client-side correctness checks.

## Files

- student.js — question navigation/dispatch and graph checks.
- graphs.js — SVG coordinate grid and point interaction.
- tables.js — table rendering and answer checks.
- slope.js — slope response and scratch tools.
- plotting.js — plotting questions.
- connections.js — linked table/graph/equation answers.
- styles/student-graphs.css — on-screen graph sizing and legibility.

## How to make changes

Find the skill ID in shared/skill-registry.js, then edit the renderer/checker listed there. Student graph resizing is separate from the printed grid.

## Check before release

Test inputs, Undo/Clear, checking, navigation and Chromebook interactions.
