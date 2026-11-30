# Task 2 — Consistent Unit 4 teacher settings

## What changed
- Shared labels: **Slope types**, **Y-intercept types**, **Student responses**, **Table layout**.
- Shared answers: **Positive**, **Negative**, **Fractions**, **Zero**, and **Undefined** when mathematically appropriate.
- Shared responses: **Slope (m)**, **Y-intercept (b)**, **Equation (y = mx + b)**.
- All shared checkbox groups use the same two-column card styling.
- Table layout now uses Horizontal and Vertical checkboxes in every skill; select both for mixed.
- Existing select values and IDs remain in the page but hidden so worksheet math and lesson-code generation are unchanged.
- The previously agreed vocabulary phrasing from Task 1 is included.

## Files changed
- `index.html`: display labels and shared layout controls.
- `shared/styles/base-and-print.css`: consistent checkbox styling.
- `01-teacher-builder/teacher.js`: synchronize the visible layout checkboxes with the original select values.
- `05-lesson-activities/vocabulary-data.js`: integrated Task 1.

## Test before class
Generate each table layout (horizontal, vertical, mixed), then preview student and print output. Verify older codes still decode.
