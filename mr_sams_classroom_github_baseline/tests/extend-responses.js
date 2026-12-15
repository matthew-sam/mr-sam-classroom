const fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.resolve(__dirname,'..');
const paths=['shared/math.js','02-math-engine/unit-4/tables.js','02-math-engine/unit-4/slope.js','02-math-engine/unit-4/connections-generator.js','02-math-engine/unit-4/slope-generator.js','02-math-engine/unit-4/plotting-generator.js','02-math-engine/unit-2/equations.js','02-math-engine/unit-6/inequalities.js','02-math-engine/unit-5/systems.js','02-math-engine/unit-4/worksheet-generator.js','02-math-engine/core/codes.js','03-student-experience/slope.js','03-student-experience/tables.js'];
const code=paths.map(p=>fs.readFileSync(root+'/'+p,'utf8')).join('\n');
const cx=vm.createContext({console});
const teacher=fs.readFileSync(root+'/01-teacher-builder/teacher.js','utf8');
vm.runInContext(code+'\n'+teacher.slice(teacher.indexOf('function tableMarkup'),teacher.indexOf('function updateTeacher')),cx);
vm.runInContext(`
const assert=(v,m)=>{if(!v)throw Error(m)};
const base={version:9,seed:123,grid:10,ordering:0,warmupBucket:'N',activities:[{id:'U4-LT05-S01',count:2,options:[103,7,0]}]};
const old=makeProblems(base);
assert(old.every(p=>p.askMask===undefined),'old codes preserve legacy slope field');
assert(JSON.stringify(makeProblems(decode(encode(base))))===JSON.stringify(old),'legacy target code roundtrip');
for(let mask=0;mask<8;mask++){
 const s={...base,activities:[{...base.activities[0],options:[103,7,4*(1+mask)]}]};
 const ps=makeProblems(s);
 assert(ps.every(p=>p.askMask===mask),'mask '+mask);
 assert(JSON.stringify(makeProblems(decode(encode(s))))===JSON.stringify(ps),'roundtrip '+mask);
 const html=tableMarkup(ps[0]);
 assert(html.includes('data-field="m"')===!!(mask&1),'slope field '+mask);
 assert(html.includes('data-field="intercept"')===!!(mask&2),'intercept field '+mask);
 assert(html.includes('data-field="eqM"')===!!(mask&4),'equation field '+mask);
 const refreshed=regenerateQuestion(s,ps,0,()=>.2);
 assert(refreshed.problems[0].askMask===mask,'regeneration mask');
 assert(JSON.stringify(makeProblems(decode(encode(refreshed.settings))))===JSON.stringify(refreshed.problems),'regeneration roundtrip');
}
assert(equationPreviewMarkup('3/2','-2').includes(' − 2'),'negative intercept');
assert(equationPreviewMarkup('3/-2','2').includes('−<span')&&equationPreviewMarkup('3/-2','2').includes(' + 2'),'negative denominator');
assert(equationPreviewMarkup('0','2')==='→ y = 2','zero slope');
assert(equationPreviewMarkup('1','0')==='→ y = x','unit slope');
assert(equationPreviewMarkup('3/0','2')===''&&equationPreviewMarkup('3/2','')==='','invalid or unfinished');
const p={type:'extend',askMask:7,n:3,d:2,rate:1.5,b:-2,xs:[0,2,4,6,8],ys:[-2,1,4,7,10],layout:0};
const f={};let values={x2:'4',y2:'4',x3:'6',y3:'7',x4:'8',y4:'10',m:'6/4',intercept:'-2',eqM:'3/2',eqB:'-2'};
studentProblems=[p];studentAnswers=[{values}];let inputs=[];
globalThis.document={getElementById:id=>id==='graph0'?{querySelectorAll:()=>inputs}:f};
function grade(){inputs=Object.entries(values).filter(([k])=>k!=='undefined').map(([field,value])=>({dataset:{field},value,classList:{toggle(){}}}));checkTable(0);return studentAnswers[0].feedback.startsWith('Correct')}
assert(grade(),'all fields correct');
values.eqM='not a number';assert(!grade(),'invalid slope rejected');values.eqM='3/2';values.eqB='2';assert(!grade(),'incorrect intercept rejected');
values.eqB='-2';values.undefined=true;assert(!grade(),'undefined button cannot pass finite relation');
const vertical={...p,undefinedSlope:true,xs:[3,3,3,3,3],ys:[-4,-2,0,2,4]};
studentProblems[0]=vertical;Object.assign(values,{x2:'3',x3:'3',x4:'3',y2:'0',y3:'2',y4:'4'});assert(grade(),'undefined relation accepted');
values.y4='8';assert(!grade(),'undefined still requires table');
console.log('EXTEND RESPONSES AND EQUATION PREVIEW PASS');
`,cx);
