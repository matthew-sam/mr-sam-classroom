/* Number-line UI, shared with printed answer keys. */
function makeNumberLine({point=null,closed=null,direction=null,onPoint=null}={}){
 const N='http://www.w3.org/2000/svg',svg=document.createElementNS(N,'svg');svg.setAttribute('viewBox','0 0 660 88');svg.setAttribute('class','inequality-number-line');svg.setAttribute('role','img');svg.setAttribute('aria-label','Number line from negative ten to ten');
 const X=n=>30+(n+10)*30,Y=35;
 function add(tag,attrs,text){const e=document.createElementNS(N,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(text!==undefined)e.textContent=text;svg.append(e);return e}
 add('path',{d:'M12 35H648 M12 35l9 -5 M12 35l9 5 M648 35l-9 -5 M648 35l-9 5',stroke:'#374151','stroke-width':2,fill:'none'});
 for(let n=-10;n<=10;n++){add('line',{x1:X(n),y1:Y-6,x2:X(n),y2:Y+6,stroke:'#374151'});add('text',{x:X(n),y:60,'text-anchor':'middle',fill:'#374151','font-size':14},n)}
 if(Number.isInteger(point)&&Math.abs(point)<=10){
 const x=X(point);if(direction==='left'||direction==='right'){const end=direction==='left'?9:651;add('path',{d:'M'+x+' '+Y+'H'+end+' M'+end+' '+Y+'l'+(direction==='left'?10:-10)+' -7 M'+end+' '+Y+'l'+(direction==='left'?10:-10)+' 7',stroke:'#176e99','stroke-width':3.5,fill:'none'});}
 add('circle',{cx:x,cy:Y,r:6,fill:closed===true?'#176e99':'white',stroke:'#176e99','stroke-width':2.5});
 }
 if(onPoint){svg.setAttribute('aria-label','Select an integer boundary on the number line');svg.onclick=e=>{const r=svg.getBoundingClientRect(),n=Math.round(((e.clientX-r.left)*660/r.width-30)/30)-10;if(n>=-10&&n<=10)onPoint(n)};svg.style.cursor='crosshair'}
 return svg;
}
function renderInequalityStudent(i,p){
 const a=studentAnswers[i],v=a.values,host=$('graph'+i);
 function changed(){a.feedback='';$('feedback'+i).textContent='';safeSave()}
 function choices(key,items){return '<div class="inequality-choices">'+items.map(([val,label])=>'<button type="button" class="subbtn" data-ineq-key="'+key+'" data-ineq-val="'+String(val).replaceAll('<','&lt;').replaceAll('>','&gt;')+'" aria-pressed="'+(String(v[key])===String(val))+'">'+label+'</button>').join('')+'</div>'}
 host.innerHTML='<div class="unit2-answer">x <span class="inequality-selected-symbol">'+(v.symbol?inequalitySymbol(v.symbol):'?')+'</span> <input data-ineq-answer inputmode="numeric" aria-label="Solution boundary"></div>'+choices('symbol',INEQUALITY_SYMBOLS.map(s=>[s,inequalitySymbol(s)]))+'<div class="inequality-graph"><strong>Graph the solution</strong><div class="inequality-line-host"></div><label>Boundary point: <select data-boundary><option value="">Select point</option>'+Array.from({length:21},(_,j)=>'<option value="'+(j-10)+'">'+(j-10)+'</option>').join('')+'</select></label>'+choices('closed',[[false,'○ Open'],[true,'● Closed']])+choices('direction',[['left','← Left'],['right','Right →']])+'</div>'+(p.explain?'<div class="unit2-explanation">'+unit2ExplanationSteps(p).map((s,j)=>'<div class="unit2-explain-step"><strong>'+s.label+'</strong>'+choices('explain'+j,UNIT2_OPERATIONS)+'</div>').join('')+'<strong>Flip the inequality sign?</strong>'+choices('flip',[['yes','Yes'],['no','No']])+'</div>':'');
 const explanation=host.querySelector('.unit2-explanation');if(explanation)host.prepend(explanation);
 const input=host.querySelector('[data-ineq-answer]');input.value=v.answer??'';input.oninput=()=>{v.answer=input.value;changed()};
 const boundary=host.querySelector('[data-boundary]');boundary.value=v.point??'';boundary.onchange=()=>{if(boundary.value==='')delete v.point;else v.point=Number(boundary.value);changed();renderInequalityStudent(i,p)};
 host.querySelector('.inequality-line-host').append(makeNumberLine({point:v.point,closed:v.closed,direction:v.direction,onPoint:n=>{v.point=n;changed();renderInequalityStudent(i,p)}}));
 host.querySelectorAll('[data-ineq-key]').forEach(b=>b.onclick=()=>{const k=b.dataset.ineqKey;v[k]=k==='closed'?b.dataset.ineqVal==='true':b.dataset.ineqVal;changed();renderInequalityStudent(i,p)});
}
function checkInequalityStudent(i){const a=studentAnswers[i],correct=inequalityAnswerCorrect(studentProblems[i],a.values);a.feedback=correct?'Correct! Great work.':'Check your inequality, explanation and number line.';const el=$('feedback'+i);el.textContent=a.feedback;el.className='feedback '+(correct?'good':'bad')}
