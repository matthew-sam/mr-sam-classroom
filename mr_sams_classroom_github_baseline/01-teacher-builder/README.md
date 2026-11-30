# Teacher Builder

**Responsibility:** Owns lesson settings, worksheet-generation button, teacher previews, and class-code sharing.

## Files

- teacher.js — reads form values, generates a worksheet, displays previews and unlock words.

## How to make changes

To change control labels or add new inputs, begin with index.html (teacherView); then update teacher.js. If an input changes problem generation or must survive in a class code, also modify the math engine and tests.

## Check before release

Generate and print a worksheet; compare student reconstruction from the code.
