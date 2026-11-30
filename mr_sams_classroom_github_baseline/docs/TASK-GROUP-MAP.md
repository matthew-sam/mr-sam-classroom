# Work ownership / task-group map

## 01 Teacher Builder
Editable form in `index.html`, event logic in `01-teacher-builder/teacher.js`. Class-code changes require Math Engine collaboration.

## 02 Math Engine
Unit 4 generators in `02-math-engine/unit-4/`; encoding/decoding in `02-math-engine/core/codes.js`.

## 03 Student Experience
Renderers and grading in `03-student-experience/`. Use `shared/skill-registry.js` for skill-specific file mapping.

## 04 Printing
Print renderer in `04-printing/printing.js`. Historical print CSS remains in `shared/styles/base-and-print.css` to preserve cascade and printing layout.

## 05 Lesson Activities
Vocabulary, warm-up, pause, feedback and completion in `05-lesson-activities/`. Persistence in `shared/storage.js`.

## Shared
The math helpers, registry, browser storage and common CSS are shared. Changes require full regression checks.

## When a task affects multiple groups
Keep **one authoritative V15 source tree**. Coordinate the change across owning files, test it together, and then build deployment bundles. Do not merge competing complete ZIPs by copying the most recent copy of every file.
