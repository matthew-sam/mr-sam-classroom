const fs=require('fs'),vm=require('vm'),path=require('path'),root=path.resolve(__dirname,'..');
const names=['shared/math.js','02-math-engine/unit-4/tables.js','02-math-engine/unit-4/slope.js','02-math-engine/unit-4/connections-generator.js','02-math-engine/unit-4/slope-generator.js','02-math-engine/unit-4/plotting-generator.js','02-math-engine/unit-2/equations.js','02-math-engine/unit-6/inequalities.js','02-math-engine/unit-5/systems.js','02-math-engine/unit-4/worksheet-generator.js','02-math-engine/core/codes.js'];
const context=vm.createContext({console});
vm.runInContext(names.map(n=>fs.readFileSync(path.join(root,n),'utf8')).join('\n')+`
const targets=['U2-LT01','U4-LT01','U4-LT02','U4-LT03','U4-LT04','U4-LT05','U5-LT02','U6-LT01'];
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function assert(ok,msg){if(!ok)throw Error(msg)}
for(const grid of [5,10])for(let seed=1;seed<=15;seed++){
 const s=masterySettings(targets,seed,grid),p=makeProblems(s);
 assert(p.length===targets.length*3&&targets.every(t=>p.filter(q=>q.learningTargetId===t).length===3&&masteryActivitiesForTarget(t).every(id=>p.some(q=>q.activityId===id))),'mastery counts');
 assert(eq(p,makeProblems(decode(encode(s)))),'mastery round trip');
 const m={...s,mastery:false,ordering:1},before=makeProblems(m);
 assert(eq(before,makeProblems(decode(encode(m)))),'legacy LT payload');
 const move=reorderTargetQuestions(m,0,targets.length*3-1);
 assert(eq(move.problems,[...before.slice(1),before[0]]),'move retains questions');
 assert(eq(move.problems,makeProblems(decode(encode(move.settings)))),'order round trip');
 const change=regenerateQuestion(move.settings,move.problems,targets.length*3-1,()=>0.5);
 assert(eq(change.problems,makeProblems(decode(encode(change.settings)))),'regeneration round trip');
 assert(eq(change.problems.slice(0,targets.length*3-1),move.problems.slice(0,targets.length*3-1)),'other questions unchanged');
}
console.log('MASTERY AND CUSTOM ORDER PASS: 30 seeds/grid combinations');
`,context);
