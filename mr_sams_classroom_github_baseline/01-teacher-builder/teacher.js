/*
 * FILE: ui/teacher.js
 * DOES: Teacher settings, previews and published codes.
 * CHANGE HERE: Edit how existing settings are read and displayed. Add IDs to index.html if new controls are introduced.
 * IMPORTANT: Generated files in dist/ are outputs, not source files.
 * UI elements live in index.html; shared settings/code handling may require changes in several files.
 */

// Read worksheet and warm-up options from the teacher controls.
function readSettings() {
    const v = id => Number($(id).value), s = { version: 8,
        connectTableCount: v('connectTableCount'),
        connectGraphCount: v('connectGraphCount'),
        connectEquationCount: v('connectEquationCount'),
        connectLayout: v('connectLayout'),
        askMask: 1,
        graphDirection: 0,
        plotCount: v('plotCount'),
        plotLayout: 0,
        slopeUndefined: false,
        slopeTableCount: v('slopeTableCount'),
        slopePointsCount: v('slopePointsCount'),
        slopeGraphCount: v('slopeGraphCount'),
        slopeMask: 7,
        slopeTableLayout: v('slopeTableLayout'),
        twoPointAid: $('twoPointAid').checked,
        graphCount: v('graphCount'),
        extendCount: v('extendCount'),
        outputsCount: v('outputsCount'),
        mask: 64 | ($('whole').checked ? 32 : 0) | ($('pos').checked ? 1 : 0) | ($('neg').checked ? 2 : 0) | ($('frac').checked ? 4 : 0) | ($('zero').checked ? 8 : 0) | ($('graphUndefined').checked ? 16 : 0),
        intercepts: 0,
        grid: Number(document.querySelector('input[name="gridSizeChoice"]:checked')?.value || 10),
        ordering: v('ordering'),
        extendLayout: v('extendLayout'),
        outputsLayout: v('outputsLayout'),
        extendRateMin: -10,
        extendRateMax: 10,
        extendBMin: -10,
        extendBMax: 10,
        outputsRateMin: -10,
        outputsRateMax: 10,
        outputsBMin: -10,
        outputsBMax: 10,
        outputsXMode: 0,
        formMask: ($('formFull').checked ? 1 : 0) | ($('formNoM').checked ? 2 : 0) | ($('formNoB').checked ? 4 : 0),
        seed: crypto.getRandomValues(new Uint32Array(1))[0] };
    // V13 checkbox groups are numeric bitmasks carried in the lesson code.
    const mask = name => [...document.querySelectorAll('input[data-mask-group="' + name + '"]:checked')]
        .reduce((bits, el) => bits | Number(el.value), 0);
    for (const name of ['extendSlopeMask','extendBMask','outputsSlopeMask','outputsBMask',
        'outputsXMask','graphBMask','graphDirectionMask','plotLayoutMask',
        'slopeTableMask','slopePointsMask','slopeGraphMask',
        'slopeTableAsk','slopePointsAsk','slopeGraphAsk']) s[name] = mask(name) | (['extendSlopeMask','outputsSlopeMask','slopeTableMask','slopePointsMask','slopeGraphMask'].includes(name) ? 64 : 0);
    // Bit 128 opts new output-table lessons into the expanded candidate pool.
    if (s.outputsCount > 0) s.outputsSlopeMask |= 128;
    s.connectZeroCenter = $('connectZeroCenter').checked;
    s.warmupBucket = $('warmupBucket').value;
    validate(s);
    return s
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
    const slope = p.type === 'extend' ? (
        print ? '<div class="print-slope">Slope (m) = ' + (key ? (p.undefinedSlope ? 'Undefined' : (p.d > 1 ? fractionMarkup(p.n,p.d) : p.rate)) : '____________') + '</div>' :
        '<label class="slope-response">Slope (m) = <input type="text" inputmode="text" data-field="m" aria-label="Slope m" placeholder="e.g. 2/3 or undefined" autocomplete="off"></label>'
    ) : '';
    const example = print && key && p.type === 'outputs' && p.verticalX !== undefined ? '<div class="print-slope">Example answers; any distinct integers work.</div>' : '';
    return table + slope + example;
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
    const display = (x) => fractionMarkup(x.n, x.d);
    if (print) return '<div class="print-slope">Equation: y = ' + (key ? display(p) + 'x ' + (p.b < 0 ? '− ' + (-p.b) : '+ ' + p.b) : '________ x + ________') + '</div>';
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
    return '<div class="slope-answer"><label>Slope (m) = <input type="text" data-field="slope" inputmode="text" aria-label="Slope" placeholder="e.g. -2/3" autocomplete="off"></label><button type="button" class="slope-undefined" aria-pressed="false">Undefined</button></div><div class="fraction-preview"></div>' +
    '<div class="slope-extra" data-extra="1">' +
    ((mask & 2) ? '<label class="slope-answer">Y-intercept (b) = <input type="text" data-field="intercept" inputmode="numeric" aria-label="Y-intercept"></label>' : '') +
    ((mask & 4) ? equationFields(p) : '') + '</div>';
}
function problemPrompt(p) {
    if (p.type === 'plotPairs') return 'Graph the four ordered pairs from the table.';
    if (p.type === 'slopeTable') return 'Use the table to find the requested linear relationship values.';
    if (p.type === 'slopePoints') return 'Find the slope between ' + p.pts.map(q => '(' + q[0] + ', ' + q[1] + ')').join(' and ') + '.';
    if (p.type === 'slopeGraph') return 'Use the graphed line to find the requested values.';
    if (p.type === 'connectTable') return 'Given a table, write its equation and graph the line.';
    if (p.type === 'connectGraph') return 'Given a graph, complete the table and write the equation.';
    if (p.type === 'connectEquation') return 'Given an equation, complete the table and graph the line.';
    if (p.type === 'graph') return formatEquation(p);
    if (p.type === 'extend') return 'Complete the next three (x, y) pairs and find slope (m).';
    if (p.type === 'outputs' && p.verticalX !== undefined) return 'Find the missing outputs for ' + formatEquation(p) + '.';
    return 'Find the missing outputs for ' + formatEquation({ n: p.n ?? p.rate, d: p.d ?? 1, b: p.b }) + '.'
}
function updateTeacher() {
    const s = current.settings, ps = current.problems;
    let html = '<div class="preview"><p class="muted" style="font-size:13px">This exact worksheet is recreated by its class code.</p><div id="questionRefreshStatus" class="muted" role="status"></div><div class="equations">';
    for (let i = 0; i < ps.length; i++)html += '<div class="equation"><span><span class="skill-id">' + skillLabel(ps[i]) + '</span><span class="num">' + (i + 1) + '.</span><span class="eqtext" style="font-size:15px">' + problemPrompt(ps[i]) + '</span></span><button type="button" class="subbtn regenerate-question" data-question-index="' + i + '" title="Regenerate question ' + (i+1) + '" aria-label="Regenerate question ' + (i+1) + '"><span aria-hidden="true">&#x21bb;</span></button></div>';
    html += '</div></div>';
    $('teacherContent').innerHTML = html;
    $('teacherContent').querySelectorAll('[data-question-index]').forEach(button=>{
        button.onclick=()=>refreshTeacherQuestion(Number(button.dataset.questionIndex));
    });
    $('summary').textContent = ps.length + ' questions';
    $('classCode').textContent = current.code;
    $('teacherUnlockWord').textContent = current.settings.warmupBucket === 'N' ? 'Not required' : lessonUnlockWord(current.settings.seed);
    $('publishArea').style.display = 'block'
}
function refreshTeacherQuestion(index) {
    if(!current)return;
    try {
        const updated=regenerateQuestion(current.settings,current.problems,index);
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
        current = { settings, problems, code: encode(settings) };
        updateTeacher();
        try {
            localStorage.setItem('mrsam-library-settings', JSON.stringify({ ...settings, seed: 0 }))
        } catch (e) { }
    } catch (e) {
        $('teacherError').textContent = e.message
    }
};
// Restore teacher choices without relying on removed V12 controls.
try {
    const saved = JSON.parse(localStorage.getItem('mrsam-library-settings'));
    if (saved) {
        for (const id of ['graphCount','extendCount','outputsCount','plotCount','slopeTableCount','slopePointsCount','slopeGraphCount','connectTableCount','connectGraphCount','connectEquationCount','ordering','extendLayout','outputsLayout','slopeTableLayout','connectLayout']) {
            if ($(id) && saved[id] !== undefined) $(id).value = saved[id];
        }
        if (saved.warmupBucket && $('warmupBucket')) $('warmupBucket').value = saved.warmupBucket;
        if (saved.grid) {const el=document.querySelector('input[name="gridSizeChoice"][value="'+saved.grid+'"]');if(el)el.checked=true;}
        for (const [id,bit] of [['pos',1],['neg',2],['frac',4],['zero',8],['graphUndefined',16],['whole',32]]) $(id).checked = bit === 32 && !(saved.mask & 64) ? true : !!(saved.mask & bit);
        if (saved.twoPointAid !== undefined) $('twoPointAid').checked=saved.twoPointAid;
        if (saved.formMask !== undefined) for(const [id,bit] of [['formFull',1],['formNoM',2],['formNoB',4]]) $(id).checked=!!(saved.formMask&bit);
        for (const name of ['extendSlopeMask','extendBMask','outputsSlopeMask','outputsBMask','outputsXMask','graphBMask','graphDirectionMask','plotLayoutMask','slopeTableMask','slopePointsMask','slopeGraphMask','slopeTableAsk','slopePointsAsk','slopeGraphAsk']) {
            if (saved[name] !== undefined) document.querySelectorAll('input[data-mask-group="'+name+'"]').forEach(el=>el.checked=Number(el.value) === 32 && !(saved[name] & 64) ? true : !!(saved[name]&Number(el.value)));
        }
        if(saved.connectZeroCenter !== undefined) $('connectZeroCenter').checked=saved.connectZeroCenter;
    }
} catch(e) { /* no stored settings or storage restricted */ }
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

