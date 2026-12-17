/*
 * FILE: ui/teacher.js
 * DOES: Teacher settings, previews and published codes.
 * CHANGE HERE: Edit how existing settings are read and displayed. Add IDs to index.html if new controls are introduced.
 * IMPORTANT: Generated files in dist/ are outputs, not source files.
 * UI elements live in index.html; shared settings/code handling may require changes in several files.
 */

// Read worksheet and warm-up options from the teacher controls.
function readSettings() {
 refreshSkillRanks();
 const s={version:9,seed:crypto.getRandomValues(new Uint32Array(1))[0],grid:Number(document.querySelector('input[name="gridSizeChoice"]:checked').value),ordering:Number($('ordering').value),warmupBucket:$('warmupBucket').value,activities:[]};
 for(const card of document.querySelectorAll('.worksheet-config [data-activity-id]')){
 const id=card.dataset.activityId,type=activityType(id),count=Number(card.querySelector('input[type=number]').value);
 if(!count)continue;
 const options=readActivityOptions(card,id);
 s.activities.push({id,count,options});
 }
 if(s.ordering===0){s.skillOrder=true;s.activities.sort((a,b)=>skillPracticeRank(a.id)-skillPracticeRank(b.id));}
 validate(s);return s;
}
function readActivityOptions(card,id){const type=activityType(id);
 const checked=name=>!!card.querySelector('[data-setting="'+name+'"]')?.checked;
 const bits=names=>names.reduce((n,[name,b])=>n|(checked(name)?b:0),0);
 return TARGET_FIELDS[type].map(name=>{
 if(name==='mask')return 64|bits([['pos',1],['neg',2],['frac',4],['zero',8],['graphUndefined',16],['whole',32]]);
 if(name==='formMask')return bits([['formFull',1],['formNoM',2],['formNoB',4]]);
 if(name==='twoPointAid'&&id==='U4-LT05-S06')return 8|(+checked('twoPointAid'))|(+checked('twoPointTable')<<1)|(+checked('twoPointYAxis')<<2);
 if(['twoPointAid','connectZeroCenter'].includes(name))return +checked(name);
 if(name.endsWith('Layout')){const h=card.querySelector('[data-layout-choice="0"]').checked,v=card.querySelector('[data-layout-choice="1"]').checked;if(!h&&!v)throw Error('Choose a table layout for '+id+'.');const layout=h&&v?2:v?1:0;return name==='extendLayout'?layout+4*(1+[...card.querySelectorAll('[data-mask-group="extendAsk"]:checked')].reduce((n,e)=>n|Number(e.value),0)):layout}
 if(['U4-LT04-S07','U4-LT05-S05','U4-LT05-S06'].includes(id)&&name.endsWith('Ask'))return 4;
 const mask=[...card.querySelectorAll('[data-mask-group="'+name+'"]:checked')].reduce((n,e)=>n|Number(e.value),0);
 return mask | (name==='unit2Flags' && (mask&2) && ['oneStep','twoStep','oneInequality','twoInequality'].includes(type)?8:0) | (['extendSlopeMask','outputsSlopeMask','slopeTableMask','slopePointsMask','slopeGraphMask'].includes(name)?64:0) | (name==='outputsSlopeMask'?128:0);
 });
}
function setMode(mode) {
    const teacher = mode === 'teacher';
    if ($('teacherView')) $('teacherView').hidden = !teacher;
    if ($('studentView')) $('studentView').hidden = teacher;
    if ($('teacherNav')) $('teacherNav').hidden = !teacher
}
// Construct a student preview link with a class code in the URL.
function studentURL(code) {
    const url = new URL(location.href);
    url.search = '';
    url.hash = '';
    url.searchParams.set('student', '1');
    if (code) url.searchParams.set('code', code.replace(/-/g, ''));
    return url.href
}
function tableMarkup(p, { print = false, key = false } = {}) {
    const vertical = p.layout === 1;
    let rows = '';
    function cell(kind, i) {
        const missing = p.type === 'extend' ? i >= 2 : kind === 'y' && i >= 1;
        const answer = kind === 'x' ? p.xs[i] : p.ys[i];
        if (!missing || key) return '<td class="given">' + answer + '</td>';
        if (print) return '<td class="blank">&nbsp;</td>';
        const phrase = kind === 'x' ? 'Input x' : 'Output y';
        return '<td><input type="text" inputmode="numeric" aria-label="' + phrase + ' row ' + (i + 1) + '" data-field="' + kind + i + '" autocomplete="off" spellcheck="false"></td>'
    }
    if (vertical) {
        rows = '<tr><th scope="col">x</th><th scope="col">y</th></tr>';
        for (let i = 0; i < 5; i++)rows += '<tr>' + cell('x', i) + cell('y', i) + '</tr>';
    } else {
        rows = '<tr><th scope="row">x</th>' + p.xs.map((_, i) => cell('x', i)).join('') + '</tr><tr><th scope="row">y</th>' + p.ys.map((_, i) => cell('y', i)).join('') + '</tr>'
    }
    const table = '<table class="' + (print ? 'print-table' : 'data-table') + (vertical ? ' vertical' : '') + '"><tbody>' + rows + '</tbody></table>';
    const slope = p.type === 'extend' && p.askMask !== undefined ? extendResponse(p,{print,key}) : p.type === 'extend' ? (
        print ? '<div class="print-slope">Slope (m) = ' + (key ? (p.undefinedSlope ? 'Undefined' : (p.d > 1 ? fractionMarkup(p.n,p.d) : p.rate)) : '____________') + '</div>' :
        '<label class="slope-response">Slope (m) = <input type="text" inputmode="text" data-field="m" aria-label="Slope m" placeholder="e.g. 2/3 or undefined" autocomplete="off"></label>'
    ) : '';
    const example = print && key && p.type === 'outputs' && p.verticalX !== undefined ? '<div class="print-slope">Example answers; any distinct integers work.</div>' : '';
    return table + slope + example;
}
// New extend-table assignments may request any combination of responses.
// Vertical lines use the same explicit Undefined convention as slope practice.
function extendResponse(p,{print=false,key=false}={}){
    const mask=p.askMask;
    if(!mask)return '';
    if(print){
        if(p.undefinedSlope && key)return ((mask&1)?'<div class="print-slope">Slope (m) = Undefined</div>':'')+((mask&2)?'<div class="print-slope">Y-intercept: '+(p.xs[0]===0?'Not unique':'None')+'</div>':'')+((mask&4)?'<div class="print-slope">Equation: x = '+p.xs[0]+'</div>':'');
        return ((mask&1)?'<div class="print-slope">Slope (m) = '+(key?fractionMarkup(p.n,p.d):'____________')+'</div>':'')+
            ((mask&2)?'<div class="print-slope">Y-intercept (b) = '+(key?p.b:'________')+'</div>':'')+
            ((mask&4)?(p.undefinedSlope&&!key?'<div class="print-slope">Equation: ____________________</div>':equationFields(p,{print,key})):'');
    }
    return '<div class="slope-answer">'+
        ((mask&1)?'<label>Slope (m) = <input data-field="m" type="text" inputmode="text" aria-label="Slope m" placeholder="e.g. 2/3"></label>':'')+
        '<button type="button" class="slope-undefined" aria-pressed="false">Undefined</button></div><div class="fraction-preview"></div>'+
        '<div class="slope-extra">'+
        ((mask&2)?'<label class="slope-answer">Y-intercept (b) = <input data-field="intercept" type="text" inputmode="numeric" aria-label="Y-intercept"></label>':'')+
        ((mask&4)?equationFields(p):'')+'</div>';
}
function isSlope(p) {
    return ['slopeTable', 'slopePoints', 'slopeGraph'].includes(p.type)
}
function fractionMarkup(n, d) {
    if (d === 1) return String(n).replace('-', '−');
    return (n < 0 ? '−' : '') + '<span class="fraction"><span class="numerator">' + Math.abs(n) + '</span><span class="denominator">' + d + '</span></span>'
}
function slopeTableMarkup(p, { print = false, key = false } = {}) {
    const c = (v, tag = 'td') => '<' + tag + '>' + v + '</' + tag + '>';
    let rows = '';
    if (p.layout === 1) {
        rows = '<tr><th>x</th><th>y</th></tr>' + p.xs.map((x, i) => '<tr>' + c(x) + c(p.ys[i]) + '</tr>').join('')
    }
    else rows = '<tr><th>x</th>' + p.xs.map(x => c(x)).join('') + '</tr><tr><th>y</th>' + p.ys.map(y => c(y)).join('') + '</tr>';
    return '<table class="' + (print ? 'print-table' : 'data-table') + (p.layout === 1 ? ' vertical' : '') + '"><tbody>' + rows + '</tbody></table>';
}
function slopeVisual(p, print = false) {
    const g = studentSettings?.grid || current?.settings.grid || 10;
    const line = p.undefinedSlope ? { verticalX: p.x ?? p.pts[0][0] } : p.type === 'slopeGraph' ? { n: p.n, d: p.d, b: p.b } : null;
    return makeGrid(g, { line, points: [], print });
}
function equationFields(p, { print = false, key = false } = {}) {
    if (print) return '<div class="print-slope">Equation: ' + (key ? formatEquation(p) : 'y = ________ x + ________') + '</div>';
    return '<div class="eq-answer">Equation: y = <input data-field="eqM" type="text" aria-label="Slope coefficient" placeholder="m" inputmode="text"> x + <input data-field="eqB" type="text" aria-label="Y-intercept" placeholder="b" inputmode="numeric"></div><div class="fraction-preview eq-preview"></div>';
}
function slopeResponse(p, { print = false, key = false } = {}) {
    const ans = p.undefinedSlope ? 'Undefined' : fractionMarkup(p.n, p.d);
    const mask = (p.askMask ?? (current?.settings?.version >= 7 ? current.settings.askMask : studentSettings?.version >= 7 ? studentSettings.askMask : 1));
    if (print) {
        if (p.undefinedSlope) return '<div class="print-slope">Slope (m) = ' + (key ? 'Undefined' : '_________________') + '</div>';
        return ((mask & 1) ? '<div class="print-slope">Slope (m) = ' + (key ? ans : '______________') + '</div>' : '') + ((mask & 2) ? '<div class="print-slope">Y-intercept (b) = ' + (key ? p.b : '________') + '</div>' : '') + ((mask & 4) ? equationFields(p, { print: true, key }) : '');
    }
    // Undefined is a student decision, not a reason to pre-hide the other answer fields.
    // They disappear while the button is selected and reappear when deselected.
    return (mask===4&&!p.undefinedSlope?'':'<div class="slope-answer"><label>Slope (m) = <input type="text" data-field="slope" inputmode="text" aria-label="Slope" placeholder="e.g. -2/3" autocomplete="off"></label><button type="button" class="slope-undefined" aria-pressed="false">Undefined</button></div><div class="fraction-preview"></div>') +
    '<div class="slope-extra" data-extra="1">' +
    ((mask & 2) ? '<label class="slope-answer">Y-intercept (b) = <input type="text" data-field="intercept" inputmode="numeric" aria-label="Y-intercept"></label>' : '') +
    ((mask & 4) ? equationFields(p) : '') + '</div>';
}
function problemPrompt(p) {
    if(isInequalityProblem(p.type))return inequalityPrompt(p);
    if(isUnit2Problem(p.type))return unit2Prompt(p);
    if(p.type==='systemGraph')return systemPrompt(p);
    if (p.type === 'plotPairs') return 'Graph the four ordered pairs from the table.';
    if (p.askMask===4 && !p.undefinedSlope && p.type==='slopeTable') return 'Write the equation from the table.';
    if (p.askMask===4 && !p.undefinedSlope && p.type==='slopeGraph') return 'Write the equation of the graphed line.';
    if (p.askMask===4 && !p.undefinedSlope && p.type==='slopePoints') return 'Write the equation of the line through '+p.pts.map(q=>'('+q[0]+', '+q[1]+')').join(' and ')+'.';
    if (p.type === 'slopeTable') return 'Use the table to find the requested linear relationship values.';
    if (p.type === 'slopePoints') return 'Find the slope between ' + p.pts.map(q => '(' + q[0] + ', ' + q[1] + ')').join(' and ') + '.';
    if (p.type === 'slopeGraph') return 'Use the graphed line to find the requested values.';
    if (p.type === 'connectTable') return 'Given a table, write its equation and graph the line.';
    if(p.graphTableOnly)return 'Given the graph, complete the table with three points.';
    if (p.type === 'connectGraph') return 'Given a graph, complete the table and write the equation.';
    if (p.type === 'connectEquation') return 'Given an equation, complete the table and graph the line.';
    if (p.type === 'graph') return formatEquation(p);
    if (p.type === 'extend') return 'Complete the next three (x, y) pairs' + (p.askMask === undefined ? ' and find slope (m).' : p.askMask ? ' and provide the requested values.' : '.');
    if (p.type === 'outputs' && p.verticalX !== undefined) return 'Find the missing outputs for ' + formatEquation(p) + '.';
    return 'Find the missing outputs for ' + formatEquation({ n: p.n ?? p.rate, d: p.d ?? 1, b: p.b }) + '.'
}
let previewExpanded=new Set(),previewSettingsOpen=new Set(),previewSession=null;
const PREVIEW_INDEX_BASE=1000;
function updateTeacher() {
    const s = current.settings, ps = current.problems;
    let html = '<div class="preview"><p class="muted" style="font-size:13px">This exact worksheet is recreated by its class code.</p><div id="questionRefreshStatus" class="muted" role="status"></div>';
    let previousTarget, gridOpen = false;
    for (let i = 0; i < ps.length; i++) {
        const targetId = s.ordering === 0 ? ps[i].learningTargetId : null;
        if (!gridOpen || targetId !== previousTarget) {
            if (gridOpen) html += '</div>';
            const target = learningTargetInfo(targetId);
            if (target) html += '<h3 class="preview-target-heading">' + target.label + ' — ' + target.title + '</h3>';
            html += '<div class="equations">';
            gridOpen = true;
            previousTarget = targetId;
        }
        html += '<div class="equation"'+(s.ordering===1?' draggable="true" data-reorder-index="'+i+'"':'')+'><div class="preview-question-header"><span><span class="skill-id">' + skillLabel(ps[i]) + '</span><span class="num">' + (i + 1) + '.</span><span class="eqtext" style="font-size:15px">' + problemPrompt(ps[i]) + '</span></span><div class="preview-card-actions"><button type="button" class="subbtn" data-expand-question="'+i+'" aria-expanded="'+previewExpanded.has(i)+'">'+(previewExpanded.has(i)?'Collapse':'Expand')+'</button><button type="button" class="subbtn regenerate-question" data-question-index="' + i + '" title="Regenerate question ' + (i+1) + '" aria-label="Regenerate question ' + (i+1) + '"><span aria-hidden="true">&#x21bb;</span></button><button type="button" class="subbtn" data-edit-question="'+i+'" aria-expanded="'+previewSettingsOpen.has(i)+'">Settings</button></div></div><div class="preview-question-settings" data-settings-host="'+i+'" hidden></div><div class="preview-student-question" data-student-host="'+i+'" hidden></div></div>';
    }
    html += (gridOpen ? '</div>' : '') + '</div>';
    $('teacherContent').innerHTML = html;
    $('teacherContent').querySelectorAll('button.regenerate-question[data-question-index]').forEach(button=>{
        button.onclick=()=>refreshTeacherQuestion(Number(button.dataset.questionIndex));
    });
    $('compactPreview').hidden=s.ordering!==1;
    bindEditablePreview();$('togglePreviewAll').disabled=false;updatePreviewToggle();
    $('teacherContent').classList.toggle('compact-preview',s.ordering===1&&compactTeacherPreview);
    if(s.ordering===1) bindQuestionReordering();
    $('summary').textContent = (s.mastery?'Mastery check · ':'') + ps.length + ' questions';
    $('classCode').textContent = current.code;
    $('teacherUnlockWord').textContent = current.settings.warmupBucket === 'N' ? 'Not required' : lessonUnlockWord(current.settings.seed);
    $('publishArea').style.display = 'block';updateSidebarSummary();
}
function refreshTeacherQuestion(index) {
    if(!current)return;
    try {
        const updated=Object.keys(current.settings.questionEdits||{}).length?customizeTargetQuestion(current.settings,current.problems,index,questionOptionsAt(current.settings,current.problems,index)):regenerateQuestion(current.settings,current.problems,index);
        const code=encode(updated.settings);
        current={...current,...updated,code};
        updateTeacher();
        $('questionRefreshStatus').textContent='Question '+(index+1)+' regenerated. Class code updated.';
        $('teacherContent').querySelector('[data-question-index="'+index+'"]')?.focus({preventScroll:true});
    } catch(e) {
        $('questionRefreshStatus').textContent=e.message;
    }
}
$('generate').onclick = () => {
    try {
        $('teacherError').textContent = '';
        const settings = readSettings(), problems = makeProblems(settings);
        previewExpanded.clear();previewSettingsOpen.clear();current = { settings, problems, code: encode(settings) };
        updateTeacher();
        try {
            saveTargetControls()
        } catch (e) { }
    } catch (e) {
        $('teacherError').textContent = e.message
    }
};
function targetControls(){return [...document.querySelectorAll('.worksheet-config input[type=checkbox], .worksheet-config input[type=number]')]}
function teacherControlKey(e){const card=e.closest('[data-activity-id]');const id=card?.dataset.activityId||'';return id+'|'+(e.dataset.setting||e.dataset.maskGroup||('layout'+e.dataset.layoutChoice))+'|'+(e.dataset.maskGroup?e.value:'');}
function saveTargetControls(){try{localStorage.setItem('mrsam-target-settings-v3',JSON.stringify({skillRanks:readSkillRanks(),controls:Object.fromEntries(targetControls().map(e=>[teacherControlKey(e),e.type==='checkbox'?e.checked:e.value])),grid:document.querySelector('input[name="gridSizeChoice"]:checked').value,ordering:$('ordering').value,warmup:$('warmupBucket').value}))}catch(e){}}
try{const controls=targetControls(),saved=JSON.parse(localStorage.getItem('mrsam-target-settings-v3')),old=JSON.parse(localStorage.getItem('mrsam-target-settings-v2'));let data=saved||old;if(saved){controls.forEach(e=>{let k=teacherControlKey(e);if(!Object.hasOwn(saved.controls,k)&&k.startsWith('U2-LT99-S01|'))k=k.replace('U2-LT99','U2-LT01');if(!Object.hasOwn(saved.controls,k)&&/^U4-LT99-S(10|08)\|/.test(k))k=k.replace('U4-LT99','U4-LT03');if(Object.hasOwn(saved.controls,k)){if(e.type==='checkbox')e.checked=saved.controls[k];else e.value=saved.controls[k]}})}else if(old&&old.controls.length===controls.length+1){const one=controls.filter(e=>e.closest('[data-activity-id]')?.dataset.activityId==='U2-LT99-S01'),ordered=controls.filter(e=>!one.includes(e));ordered.splice(ordered.findIndex(e=>e.closest('[data-activity-id]')?.dataset.activityId==='U2-LT01-S02'),0,...one);const conv=ordered.filter(e=>/^U4-LT99-S(10|08)$/.test(e.closest('[data-activity-id]')?.dataset.activityId||'')),prior=ordered.filter(e=>!conv.includes(e));prior.splice(prior.findIndex(e=>e.closest('[data-activity-id]')?.dataset.activityId==='U4-LT04-S07'),0,...conv);const moved=prior.filter(e=>e.closest('[data-activity-id]')?.dataset.activityId==='U4-LT99-S09'),remaining=prior.filter(e=>!moved.includes(e)),at=remaining.findIndex(e=>e.closest('[data-activity-id]')?.dataset.activityId==='U4-LT04-S07'),values=old.controls.slice(),block=values.splice(at,moved.length+1);remaining.forEach((e,i)=>{if(e.type==='checkbox')e.checked=values[i];else e.value=values[i]});moved.forEach((e,i)=>{if(e.type==='checkbox')e.checked=block[i];else e.value=block[i]});}if(data){document.querySelector('input[name="gridSizeChoice"][value="'+data.grid+'"]').checked=true;$('ordering').value=data.ordering;$('warmupBucket').value=data.warmup}}catch(e){}
$('clearSettings').onclick=()=>{
 targetControls().forEach(e=>{if(e.type==='checkbox')e.checked=false;else e.value=0});
 $('ordering').value='0';$('teacherError').textContent='';resetSkillRanks();refreshSkillRanks();saveTargetControls();
};
function flash(b, s) {
    const old = b.textContent;
    b.textContent = s;
    setTimeout(() => b.textContent = old, 1500)
}
function copyText(s, b) {
    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(s).then(() => flash(b, 'Copied!')).catch(() => fallbackCopy(s, b))
    } else fallbackCopy(s, b)
}
function fallbackCopy(s, b) {
    const el = document.createElement('textarea');
    el.value = s;
    el.style.position = 'fixed';
    el.style.opacity = '0';
    document.body.append(el);
    el.select();
    try {
        document.execCommand('copy');
        flash(b, 'Copied!')
    } catch (e) {
        window.prompt('Copy this text:', s)
    }
    el.remove()
}
$('copyCode').onclick = () => current && copyText(current.code, $('copyCode'));
$('copyLink').onclick = () => current && copyText(studentURL(current.code), $('copyLink'));
$('previewStudent').onclick = () => current && window.open(studentURL(current.code), '_blank', 'noopener');


