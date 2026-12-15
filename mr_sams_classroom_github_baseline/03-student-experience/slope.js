/*
 * FILE: ui/slope.js
 * DOES: Slope response UI, scratch grids and checking.
 * CHANGE HERE: Edit slope answer fields, undefined selection or stacked-fraction preview.
 * IMPORTANT: Generated files in dist/ are outputs, not source files.
 * UI elements live in index.html; shared settings/code handling may require changes in several files.
 */

function slopeAnswerValue(raw) {
    const clean = raw.trim().replace(/\s+/g, '').replace('−', '-');
    if (!clean) return NaN;
    const mat = clean.match(/^([+-]?\d+)(?:\/([+-]?\d+))?$/);
    if (!mat || mat[2] === '0') return NaN;
    return Number(mat[1]) / (mat[2] ? Number(mat[2]) : 1)
}
function showFractionPreview(host, raw) {
    const target = host.querySelector('.fraction-preview:not(.eq-preview)');
    if (!target) return;
    const clean = raw.trim().replace(/\s+/g, '').replaceAll('−', '-');
    const match = clean.match(/^([+-]?\d+)\/([+-]?\d+)$/);
    if (match) {
        const numerator = Number(match[1]), denominator = Number(match[2]);

        if (denominator !== 0) {
            const negative = (numerator < 0) !== (denominator < 0);
            target.innerHTML = '\u2192 ' + (negative ? '\u2212' : '') + '<span class="fraction"><span class="numerator">' + Math.abs(numerator) + '</span><span class="denominator">' + Math.abs(denominator) + '</span></span>';
            return;
        }
    }
    target.textContent = '';
}
function drawSlopeScratch(i, p, wrapper) {
    const a = studentAnswers[i], g = studentSettings.grid;
    wrapper.replaceChildren();
    const line = p.undefinedSlope ? { verticalX: p.x ?? p.pts?.[0]?.[0] } : p.type === 'slopeGraph' ? { n: p.n, d: p.d, b: p.b } : null;
    wrapper.append(makeGrid(g, {
        line, points: a.points, interactive: true, onPoint: point => {
            if (a.points.some(q => q[0] === point[0] && q[1] === point[1])) return;

            if (a.points.length >= 2) a.points = [];

            a.points.push(point);
            // Scratch points do not affect whether the slope is correct.

            drawSlopeScratch(i, p, wrapper);
        }
    }));
    const hint = document.createElement('div');
    hint.className = 'slope-help';
    hint.textContent = p.type === 'slopeGraph' ? 'Optional: mark two grid points to help count rise and run.' : 'Optional: plot the two given points to help find the slope.';
    wrapper.append(hint);
    const controls = document.createElement('div');
    controls.className = 'slope-scratch-actions';
    const undo = document.createElement('button');
    undo.type = 'button';
    undo.className = 'subbtn';
    undo.textContent = 'Undo point';
    undo.onclick = () => {
        a.points.pop();
        drawSlopeScratch(i, p, wrapper)
    };
    const reset = document.createElement('button');
    reset.type = 'button';
    reset.className = 'subbtn';
    reset.textContent = 'Clear graph';
    reset.onclick = () => {
        a.points = [];
        drawSlopeScratch(i, p, wrapper)
    };
    controls.append(undo, reset);
    wrapper.append(controls);
}
function renderSlopeStudent(i, p) {
    const host = $('graph' + i), a = studentAnswers[i];
    host.replaceChildren();
    if (p.type === 'slopeTable') {
        host.innerHTML = slopeTableMarkup(p)
    }
    else if (p.type === 'slopeGraph' || (p.twoPointAid ?? studentSettings.twoPointAid) && p.type === 'slopePoints') {
        const wrapper = document.createElement('div');
        wrapper.className = 'slope-visual';
        host.append(wrapper);
        drawSlopeScratch(i, p, wrapper);
    }
    if(p.type==='slopePoints'&&p.twoPointTable)host.insertAdjacentHTML('beforeend',twoPointTableMarkup(p));
    host.insertAdjacentHTML('beforeend', slopeResponse(p));
    host.querySelectorAll('input[data-field]').forEach(input => {
        input.value = a.values[input.dataset.field] ?? '';

        input.oninput = () => {
            a.values[input.dataset.field] = input.value;
            if (input.dataset.field === 'slope') a.values.undefined = false;
            a.feedback = '';
            $('feedback' + i).textContent = '';
            const btn = host.querySelector('.slope-undefined');
            if (btn) btn.classList.remove('chosen');
            showFractionPreview(host, a.values.slope || '');
            showEqPreview(host, a.values.eqM || '', a.values.eqB || '')
        };
    });
    showFractionPreview(host, a.values.slope || '');
    showEqPreview(host, a.values.eqM || '', a.values.eqB || '');
    const button = host.querySelector('.slope-undefined');
    if (button) {
        button.classList.toggle('chosen', !!a.values.undefined);

        button.setAttribute('aria-pressed', String(!!a.values.undefined));

        const extra = host.querySelector('.slope-extra');
        if (extra) extra.hidden = !!a.values.undefined;

        button.onclick = () => {
            a.values.undefined = !a.values.undefined;
            if (a.values.undefined) a.values.slope = '';
            a.feedback = '';
            renderSlopeStudent(i, p);
            $('feedback' + i).textContent = ''
        };
    }
    ;
}
// Show exactly what the student entered, not the expected answer.
function equationPreviewMarkup(rawM, rawB) {
    const clean = raw => String(raw).trim().replace(/\s+/g,'').replaceAll('−','-');
    const m=clean(rawM).match(/^([+-]?\d+)(?:\/([+-]?\d+))?$/), b=clean(rawB);
    if(!m||!/^[-+]?\d+$/.test(b))return '';
    let n=Number(m[1]),d=m[2]===undefined?1:Number(m[2]),intercept=Number(b);
    if(![n,d,intercept].every(Number.isSafeInteger)||d===0)return '';
    if(d<0){n=-n;d=-d}
    return '→ '+formatEquation({n,d,b:intercept});
}
function showEqPreview(host, rawM, rawB) {
    const preview=host.querySelector('.eq-preview');
    if(preview)preview.innerHTML=equationPreviewMarkup(rawM,rawB);
}
// Compare student slope, intercept and equation responses to the line.
function checkSlope(i) {
    const p = studentProblems[i], a = studentAnswers[i], mask = p.askMask ?? (studentSettings.version >= 7 ? studentSettings.askMask : 1);
    let correct = true, missing = false;
    if (p.undefinedSlope) {
        correct = !!a.values.undefined || String(a.values.slope || '').trim().toLowerCase() === 'undefined';
        missing = !a.values.undefined && !String(a.values.slope || '').trim();
    }
    else {
        if (a.values.undefined) {
            correct = false;
        }

        if (mask & 1) {
            const raw = String(a.values.slope || '');
            if (!raw.trim()) missing = true;
            if (!Number.isFinite(slopeAnswerValue(raw)) || Math.abs(slopeAnswerValue(raw) - p.n / p.d) > 1e-9) correct = false;
        }

        if (mask & 2) {
            const raw = String(a.values.intercept || '');
            if (!raw.trim()) missing = true;
            if (Number(raw) !== p.b || !raw.trim()) correct = false;
        }

        if (mask & 4) {
            const m = String(a.values.eqM || ''), b = String(a.values.eqB || '');
            if (!m.trim() || !b.trim()) missing = true;
            if (!Number.isFinite(slopeAnswerValue(m)) || Math.abs(slopeAnswerValue(m) - p.n / p.d) > 1e-9 || !b.trim() || Number(b) !== p.b) correct = false;
        }
    }
    a.feedback = correct ? 'Correct! Great work.' : missing ? 'Complete all required answers first.' : 'Not quite. Try again.';
    const el = $('feedback' + i);
    el.textContent = a.feedback;
    el.className = 'feedback ' + (correct ? 'good' : 'bad');
}

// Optional scratch table: students transcribe the two ordered pairs; equation grading is unchanged.
function twoPointTableMarkup(p,{print=false,key=false}={}){
 const rows=p.pts.map((pt,i)=>'<tr>'+pt.map((value,j)=>'<td>'+(print?(key?value:'&nbsp;'):'<input type="text" inputmode="numeric" data-field="point'+i+(j?'Y':'X')+'" aria-label="Point '+(i+1)+' '+(j?'y':'x')+' coordinate">')+'</td>').join('')+'</tr>').join('');
 return '<table class="'+(print?'print-table':'student-table')+' two-point-table"><thead><tr><th>x</th><th>y</th></tr></thead><tbody>'+rows+'</tbody></table>';
}
