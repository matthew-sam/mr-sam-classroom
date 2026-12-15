const fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.resolve(__dirname,'..');
const paths=['shared/math.js','02-math-engine/unit-4/tables.js','02-math-engine/unit-4/slope.js','02-math-engine/unit-4/connections-generator.js','02-math-engine/unit-4/slope-generator.js','02-math-engine/unit-4/plotting-generator.js','02-math-engine/unit-2/equations.js','02-math-engine/unit-6/inequalities.js','02-math-engine/unit-5/systems.js','02-math-engine/unit-4/worksheet-generator.js','02-math-engine/core/codes.js','shared/skill-registry.js','04-printing/printing.js'];
const ctx=vm.createContext({console});
vm.runInContext(paths.map(p=>fs.readFileSync(root+'/'+p,'utf8')).join('\n').replace(/\$\('printBlank'\)\.onclick[^\n]*\n\$\('printKey'\)\.onclick[^\n]*/,''),ctx);
vm.runInContext(`
const assert=(v,m)=>{if(!v)throw Error(m)};
const settings={version:9,seed:12345,grid:10,ordering:0,warmupBucket:'N',activities:[
{id:'U4-LT04-S07',count:3,options:[103,7]},{id:'U4-LT01-S07',count:6,options:[103,1]},{id:'U4-LT02-S05',count:2,options:[103,1,0]}]};
const grouped=makeProblems(settings);
const pages=planPrintPages(grouped,0);
assert(JSON.stringify(pages.map(x=>x.indices.length))==='[4,2,2,3]','grouped page sizes');
assert(JSON.stringify(pages.map(x=>x.targetId))==='["U4-LT01","U4-LT01","U4-LT02","U4-LT04"]','grouped target order');
assert(JSON.stringify(pages.flatMap(x=>x.indices))===JSON.stringify(grouped.map((_,i)=>i)),'global numbering');
assert(JSON.stringify(makeProblems(decode(encode(settings))))===JSON.stringify(grouped),'grouped code roundtrip');
const mixed=makeProblems({...settings,ordering:1});
const mixedPages=planPrintPages(mixed,1);
assert(JSON.stringify(mixedPages.map(x=>x.indices.length))==='[4,4,3]'&&mixedPages.every(x=>x.targetId===null),'mixed page sizes');
assert(mixed.some((p,i)=>p.learningTargetId!==grouped[i].learningTargetId),'mixed shuffle');
assert(JSON.stringify(makeProblems(decode(encode({...settings,ordering:1}))))===JSON.stringify(mixed),'mixed code roundtrip');
assert(learningTargetInfo('U4-LT01').label==='Learning Target 4.1','target title');
assert(learningTargetInfo('U12-LT03').label==='Learning Target 12.3','future unit title');
assert(planPrintPages(Array.from({length:6},()=>({type:'graph'})),0).length===2,'legacy pagination');
assert(planPrintPages([],0).length===0,'empty pagination');
const refreshed=regenerateQuestion(settings,grouped,5,()=>0.1);
assert(JSON.stringify(planPrintPages(refreshed.problems,0))===JSON.stringify(pages),'regeneration preserves pages');
assert(JSON.stringify(makeProblems(decode(encode(refreshed.settings))))===JSON.stringify(refreshed.problems),'regenerated code roundtrip');
console.log('ORDERING AND PRINT PAGINATION PASS');
`,ctx);
