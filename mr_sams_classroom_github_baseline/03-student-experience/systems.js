/* Unit 5 student UI: two independent lines on the existing coordinate grid. */
function renderSystemStudent(i,p){
 const a=studentAnswers[i],host=$('graph'+i),g=studentSettings.grid;
 const pairs=[0,1].map(j=>Array.isArray(a.points[j])?a.points[j]:[]);a.points=pairs;
 const active=a.values.activeLine===1?1:0;
 host.innerHTML='<div class="system-controls"><button type="button" class="subbtn" data-line="0" aria-pressed="'+(active===0)+'">Line 1 (solid)</button><button type="button" class="subbtn" data-line="1" aria-pressed="'+(active===1)+'">Line 2 (dashed)</button><button type="button" class="subbtn" data-undo>Undo selected line</button></div><div class="system-status">Line 1: '+pairs[0].length+'/2 points · Line 2: '+pairs[1].length+'/2 points</div><div class="system-grid"></div><div class="system-solution">Solution: (<input aria-label="Intersection x" data-coordinate="sx" inputmode="numeric">, <input aria-label="Intersection y" data-coordinate="sy" inputmode="numeric">)</div>';
 function changed(){a.feedback='';$('feedback'+i).textContent='';safeSave()}
 host.querySelectorAll('[data-line]').forEach(b=>b.onclick=()=>{a.values.activeLine=Number(b.dataset.line);renderSystemStudent(i,p);safeSave()});
 host.querySelector('[data-undo]').onclick=()=>{pairs[active].pop();changed();renderSystemStudent(i,p)};
 host.querySelector('.system-grid').append(makeGrid(g,{systemLines:pairs,interactive:true,onPoint:q=>{if(pairs[active].some(z=>z.join(',')===q.join(',')))return;if(pairs[active].length===2)pairs[active]=[];pairs[active].push(q);changed();renderSystemStudent(i,p)}}));
 host.querySelectorAll('[data-coordinate]').forEach(input=>{const k=input.dataset.coordinate;input.value=a.values[k]??'';input.oninput=()=>{a.values[k]=input.value;changed()}});
}
function checkSystemStudent(i){
 const a=studentAnswers[i],p=studentProblems[i],correct=systemAnswerCorrect(p,a.points,a.values);
 a.feedback=correct?'Correct! Great work.':'Check both lines and the intersection, then try again.';
 const el=$('feedback'+i);el.textContent=a.feedback;el.className='feedback '+(correct?'good':'bad');
}
