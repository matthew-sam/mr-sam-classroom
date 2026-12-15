const fs=require('fs'),vm=require('vm'),path=require('path'),root=path.resolve(__dirname,'..');
const names=['shared/math.js','02-math-engine/unit-4/tables.js','02-math-engine/unit-4/slope.js','02-math-engine/unit-4/connections-generator.js','02-math-engine/unit-4/slope-generator.js','02-math-engine/unit-4/plotting-generator.js','02-math-engine/unit-2/equations.js','02-math-engine/unit-6/inequalities.js','02-math-engine/unit-5/systems.js','02-math-engine/unit-4/worksheet-generator.js','02-math-engine/core/codes.js'];
vm.runInNewContext(names.map(n=>fs.readFileSync(path.join(root,n),'utf8')).join('\n')+`
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const compare=(a,b,s)=>s==='<'?a<b:s==='>'?a>b:s==='<='?a<=b:a>=b;
let checks=0;
for(const [type,base] of [['oneInequality',[15]],['twoInequality',[3,3]]])for(const flags of [0,1,2,3,4,5,6,7])for(const negative of [0,1])for(const symbols of [1,2,4,8,15]){
 const options=[...base,flags,symbols,negative],s={version:9,seed:123,grid:5,ordering:0,warmupBucket:'N',skillOrder:true,activities:[{id:TARGET_ACTIVITIES.find(a=>a[1]===type)[0],count:4,options}]};
 const ps=makeProblems(s);if(!eq(ps,makeProblems(decode(encode(s)))))throw Error('roundtrip');
 for(const p of ps){
  if(p.answer<-10||p.answer>10||!Number.isInteger(p.answer))throw Error('boundary');
  for(const x of [p.answer-1,p.answer,p.answer+1]){
   const y=(p.divide?x/p.factor:x*p.factor)+p.offset;
   if(compare(y,p.rhs,p.symbol)!==compare(x,p.answer,p.solutionSymbol))throw Error('sign reversal');
  }
  const v={answer:p.answer,symbol:p.solutionSymbol,point:p.answer,closed:p.solutionSymbol.length===2,direction:p.solutionSymbol.startsWith('<')?'left':'right',flip:p.factor<0?'yes':'no'};
  unit2ExplanationSteps(p).forEach((step,i)=>v['explain'+i]=step.operation);
  if(!inequalityAnswerCorrect(p,v)||inequalityAnswerCorrect(p,{...v,direction:v.direction==='left'?'right':'left'})||inequalityAnswerCorrect(p,{...v,closed:!v.closed}))throw Error('grading');
  checks++;
 }
 const r=regenerateQuestion(s,ps,0,()=>.5);if(!eq(r.problems,makeProblems(decode(encode(r.settings)))))throw Error('regen');
}
console.log('UNIT 6 PASS: '+checks+' questions');
`,{console});
