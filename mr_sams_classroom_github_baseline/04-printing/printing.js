/*
 * FILE: ui/printing.js
 * DOES: Printed worksheet and answer-key pages.
 * CHANGE HERE: Edit number of problems per page, card layouts, and answer-key contents.
 * IMPORTANT: Generated files in dist/ are outputs, not source files.
 * UI elements live in index.html; shared settings/code handling may require changes in several files.
 */

// Paginate in the same order as the online worksheet. Never carry a new
// learning target into unused cells of a grouped page. Legacy codes stay flat.
function planPrintPages(problems, ordering) {
    const pages = [];
    for (let i = 0; i < problems.length; i++) {
        const targetId = ordering === 0 ? problems[i].learningTargetId || null : null;
        let page = pages[pages.length - 1];
        if (!page || page.indices.length === 4 || page.targetId !== targetId) {
            page = { targetId, indices: [] };
            pages.push(page);
        }
        page.indices.push(i);
    }
    return pages;
}

// Print-only wording; keep both ordered pairs together on their own line.
function printProblemPrompt(p, i) {
    const number = (i + 1) + '. &nbsp; ';
    if(isInequalityProblem(p.type))return number+'Solve and graph.';
    if(p.type==='oneStep'||p.type==='twoStep')return number+'Solve.';
    if (p.type === 'slopePoints') {
        const directions = p.askMask === 4 && !p.undefinedSlope ? 'Write the equation of the line through:' : 'Find the slope between:';
        const pairs = p.pts.map(q => '(' + q[0] + ', ' + q[1] + ')').join(' and ');
        return number + directions + '<span class="print-ordered-pairs">' + pairs + '</span>';
    }
    if (p.type === 'graph') return number + 'Graph: ' + formatEquation(p);
    if (p.type === 'outputs') return number + (p.verticalX !== undefined ? problemPrompt(p) : 'Find outputs: ' + formatEquation({ n: p.n ?? p.rate, d: p.d ?? 1, b: p.b }));
    return number + (p.type === 'extend' ? 'Complete the pattern.' : problemPrompt(p));
}

