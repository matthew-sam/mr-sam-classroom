# Shared Code

**Responsibility:** Cross-cutting dependencies used across all five workstreams. Changes here can affect every task group.

## Files

- math.js — deterministic random helpers and shared arithmetic.
- codes metadata is in 02-math-engine/core/.
- skill-registry.js — permanent IDs and file ownership map.
- storage.js — browser local storage and resume helpers.
- styles/base-and-print.css — common page layout and historical print CSS.

## How to make changes

Treat shared changes as integration tasks: ensure nothing changes class codes, deterministic generation, student saves, or print styling unintentionally.

## Check before release

Run all tests and rebuild teacher/student bundles.
