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
    container.querySelectorAll('input[data-field]').forEach(el => {
        const field = el.dataset.field;
        el.value = a.values[field] ?? '';
        el.oninput = () => {
            a.values[field] = el.value;
            a.feedback = '';
            $('feedback' + i).textContent = '';
            el.classList.remove('incorrect', 'correct')
        }
    })
}
// Check the values students enter in a table.
function checkTable(i) {
    const p = studentProblems[i], a = studentAnswers[i], inputs = [...$('graph' + i).querySelectorAll('input[data-field]')];
    let good = true, complete = true;
    for (const input of inputs) {
        const field = input.dataset.field, raw = input.value.trim();
        let answer = field === 'm' ? p.rate : field[0] === 'x' ? p.xs[Number(field.slice(1))] : p.ys[Number(field.slice(1))];
        const ok = field === 'm' && p.undefinedSlope
            ? raw.toLowerCase() === 'undefined'
            : field === 'm'
                ? raw!=='' && Number.isFinite(slopeAnswerValue(raw)) && Math.abs(slopeAnswerValue(raw)-answer)<1e-9
                : raw!=='' && Number.isFinite(Number(raw)) && Number(raw) === answer;
        if (raw === '') complete = false;
        if (!ok) good = false;
        input.classList.toggle('correct', ok);
        input.classList.toggle('incorrect', raw !== '' && !ok)
    }
    a.feedback = good ? 'Correct! Great work.' : complete ? 'Not quite. Check the highlighted cells.' : 'Complete all missing values first.';
    const f = $('feedback' + i);
    f.textContent = a.feedback;
    f.className = 'feedback ' + (good ? 'good' : 'bad')
}