// Assemble worksheet/answer-key pages for the browser print dialog.
function renderPrint(key) {
    const root = $('printRoot');
    root.replaceChildren();
    const ps = current.problems;
    for (const page of planPrintPages(ps, current.settings.ordering)) {
        const sheet = document.createElement('div');
        sheet.className = 'print-sheet four-up' + (key ? ' answer-key' : '');

        const head = document.createElement('div');
        head.className = 'print-head';
        const target = learningTargetInfo(page.targetId);
        const title = target ? (current.settings.mastery ? 'Mastery Check — ' : '') + target.label : (ps.every(p => p.type === 'graph') ? 'Graphing Linear Equations' : (ps.every(p => skillInfo(p).unit === 4) ? 'Unit 4 Practice' : 'Worksheet Practice'));
        head.innerHTML = '<div><div class="print-title">' + title + (key ? ' — Answer Key' : '') + '</div></div><div style="font-size:10pt;line-height:1.8">Name: ____________________<br>Date: ______________</div>';
        if (target) {
            const subtitle = document.createElement('div');
            subtitle.className = 'print-target-description';
            subtitle.textContent = target.title;
            head.firstElementChild.append(subtitle);
            sheet.dataset.learningTargetId = page.targetId;
        }
        sheet.append(head);

        const questions = document.createElement('div');
        questions.className = 'print-questions';

        for (const i of page.indices) {
            const p = ps[i], slope = isSlope(p), card = document.createElement('div');
            card.className = 'print-problem' + (p.type === 'graph' ? '' : ' print-table-problem') + (slope ? ' slope-print' : '') + (p.type === 'plotPairs' ? ' plot-print' + (p.layout === 1 ? ' plot-vertical' : '') : '') + (p.type.startsWith('connect') ? ' connect-print' + (p.layout === 1 ? ' connect-vertical' : '') : '');
            card.dataset.skillId = skillInfo(p).id;

            const label = document.createElement('div');
            label.className = 'print-equation';

            label.innerHTML = printProblemPrompt(p, i);
            card.append(label);

            if(isInequalityProblem(p.type)){
                card.classList.add('print-inequality-solve');const response=document.createElement('div');response.className='print-unit2-solve-body';response.innerHTML=inequalityPrintResponse(p,key);card.append(response);
                const space=document.createElement('div');space.className='print-workspace';card.append(space);
                const line=document.createElement('div');line.className='print-inequality-line';line.append(makeNumberLine(key?{point:p.answer,closed:p.solutionSymbol.length===2,direction:p.solutionSymbol.startsWith('<')?'left':'right'}:{}));card.append(line);
            }
            else if(isUnit2Problem(p.type)){
                const response=document.createElement('div');
                if(p.type==='oneStep'||p.type==='twoStep'){card.classList.add('print-unit2-solve');response.className='print-unit2-solve-body';response.innerHTML=unit2SolvePrintLayout(p,key);}else response.innerHTML=unit2PrintResponse(p,key);card.append(response);
                const space=document.createElement('div');space.className='print-workspace';card.append(space);
            }
            else if (p.type==='systemGraph') {
                card.append(makeGrid(current.settings.grid,{print:true,systemLines:key?p.lines.map(l=>systemLinePoints(l,current.settings.grid).slice(0,2)):[]}));
                const answer=document.createElement('div');answer.className='print-slope';answer.innerHTML=key?'Solution: '+systemSolutionLabel(p):'Solution: (________, ________)<div class="print-system-options">□ No solution &nbsp; □ Infinitely many solutions</div>';card.append(answer);
            }
            else if (p.type.startsWith('connect')) {
                if (p.type === 'connectTable') {
                    const wrap = document.createElement('div');
                    wrap.className = 'print-connect-table';
                    wrap.innerHTML = connectTableMarkup(p, { print: true, key });
                    card.append(wrap)
                } else if (p.type === 'connectEquation') {
                    const wrap = document.createElement('div');
                    wrap.className = 'print-connect-equation print-given-equation';
                    wrap.innerHTML = '<div class="print-slope">' + formatEquation(p) + '</div>';
                    card.append(wrap)
                } else {
                    card.append(makeGrid(current.settings.grid, { line: p, print: true }));
                }
                if (p.type !== 'connectGraph') card.append(makeGrid(current.settings.grid, { line: key ? p : null, answer: key, print: true }));
                if (p.type !== 'connectTable') {
                    const wrap = document.createElement('div');
                    wrap.className = 'print-connect-table';
                    wrap.innerHTML = connectTableMarkup(p, { print: true, key, editable: true });
                    card.append(wrap)
                }
                if (p.type !== 'connectEquation' && !p.graphTableOnly) {
                    const wrap = document.createElement('div');
                    wrap.className = 'print-connect-equation';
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
                else if (p.type === 'slopeGraph' || p.type === 'slopePoints' && (p.twoPointAid ?? current.settings.twoPointAid)) {
                    const wrap = document.createElement('div');
                    wrap.className = 'print-visual';
                    wrap.append(makeGrid(current.settings.grid, { line: p.undefinedSlope ? { verticalX: p.x ?? p.pts[0][0] } : p.type === 'slopeGraph' ? { n: p.n, d: p.d, b: p.b } : null, points: key ? p.pts : [], print: true }));
                    card.append(wrap)

                }

                if(p.type==='slopePoints'&&p.twoPointTable){const table=document.createElement('div');table.className='print-two-point-table';table.innerHTML=twoPointTableMarkup(p,{print:true,key});card.append(table);}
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

            if (!key) card.querySelectorAll('.print-slope').forEach(el => {
                el.innerHTML = el.innerHTML.replace(/_{3,}/g, run => '<span class="print-answer-box' + (run.length >= 18 ? ' wide' : '') + '"></span>');
            });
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
