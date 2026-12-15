/* Unit 2 response UI. Sorting supports drag/drop and click-to-place for touch and keyboard. */
function renderUnit2Student(i,p){
 const a=studentAnswers[i],host=$('graph'+i),v=a.values;
 function changed(){a.feedback='';$('feedback'+i).textContent='';safeSave()}
 function input(name,label){return '<input type="text" inputmode="'+(name==='answer'?'text':'numeric')+'" data-unit2-value="'+name+'" aria-label="'+label+'" autocomplete="off">'}
 if(p.type==='oneStep'||p.type==='twoStep')host.innerHTML='<div class="unit2-answer">x = '+input('answer','Solution for x')+'</div><div class="fraction-preview unit2-rational-preview"></div>';
 else if(p.type==='distribute')host.innerHTML='<div class="unit2-answer">'+input('coefficient','Coefficient of x')+' x <button type="button" class="unit2-sign-button" aria-label="Change constant sign">'+(String(v.constant??'').startsWith('-')||v.constantSign===-1?'−':'+')+'</button> '+input('constant','Constant magnitude')+'</div><div class="fraction-preview unit2-expanded-preview"></div>';
 else{
 const placements=v.placements&&typeof v.placements==='object'?v.placements:{};v.placements=placements;
 const selected=Number.isInteger(v.selectedTerm)?v.selectedTerm:-1;
 const tile=(t,j)=>'<button type="button" draggable="true" class="term-tile'+(selected===j?' selected':'')+'" data-term="'+j+'" aria-pressed="'+(selected===j)+'">'+firstTerm(t.n,t.v)+'</button>';
 const available=p.terms.map((t,j)=>placements[j]===undefined?tile(t,j):'').join('');
 host.innerHTML='<div class="term-bank" data-zone="-1" tabindex="0" role="group" aria-label="Unsorted terms">'+(available||'<span class="muted">All terms placed</span>')+'</div><div class="term-groups">'+p.groups.map((g,k)=> (k?'<span class="term-plus">+</span>':'')+'<div class="term-group"><div class="term-zone" data-zone="'+k+'" tabindex="0" role="button" aria-label="Place '+(g?g+' terms':'constants')+' here"><strong>'+(g?g+' terms':'Constants')+'</strong><div class="term-tiles">'+p.terms.map((t,j)=>placements[j]===k?tile(t,j):'').join('')+'</div></div><div class="term-total">'+input('sum'+k,g?'Combined coefficient of '+g:'Combined constant')+g+'</div></div>').join('')+'</div><p class="hint unit2-hint">Drag terms into groups, or select a term and click a group. Drag back to the bank to change your answer.</p>';
 function move(j,k){if(!Number.isInteger(j)||j<0||j>=p.terms.length||k<-1||k>=p.groups.length)return;if(k===-1)delete placements[j];else placements[j]=k;v.selectedTerm=-1;changed();renderUnit2Student(i,p)}
 host.querySelectorAll('[data-term]').forEach(b=>{
 b.ondragstart=e=>{e.dataTransfer.setData('text/plain',b.dataset.term);e.dataTransfer.effectAllowed='move'};
 b.onclick=e=>{e.stopPropagation();const j=Number(b.dataset.term);v.selectedTerm=selected===j?-1:j;safeSave();renderUnit2Student(i,p)};
 });
 host.querySelectorAll('[data-zone]').forEach(zone=>{
 const k=Number(zone.dataset.zone);zone.ondragover=e=>{e.preventDefault();e.dataTransfer.dropEffect='move';zone.classList.add('drag-over')};
 zone.ondragleave=()=>zone.classList.remove('drag-over');zone.ondrop=e=>{e.preventDefault();e.stopPropagation();zone.classList.remove('drag-over');const raw=e.dataTransfer.getData('text/plain');if(/^\d+$/.test(raw))move(Number(raw),k)};
 zone.onclick=()=>{if(selected>=0)move(selected,k)};zone.onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&e.target===zone&&selected>=0){e.preventDefault();move(selected,k)}};
 });
 }
 if(p.explain){host.insertAdjacentHTML('afterbegin','<div class="unit2-explanation">'+unit2ExplanationSteps(p).map((step,j)=>'<div class="unit2-explain-step"><strong>'+(p.type==='twoStep'?'Step '+(j+1)+': ':'')+step.label+'</strong><div class="unit2-operation-options">'+UNIT2_OPERATIONS.map(([op,label])=>'<button type="button" class="subbtn" data-explain-step="'+j+'" data-operation="'+op+'" aria-pressed="'+(v['explain'+j]===op)+'">'+label+'</button>').join('')+'</div></div>').join('')+'</div>');host.querySelectorAll('[data-explain-step]').forEach(b=>b.onclick=()=>{v['explain'+b.dataset.explainStep]=b.dataset.operation;changed();host.querySelectorAll('[data-explain-step="'+b.dataset.explainStep+'"]').forEach(e=>e.setAttribute('aria-pressed',String(e===b)))});}
 function updateExpandedPreview(){const preview=host.querySelector('.unit2-rational-preview');if(preview){preview.replaceChildren();const m=String(v.answer??'').trim().match(/^([+-]?\d+)\s*\/\s*([+-]?\d+)$/);if(m&&Number(m[2])!==0){const frac=document.createElement('span');frac.className='fraction';for(const [k,val] of [['numerator',m[1]],['denominator',m[2]]]){const s=document.createElement('span');s.className=k;s.textContent=val;frac.append(s)}preview.append(frac)}}const el=host.querySelector('.unit2-expanded-preview');if(!el)return;const n=unit2Integer(v.coefficient),c=unit2Integer(v.constant);el.textContent=Number.isFinite(n)&&Number.isFinite(c)?'→ '+firstTerm(n,'x')+' '+signedTerm(c):''}
 host.querySelectorAll('[data-unit2-value]').forEach(el=>{const k=el.dataset.unit2Value;el.value=k==='constant'?String(v[k]??'').replace(/^[-−+]/,''):v[k]??'';el.oninput=()=>{if(k==='constant'){const raw=el.value.trim().replaceAll('−','-');const sign=raw.startsWith('-')?-1:raw.startsWith('+')?1:v.constantSign===-1||String(v.constant??'').startsWith('-')?-1:1;v.constantSign=sign;el.value=raw.replace(/^[-+]/,'');v[k]=el.value?(sign===-1?'-':'')+el.value:'';host.querySelector('.unit2-sign-button').textContent=sign===-1?'−':'+';}else v[k]=el.value;changed();updateExpandedPreview()}});
 const signButton=host.querySelector('.unit2-sign-button');if(signButton)signButton.onclick=()=>{const sign=signButton.textContent==='−'?1:-1;v.constantSign=sign;const magnitude=String(v.constant??'').replace(/^[-−+]/,'');v.constant=magnitude?(sign===-1?'-':'')+magnitude:'';signButton.textContent=sign===-1?'−':'+';changed();updateExpandedPreview()};updateExpandedPreview();
}
function checkUnit2Student(i){
 const a=studentAnswers[i],p=studentProblems[i],correct=unit2AnswerCorrect(p,a.values);a.feedback=correct?'Correct! Great work.':'Not quite. Check your work and try again.';const el=$('feedback'+i);el.textContent=a.feedback;el.className='feedback '+(correct?'good':'bad');
}
