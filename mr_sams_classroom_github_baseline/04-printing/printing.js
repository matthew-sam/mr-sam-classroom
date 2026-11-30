/*
 * FILE: ui/printing.js
 * DOES: Printed worksheet and answer-key pages.
 * CHANGE HERE: Edit number of problems per page, card layouts, and answer-key contents.
 * IMPORTANT: Generated files in dist/ are outputs, not source files.
 * UI elements live in index.html; shared settings/code handling may require changes in several files.
 */

// Assemble worksheet/answer-key pages for the browser print dialog.
function renderPrint(key) {
    const root = $('printRoot');
    root.replaceChildren();
    const ps = current.problems;
    const hasConnect = ps.some(p => p.type.startsWith('connect'));
    const graphHeavy = ps.some(p => p.type === 'plotPairs' || p.type === 'graph' || p.type === 'slopeGraph' || (p.type === 'slopePoints' && current.settings.twoPointAid));
    const tableOnly = ps.every(p => p.type === 'extend' || p.type === 'outputs' || p.type === 'slopeTable');
    const verticalHeavy = tableOnly && ps.some(p => p.layout === 1);
    // Student sheets are four graph-heavy problems or six shorter table problems per page.
    const pp = hasConnect ? 2 : tableOnly ? 6 : 4;
    for (let offset = 0; offset < ps.length; offset += pp) {
        const sheet = document.createElement('div');
        sheet.className = 'print-sheet' + (hasConnect ? ' connect-sheet' : '') + (tableOnly ? ' table-only' : '') + (key ? ' answer-key' : '') + (verticalHeavy ? ' vertical-heavy' : '');

        const head = document.createElement('div');
        head.className = 'print-head';
        head.innerHTML = '<div><div class="print-title">' + (ps.every(p => p.type === 'graph') ? 'Graphing Linear Equations' : 'Unit 4 Practice') + (key ? ' — Answer Key' : '') + '</div><div style="font-size:10pt">Complete each problem.</div></div><div style="font-size:10pt;line-height:1.8">Name: ____________________<br>Date: ______________</div>';
        sheet.append(head);

        const questions = document.createElement('div');
        questions.className = 'print-questions';

        for (let i = offset; i < Math.min(offset + pp, ps.length); i++) {
            const p = ps[i], slope = isSlope(p), card = document.createElement('div');
            card.className = 'print-problem' + (p.type === 'graph' ? '' : ' print-table-problem') + (slope ? ' slope-print' : '') + (p.type === 'plotPairs' ? ' plot-print' + (p.layout === 1 ? ' plot-vertical' : '') : '') + (p.type.startsWith('connect') ? ' connect-print' : '');
            card.dataset.skillId = skillInfo(p).id;

            const label = document.createElement('div');
            label.className = 'print-equation';

            label.innerHTML = '<span class="print-skill-id">' + skillInfo(p).id + '</span> ' + (i + 1) + '. &nbsp; ' + (p.type === 'outputs' ? 'Find outputs: ' + formatEquation({ n: p.n ?? p.rate, d: p.d ?? 1, b: p.b }) : p.type === 'extend' ? 'Complete the pattern.' : problemPrompt(p));
            card.append(label);

            if (p.type.startsWith('connect')) {
                if (p.type === 'connectTable') {
                    const wrap = document.createElement('div');
                    wrap.innerHTML = connectTableMarkup(p, { print: true, key });
                    card.append(wrap)
                } else if (p.type === 'connectEquation') {
                    const wrap = document.createElement('div');
                    wrap.innerHTML = '<div class="print-slope">' + formatEquation(p) + '</div>';
                    card.append(wrap)
                } else {
                    card.append(makeGrid(current.settings.grid, { line: p, print: true }));
                }
                if (p.type !== 'connectGraph') card.append(makeGrid(current.settings.grid, { line: key ? p : null, answer: key, print: true }));
                if (p.type !== 'connectTable') {
                    const wrap = document.createElement('div');
                    wrap.innerHTML = connectTableMarkup(p, { print: true, key, editable: true });
                    card.append(wrap)
                }
                if (p.type !== 'connectEquation') {
                    const wrap = document.createElement('div');
                    wrap.innerHTML = connectEquationMarkup(p, true, key);
                    card.append(wrap)
                }
            }
            else if (p.type === 'graph') card.append(makeGrid(current.settings.grid, { line: key ? p : null, answer: key, print: true }));
            else if (p.type === 'plotPairs') {
                const wrap = document.createElement('div');
                wrap.innerHTML = slopeTableMarkup(p, { print: true, key });
                card.append(wrap);
                card.append(makeGrid(current.settings.grid, { points: key ? p.xs.map((x, k) => [x, p.ys[k]]) : [], print: true, connectPoints: false }));
            }
            else if (slope) {
                if (p.type === 'slopeTable') {
                    const wrap = document.createElement('div');
                    wrap.innerHTML = slopeTableMarkup(p, { print: true, key });
                    card.append(wrap)
                }
                else if (p.type === 'slopeGraph' || p.type === 'slopePoints' && current.settings.twoPointAid) {
                    const wrap = document.createElement('div');
                    wrap.className = 'print-visual';
                    wrap.append(makeGrid(current.settings.grid, { line: p.undefinedSlope ? { verticalX: p.x ?? p.pts[0][0] } : p.type === 'slopeGraph' ? { n: p.n, d: p.d, b: p.b } : null, points: key ? p.pts : [], print: true }));
                    card.append(wrap)

                }

                const resp = document.createElement('div');
                resp.innerHTML = slopeResponse(p, { print: true, key });
                card.append(resp);
                const space = document.createElement('div');
                space.className = 'print-workspace';
                card.append(space);

            } else {
                const wrap = document.createElement('div');
                wrap.innerHTML = tableMarkup(p, { print: true, key });
                card.append(wrap);
                const space = document.createElement('div');
                space.className = 'print-workspace';
                card.append(space)
            }

            questions.append(card);

        }
        sheet.append(questions);
        root.append(sheet);
    }
}
// Render the requested paper version and open printing.
function printDoc(key) {
    if (!current) return;
    renderPrint(key);
    window.print()
}
$('printBlank').onclick = () => printDoc(false);
$('printKey').onclick = () => printDoc(true);
