const fs=require('fs'),vm=require('vm'),path=require('path'),root=path.resolve(__dirname,'..');
const names=['shared/math.js','02-math-engine/unit-4/tables.js','02-math-engine/unit-4/slope.js','02-math-engine/unit-4/connections-generator.js','02-math-engine/unit-4/slope-generator.js','02-math-engine/unit-4/plotting-generator.js','02-math-engine/unit-2/equations.js','02-math-engine/unit-6/inequalities.js','02-math-engine/unit-5/systems.js','02-math-engine/unit-4/worksheet-generator.js','02-math-engine/core/codes.js'];
vm.runInNewContext(names.map(n=>fs.readFileSync(path.join(root,n),'utf8')).join('\n')+`
let tested=0;const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
for(const [type,opts] of [['oneStep',[[1],[2],[4],[8],[15]]],['twoStep',[[1,1],[1,2],[2,1],[2,2],[3,3]]],['distribute',[[]]],['combineTerms',[[1],[2],[4],[8],[15]]]])for(const options of opts){
 const id=TARGET_ACTIVITIES.find(a=>a[1]===type)[0],s={version:9,seed:123,grid:5,ordering:0,warmupBucket:'N',skillOrder:true,activities:[{id,count:12,options}]};
 const p=makeProblems(s);if(!eq(p,makeProblems(decode(encode(s)))))throw Error('roundtrip');
 for(const q of p){let v;if(type==='oneStep'||type==='twoStep'){if((q.divide?q.answer/q.factor:q.answer*q.factor)+q.offset!==q.rhs)throw Error('equation');v={answer:q.answer};}
 else if(type==='distribute')v={coefficient:q.a*q.b,constant:q.a*q.c};
 else{v={placements:Object.fromEntries(q.terms.map((t,i)=>[i,q.groups.indexOf(t.v)]))};unit2Combined(q).forEach((t,i)=>v['sum'+i]=t.n);}
 if(!unit2AnswerCorrect(q,v)||unit2AnswerCorrect(q,{}))throw Error('grading');}
 const r=regenerateQuestion(s,p,0,()=>.5);if(!eq(r.problems,makeProblems(decode(encode(r.settings)))))throw Error('regen');tested++;
}
console.log('UNIT 2 PASS: '+tested+' settings combinations');
`,{console});