/*
 * Shared table-layout settings. The teacher sees two checkboxes; the existing
 * generator continues to read its original select value: 0=horizontal,
 * 1=vertical, 2=mixed. No class-code or math-engine changes are needed.
 */
function syncLayoutCheckboxesFromSelect() {
    document.querySelectorAll('[data-layout-select]').forEach(group => {
        const select = $(group.dataset.layoutSelect);
        if (!select) return;
        const value = Number(select.value);
        const horizontal = group.querySelector('[data-layout-choice="0"]');
        const vertical = group.querySelector('[data-layout-choice="1"]');
        if (horizontal) horizontal.checked = value === 0 || value === 2;
        if (vertical) vertical.checked = value === 1 || value === 2;
    });
}
function installSharedLayoutCheckboxes() {
    document.querySelectorAll('[data-layout-select]').forEach(group => {
        const select = $(group.dataset.layoutSelect);
        if (!select) return;
        group.querySelectorAll('[data-layout-choice]').forEach(input => {
            input.addEventListener('change', () => {
                const h = group.querySelector('[data-layout-choice="0"]');
                const v = group.querySelector('[data-layout-choice="1"]');
                if (!h.checked && !v.checked) input.checked = true;
                select.value = h.checked && v.checked ? '2' : h.checked ? '0' : '1';
                select.dispatchEvent(new Event('change', {bubbles:true}));
            });
        });
    });
    syncLayoutCheckboxesFromSelect();
}

installSharedLayoutCheckboxes();
