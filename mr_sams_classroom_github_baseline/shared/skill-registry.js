/*
 * FILE: shared/skill-registry.js
 * PURPOSE: Permanent identifiers for each Unit 4 question family.
 *
 * WHY IT EXISTS:
 * - Allows a student to report a question as U4-S03 instead of "the graph one".
 * - Helps the teacher find the appropriate files when requesting a change.
 * - Later can be referenced by reports/database records.
 *
 * IMPORTANT:
 * This is DISPLAY METADATA, not a math-generation setting.
 * It does not change worksheet seeds, answers, or existing class codes.
 * Never rename an ID after publishing it. Add a new ID if a skill changes identity.
 */
const SKILL_REGISTRY = Object.freeze({
    extend: Object.freeze({id:'U4-S01', unit:4, name:'Extend a table from a pattern', generator:'02-math-engine/unit-4/tables.js', student:'03-student-experience/tables.js', checker:'03-student-experience/tables.js', print:'04-printing/printing.js'}),
    outputs: Object.freeze({id:'U4-S02', unit:4, name:'Find outputs using an equation', generator:'02-math-engine/unit-4/tables.js', student:'03-student-experience/tables.js', checker:'03-student-experience/tables.js', print:'04-printing/printing.js'}),
    graph: Object.freeze({id:'U4-S03', unit:4, name:'Graph a linear equation', generator:'02-math-engine/unit-4/slope.js', student:'03-student-experience/graphs.js', checker:'03-student-experience/student.js', print:'04-printing/printing.js'}),
    plotPairs: Object.freeze({id:'U4-S04', unit:4, name:'Graph ordered pairs from a table', generator:'02-math-engine/unit-4/plotting-generator.js', student:'03-student-experience/plotting.js', checker:'03-student-experience/plotting.js', print:'04-printing/printing.js'}),
    slopeTable: Object.freeze({id:'U4-S05', unit:4, name:'Find slope from a table', generator:'02-math-engine/unit-4/slope-generator.js', student:'03-student-experience/slope.js', checker:'03-student-experience/slope.js', print:'04-printing/printing.js'}),
    slopePoints: Object.freeze({id:'U4-S06', unit:4, name:'Find slope from two points', generator:'02-math-engine/unit-4/slope-generator.js', student:'03-student-experience/slope.js', checker:'03-student-experience/slope.js', print:'04-printing/printing.js'}),
    slopeGraph: Object.freeze({id:'U4-S07', unit:4, name:'Find slope from a graph', generator:'02-math-engine/unit-4/slope-generator.js', student:'03-student-experience/slope.js', checker:'03-student-experience/slope.js', print:'04-printing/printing.js'}),
    connectTable: Object.freeze({id:'U4-S08', unit:4, name:'Table to equation and graph', generator:'02-math-engine/unit-4/connections-generator.js', student:'03-student-experience/connections.js', checker:'03-student-experience/connections.js', print:'04-printing/printing.js'}),
    connectGraph: Object.freeze({id:'U4-S09', unit:4, name:'Graph to table and equation', generator:'02-math-engine/unit-4/connections-generator.js', student:'03-student-experience/connections.js', checker:'03-student-experience/connections.js', print:'04-printing/printing.js'}),
    connectEquation: Object.freeze({id:'U4-S10', unit:4, name:'Equation to table and graph', generator:'02-math-engine/unit-4/connections-generator.js', student:'03-student-experience/connections.js', checker:'03-student-experience/connections.js', print:'04-printing/printing.js'})
});

// Read the ID/label by problem.type; leave the original problem object untouched.
function skillInfo(problemOrType) {
    const type = typeof problemOrType === 'string' ? problemOrType : problemOrType?.type;
    return SKILL_REGISTRY[type] || {id:'UNKNOWN', unit:null, name:'Unknown skill'};
}
function skillLabel(problemOrType) {
    const info = skillInfo(problemOrType);
    return info.id + ' · ' + info.name;
}
