/* Unit 6: backward-generated inequalities. Fixed number line -10 to 10. */
function isInequalityProblem(t){return t==='oneInequality'||t==='twoInequality'}
const INEQUALITY_SYMBOLS=['<','>','<=','>='];
function inequalitySymbol(s){return ({'<':'&lt;','>':'&gt;','<=':'≤','>=':'≥'})[s]}
function reverseInequality(s){return ({'<':'>','>':'<','<=':'>=','>=':'<='})[s]}
function inequalityBaseType(t){return t==='oneInequality'?'oneStep':'twoStep'}
function validateInequalityOptions(t,o){validateUnit2Options(inequalityBaseType(t),o.slice(0,-2));if(o.at(-2)<1||o.at(-2)>15||![0,1].includes(o.at(-1)))throw Error('Select inequality symbols and valid settings.')}
function inequalityExpression(p){
 const lhs=p.factor===1?'x':p.divide?unit2Fraction(p.factor):p.factor===-1?'−x':String(p.factor).replace('-','−')+'x';
 return lhs+(p.offset?' '+signedTerm(p.offset):'')+' '+inequalitySymbol(p.symbol)+' '+String(p.rhs).replace('-','−');
}
function inequalityIdentity(p){return p.type+'|'+inequalityExpression(p)}
function inequalityPool(type,o){
 validateInequalityOptions(type,o);const baseType=inequalityBaseType(type),baseOptions=o.slice(0,-2),flags=unit2Flags(baseType,baseOptions),symbols=INEQUALITY_SYMBOLS.filter((_,i)=>o.at(-2)&(1<<i)),pool=[],seen=new Set();
 function push(b){
 if(flags&1&&(b.factor<0||!unit2Positive(b)))return;
 if(flags&2&&!unit2Nice(b))return;
 for(const symbol of symbols){const p={...b,type,symbol,solutionSymbol:b.factor<0?reverseInequality(symbol):symbol};const k=inequalityIdentity(p);if(!seen.has(k)){seen.add(k);pool.push(p)}}
 }
 for(const b of ((flags&10)===10?revisedEasyPool(baseType,baseOptions,true):unit2Pool(baseType,baseOptions))){
 push(b);
 if(o.at(-1)&&!(flags&1)&&b.factor!==1){
 const factor=-b.factor,base=b.divide?b.answer/factor:b.answer*factor;
 push({...b,factor,rhs:base+b.offset});
 }
 }
 return pool;
}
function makeInequalityProblems(s,a){const pool=inequalityPool(activityType(a.id),a.options);if(a.count>pool.length)throw Error('Not enough unique inequalities. Broaden the settings.');return (unit2Flags(inequalityBaseType(activityType(a.id)),a.options.slice(0,-2))&10)===10?balancedEasyQuestions(pool,a.count,rngFrom(s.seed)):shuffle(rngFrom(s.seed),pool).slice(0,a.count)}
function regenerateInequalityQuestion(s,problems,index,random=Math.random){
 const p=problems[index],a=s.activities.find(a=>a.id===p.activityId),pool=inequalityPool(p.type,a.options),used=new Set(problems.map(questionIdentity)),eligible=[];
 for(let i=0;i<pool.length;i++)if(!used.has(questionIdentity(pool[i])))eligible.push(i);
 if(!eligible.length)throw Error('No other unique inequality fits.');const c=eligible[Math.floor(random()*eligible.length)],updated=problems.slice();updated[index]=tagActivity(pool[c],a,null);
 return {settings:{...s,questionOverrides:{...s.questionOverrides,[s.questionOrder?.[index]??index]:c}},problems:updated};
}
function inequalityPrompt(p){return 'Solve and graph: <span class="unit2-expression">'+inequalityExpression(p)+'</span>'}
function inequalityAnswerCorrect(p,v){return unit2Integer(v.answer)===p.answer&&v.symbol===p.solutionSymbol&&v.point===p.answer&&v.closed===(p.solutionSymbol.length===2)&&v.direction===(p.solutionSymbol.startsWith('<')?'left':'right')&&(!p.explain||(unit2ExplanationSteps(p).every((s,i)=>v['explain'+i]===s.operation)&&v.flip===(p.factor<0?'yes':'no')))}
function inequalityPrintResponse(p,key){
 const explanation=p.explain?unit2ExplanationSteps(p).map((s,i)=>'<div class="print-unit2-explanation"><strong>'+(p.type==='twoInequality'?'Step '+(i+1)+': ':'')+s.label+'</strong><div class="print-unit2-operation-list">'+(key?UNIT2_OPERATIONS.find(op=>op[0]===s.operation)[1]:UNIT2_OPERATIONS.map(op=>'<span>□ '+op[1]+'</span>').join(''))+'</div></div>').join('')+'<div class="print-unit2-explanation"><strong>Flip the inequality sign?</strong><div>'+(key?(p.factor<0?'Yes':'No'):'□ Yes &nbsp; □ No')+'</div></div>':'';
 return '<div class="print-unit2-solve-columns'+(p.explain?' with-explanation':'')+'">'+(p.explain?'<div class="print-unit2-explanation-column">'+explanation+'</div>':'')+'<div class="print-unit2-equation-column"><div class="unit2-expression">'+inequalityExpression(p)+'</div><div class="print-slope">x '+(key?inequalitySymbol(p.solutionSymbol)+' '+p.answer:'________ &nbsp; ________')+'</div></div></div>';
}
