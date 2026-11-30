# Math Engine

**Responsibility:** Owns deterministic Unit 4 problem generation and self-contained class-code encoding/decoding.

## Files

- core/codes.js — class-code compatibility and validation.
- unit-4/tables.js — tabular problem candidates.
- unit-4/slope.js — slope-related candidate helpers.
- unit-4/slope-generator.js — slope question selection.
- unit-4/plotting-generator.js — point-plotting problems.
- unit-4/connections-generator.js — table/graph/equation conversion problems.
- unit-4/worksheet-generator.js — assembles and orders assignment questions.

## How to make changes

To add a new skill, start with its generator, then coordinate teacher settings, student renderer/checker, print output, registry, and class-code version. Never change old decoding logic without compatibility tests.

## Check before release

Run node tests/smoke.js; compare same code across teacher and student.
