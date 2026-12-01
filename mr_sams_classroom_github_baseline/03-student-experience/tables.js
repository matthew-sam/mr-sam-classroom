/*
 * FILE: ui/tables.js
 * DOES: Table HTML and answer checking.
 * CHANGE HERE: Edit student-visible table blanks and validation for table responses.
 * IMPORTANT: Generated files in dist/ are outputs, not source files.
 * UI elements live in index.html; shared settings/code handling may require changes in several files.
 */

function studentTable(i, p) {
    const container = $('graph' + i);
    container.innerHTML = tableMarkup(p);
    const a = studentAnswers[i];
    const updatePreviews=()=>{
        showFractionPreview(container,a.values.m||'');
        showEqPreview(container,a.values.eqM||'',a.values.eqB||'');
    };
    const button=container.querySelector('.slope-undefined');
    if(button){
        button.classList.toggle('chosen',!!a.values.undefined);
        button.setAttribute('aria-pressed',String(!!a.values.undefined));
        container.querySelector('.slope-extra').hidden=!!a.values.undefined;
        button.onclick=()=>{
            a.values.undefined=!a.values.undefined;
            if(a.values.undefined)a.values.m='';
            a.feedback='';studentTable(i,p);$('feedback'+i).textContent='';
        };
    }
    container.querySelectorAll('input[data-field]').forEach(el => {
        const field = el.dataset.field;
        el.value = a.values[field] ?? '';
        el.oninput = () => {
            a.values[field] = el.value;
            a.feedback = '';
            $('feedback' + i).textContent = '';
            el.classList.remove('incorrect', 'correct');
            if(field==='m' && a.values.undefined){a.values.undefined=false;button?.classList.remove('chosen');button?.setAttribute('aria-pressed','false');container.querySelector('.slope-extra').hidden=false;}
            updatePreviews()
        }
    });
    updatePreviews();
}
// Check the values students enter in a table.
function checkTable(i) {
    const p = studentProblems[i], a = studentAnswers[i], inputs = [...$('graph' + i).querySelectorAll('input[data-field]')];
    let good = true, complete = true;
    const vertical = p.type === 'outputs' && p.verticalX !== undefined;
    const integerValue = raw => /^[+-]?\d+$/.test(raw.replace('−','-')) && Number.isSafeInteger(Number(raw.replace('−','-'))) ? Number(raw.replace('−','-')) : null;
    const counts = new Map();
    if (vertical) {
        counts.set(p.ys[0], 1);
        for (const input of inputs) {
            const val = integerValue(input.value.trim());
            if (val !== null) counts.set(val, (counts.get(val) || 0) + 1);
        }
    }
    for (const input of inputs) {
        const field = input.dataset.field, raw = input.value.trim();
        if(p.type==='extend' && p.askMask!==undefined && ['m','intercept','eqM','eqB'].includes(field)){
            if(a.values.undefined || (p.undefinedSlope && field!=='m' && String(a.values.m||'').trim().toLowerCase()==='undefined'))continue;
            const expected=field==='m'||field==='eqM'?p.rate:p.b;
            const val=field==='m'||field==='eqM'?slopeAnswerValue(raw):Number(raw.replace('−','-'));
            const ok=p.undefinedSlope?field==='m'&&raw.toLowerCase()==='undefined':!!raw&&Number.isFinite(val)&&Math.abs(val-expected)<1e-9;
            if(!raw)complete=false;
            if(!ok)good=false;
            input.classList.toggle('correct',ok);input.classList.toggle('incorrect',!!raw&&!ok);
            continue;
        }
        let answer = field === 'm' ? p.rate : field[0] === 'x' ? p.xs[Number(field.slice(1))] : p.ys[Number(field.slice(1))];
        const val = vertical ? integerValue(raw) : null;
        const ok = vertical ? val !== null && counts.get(val) === 1 : field === 'm' && p.undefinedSlope
            ? raw.toLowerCase() === 'undefined'
            : field === 'm'
                ? raw!=='' && Number.isFinite(slopeAnswerValue(raw)) && Math.abs(slopeAnswerValue(raw)-answer)<1e-9
                : raw!=='' && Number.isFinite(Number(raw)) && Number(raw) === answer;
        if (raw === '') complete = false;
        if (!ok) good = false;
        input.classList.toggle('correct', ok);
        input.classList.toggle('incorrect', raw !== '' && !ok)
    }
    if(p.type==='extend' && p.askMask){
        if(a.values.undefined && !p.undefinedSlope)good=false;
        if(p.undefinedSlope && !a.values.undefined && String(a.values.m||'').trim().toLowerCase()!=='undefined')good=false;
    }
    a.feedback = good ? 'Correct! Great work.' : complete ? 'Not quite. Check the highlighted cells.' : 'Complete all missing values first.';
    const f = $('feedback' + i);
    f.textContent = a.feedback;
    f.className = 'feedback ' + (good ? 'good' : 'bad')
}
