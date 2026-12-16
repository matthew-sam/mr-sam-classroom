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
oneInequality:Object.freeze({id:'U6-S01',unit:6,name:'One-step inequalities',generator:'02-math-engine/unit-6/inequalities.js',student:'03-student-experience/inequalities.js',checker:'03-student-experience/inequalities.js',print:'04-printing/printing.js'}),
twoInequality:Object.freeze({id:'U6-S02',unit:6,name:'Two-step inequalities',generator:'02-math-engine/unit-6/inequalities.js',student:'03-student-experience/inequalities.js',checker:'03-student-experience/inequalities.js',print:'04-printing/printing.js'}),
oneStep:Object.freeze({id:'U2-S01',unit:2,name:'One-step equations',generator:'02-math-engine/unit-2/equations.js',student:'03-student-experience/equations.js',checker:'03-student-experience/equations.js',print:'04-printing/printing.js'}),
twoStep:Object.freeze({id:'U2-S02',unit:2,name:'Two-step equations',generator:'02-math-engine/unit-2/equations.js',student:'03-student-experience/equations.js',checker:'03-student-experience/equations.js',print:'04-printing/printing.js'}),
distribute:Object.freeze({id:'U2-S03',unit:2,name:'Distribute',generator:'02-math-engine/unit-2/equations.js',student:'03-student-experience/equations.js',checker:'03-student-experience/equations.js',print:'04-printing/printing.js'}),
combineTerms:Object.freeze({id:'U2-S04',unit:2,name:'Combine like terms',generator:'02-math-engine/unit-2/equations.js',student:'03-student-experience/equations.js',checker:'03-student-experience/equations.js',print:'04-printing/printing.js'}),
    systemGraph: Object.freeze({id:'U5-S01',unit:5,name:'Solve systems by graphing',generator:'02-math-engine/unit-5/systems.js',student:'03-student-experience/systems.js',checker:'03-student-experience/systems.js',print:'04-printing/printing.js'}),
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
    if(typeof problemOrType==='object'&&problemOrType?.graphTableOnly)return {...SKILL_REGISTRY.connectGraph,name:'Graph to table'};
    return SKILL_REGISTRY[type] || {id:'UNKNOWN', unit:null, name:'Unknown skill'};
}
function skillLabel(problemOrType) {
    const info = skillInfo(problemOrType);
    return (problemOrType?.learningTargetId ? problemOrType.learningTargetId + ' · ' : '') + info.id + ' · ' + info.name;
}

