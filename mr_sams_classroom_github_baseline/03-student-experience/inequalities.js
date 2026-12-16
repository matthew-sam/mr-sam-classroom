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
 if(onPoint){svg.setAttribute('aria-label','Select an integer boundary on the number line');svg.onclick=e=>{const r=svg.getBoundingClientRect(),n=Math.round(((e.clientX-r.left)*660/r.width-30)/30)-10;const raw=((e.clientX-r.left)*660/r.width-30)/30-10;onPoint(Math.max(-10,Math.min(10,n)),raw)};svg.style.cursor='crosshair'}
 return svg;
}
function renderInequalityStudent(i,p){
 const a=studentAnswers[i],v=a.values,host=$('graph'+i);
 function changed(){a.feedback='';$('feedback'+i).textContent='';safeSave()}
 function choices(key,items){return '<div class="inequality-choices">'+items.map(([val,label])=>'<button type="button" class="subbtn" data-ineq-key="'+key+'" data-ineq-val="'+String(val).replaceAll('<','&lt;').replaceAll('>','&gt;')+'" aria-pressed="'+(String(v[key])===String(val))+'">'+label+'</button>').join('')+'</div>'}
 host.innerHTML='<div class="unit2-solve-columns inequality-solve-columns'+(p.explain?' with-explanation':'')+'"><div class="unit2-solve-question"><div class="unit2-solve-expression">'+inequalityExpression(p)+'</div><div class="unit2-answer">x <span class="inequality-selected-symbol">'+(v.symbol?inequalitySymbol(v.symbol):'?')+'</span> <input data-ineq-answer inputmode="numeric" aria-label="Solution boundary"></div>'+choices('symbol',INEQUALITY_SYMBOLS.map(s=>[s,inequalitySymbol(s)]))+'</div></div><div class="inequality-graph"><strong>Graph the solution</strong><div class="inequality-line-host"></div><p class="hint">Click to place a point. Click another location for the arrow; click the point again to open or close it.</p><button type="button" class="subbtn" data-clear-line>Clear graph</button>'+'</div>'+(p.explain?'<div class="unit2-explanation">'+unit2ExplanationSteps(p).map((s,j)=>'<div class="unit2-explain-step"><strong>'+s.label+'</strong>'+choices('explain'+j,UNIT2_OPERATIONS)+'</div>').join('')+'<strong>Flip the inequality sign?</strong>'+choices('flip',[['yes','Yes'],['no','No']])+'</div>':'');
 const explanation=host.querySelector('.unit2-explanation');if(explanation)host.querySelector('.unit2-solve-columns').prepend(explanation);
 const input=host.querySelector('[data-ineq-answer]');input.value=v.answer??'';input.oninput=()=>{v.answer=input.value;changed()};
 host.querySelector('[data-clear-line]').onclick=()=>{delete v.point;delete v.closed;delete v.direction;changed();renderInequalityStudent(i,p)};
 host.querySelector('.inequality-line-host').append(makeNumberLine({point:v.point,closed:v.closed,direction:v.direction,onPoint:(n,raw)=>{applyNumberLineClick(v,n,raw);changed();renderInequalityStudent(i,p)}}));
 host.querySelectorAll('[data-ineq-key]').forEach(b=>b.onclick=()=>{const k=b.dataset.ineqKey;v[k]=k==='closed'?b.dataset.ineqVal==='true':b.dataset.ineqVal;changed();renderInequalityStudent(i,p)});
}
function checkInequalityStudent(i){const a=studentAnswers[i],correct=inequalityAnswerCorrect(studentProblems[i],a.values);a.feedback=correct?'Correct! Great work.':'Check your inequality, explanation and number line.';const el=$('feedback'+i);el.textContent=a.feedback;el.className='feedback '+(correct?'good':'bad')}

function applyNumberLineClick(v,n,raw=n){if(!Number.isInteger(v.point)){v.point=n;v.closed=true;delete v.direction;}else if(n===v.point&&Math.abs(raw-v.point)<0.5){v.closed=!v.closed;}else{v.direction=raw<v.point?'left':'right';}return v;}
