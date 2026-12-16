/*
 * FILE: ui/connections.js
 * DOES: Table ↔ graph ↔ equation interactions.
 * CHANGE HERE: Edit editable x/y values and equivalence checks.
 * IMPORTANT: Generated files in dist/ are outputs, not source files.
 * UI elements live in index.html; shared settings/code handling may require changes in several files.
 */

function connectTableMarkup(p, { print = false, key = false, editable = false } = {}) {
    // Each derived table has exactly three rows. The x=0 row is always supplied.
    // The remaining two x values and all three y values are filled by students.
    const cell = (val, field, hide, axis) => {
        if (!hide || key) return '<td>' + val + '</td>';

        if (!p.graphTableOnly && axis === 'x' && val === 0) return '<td class="given-zero">0</td>';

        if (print) return '<td class="blank">&nbsp;</td>';

        return '<td><input data-field="' + field + '" type="text" inputmode="numeric" aria-label="' + (axis === 'x' ? 'Table x input' : 'Table output') + '"></td>';
    };
    let rows = '';
    if (p.layout === 1) {
        rows = '<tr><th>x</th><th>y</th></tr>' + p.xs.map((x, j) => '<tr>' + cell(x, 'x' + j, editable, 'x') + cell(p.ys[j], 'y' + j, editable, 'y') + '</tr>').join('');
    }
    else {
        rows = '<tr><th>x</th>' + p.xs.map((x, j) => cell(x, 'x' + j, editable, 'x')).join('') + '</tr><tr><th>y</th>' + p.ys.map((y, j) => cell(y, 'y' + j, editable, 'y')).join('') + '</tr>';
    }
    return '<table class="' + (print ? 'print-table' : 'data-table') + (p.layout === 1 ? ' vertical' : '') + '"><tbody>' + rows + '</tbody></table>';
}
function connectEquationMarkup(p, print = false, key = false) {
    // Use the exact same equation input and preview markup as the slope/table skills.
    if (print) return '<div class="print-slope">Equation: y = ' + (key ? fractionMarkup(p.n, p.d) + 'x ' + (p.b < 0 ? '− ' + (-p.b) : '+ ' + p.b) : '________ x + ________') + '</div>';
    return equationFields(p, { print, key });
}
function renderConnection(i, p) {
    const a = studentAnswers[i], host = $('graph' + i);
    host.replaceChildren();
    const source = p.type;
    if (source === 'connectTable') {
        const wrap = document.createElement('div');
        wrap.innerHTML = connectTableMarkup(p);
        host.append(wrap)
    }
    if (source === 'connectEquation') {
        const label = document.createElement('div');
        label.className = 'connect-source';
        label.innerHTML = formatEquation(p);
        host.append(label)
    }
    if (source === 'connectGraph') {
        const graph = document.createElement('div');
        graph.className = 'connect-graph';
        graph.append(makeGrid(studentSettings.grid, { line: p, print: false }));
        host.append(graph)
    }
    if (source !== 'connectGraph') {
        const label = document.createElement('div');
        label.className = 'connect-label';
        label.textContent = 'Graph the line using any two points:';
        host.append(label);
        const scratch = document.createElement('div');
        scratch.className = 'connect-graph';
        host.append(scratch);
        scratch.append(makeGrid(studentSettings.grid, {
            points: a.points, interactive: true, onPoint: pt => {
                if (a.points.some(q => q[0] === pt[0] && q[1] === pt[1])) return;
                if (a.points.length >= 2) a.points = [];
                a.points.push(pt);
                renderConnection(i, p)
            }
        }));
        const undo = document.createElement('button');
        undo.className = 'subbtn';
        undo.type = 'button';
        undo.textContent = 'Undo point';
        undo.onclick = () => {
            a.points.pop();
            renderConnection(i, p)
        };
        host.append(undo);
        const clear = document.createElement('button');
        clear.className = 'subbtn';
        clear.textContent = 'Clear graph';
        clear.onclick = () => {
            a.points = [];
            renderConnection(i, p)
        };
        host.append(clear)
    }
    if (source !== 'connectTable') {
        const label = document.createElement('div');
        label.className = 'connect-label';
        label.textContent = p.graphTableOnly?'Complete the table with any three distinct integer-coordinate points on the line:':'Complete the table: choose two integer x-values and all three y-values (x = 0 is given):';
        host.append(label);
        const wrap = document.createElement('div');
        wrap.innerHTML = connectTableMarkup(p, { editable: true });
        host.append(wrap)
    }
    if (source !== 'connectEquation' && !p.graphTableOnly) {
        const label = document.createElement('div');
        label.className = 'connect-label';
        label.textContent = 'Write the equation:';
        host.append(label);
        const wrap = document.createElement('div');
        wrap.innerHTML = connectEquationMarkup(p);
        host.append(wrap)
    }
    bindConnectionInputs(host, a, () => {
        a.feedback = '';
        $('feedback' + i).textContent = '';
    });
}

