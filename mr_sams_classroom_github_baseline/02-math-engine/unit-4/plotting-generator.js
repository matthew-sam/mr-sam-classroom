/*
 * FILE: skills/plotting-generator.js
 * DOES: Generate ordered-pair plotting questions.
 * CHANGE HERE: Edit coordinate selection and how many points are supplied.
 * IMPORTANT: Generated files in dist/ are outputs, not source files.
 * UI elements live in index.html; shared settings/code handling may require changes in several files.
 */

function plotCandidatePool(s) {
    const pool = [], g = s.grid;
    // Distinct ordered pairs within the grid. All four pairs must be visible and clickable.
    for (let slope = -4; slope <= 4; slope++)for (let b = -4; b <= 4; b++)for (let x0 = -4; x0 <= 1; x0++) {
        if (s.version === 7 && !(x0 <= 0 && x0 + 3 >= 0)) continue;

        const xs = [x0, x0 + 1, x0 + 2, x0 + 3], ys = xs.map(x => slope * x + b);

        if (ys.some(y => Math.abs(y) > g) || xs.some(x => Math.abs(x) > g)) continue;

        pool.push({ type: 'plotPairs', xs, ys, layout: 0 });
    }
    return pool;
}
function plotProblems(s, r) {
    const pool = plotCandidatePool(s);
    shuffle(r, pool);
    const out = [], seen = new Set();
    for (const p of pool) {
        const k = p.xs.join(',') + '|' + p.ys.join(',');
        if (seen.has(k)) continue;
        seen.add(k);
        // V13 uses two independent checkboxes; legacy codes keep the old layout select.
        if (s.version === 8) {
            const layouts = [0,1].filter(x => s.plotLayoutMask & (x===0 ? 1 : 2));
            p.layout = layouts[randint(r, 0, layouts.length-1)];
        } else p.layout = s.plotLayout === 2 ? randint(r, 0, 1) : s.plotLayout;
        out.push(p);
        if (out.length === s.plotCount) break
    }
    if (out.length !== s.plotCount) throw Error('Not enough graphing-points table problems.');
    return out;
}