function moveTeacherQuestion(from,to){
 if(from===to)return;
 try{
 const updated=reorderTargetQuestions(current.settings,from,to);previewExpanded.clear();previewSettingsOpen.clear();
 current={...current,...updated,code:encode(updated.settings)};
 updateTeacher();
 $('questionRefreshStatus').textContent='Question moved. Class code updated.';
 }catch(e){$('questionRefreshStatus').textContent=e.message;}
}
function bindQuestionReordering(){
 let from=null;
 const cards=[...$('teacherContent').querySelectorAll('[data-reorder-index]')];
 cards.forEach((card,i)=>{
 card.addEventListener('dragstart',e=>{if(e.target.closest('.preview-student-question,.preview-question-settings'))return;from=i;e.dataTransfer.setData('text/plain',String(i));e.dataTransfer.effectAllowed='move'});
 card.addEventListener('dragover',e=>{e.preventDefault();card.classList.add('drag-over')});
 card.addEventListener('dragleave',()=>card.classList.remove('drag-over'));
 card.addEventListener('dragend',()=>{from=null;cards.forEach(c=>c.classList.remove('drag-over'))});
 card.addEventListener('drop',e=>{if(e.target.closest('.preview-student-question,.preview-question-settings'))return;e.preventDefault();card.classList.remove('drag-over');if(from!==null)moveTeacherQuestion(from,i);from=null});
 const actions=document.createElement('div');actions.className='reorder-actions';
 for(const [delta,label] of [[-1,'←'],[1,'→']]){
 const b=document.createElement('button');b.type='button';b.className='subbtn';b.textContent=label;b.disabled=i+delta<0||i+delta>=cards.length;b.setAttribute('aria-label',delta<0?'Move question earlier':'Move question later');b.onclick=()=>moveTeacherQuestion(i,i+delta);actions.append(b);
 }
 card.append(actions);
 });
}
// Keep the last generated worksheet independent of the current editing tab.
let teacherEditingMode='practice';
function setTeacherWorkspace(mode){
 if(typeof mode==='boolean')mode=mode?'mastery':'practice';
 if(mode!=='preview')teacherEditingMode=mode;
 $('practiceConfig').hidden=mode!=='practice';$('masteryConfig').hidden=mode!=='mastery';$('previewWorkspace').hidden=mode!=='preview';
 for(const [id,name] of [['practiceMode','practice'],['masteryMode','mastery'],['previewMode','preview']])$(id).setAttribute('aria-pressed',String(mode===name));
 if(mode==='mastery'&&!/^U\d+$/.test(selectedTeacherUnit()))selectTeacherUnit('U4');
 updateSidebarSummary();
}
$('practiceMode').onclick=()=>setTeacherWorkspace('practice');
$('masteryMode').onclick=()=>setTeacherWorkspace('mastery');
$('previewMode').onclick=()=>setTeacherWorkspace('preview');
for(const t of Object.values(CURRICULUM_REGISTRY).sort((a,b)=>Number(a.id.slice(1))-Number(b.id.slice(1))).flatMap(u=>u.learningTargets)){
 const row=document.createElement('label');row.className='mastery-target';row.dataset.masteryUnit=t.id.split('-')[0];
 const input=document.createElement('input');input.type='checkbox';input.value=t.id;input.disabled=!t.skills.length||masteryActivitiesForTarget(t.id).length!==t.skills.length||t.skills.length>3;input.checked=!input.disabled;
 const title=document.createElement('span');title.textContent=learningTargetInfo(t.id).label+(t.subtitle?' — '+t.subtitle:'')+' — '+t.title;
 const count=document.createElement('small');count.textContent=input.disabled?'Coming later':'3 questions';row.append(input,title,count);$('masteryTargets').append(row);
}
function selectedMasteryTargets(){return [...$('masteryTargets').querySelectorAll('input:checked')].map(e=>e.value)}
function updateMasteryTotal(){const n=selectedMasteryTargets().length;$('masteryTotal').textContent=n*3+' questions · '+n+' printed pages';updateSidebarSummary()}
$('masteryTargets').onchange=updateMasteryTotal;updateMasteryTotal();
$('generateMastery').onclick=()=>{
 try{
 $('masteryError').textContent='';
 const settings=masterySettings(selectedMasteryTargets(),crypto.getRandomValues(new Uint32Array(1))[0],Number(document.querySelector('input[name="gridSizeChoice"]:checked').value));
 previewExpanded.clear();previewSettingsOpen.clear();current={settings,problems:makeProblems(settings),code:encode(settings)};updateTeacher();
 }catch(e){$('masteryError').textContent=e.message}
};

 // A rank is local to an LT. Active skills form a contiguous list; selecting a
 // rank moves the skill and shifts the others, rather than creating duplicates.
 const skillRankLists=new Map();
 function targetSkillCards(target){return [...target.querySelectorAll('[data-activity-id]')]}
 function activeSkillIds(target){return targetSkillCards(target).filter(c=>Number(c.querySelector('input[type=number]').value)>0).map(c=>c.dataset.activityId)}
 function readSkillRanks(){return Object.fromEntries(skillRankLists)}
 function resetSkillRanks(){skillRankLists.clear()}
 function skillPracticeRank(id){const target=id.split('-').slice(0,2).join('-');return (skillRankLists.get(target)||[]).indexOf(id)}
 function refreshSkillRanks(){
 const mixed=Number($('ordering').value)===1;
 for(const target of document.querySelectorAll('[data-learning-target-id]')){
 const key=target.dataset.learningTargetId,active=activeSkillIds(target);
 const order=(skillRankLists.get(key)||[]).filter(id=>active.includes(id));
 for(const id of active)if(!order.includes(id))order.push(id);
 skillRankLists.set(key,order);
 for(const card of targetSkillCards(target)){
 const select=card.querySelector('.skill-practice-rank'),index=order.indexOf(card.dataset.activityId);
 select.replaceChildren();
 if(index<0){const option=document.createElement('option');option.textContent='Not included';option.value='';select.append(option)}
 else for(let i=0;i<order.length;i++){const option=document.createElement('option');option.value=String(i+1);option.textContent=String(i+1);select.append(option)}
 select.value=index<0?'':String(index+1);select.disabled=mixed||index<0;
 select.title=mixed?'Mixed practice ignores skill order':index<0?'Set a question count first':'Order within this learning target';
 }
 }
 }
 function moveSkillRank(target,id,rank){
 const order=skillRankLists.get(target),from=order?.indexOf(id);
 if(from===undefined||from<0||!Number.isInteger(rank)||rank<1||rank>order.length)return;
 order.splice(rank-1,0,order.splice(from,1)[0]);refreshSkillRanks();saveTargetControls();
 }
 for(const target of document.querySelectorAll('[data-learning-target-id]')){
 for(const card of targetSkillCards(target)){
 const count=card.querySelector('input[type=number]'),row=document.createElement('div');
 row.className='skillrow skill-order-row';
 const label=document.createElement('label'),select=document.createElement('select');
 select.id='practice-rank-'+card.dataset.activityId;select.className='skill-practice-rank';
 label.htmlFor=select.id;label.textContent='Skill practice order';
 row.append(label,select);count.closest('.skillrow').before(row);
 count.addEventListener('input',refreshSkillRanks);count.addEventListener('change',()=>{refreshSkillRanks();saveTargetControls()});
 select.addEventListener('change',()=>moveSkillRank(target.dataset.learningTargetId,card.dataset.activityId,Number(select.value)));
 }
 }
 try{const saved=JSON.parse(localStorage.getItem('mrsam-target-settings-v3')||localStorage.getItem('mrsam-target-settings-v2'));for(const [key,ids] of Object.entries(saved?.skillRanks||{}))if(Array.isArray(ids))skillRankLists.set(key,[...new Set(ids)])}catch(e){}
 $('ordering').addEventListener('change',()=>{refreshSkillRanks();saveTargetControls()});refreshSkillRanks();
 let compactTeacherPreview=false;
 try{compactTeacherPreview=localStorage.getItem('mrsam-compact-preview')==='1'}catch(e){}
 function updateCompactButton(){ $('compactPreview').setAttribute('aria-pressed',String(compactTeacherPreview));$('compactPreview').textContent=compactTeacherPreview?'Detailed preview':'Compact preview';}
 $('compactPreview').onclick=()=>{compactTeacherPreview=!compactTeacherPreview;updateCompactButton();$('teacherContent').classList.toggle('compact-preview',compactTeacherPreview);try{localStorage.setItem('mrsam-compact-preview',compactTeacherPreview?'1':'0')}catch(e){}};
 updateCompactButton();