// Rebind on every render (including when a student selects/undos a graph point).
// Read both live equation fields, so either coefficient or intercept can update the preview.
function bindConnectionInputs(host, a, clearFeedback) {
    const inputs = [...host.querySelectorAll('input[data-field]')];
    const m = inputs.find(el => el.dataset.field === 'eqM');
    const b = inputs.find(el => el.dataset.field === 'eqB');
    const refresh = () => {
        if (m && b) showEqPreview(host, m.value, b.value);
    };
    for (const el of inputs) {
        el.value = a.values[el.dataset.field] ?? '';
        const update = () => {
            a.values[el.dataset.field] = el.value;
            clearFeedback();
            refresh();
        };
        el.oninput = update;
        el.onchange = update;
    }
    refresh();
}
// Check both representations students produce from their given representation.
function checkConnection(i) {
    const p = studentProblems[i], a = studentAnswers[i], source = p.type;
    let ok = true, missing = false;
    if (source !== 'connectGraph') {
        if (a.points.length !== 2) {
            missing = true;
            ok = false
        } else if (a.points.some(pt => Math.abs(pt[1] * p.d - p.n * pt[0] - p.d * p.b) > 1e-9)) ok = false;
    }
    if (source !== 'connectEquation' && !p.graphTableOnly) {
        const m = String(a.values.eqM || ''), b = String(a.values.eqB || '');
        if (!m.trim() || !b.trim()) missing = true;
        if (!Number.isFinite(slopeAnswerValue(m)) || Math.abs(slopeAnswerValue(m) - p.n / p.d) > 1e-9 || !b.trim() || Number(b) !== p.b) ok = false;
    }
    if (source !== 'connectTable') {
        const xs = p.xs.map((original, j) => !p.graphTableOnly && original === 0 ? 0 : Number(String(a.values['x' + j] ?? '').trim()));

        const ys = p.ys.map((_, j) => Number(String(a.values['y' + j] ?? '').trim()));

        for (let j = 0; j < 3; j++) {
            const xtext = !p.graphTableOnly && p.xs[j] === 0 ? '0' : String(a.values['x' + j] ?? '').trim();

            const ytext = String(a.values['y' + j] ?? '').trim();

            if (!xtext || !ytext) missing = true;

            if (!/^-?\d+$/.test(xtext) || !/^-?\d+$/.test(ytext)) ok = false;

            if (Math.abs(xs[j]) > studentSettings.grid || Math.abs(ys[j]) > studentSettings.grid || !Number.isInteger(xs[j]) || !Number.isInteger(ys[j])) ok = false;

            if (ys[j] * p.d !== p.n * xs[j] + p.d * p.b) ok = false;

        }

        if (new Set(xs).size !== 3) ok = false;
    }
    a.feedback = ok ? 'Correct! Great work.' : missing ? (p.graphTableOnly?'Complete all three rows.':'Complete the table, graph, and equation sections first.') : 'Not quite. Check your work.';
    const f = $('feedback' + i);
    f.textContent = a.feedback;
    f.className = 'feedback ' + (ok ? 'good' : 'bad');
}
