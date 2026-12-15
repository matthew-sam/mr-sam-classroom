/*
 * FILE: skills/slope.js
 * DOES: Generate slope options and slope problem candidates.
 * CHANGE HERE: Edit positive/negative/zero/undefined slope creation and valid table/point line choices.
 * IMPORTANT: Generated files in dist/ are outputs, not source files.
 * UI elements live in index.html; shared settings/code handling may require changes in several files.
 */

function slopeSetting(s, type) {
    const mask = s[type + 'Mask'];
    return s.version === 8 && (mask & 64) ? mask : null;
}
function slopeOptions(s, type) {
    const mask = slopeSetting(s, type);
    return allowedSlopes(mask === null ? (s.slopeMask || 7) : mask).filter(q => Math.abs(q.n) <= 4)
}
function slopePool(s, type) {
    const pool = [], g = s.grid;
    const mask = slopeSetting(s, type);
    if (mask === null ? s.slopeUndefined : (mask & 16)) {
        // Vertical lines have undefined slope. Four different y-values share one x in tables.
        for (let x = -g + 1; x <= g - 1; x++)for (let y0 = -g; y0 + 3 <= g; y0 += 2) {
            if (type === 'slopeTable') pool.push({ type, undefinedSlope: true, xs: [x, x, x, x], ys: [y0, y0 + 1, y0 + 2, y0 + 3], layout: 0 });
            else if (type === 'slopePoints') pool.push({ type, undefinedSlope: true, pts: [[x, y0], [x, y0 + 3]] });
            else if (type === 'slopeGraph') pool.push({ type, undefinedSlope: true, x, pts: [[x, y0], [x, y0 + 3]] });

        }
    }

    for (const q of slopeOptions(s, type)) for (let b = -4; b <= 4; b++) {
        const line = { n: q.n, d: q.d, b };
        const all = validPoints(line, g);

        if (all.length < 2) continue;

        if (type === 'slopeTable') {
            // Four visible x/y rows with equal x-steps and integer outputs.
            const step = q.d;

            for (let x0 = -g; x0 + 3 * step <= g; x0++) {
                const xs = Array.from({ length: 4 }, (_, i) => x0 + i * step), ys = xs.map(x => (q.n * x / q.d) + b);

                if (ys.some(y => !Number.isInteger(y) || Math.abs(y) > g)) continue;

                if (s.version === 7 && !xs.includes(0)) continue;

                pool.push({ type, n: q.n, d: q.d, b, xs, ys, layout: 0 });

            }

        } else {
            // Pick a stable pair, with a visible horizontal and vertical change.
            for (let i = 0; i < all.length - 1; i++)for (let j = i + 1; j < all.length; j++) {
                if (j - i > 4) continue;

                const pts = [all[i], all[j]];
                if(type==='slopePoints'&&s.twoPointYAxis&&!pts.some(pt=>pt[0]===0))continue;

                pool.push({ type, n: q.n, d: q.d, b, pts });

            }

        }
    }
    return pool;
}
function matchesGraphDirection(p, g, mode) {
    if (!mode) return true;
    // The graph begins at (0,b). Standard is moving right by denominator and up/down by numerator.
    const forward = Math.abs(p.d) <= g && Math.abs(p.b + p.n) <= g;
    const backward = Math.abs(p.d) <= g && Math.abs(p.b - p.n) <= g;
    return mode === 1 ? forward : !forward && backward;
}
