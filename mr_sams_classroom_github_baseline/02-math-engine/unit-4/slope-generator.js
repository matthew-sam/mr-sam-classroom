/*
 * FILE: skills/slope-generator.js
 * DOES: Select slope problems from candidate pools.
 * CHANGE HERE: Edit balancing, uniqueness or count behavior for slope questions.
 * IMPORTANT: Generated files in dist/ are outputs, not source files.
 * UI elements live in index.html; shared settings/code handling may require changes in several files.
 */

function slopeProblems(s, r) {
    const out = [];
    for (const [type, count] of [['slopeTable', s.slopeTableCount], ['slopePoints', s.slopePointsCount], ['slopeGraph', s.slopeGraphCount]]) {
        if (!count) continue;

        const pool = slopePool(s, type);
        const answerSetting = s.version===8 ? s['slope'+(type==='slopeTable'?'Table':type==='slopePoints'?'Points':'Graph')+'Ask'] : s.askMask;

        if (pool.length < count) throw Error('Not enough slope problems for the chosen grid and slope types.');

        shuffle(r, pool);
        const seen = new Set();
        // For slope tables, rotate through different rates before repeating a rate.
        // This avoids a worksheet dominated by m=1 or any single slope.

        let ordered = pool;

        if (type === 'slopeTable') {
            const byRate = new Map();
            for (const p of pool) {
                const key = p.undefinedSlope ? 'undefined' : p.n + '/' + p.d;
                if (!byRate.has(key)) byRate.set(key, []);
                byRate.get(key).push(p)
            }

            const rateKeys = [...byRate.keys()];
            shuffle(r, rateKeys);
            ordered = [];

            let keepGoing = true;
            while (keepGoing) {
                keepGoing = false;
                for (const key of rateKeys) {
                    const item = byRate.get(key).shift();
                    if (item) {
                        ordered.push(item);
                        keepGoing = true
                    }
                }
            }

        }

        for (const p of ordered) {
            const key = type === 'slopeTable' ? `${p.undefinedSlope ? 'u' : p.n + '/' + p.d}|${p.b ?? ''}|${p.xs.join(',')}|${p.ys.join(',')}` : `${p.undefinedSlope ? 'u' : p.n + '/' + p.d}|${p.b ?? ''}|${p.pts.map(v => v.join(',')).join(';')}`;

            if (seen.has(key)) continue;
            seen.add(key);

            if (type === 'slopeTable') p.layout = s.slopeTableLayout === 2 ? randint(r, 0, 1) : s.slopeTableLayout;

            p.askMask=answerSetting;
            out.push(p);
            if (seen.size === count) break;

        }

        if (seen.size !== count) throw Error('Not enough distinct slope problems for these settings.');
    }
    return out;
}