// Curriculum is display/reporting metadata; skill IDs and generation settings remain immutable.
const CURRICULUM_REGISTRY = Object.freeze({
U6:{"id":"U6","title":"Inequalities (Solving, Graphing, and Systems)","standards":[{"id":"A.REI.3","description":"Solve linear equations and inequalities in one variable, including equations with coefficients represented by letters.","claims":[1,2,4]},{"id":"A.REI.10/A.REI.11","description":"Represent and solve equations and inequalities graphically.","claims":[1,2,3]},{"id":"A.REI.12","description":"Represent and solve equations and inequalities graphically.","claims":[1,2]}],"learningTargets":[{"id":"U6-LT01","title":"I can solve linear inequalities for a single variable and graph the solution on a number line.","criteria":[{"id":"U6-LT01-A","text":"Read inequality symbols"},{"id":"U6-LT01-B","text":"Use inverse operations to isolate a variable"},{"id":"U6-LT01-C","text":"Determine when the sign of an inequality is flipped"},{"id":"U6-LT01-D","text":"Combine like terms and use distributive property"},{"id":"U6-LT01-E","text":"Determine open or closed point on the number line and direction of arrow for the graph"}],"standards":["A.REI.3"],"skills":["U6-S01","U6-S02"],"relatedSkills":[]},{"id":"U6-LT02","title":"I can graph a linear inequality in two variables.","criteria":[{"id":"U6-LT02-A","text":"Graph a linear equation in two variables"},{"id":"U6-LT02-B","text":"Know the difference between a solid and dotted line"},{"id":"U6-LT02-C","text":"Read inequalities accurately"},{"id":"U6-LT02-D","text":"Identify the solution region by using a test point"}],"standards":["A.REI.10/A.REI.11","A.REI.12"],"skills":[],"relatedSkills":[]}]},
U2:{"id":"U2","title":"Solving Multistep Linear Equations","standards":[{"id":"A.REI.1","description":"Explain each step in solving a simple equation as following from the equality of numbers asserted at the previous step, starting from the assumption that the original equation has a solution.","claims":[1,3,4]},{"id":"A.REI.3","description":"Solve linear equations and inequalities in one variable, including equations with coefficients represented by letters.","claims":[1,2,4]}],"learningTargets":[{"id":"U2-LT01","title":"I can write and solve equations with a single variable on both sides of the equation and verify solutions.","criteria":[{"id":"U2-LT01-A","text":"Apply the addition inverse property"},{"id":"U2-LT01-B","text":"Apply the multiplicative inverse property"},{"id":"U2-LT01-C","text":"Combine like terms"},{"id":"U2-LT01-D","text":"Use the distributive property"},{"id":"U2-LT01-E","text":"Write an equation to represent a given scenario"}],"standards":["A.REI.1","A.REI.3"],"skills":["U2-S02","U2-S03","U2-S04"],"relatedSkills":[],"displayNumber":"2.1a","subtitle":"Foundational equation skills"},{"id":"U2-LT01B","title":"I can write and solve equations with a single variable on both sides of the equation and verify solutions.","criteria":[{"id":"U2-LT01B-A","text":"Apply the addition inverse property"},{"id":"U2-LT01B-B","text":"Apply the multiplicative inverse property"},{"id":"U2-LT01B-C","text":"Combine like terms"},{"id":"U2-LT01B-D","text":"Use the distributive property"},{"id":"U2-LT01B-E","text":"Write an equation to represent a given scenario"}],"standards":["A.REI.1","A.REI.3"],"skills":[],"relatedSkills":[],"displayNumber":"2.1b","subtitle":"Multistep equation solving"},{"id":"U2-LT02","title":"I can determine if an equation has one solution, no solution or infinitely many solutions.","criteria":[{"id":"U2-LT02-A","text":"Solve a multi-step equation"},{"id":"U2-LT02-B","text":"Connect the process of solving to the number of solutions"}],"standards":["A.REI.1","A.REI.3"],"skills":[],"relatedSkills":[]}],"miscSkills":["U2-S01"]},
U5:{"id":"U5","title":"Systems of Equations","standards":[{"id":"A.REI.12","description":"Represent and solve equations and inequalities graphically.","claims":[1,2]},{"id":"A.REI.5/A.REI.6","description":"Solve systems of equations.","claims":[2,3,4]}],"learningTargets":[{"id":"U5-LT02","title":"I can write and solve a system of linear equations by graphing.","criteria":[{"id":"U5-LT02-A","text":"Graph a linear function"},{"id":"U5-LT02-B","text":"Manipulate linear functions into different forms"},{"id":"U5-LT02-C","text":"Identify a point of intersection"}],"standards":["A.REI.11"],"skills":["U5-S01"],"relatedSkills":[]},{"id":"U5-LT03","title":"I can write and solve a system of linear equations by using substitution.","criteria":[{"id":"U5-LT03-A","text":"Isolate a variable in one equation"},{"id":"U5-LT03-B","text":"Substitute an expression for a variable in an equation"},{"id":"U5-LT03-C","text":"Solve a multi-step equation"},{"id":"U5-LT03-D","text":"Record a solution as a coordinate pair"}],"standards":["A.REI.6"],"skills":[],"relatedSkills":[]}]},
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
        "miscSkills": ["U4-S02","U4-S04","U4-S01","U4-S09","U4-S10","U4-S08"],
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
                    "U4-S03"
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
                    "U4-S07"
                ],
                "relatedSkills": [],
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
    if(/^U[24]-LT99$/.test(id))return {label:'Prerequisite / Miscellaneous Skills',title:'Foundational practice',unit:Number(id[1]),number:99};
    const match = /^U(\d+)-LT(\d+)([A-Z]?)$/.exec(id || '');
    if (!match) return null;
    const unit = CURRICULUM_REGISTRY['U' + match[1]];
    const target = unit?.learningTargets.find(t => t.id === id);
    return { label: 'Learning Target ' + (target?.displayNumber || (Number(match[1]) + '.' + Number(match[2]) + match[3].toLowerCase())), title: target?.title || '', unit: Number(match[1]), number: Number(match[2]) };
}
