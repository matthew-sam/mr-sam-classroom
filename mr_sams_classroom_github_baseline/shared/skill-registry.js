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
    return (problemOrType?.learningTargetId ? problemOrType.learningTargetId + ' · ' : '') + info.id + ' · ' + info.name;
}

// Curriculum is display/reporting metadata; skill IDs and generation settings remain immutable.
const CURRICULUM_REGISTRY = Object.freeze({
    U4: {
        "id": "U4",
        "title": "Linear Relationships",
        "standards": [
            {
                "id": "F.IF.6",
                "description": "Calculate or estimate the slope from a table or graph.",
                "claims": [
                    1,
                    2,
                    4
                ]
            },
            {
                "id": "F.IF.7",
                "description": "Graph linear functions to show key features.",
                "claims": [
                    1,
                    2,
                    4
                ]
            },
            {
                "id": "F.BF.1",
                "description": "Write a function that describes a relationship between two quantities.",
                "claims": [
                    1,
                    2,
                    4
                ]
            }
        ],
        "miscSkills": ["U4-S02","U4-S04","U4-S01"],
        "learningTargets": [
            {
                "title": "I can use slope triangles to find the slope of lines.",
                "criteria": [
                    {
                        "id": "U4-LT01-A",
                        "text": "Determine if a line has positive, negative, undefined, or zero slope."
                    },
                    {
                        "id": "U4-LT01-B",
                        "text": "Find the slope of a line."
                    }
                ],
                "standards": [
                    "F.IF.6"
                ],
                "skills": [
                    "U4-S07"
                ],
                "relatedSkills": [],
                "id": "U4-LT01"
            },
            {
                "title": "I can find the slope of a line using the slope formula.",
                "criteria": [
                    {
                        "id": "U4-LT02-A",
                        "text": "Find the slope of a table with a linear relationship."
                    },
                    {
                        "id": "U4-LT02-B",
                        "text": "Find the slope between two points."
                    }
                ],
                "standards": [
                    "F.IF.6"
                ],
                "skills": [
                    "U4-S05",
                    "U4-S06"
                ],
                "relatedSkills": [],
                "id": "U4-LT02"
            },
            {
                "title": "I can graph linear equations in slope-intercept form.",
                "criteria": [
                    {
                        "id": "U4-LT03-A",
                        "text": "Determine the slope and y-intercept from an equation."
                    },
                    {
                        "id": "U4-LT03-B",
                        "text": "Graph the y-intercept."
                    },
                    {
                        "id": "U4-LT03-C",
                        "text": "Use slope to find multiple points on a line."
                    }
                ],
                "standards": [
                    "F.IF.7"
                ],
                "skills": [
                    "U4-S03",
                    "U4-S10",
                    "U4-S08"
                ],
                "relatedSkills": [],
                "id": "U4-LT03"
            },
            {
                "title": "I can write a linear equation for a given graph.",
                "criteria": [
                    {
                        "id": "U4-LT04-A",
                        "text": "Determine the slope and y-intercept from a graph."
                    },
                    {
                        "id": "U4-LT04-B",
                        "text": "Use the slope and y-intercept to write an equation in slope-intercept form."
                    }
                ],
                "standards": [
                    "F.IF.6",
                    "F.BF.1"
                ],
                "skills": [
                    "U4-S09"
                ],
                "relatedSkills": [
                    "U4-S07"
                ],
                "id": "U4-LT04"
            },
            {
                "title": "I can write a linear equation in slope-intercept form when given information about the line.",
                "criteria": [
                    {
                        "id": "U4-LT05-A",
                        "text": "Find the slope when given two points."
                    },
                    {
                        "id": "U4-LT05-B",
                        "text": "Identify y-intercept from a table."
                    },
                    {
                        "id": "U4-LT05-C",
                        "text": "Write an equation in slope-intercept form once the slope and y-intercept have been located."
                    }
                ],
                "standards": [
                    "F.IF.6",
                    "F.BF.1"
                ],
                "skills": [
                    "U4-S06",
                    "U4-S05"
                ],
                "relatedSkills": [],
                "id": "U4-LT05"
            }
        ]
    }
});

// Human-readable learning target headings; legacy questions have no target ID.
function learningTargetInfo(id) {
    if(id==='U4-LT99')return {label:'Prerequisite / Miscellaneous Skills',title:'Foundational practice',unit:4,number:99};
    const match = /^U(\d+)-LT(\d+)$/.exec(id || '');
    if (!match) return null;
    const unit = CURRICULUM_REGISTRY['U' + match[1]];
    const target = unit?.learningTargets.find(t => t.id === id);
    return { label: 'Learning Target ' + Number(match[1]) + '.' + Number(match[2]), title: target?.title || '', unit: Number(match[1]), number: Number(match[2]) };
}
