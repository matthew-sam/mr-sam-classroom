/*
 * FILE: ui/graphs.js
 * DOES: SVG coordinate grid drawing.
 * CHANGE HERE: Edit graph clicks, axis numbers, grid lines and drawn line behavior.
 * IMPORTANT: Generated files in dist/ are outputs, not source files.
 * UI elements live in index.html; shared settings/code handling may require changes in several files.
 */

function node(tag, attrs = {}, text) {
    let e = document.createElementNS(NS, tag);
    for (let k in attrs) e.setAttribute(k, attrs[k]);
    if (text !== undefined) e.textContent = text;
    return e
}
// Draw a coordinate grid and optionally enable point clicks.
function makeGrid(g, { points = [], line = null, answer = false, interactive = false, onPoint = null, print = false, connectPoints = true, systemLines = [] } = {}) {
    const svg = node('svg', { viewBox: '0 0 500 500', class: 'graph' + (print ? ' printgraph' : ' enlarged-student-grid'), role: 'img', 'aria-label': 'Coordinate grid from negative ' + g + ' to positive ' + g });
    const left = 43, top = 43, sz = 414, step = sz / (2 * g), X = x => left + (x + g) * step, Y = y => top + (g - y) * step;
    svg.append(node('rect', { x: left, y: top, width: sz, height: sz, fill: 'white' }));
    for (let a = -g; a <= g; a++) {
        svg.append(node('line', { x1: X(a), y1: top, x2: X(a), y2: top + sz, class: a === 0 ? 'ax' : 'gridline' }));
        svg.append(node('line', { x1: left, y1: Y(a), x2: left + sz, y2: Y(a), class: a === 0 ? 'ax' : 'gridline' }))
    }
    for (let a = -g; a <= g; a++) {
        if (a === 0 || a % (g === 10 ? 2 : 1) !== 0) continue;
        svg.append(node('text', { x: X(a), y: Y(0) + 17, 'text-anchor': 'middle' }, String(a)));
        svg.append(node('text', { x: X(0) - 9, y: Y(a) + 4, 'text-anchor': 'end' }, String(a)))
    }
    svg.append(node('text', { x: X(0) - 9, y: Y(0) + 16, 'text-anchor': 'end' }, '0'));
    svg.append(node('text', { x: 471, y: Y(0) + 5 }, 'x'));
    svg.append(node('text', { x: X(0) + 8, y: 25 }, 'y'));
    svg.append(node('path', { d: `M ${X(g) - 5} ${Y(0) - 5} L ${X(g) + 4} ${Y(0)} L ${X(g) - 5} ${Y(0) + 5} Z`, class: 'arrow' }));
    svg.append(node('path', { d: `M ${X(0) - 5} ${Y(g) + 5} L ${X(0)} ${Y(g) - 4} L ${X(0) + 5} ${Y(g) + 5} Z`, class: 'arrow' }));
    if (line && line.verticalX !== undefined) {
        svg.append(node('line', { x1: X(line.verticalX), y1: Y(-g), x2: X(line.verticalX), y2: Y(g), class: answer ? 'correctline' : 'studentline' }))
    }
    if (line && line.verticalX === undefined) {
        let cuts = [];
        const m = line.n / line.d, b = line.b;
        for (const x of [-g, g]) {
            let y = m * x + b;
            if (y >= -g - 1e-7 && y <= g + 1e-7) cuts.push([x, y])
        }
        if (m !== 0) for (const y of [-g, g]) {
            let x = (y - b) / m;
            if (x >= -g - 1e-7 && x <= g + 1e-7) cuts.push([x, y])
        }
        let uniq = cuts.filter((p, i) => cuts.findIndex(q => Math.abs(q[0] - p[0]) < 1e-7 && Math.abs(q[1] - p[1]) < 1e-7) === i);
        if (uniq.length >= 2) {
            let a = uniq[0], c = uniq[1];
            svg.append(node('line', { x1: X(a[0]), y1: Y(a[1]), x2: X(c[0]), y2: Y(c[1]), class: answer ? 'correctline' : 'studentline' }))
        }
    }
    if (connectPoints && points.length === 2 && !line) {
        let a = points[0], b = points[1], dx = b[0] - a[0], dy = b[1] - a[1];
        if (dx === 0) svg.append(node('line', { x1: X(a[0]), y1: Y(-g), x2: X(a[0]), y2: Y(g), class: 'studentline' })); else {
            let m = dy / dx, c = a[1] - m * a[0];
            let cuts = [];
            for (const x of [-g, g]) {
                let y = m * x + c;
                if (y >= -g && y <= g) cuts.push([x, y])
            }
            if (m !== 0) for (const y of [-g, g]) {
                let x = (y - c) / m;
                if (x >= -g && x <= g) cuts.push([x, y])
            }
            if (cuts.length >= 2) svg.append(node('line', { x1: X(cuts[0][0]), y1: Y(cuts[0][1]), x2: X(cuts[1][0]), y2: Y(cuts[1][1]), class: 'studentline' }))
        }
    }
    for (const [index,pair] of systemLines.entries()) {
        if(pair.length===2){const [a,b]=pair;const dx=b[0]-a[0],dy=b[1]-a[1];const cuts=[];if(dx===0)cuts.push([a[0],-g],[a[0],g]);else{const m=dy/dx,c=a[1]-m*a[0];for(const x of [-g,g]){const y=m*x+c;if(Math.abs(y)<=g+1e-8)cuts.push([x,y])}if(m!==0)for(const y of [-g,g]){const x=(y-c)/m;if(Math.abs(x)<=g+1e-8)cuts.push([x,y])}}const uniq=cuts.filter((q,i)=>cuts.findIndex(z=>Math.abs(q[0]-z[0])+Math.abs(q[1]-z[1])<1e-8)===i);if(uniq.length>=2)svg.append(node('line',{x1:X(uniq[0][0]),y1:Y(uniq[0][1]),x2:X(uniq[1][0]),y2:Y(uniq[1][1]),class:'system-line system-line-'+index}));}
        for(const [x,y] of pair)svg.append(node('circle',{cx:X(x),cy:Y(y),r:5.5,class:'system-dot system-line-'+index}));
    }
    for (const [x, y] of points) svg.append(node('circle', { cx: X(x), cy: Y(y), r: 5.5, class: 'dot' }));
    if (interactive && onPoint) {
        svg.onclick = e => {
            const rect = svg.getBoundingClientRect();
            const px = (e.clientX - rect.left) * 500 / rect.width, py = (e.clientY - rect.top) * 500 / rect.height;
            let x = Math.round((px - left) / step - g), y = Math.round(g - (py - top) / step);
            if (Math.abs(x) <= g && Math.abs(y) <= g) onPoint([x, y])
        }
    }
    return svg
}
function drawStudentGraph(i, g) {
    let a = studentAnswers[i];
    $('graph' + i).replaceChildren(makeGrid(g, {
        points: a.points, interactive: true, onPoint: p => {
            if (a.points.some(q => q[0] === p[0] && q[1] === p[1])) return;
            if (a.points.length >= 2) a.points = [];
            a.points.push(p);
            a.feedback = '';
            drawStudentGraph(i, g)
        }
    }));
    $('pointState' + i).textContent = a.points.length === 0 ? 'Select point 1' : a.points.length === 1 ? 'Select point 2' : '2 points selected';
    let el = $('feedback' + i);
    el.textContent = a.feedback;
    el.className = 'feedback ' + (a.feedback.startsWith('Correct') ? 'good' : a.feedback ? 'bad' : '')
}
