/* Unit 2 foundations. Candidate pools are deterministic; never reorder published pools. */
const UNIT2_TYPES=['oneStep','twoStep','distribute','combineTerms'];
function isUnit2Problem(type){return UNIT2_TYPES.includes(type)}
function unit2LegacyLength(type){return ({oneStep:1,twoStep:2,distribute:0,combineTerms:1})[type]}
function unit2Flags(type,o){return o[unit2LegacyLength(type)]||0}
function validateUnit2Options(type,o){
 const flags=unit2Flags(type,o);if(!Number.isInteger(flags)||flags<0||flags>((type==='oneStep'||type==='twoStep')?15:1))throw Error('Invalid Unit 2 number settings.');
 if(type==='oneStep'&&!(o[0]>=1&&o[0]<=15)||type==='twoStep'&&(![1,2,3].includes(o[0])||![1,2,3].includes(o[1]))||type==='combineTerms'&&!(o[0]>=1&&o[0]<=15))throw Error('Select at least one option in each Unit 2 setting.');
}
function signedTerm(n,v=''){return (n<0?'−':'+')+' '+(v&&Math.abs(n)===1?'':Math.abs(n))+v}
function firstTerm(n,v=''){return (n<0?'−':'')+(v&&Math.abs(n)===1?'':Math.abs(n))+v}
function unit2Fraction(n){return '<span class="fraction"><span class="numerator">x</span><span class="denominator">'+n+'</span></span>'}
function unit2Expression(p){
 if(p.type==='oneStep'||p.type==='twoStep'){
 const lhs=p.factor===1?'x':p.divide?unit2Fraction(p.factor):p.factor+'x';
 return lhs+(p.offset?' '+signedTerm(p.offset):'')+' = '+p.rhs;
 }
 if(p.type==='distribute')return p.a+'('+firstTerm(p.b,'x')+' '+signedTerm(p.c)+')';
 return p.terms.map((t,i)=>i?signedTerm(t.n,t.v):firstTerm(t.n,t.v)).join(' ');
}
function unit2Identity(p){return p.type+'|'+unit2Expression(p)}
function unit2Pool(type,o){
 validateUnit2Options(type,o);
 if((type==='oneStep'||type==='twoStep')&&(unit2Flags(type,o)&10)===10)return revisedEasyPool(type,o);
 const pool=[],seen=new Set(),flags=unit2Flags(type,o);
 function push(p){p={type,...p};if(flags&1&&!unit2Positive(p))return;if(flags&2&&!unit2Nice(p))return;if(flags&4)p.explain=true;const k=unit2Identity(p);if(!seen.has(k)){seen.add(k);pool.push(p)}}
 if(type==='oneStep'||type==='twoStep'){
 // Start with integer x, apply multiplication/division, then addition/subtraction.
 // Settings describe the inverse operation the student uses to solve, not generation.
 const addOps=type==='oneStep'?[1,2].filter(b=>o[0]&b):[1,2].filter(b=>o[0]&b);
 const mulOps=type==='oneStep'?[4,8].filter(b=>o[0]&b):[1,2].filter(b=>o[1]&b).map(b=>b===1?4:8);
 for(let x=-10;x<=10;x++){
 if(type==='oneStep')for(const op of addOps)for(let k=1;k<=10;k++){
 const offset=op===1?-k:k;push({factor:1,divide:false,offset,rhs:x+offset,answer:x});
 }
 for(const op of mulOps)for(let k=2;k<=10;k++){
 // Solve by multiplying => x/k; solve by dividing => kx.
 const divide=op===4;if(divide&&x%k)continue;
 const base=divide?x/k:k*x;
 if(type==='oneStep')push({factor:k,divide,offset:0,rhs:base,answer:x});
 else for(const a of addOps)for(let c=1;c<=10;c++){
 const offset=a===1?-c:c;push({factor:k,divide,offset,rhs:base+offset,answer:x});
 }
 }
 }
 }else if(type==='distribute'){
 for(let a=2;a<=10;a++)for(let b=-10;b<=10;b++)if(b)for(let c=-10;c<=10;c++)if(c)push({a,b,c});
 }else{
 // Each selected category is eligible, not compulsory on every question.
 // Use 2-3 groups and at least two terms per group, with nonzero combined coefficients.
 const selected=[];if(o[0]&1)selected.push('');if(o[0]&2)selected.push('x');if(o[0]&4)selected.push('y');
 const rng=rngFrom(0x2c04+o[0]);const randLetters=['a','b','c','m','n','p','r','t','z'];
 for(let k=0;k<1800;k++){
 const groups=selected.slice();if(o[0]&8)groups.push(randLetters[randint(rng,0,randLetters.length-1)]);
 shuffle(rng,groups);groups.splice(Math.min(groups.length,randint(rng,1,3)));
 const terms=[];for(const v of groups){
 let a=randint(rng,1,10)*(randint(rng,0,1)?1:-1),b=randint(rng,1,10)*(randint(rng,0,1)?1:-1);
 if(a+b===0)b=-b;terms.push({n:a,v},{n:b,v});
 }shuffle(rng,terms);push({terms,groups:[...groups].sort((a,b)=>a===''?1:b===''?-1:a.localeCompare(b))});
 }
 }
 return pool;
}
function unit2Positive(p){
 if(p.type==='oneStep'||p.type==='twoStep')return p.answer>0&&p.rhs>0&&(p.divide?p.answer/p.factor:p.answer*p.factor)>0;
 if(p.type==='distribute')return p.a>0&&p.b>0&&p.c>0;
 return p.terms.every(t=>t.n>0);
}
function unit2Nice(p){const base=p.divide?p.answer/p.factor:p.answer*p.factor;return [p.factor,p.offset,p.rhs,p.answer,base].every(n=>Math.abs(n)<10);}
function unit2ExplanationSteps(p){
 const steps=[];if(p.offset)steps.push({label:'Cancel the constant using:',operation:p.offset<0?'add':'subtract'});
 if(p.factor!==1)steps.push({label:'Isolate x using:',operation:p.divide?'multiply':'divide'});
 return steps;
}
const UNIT2_OPERATIONS=[['add','Addition'],['subtract','Subtraction'],['multiply','Multiplication'],['divide','Division']];
function makeUnit2Problems(s,a){const pool=unit2Pool(activityType(a.id),a.options);if(a.count>pool.length)throw Error('Not enough unique Unit 2 questions for these number settings. Reduce the question count or broaden the settings.');return (unit2Flags(activityType(a.id),a.options)&10)===10?balancedEasyQuestions(pool,a.count,rngFrom(s.seed)):shuffle(rngFrom(s.seed),pool).slice(0,a.count)}
function regenerateUnit2Question(s,problems,index,random=Math.random){
 const p=problems[index],a=s.activities.find(a=>a.id===p.activityId),pool=unit2Pool(p.type,a.options),used=new Set(problems.map(questionIdentity)),eligible=[];
 for(let i=0;i<pool.length;i++)if(!used.has(questionIdentity(pool[i])))eligible.push(i);
 if(!eligible.length)throw Error('No other unique question fits.');const c=eligible[Math.floor(random()*eligible.length)],updated=problems.slice();
 updated[index]=tagActivity(pool[c],a,null);return {settings:{...s,questionOverrides:{...s.questionOverrides,[s.questionOrder?.[index]??index]:c}},problems:updated};
}
function unit2Prompt(p){return (p.type==='distribute'?'Distribute: ':p.type==='combineTerms'?'Combine like terms: ':'Solve: ')+'<span class="unit2-expression">'+unit2Expression(p)+'</span>'}
function unit2Instructions(p){return p.type==='combineTerms'?'Drag or select terms to group like terms, then enter the combined coefficient in each group.':p.type==='distribute'?'Multiply both terms inside the parentheses.':p.explain?'Solve for x and select the operations used.':'Solve for x.'}
function unit2Integer(raw){const t=String(raw??'').trim().replaceAll('−','-');return /^[+-]?\d+$/.test(t)?Number(t):NaN}
function unit2AnswerCorrect(p,v){
 if(p.type==='oneStep'||p.type==='twoStep')return unit2RationalCorrect(p,v.answer)&&(!p.explain||unit2ExplanationSteps(p).every((step,i)=>v['explain'+i]===step.operation));
 if(p.type==='distribute')return unit2Integer(v.coefficient)===p.a*p.b&&unit2Integer(v.constant)===p.a*p.c;
 return p.terms.every((t,i)=>Number(v.placements?.[i])===p.groups.indexOf(t.v))&&p.groups.every((g,i)=>unit2Integer(v['sum'+i])===p.terms.filter(t=>t.v===g).reduce((sum,t)=>sum+t.n,0));
}
function unit2Combined(p){return p.groups.map(v=>({v,n:p.terms.filter(t=>t.v===v).reduce((s,t)=>s+t.n,0)}))}
function unit2PrintResponse(p,key){
 if(p.type==='oneStep'||p.type==='twoStep')return (p.explain?unit2ExplanationSteps(p).map((step,i)=>'<div class="print-unit2-explanation"><strong>'+(p.type==='twoStep'?'Step '+(i+1)+': ':'')+step.label+'</strong><div>'+ (key?UNIT2_OPERATIONS.find(op=>op[0]===step.operation)[1]:UNIT2_OPERATIONS.map(op=>'□ '+op[1]).join(' &nbsp; '))+'</div></div>').join(''):'')+'<div class="print-slope">x = '+(key?unit2AnswerLabel(p):'________')+'</div>';
 if(p.type==='distribute')return '<div class="print-slope">'+(key?firstTerm(p.a*p.b,'x')+' '+signedTerm(p.a*p.c):'________ x <span class="print-unit2-sign">±</span> ________')+'</div>';
 const combined=unit2Combined(p);
 return '<div class="print-slope">'+(key?combined.map((t,i)=>i?signedTerm(t.n,t.v):firstTerm(t.n,t.v)).join(' '):combined.map(t=>'________'+t.v).join(' + '))+'</div>';
}

