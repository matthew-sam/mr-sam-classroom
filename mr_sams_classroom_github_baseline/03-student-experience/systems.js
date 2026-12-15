/* Unit 5: sequential four-point graphing, with undo and three solution types. */
function renderSystemStudent(i,p){
 const a=studentAnswers[i],host=$('graph'+i),g=studentSettings.grid;
 const pairs=[0,1].map(j=>Array.isArray(a.points[j])?a.points[j].slice(0,2):[]);a.points=pairs;
 const active=pairs[0].length<2?0:1,total=pairs[0].length+pairs[1].length;
 const kind=a.values.solutionKind||'one';
 host.innerHTML='<div class="system-status">'+(total===4?'Both lines graphed. Enter the solution.':'Select point '+(total+1)+' of 4 — '+(active===0?'blue line':'red line'))+'</div><div class="system-grid"></div><div class="system-controls"><button type="button" class="subbtn" data-undo '+(total?'':'disabled')+'>Undo point</button></div><div class="system-solution">Solution: (<input aria-label="Intersection x" data-coordinate="sx" inputmode="numeric" '+(kind==='one'?'':'disabled')+'>, <input aria-label="Intersection y" data-coordinate="sy" inputmode="numeric" '+(kind==='one'?'':'disabled')+'>)</div><div class="system-controls"><button type="button" class="subbtn" data-kind="none" aria-pressed="'+(kind==='none')+'">No solution</button><button type="button" class="subbtn" data-kind="infinite" aria-pressed="'+(kind==='infinite')+'">Infinitely many solutions</button></div>';
 function changed(){a.feedback='';$('feedback'+i).textContent='';safeSave()}
 host.querySelector('[data-undo]').onclick=()=>{(pairs[1].length?pairs[1]:pairs[0]).pop();changed();renderSystemStudent(i,p)};
 host.querySelector('.system-grid').append(makeGrid(g,{systemLines:pairs,interactive:true,onPoint:q=>{if(total===4||pairs[active].some(z=>z.join(',')===q.join(',')))return;pairs[active].push(q);changed();renderSystemStudent(i,p)}}));
 host.querySelectorAll('[data-kind]').forEach(b=>b.onclick=()=>{a.values.solutionKind=kind===b.dataset.kind?'one':b.dataset.kind;changed();renderSystemStudent(i,p)});
 host.querySelectorAll('[data-coordinate]').forEach(input=>{const k=input.dataset.coordinate;input.value=a.values[k]??'';input.oninput=()=>{a.values[k]=input.value;a.values.solutionKind='one';changed()}});
}
function checkSystemStudent(i){
 const a=studentAnswers[i],p=studentProblems[i],correct=systemAnswerCorrect(p,a.points,a.values);
 a.feedback=correct?'Correct! Great work.':'Check both lines and the solution, then try again.';
 const el=$('feedback'+i);el.textContent=a.feedback;el.className='feedback '+(correct?'good':'bad');
}
