/*
 * FILE: ui/plotting.js
 * DOES: Interactive ordered-pair plotting.
 * CHANGE HERE: Edit number of clicked points and their feedback.
 * IMPORTANT: Generated files in dist/ are outputs, not source files.
 * UI elements live in index.html; shared settings/code handling may require changes in several files.
 */

function renderPlotStudent(i, p) {
    const host = $('graph' + i), a = studentAnswers[i];
    host.replaceChildren();
    const wrap = document.createElement('div');
    wrap.innerHTML = slopeTableMarkup(p);
    host.append(wrap);
    const graph = document.createElement('div');
    graph.className = 'plot-graph';
    host.append(graph);
    graph.append(makeGrid(studentSettings.grid, {
        points: a.points, interactive: true, connectPoints: false, onPoint: point => {
            const at = a.points.findIndex(q => q[0] === point[0] && q[1] === point[1]);
            if (at >= 0) a.points.splice(at, 1); else if (a.points.length < 4) a.points.push(point);

            a.feedback = '';
            $('feedback' + i).textContent = '';
            renderPlotStudent(i, p);
        }
    }));
    const hint = document.createElement('div');
    hint.className = 'plot-table-note';
    hint.textContent = 'Click four points on the graph. Click a point again to remove it.';
    host.append(hint);
}
function checkPlot(i) {
    const p = studentProblems[i], a = studentAnswers[i], targets = p.xs.map((x, j) => x + ',' + p.ys[j]);
    const chosen = a.points.map(q => q.join(','));
    const good = chosen.length === 4 && targets.every(v => chosen.includes(v));
    a.feedback = good ? 'Correct! Great work.' : chosen.length !== 4 ? 'Plot all four points first.' : 'Not quite. Check the plotted coordinates.';
    const el = $('feedback' + i);
    el.textContent = a.feedback;
    el.className = 'feedback ' + (good ? 'good' : 'bad')
}