/* Easy-number equations: balance solution values, use exact reduced rational answers.
   Inequalities request integer-only candidates because their number-line UI snaps to integers. */
function revisedEasyPool(type,o,integerOnly=false){
 const flags=unit2Flags(type,o),pool=[],seen=new Set();
 const addOps=[1,2].filter(b=>o[0]&b),mulOps=type==='oneStep'?[4,8].filter(b=>o[0]&b):[1,2].filter(b=>o[1]&b).map(b=>b===1?4:8);
 function push(factor,divide,offset,base){
 const rhs=base+offset,rawN=divide?base*factor:base,rawD=divide?1:factor;
 const g=gcd(Math.abs(rawN),rawD),n=rawN/g,d=rawD/g,answer=n/d;
 if(answer<1||answer>5||integerOnly&&d!==1||Math.abs(rhs)>=10||Math.abs(base)>=10||Math.abs(offset)>=10||factor>=10||flags&1&&rhs<=0)return;
 const p={type,factor,divide,offset,rhs,answer};if(d!==1){p.answerNumerator=n;p.answerDenominator=d;}if(flags&4)p.explain=true;
 const k=unit2Identity(p);if(!seen.has(k)){seen.add(k);pool.push(p)}
 }
 if(type==='oneStep')for(const op of addOps)for(let x=1;x<=5;x++)for(let k=1;k<=9;k++)push(1,false,op===1?-k:k,x);
 for(const op of mulOps)for(let factor=2;factor<=9;factor++)for(let base=1;base<=9;base++){
 const divide=op===4;
 if(type==='oneStep')push(factor,divide,0,base);
 else for(const a of addOps)for(let c=1;c<=9;c++)push(factor,divide,a===1?-c:c,base);
 }
 return pool;
}
// Sample solution buckets cyclically rather than sampling a pool dominated by x=1.
function balancedEasyQuestions(pool,count,r){
 const groups=new Map();for(const p of pool){const k=p.answerNumerator!==undefined?p.answerNumerator+'/'+p.answerDenominator:String(p.answer);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(p);}
 const whole=shuffle(r,[...groups.keys()].filter(k=>!k.includes('/'))),fraction=shuffle(r,[...groups.keys()].filter(k=>k.includes('/')));
 for(const g of groups.values())shuffle(r,g);
 const result=[];let wi=0,fi=0;
 while(result.length<count){
 const preferFraction=result.length%3===2;let chosen=null;
 for(const list of preferFraction?[fraction,whole]:[whole,fraction]){
 if(!list.length)continue;
 for(let tries=0;tries<list.length;tries++){
 const pos=list===whole?wi++:fi++,g=groups.get(list[pos%list.length]);if(g.length){chosen=g.pop();break}
 }if(chosen)break;
 }
 if(!chosen)throw Error('Not enough unique questions for these number settings.');result.push(chosen);
 }
 return result;
}
function unit2RationalCorrect(p,raw){
 const t=String(raw??'').trim().replaceAll('−','-');
 if(!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+|\d+\s*\/\s*[+-]?\d+)$/.test(t))return false;
 const n=BigInt(p.answerNumerator??p.answer),d=BigInt(p.answerDenominator??1);
 let a,b;if(t.includes('/')){const parts=t.split('/');a=BigInt(parts[0].trim());b=BigInt(parts[1].trim());}
 else if(t.includes('.')){const [whole,decimal]=t.split('.');const sign=t.startsWith('-')?-1n:1n;a=sign*BigInt((whole.replace(/^[+-]/,'')||'0')+decimal);b=10n**BigInt(decimal.length);}
 else{a=BigInt(t);b=1n;}
 return b!==0n&&a*d===n*b;
}
function unit2AnswerLabel(p){return p.answerDenominator?'<span class="fraction"><span class="numerator">'+p.answerNumerator+'</span><span class="denominator">'+p.answerDenominator+'</span></span>':String(p.answer)}

function unit2SolvePrintLayout(p,key){
 const explanations=p.explain?unit2ExplanationSteps(p).map((step,i)=>'<div class="print-unit2-explanation"><strong>'+(p.type==='twoStep'?'Step '+(i+1)+': ':'')+step.label+'</strong><div class="print-unit2-operation-list">'+(key?UNIT2_OPERATIONS.find(op=>op[0]===step.operation)[1]:UNIT2_OPERATIONS.map(op=>'<span>□ '+op[1]+'</span>').join(''))+'</div></div>').join(''):'';
 return '<div class="print-unit2-solve-columns'+(p.explain?' with-explanation':'')+'">'+(p.explain?'<div class="print-unit2-explanation-column">'+explanations+'</div>':'')+'<div class="print-unit2-equation-column"><div class="unit2-expression">'+unit2Expression(p)+'</div><div class="print-slope">x = '+(key?unit2AnswerLabel(p):'________')+'</div></div></div>';
}