function showUnitPracticeTab(misc){
 $('targetSkillsPanel').hidden=misc;$('miscSkillsPanel').hidden=!misc;
 $('targetSkillsTab').setAttribute('aria-pressed',String(!misc));$('miscSkillsTab').setAttribute('aria-pressed',String(misc));
}
$('targetSkillsTab').onclick=()=>showUnitPracticeTab(false);
$('miscSkillsTab').onclick=()=>showUnitPracticeTab(true);
function showUnit2PracticeTab(misc){$('unit2TargetSkillsPanel').hidden=misc;$('unit2MiscSkillsPanel').hidden=!misc;$('unit2TargetSkillsTab').setAttribute('aria-pressed',String(!misc));$('unit2MiscSkillsTab').setAttribute('aria-pressed',String(misc));}
$('unit2TargetSkillsTab').onclick=()=>showUnit2PracticeTab(false);$('unit2MiscSkillsTab').onclick=()=>showUnit2PracticeTab(true);

/* Teacher workspace navigation. Keep all existing settings mounted across units. */
function teacherPreviewMode(){return $('previewMode').getAttribute('aria-pressed')==='true'}
function teacherMasteryMode(){return $('masteryMode').getAttribute('aria-pressed')==='true'||(teacherPreviewMode()&&teacherEditingMode==='mastery')}
function selectedTeacherUnit(){return $('teacherUnitNav')?.querySelector('[aria-current="true"]')?.dataset.unit||'U4'}
function updateSidebarSummary(){
 const box=$('sidebarWorksheetSummary');if(!box)return;
 const preview=teacherPreviewMode(),mastery=teacherMasteryMode(),counts=new Map(),targetCounts=new Map();
 if(preview&&current){for(const p of current.problems){const id=p.learningTargetId||'Unassigned',u=id.split('-')[0];counts.set(u,(counts.get(u)||0)+1);targetCounts.set(id,(targetCounts.get(id)||0)+1)}}
 else if(preview){}else if(mastery){for(const id of selectedMasteryTargets()){const u=id.split('-')[0];counts.set(u,(counts.get(u)||0)+3);targetCounts.set(id,3)}}
 else for(const card of document.querySelectorAll('.worksheet-config [data-activity-id]')){
 const n=Number(card.querySelector('input[type=number]')?.value)||0;if(n<=0)continue;const id=card.dataset.activityId,u=id.split('-')[0],target=id.split('-').slice(0,2).join('-');counts.set(u,(counts.get(u)||0)+n);targetCounts.set(target,(targetCounts.get(target)||0)+n);}
 const total=[...counts.values()].reduce((a,b)=>a+b,0),grouped=preview&&current?current.settings.ordering===0:mastery||$('ordering').value==='0',pages=grouped?[...targetCounts.values()].reduce((s,n)=>s+Math.ceil(n/4),0):Math.ceil(total/4);
 box.innerHTML='<strong class="sidebar-count">'+total+' question'+(total===1?'':'s')+'</strong><div class="muted">'+pages+' printed page'+(pages===1?'':'s')+'</div>'+([...counts].sort((a,b)=>Number(a[0].slice(1))-Number(b[0].slice(1))).map(([u,n])=>'<div class="sidebar-unit-count">Unit '+u.slice(1)+' <span>'+n+'</span></div>').join('')||'<p class="hint">Choose skills to get started.</p>');
 for(const btn of $('teacherUnitNav').querySelectorAll('[data-unit]')){const n=counts.get(btn.dataset.unit)||0;btn.querySelector('.nav-count').textContent=n?String(n):'';btn.querySelector('.nav-count').hidden=!n;}
 for(const target of document.querySelectorAll('#teacherView .learning-target[data-learning-target-id]')){const n=targetCounts.get(target.dataset.learningTargetId)||0;const label=target.querySelector(':scope > summary .target-count');if(label){label.textContent=n?n+' selected':'';label.hidden=!n;}}
 $('sidebarGenerate').textContent=mastery?'Generate mastery check':'Generate worksheet';$('sidebarClear').textContent=mastery?'Clear targets':'Clear selections';$('sidebarGenerate').hidden=preview;$('sidebarClear').hidden=preview;$('sidebarPreview').hidden=preview;$('sidebarPreview').disabled=!current;for(const b of $('teacherUnitNav').querySelectorAll('[data-unit]')){b.disabled=false;}
 updateTargetNavigation(targetCounts);
 const warm=$('warmupBucket'),order=$('ordering'),grid=document.querySelector('input[name="gridSizeChoice"]:checked');if($('globalSettingsSummary'))$('globalSettingsSummary').textContent=(order.value==='0'?'Grouped':'Mixed')+' · ±'+grid.value;const warmLabel=$('teacherUnitNav').querySelector('[data-unit="warmup"] .nav-name');if(warmLabel)warmLabel.textContent=warm.value==='N'?'Off':'Vocabulary · On';
}
function selectTeacherUnit(id){
 const nav=$('teacherUnitNav');if(!nav.querySelector('[data-unit="'+id+'"]'))id='U4';
 for(const btn of nav.querySelectorAll('[data-unit]'))btn.setAttribute('aria-current',String(btn.dataset.unit===id));
 const activity=id==='warmup'||id==='closer';$('warmupConfig').hidden=id!=='warmup';$('closerConfig').hidden=id!=='closer';document.querySelector('.worksheet-config').hidden=activity;
 for(const panel of document.querySelectorAll('.unit-navigation > .unit-placeholder')){const show=panel.dataset.unit===id;panel.hidden=!show;panel.open=show;}
 for(const row of $('masteryTargets').querySelectorAll('.mastery-target'))row.hidden=row.dataset.masteryUnit!==id;
 const hasTargets=[...$('masteryTargets').querySelectorAll('.mastery-target')].some(row=>!row.hidden);
 $('masteryEmptyUnit').hidden=hasTargets;
 $('masteryUnitTitle').textContent=nav.querySelector('[data-unit="'+id+'"] .nav-name').textContent;
 try{localStorage.setItem('mrsam-teacher-unit',id)}catch(e){}
 updateSidebarSummary();
}
function updateTargetNavigation(counts=new Map()){
 const side=$('teacherTargetSidebar'),nav=$('teacherTargetNav');if(!side||!nav)return;
 const preview=teacherPreviewMode(),mastery=teacherMasteryMode(),unit=selectedTeacherUnit();
 const ids=preview?[...new Set((current?.problems||[]).map(p=>p.learningTargetId).filter(Boolean))]:mastery?[...$('masteryTargets').querySelectorAll('input')].map(e=>e.value).filter(id=>id.startsWith(unit+'-')):[...document.querySelectorAll('.worksheet-config [data-learning-target-id]')].map(e=>e.dataset.learningTargetId).filter(id=>id.startsWith(unit+'-'));
 side.hidden=!ids.length;side.closest('.teacher-workspace-shell').classList.toggle('has-target-sidebar',!!ids.length);
 const key=(preview?'preview':mastery?'mastery':'practice')+'|'+ids.join(',');if(nav.dataset.key!==key){nav.dataset.key=key;nav.replaceChildren();for(const id of ids){const b=document.createElement('button');b.type='button';b.className='target-nav-button';b.dataset.target=id;const label=document.createElement('span');label.textContent=/-LT99$/.test(id)?'Prerequisite / misc.':(learningTargetInfo(id)?.label||id).replace('Learning Target ','LT ');if(preview&&/-LT99$/.test(id))label.textContent='Unit '+id.split('-')[0].slice(1)+' misc.';const count=document.createElement('span');count.className='target-nav-count';b.append(label,count);b.onclick=()=>jumpToTeacherTarget(id);nav.append(b);}}
 for(const b of nav.querySelectorAll('button')){const n=counts.get(b.dataset.target)||0;b.querySelector('.target-nav-count').textContent=n?String(n):'';}
}
function jumpToTeacherTarget(id){
 let target;if(teacherPreviewMode()){const i=current?.problems.findIndex(p=>p.learningTargetId===id);if(i>=0)target=$('teacherContent').querySelector('button.regenerate-question[data-question-index="'+i+'"]')?.closest('.equation');}
 else if(teacherMasteryMode()){target=[...$('masteryTargets').querySelectorAll('input')].find(e=>e.value===id)?.closest('label');}
 else {if(id.startsWith('U2-'))showUnit2PracticeTab(id.endsWith('-LT99'));if(id.startsWith('U4-'))showUnitPracticeTab(id.endsWith('-LT99'));target=document.querySelector('.worksheet-config [data-learning-target-id="'+id+'"]');if(target)target.open=true;}
 if(target){for(const b of $('teacherTargetNav').querySelectorAll('button'))b.setAttribute('aria-current',String(b.dataset.target===id));target.scrollIntoView({behavior:'smooth',block:'start'});}
}
function initTeacherSidebar(){
 const shell=document.querySelector('.teacher-workspace-main'),nav=$('teacherUnitNav');
 shell.prepend($('masteryConfig'));
 // Warm-up retains its original select and becomes a separate curriculum workspace.
 const panels=[...document.querySelectorAll('.unit-navigation > .unit-placeholder')];
 for(const panel of panels){
 const sum=panel.querySelector(':scope > summary'),title=sum.textContent.trim().replace(/\s+/g,' '),id='U'+title.match(/^Unit (\d+)/)[1];panel.dataset.unit=id;sum.classList.add('workspace-unit-title');sum.addEventListener('click',e=>e.preventDefault());
 const name=title.replace(/^Unit \d+\s*—\s*/,'').replace(/\s*· Coming later$/,'');
 const btn=document.createElement('button');btn.type='button';btn.className='teacher-unit-button';btn.dataset.unit=id;btn.innerHTML='<span class="nav-unit">Unit '+id.slice(1)+'</span><span class="nav-count" hidden></span><span class="nav-name"></span>';btn.querySelector('.nav-name').textContent=name;btn.onclick=()=>{if(teacherPreviewMode())setTeacherWorkspace(teacherEditingMode);selectTeacherUnit(id)};nav.append(btn);
 if(!panel.classList.contains('unit-active')){const msg=document.createElement('p');msg.className='empty';msg.textContent='Curriculum and worksheet skills coming later.';panel.append(msg);}
 const standards=panel.querySelector(':scope > .curriculum-standards');if(standards){const d=document.createElement('details');d.className='curriculum-info';const s=document.createElement('summary');s.textContent='Common Core standards';standards.before(d);d.append(s,standards);const h=standards.querySelector('h3');if(h)h.hidden=true;}
 for(const target of panel.querySelectorAll('.learning-target')){
 const summary=target.querySelector(':scope > summary'),count=document.createElement('span');count.className='target-count';count.hidden=true;summary.append(count);
 const criteria=target.querySelector('.success-criteria');if(criteria){const heading=criteria.previousElementSibling;const d=document.createElement('details');d.className='curriculum-info target-criteria';const s=document.createElement('summary');s.textContent='Success criteria';criteria.before(d);d.append(s,criteria);if(heading?.tagName==='H4')heading.hidden=true;}
 target.open=/-LT99$/.test(target.dataset.learningTargetId);
 }
 }
 for(const [id,title,desc] of [['warmup','Warm-up','Vocabulary'],['closer','Closer','Coming later']]){
 const btn=document.createElement('button');btn.type='button';btn.className='teacher-unit-button lesson-stage-button';btn.dataset.unit=id;btn.innerHTML='<span class="nav-unit"></span><span class="nav-count" hidden></span><span class="nav-name"></span>';btn.querySelector('.nav-unit').textContent=title;btn.querySelector('.nav-name').textContent=desc;btn.onclick=()=>{setTeacherWorkspace('practice');selectTeacherUnit(id)};if(id==='warmup')nav.prepend(btn);else nav.append(btn);
 }
 for(const card of document.querySelectorAll('.worksheet-config [data-activity-id]')){
 const summary=card.querySelector(':scope > summary'),count=card.querySelector('input[type=number]'),row=count.closest('.skillrow');
 const title=document.createElement('span');title.className='skill-summary-title';title.textContent=summary.textContent.trim();summary.replaceChildren(title);
 const holder=document.createElement('span');holder.className='quick-count';const label=document.createElement('span');label.className='quick-count-label';label.textContent='Questions';holder.append(label);
 const button=(delta,text)=>{const b=document.createElement('button');b.type='button';b.className='quick-count-button';b.textContent=text;b.setAttribute('aria-label',(delta<0?'Remove':'Add')+' question: '+title.textContent);b.onclick=e=>{e.preventDefault();e.stopPropagation();count.value=String(Math.max(0,Math.min(40,(Number(count.value)||0)+delta)));count.dispatchEvent(new Event('input',{bubbles:true}));count.dispatchEvent(new Event('change',{bubbles:true}));};return b};
 holder.append(button(-1,'−'),count,button(1,'+'));summary.append(holder);count.setAttribute('aria-label','Number of questions');count.addEventListener('click',e=>e.stopPropagation());count.addEventListener('keydown',e=>e.stopPropagation());holder.addEventListener('click',e=>{if(e.target!==count)e.preventDefault();e.stopPropagation()});row.remove();
 card.open=false;
 }
 const heading=document.createElement('h3');heading.id='masteryUnitTitle';heading.className='mastery-unit-title';$('masteryTargets').before(heading);const empty=document.createElement('p');empty.className='empty';empty.id='masteryEmptyUnit';empty.textContent='Mastery checks for this unit are coming later.';$('masteryTargets').after(empty);
 $('sidebarGenerate').onclick=()=>{const mastery=teacherMasteryMode(),error=mastery?$('masteryError'):$('teacherError');(mastery?$('generateMastery'):$('generate')).click();if(error.textContent){if(!mastery&&['warmup','closer'].includes(selectedTeacherUnit()))selectTeacherUnit('U4');error.scrollIntoView({block:'nearest'})}else if(current)setTeacherWorkspace('preview');};
 $('sidebarClear').onclick=()=>{if(teacherMasteryMode()){$('masteryTargets').querySelectorAll('input').forEach(e=>e.checked=false);updateMasteryTotal()}else $('clearSettings').click();updateSidebarSummary()};
 $('sidebarPreview').onclick=()=>setTeacherWorkspace('preview');
 $('teacherView').addEventListener('input',e=>{if(e.target.matches('input[type=number],input[type=checkbox],input[type=radio],select'))updateSidebarSummary()});
 $('teacherView').addEventListener('change',e=>{if(e.target.closest('.worksheet-config')||e.target.id==='warmupBucket'){saveTargetControls();updateSidebarSummary()}});
 let initial='U4';try{initial=localStorage.getItem('mrsam-teacher-unit')||initial}catch(e){}
 selectTeacherUnit(initial);
 const currentPanel=document.querySelector('.unit-placeholder[data-unit="'+selectedTeacherUnit()+'"]');currentPanel?.querySelector('.learning-target:not([data-learning-target-id="U4-LT99"])')?.setAttribute('open','');
}
initTeacherSidebar();

