# Unit 4 Skill Registry (V14)

Open `shared/skill-registry.js` for the authoritative identifiers and source-file ownership.

| ID | Problem type | Teacher skill | Student/answer logic |
|---|---|---|---|
| U4-S01 | `extend` | Extend a table from a pattern | `03-student-experience/tables.js` |
| U4-S02 | `outputs` | Find outputs from equation | `03-student-experience/tables.js` |
| U4-S03 | `graph` | Graph a linear equation | `ui/graphs.js / ui/student.js` |
| U4-S04 | `plotPairs` | Plot ordered pairs | `03-student-experience/plotting.js` |
| U4-S05 | `slopeTable` | Slope from table | `03-student-experience/slope.js` |
| U4-S06 | `slopePoints` | Slope from two points | `03-student-experience/slope.js` |
| U4-S07 | `slopeGraph` | Slope from graph | `03-student-experience/slope.js` |
| U4-S08 | `connectTable` | Table → graph and equation | `03-student-experience/connections.js` |
| U4-S09 | `connectGraph` | Graph → table and equation | `03-student-experience/connections.js` |
| U4-S10 | `connectEquation` | Equation → table and graph | `03-student-experience/connections.js` |

These IDs are *labels*, not a replacement for question position or assignment code. Different worksheets can share an ID. For example, problem 6 of an assignment can be `U4-S03 · Question 6`.

**Future database:** keep immutable IDs and record the assignment code/unique question instance separately.

## Unit 4 curriculum mapping

The teacher navigation is Unit → Learning Target → Skill. `CURRICULUM_REGISTRY.U4` in `shared/skill-registry.js` defines the guaranteed standards, stable target/success-criterion IDs, primary skill placement, and related-skill mappings. Each generator has exactly one primary placement; related skills are metadata, not duplicate controls.

| Learning target | Primary skills | Related skills |
|---|---|---|
| U4-LT01 — I can use slope triangles to find the slope of lines. | U4-S07 | — |
| U4-LT02 — I can find the slope of a line using the slope formula. | U4-S05, U4-S06 | — |
| U4-LT03 — I can graph linear equations in slope-intercept form. | U4-S02, U4-S04, U4-S03, U4-S10 | U4-S08 |
| U4-LT04 — I can write a linear equation for a given graph. | U4-S09 | U4-S07 |
| U4-LT05 — I can write a linear equation in slope-intercept form when given information about the line. | U4-S01, U4-S08 | U4-S05, U4-S06 |

The three connection skills retain one shared table-layout and center-zero control. Graph slope and intercept filters remain shared with connection generation. SMART-goal tracking is deferred until a database is introduced. Current curriculum gaps include explicit slope classification, slope-triangle construction, and real-world modeling.

## Learning target activities and planned mastery
Each target/skill pair has a stable activity ID (e.g. U4-LT01-S07 versus U4-LT04-S07) and independent settings. Version 9 class codes store selected activity settings and question replacements; existing codes remain supported. Counts of zero omit an activity. Shared connection controls are now local to each connection activity; the coordinate grid is worksheet-wide.

Future mastery progression: three consecutive questions correct on the first submitted attempt for an activity. An incorrect first attempt resets its streak; corrections do not count toward that streak. All required activities mastered unlock the next learning target. Completing all learning targets prepares students for the common summative. Persistent mastery, adaptive practice and unlocking are not implemented yet; they require student progress tracking.