function bindEditablePreview(){
 const host=$('teacherContent');
 for(const btn of host.querySelectorAll('[data-expand-question]'))btn.onclick=()=>{const i=+btn.dataset.expandQuestion;if(previewExpanded.has(i))previewExpanded.delete(i);else previewExpanded.add(i);renderPreviewExpansion(i);};
 for(const btn of host.querySelectorAll('[data-edit-question]'))btn.onclick=()=>{const i=+btn.dataset.editQuestion;if(previewSettingsOpen.has(i))previewSettingsOpen.delete(i);else previewSettingsOpen.add(i);renderPreviewSettings(i);};
 for(const i of previewExpanded)if(i<current.problems.length)renderPreviewExpansion(i);
 for(const i of previewSettingsOpen)if(i<current.problems.length)renderPreviewSettings(i);
}
function updatePreviewToggle(){const all=!!current&&current.problems.length>0&&previewExpanded.size===current.problems.length;const b=$('togglePreviewAll');b.textContent=all?'Collapse all':'Expand all';b.setAttribute('aria-expanded',String(all));}
function withPreviewStudentContext(fn){
 const previous={studentProblems,studentAnswers,studentSettings,studentLayout,currentQuestion};
 const session=previewSession;
 studentProblems=session.problems;studentAnswers=session.answers;studentSettings=session.settings;studentLayout='all';
 teacherQuestionPreviewDepth++;
 try{return fn()}finally{teacherQuestionPreviewDepth--;studentProblems=previous.studentProblems;studentAnswers=previous.studentAnswers;studentSettings=previous.studentSettings;studentLayout=previous.studentLayout;currentQuestion=previous.currentQuestion;}
}
function renderPreviewExpansion(i){
 const host=$('teacherContent').querySelector('[data-student-host="'+i+'"]'),btn=$('teacherContent').querySelector('[data-expand-question="'+i+'"]');if(!host)return;
 const open=previewExpanded.has(i);host.hidden=!open;btn.textContent=open?'Collapse':'Expand';btn.setAttribute('aria-expanded',String(open));updatePreviewToggle();if(!open){host.replaceChildren();return;}if(host.firstChild)return;
 if(!previewSession||previewSession.code!==current.code){
 const problems=[],answers=[];current.problems.forEach((p,j)=>{problems[PREVIEW_INDEX_BASE+j]=p;answers[PREVIEW_INDEX_BASE+j]={points:[],values:{},feedback:''}});previewSession={code:current.code,problems,answers,settings:current.settings};
 }
 // Render directly; never navigate to a second HTML document.
 try{withPreviewStudentContext(()=>renderQuestionCard(PREVIEW_INDEX_BASE+i,host,{preview:true,displayIndex:i}));}
 catch(e){host.textContent='Unable to display this question: '+e.message;return;}
 // Student renderers assign event handlers and sometimes redraw themselves. Wrap the entire
 // event dispatch context (capture through bubble), including newly created input controls.
 // Preview-specific checking avoids lesson progress and persistence.
}
function installPreviewContextEvents(){
 const host=$('teacherContent'),events=['click','input','change','keydown','keyup','pointerdown','pointerup','focusin','dragstart','dragover','drop','dragend','touchstart','touchend'];
 const restores=new WeakMap();
 for(const name of events){
 host.addEventListener(name,e=>{
 if(!e.target.closest('.preview-student-question')||!previewSession||teacherQuestionPreviewDepth)return;
 const prior={studentProblems,studentAnswers,studentSettings,studentLayout,currentQuestion};
 studentProblems=previewSession.problems;studentAnswers=previewSession.answers;studentSettings=previewSession.settings;studentLayout='all';teacherQuestionPreviewDepth++;
 let done=false;const restore=()=>{if(done)return;done=true;teacherQuestionPreviewDepth--;studentProblems=prior.studentProblems;studentAnswers=prior.studentAnswers;studentSettings=prior.studentSettings;studentLayout=prior.studentLayout;currentQuestion=prior.currentQuestion;};
 restores.set(e,restore);queueMicrotask(restore);
 },true);
 host.addEventListener(name,e=>restores.get(e)?.());
 }
}
function setPreviewCardOptions(card,id,options){
 const type=activityType(id),fields=TARGET_FIELDS[type];
 const values=Object.fromEntries(fields.map((name,i)=>[name,options[i]??0]));
 for(const e of card.querySelectorAll('input[type=checkbox]')){
 const group=e.dataset.maskGroup,name=e.dataset.setting;
 if(group){let mask=values[group]??0;if(group==='extendAsk')mask=values.extendLayout>=4?(values.extendLayout>>2)-1:1;e.checked=!!(mask&Number(e.value));}
 else if(e.dataset.layoutChoice!==undefined){const field=fields.find(n=>n.endsWith('Layout'));const val=field==='extendLayout'?values[field]&3:values[field];e.checked=val===2||val===Number(e.dataset.layoutChoice);}
 else if(name){const bits={pos:1,neg:2,frac:4,zero:8,graphUndefined:16,whole:32};const forms={formFull:1,formNoM:2,formNoB:4};if(bits[name])e.checked=!!(values.mask&bits[name]);else if(forms[name])e.checked=!!(values.formMask&forms[name]);else if(name==='twoPointAid')e.checked=!!(values.twoPointAid&1);else if(name==='twoPointTable')e.checked=!!(values.twoPointAid&2);else if(name==='twoPointYAxis')e.checked=!!(values.twoPointAid&4);else e.checked=!!values[name];}
 }
}
function renderPreviewSettings(i){
 const host=$('teacherContent').querySelector('[data-settings-host="'+i+'"]'),btn=$('teacherContent').querySelector('[data-edit-question="'+i+'"]');if(!host)return;
 const open=previewSettingsOpen.has(i);host.hidden=!open;btn.setAttribute('aria-expanded',String(open));host.replaceChildren();if(!open)return;
 const p=current.problems[i],id=p.activityId,source=document.querySelector('.worksheet-config [data-activity-id="'+id+'"]');if(!source){host.textContent='Settings unavailable for this legacy skill.';return;}
 const card=source.cloneNode(true);card.removeAttribute('data-activity-id');card.removeAttribute('data-skill-id');card.querySelector('summary')?.remove();card.querySelector('.skill-order-row')?.remove();card.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));card.querySelectorAll('[for]').forEach(e=>e.removeAttribute('for'));card.open=true;
 setPreviewCardOptions(card,id,questionOptionsAt(current.settings,current.problems,i));host.append(card);
 const apply=document.createElement('button');apply.className='btn';apply.type='button';apply.textContent='Apply and regenerate';apply.onclick=()=>{try{const options=readActivityOptions(card,id),updated=customizeTargetQuestion(current.settings,current.problems,i,options),code=encode(updated.settings);current={...current,...updated,code};previewSettingsOpen.delete(i);updateTeacher();$('questionRefreshStatus').textContent='Question '+(i+1)+' updated. Class code updated.';}catch(e){error.textContent=e.message;}};
 const error=document.createElement('p');error.className='error';host.append(apply,error);
}
$('togglePreviewAll').onclick=()=>{if(!current)return;const all=previewExpanded.size===current.problems.length;previewExpanded=all?new Set():new Set(current.problems.map((_,i)=>i));current.problems.forEach((_,i)=>renderPreviewExpansion(i));updatePreviewToggle();};
installPreviewContextEvents();
