/*
 * FILE: skills/worksheet-generator.js
 * DOES: Assemble one complete worksheet.
 * CHANGE HERE: Edit skill order, shuffle, or which generators combine into a worksheet.
 * IMPORTANT: Generated files in dist/ are outputs, not source files.
 * UI elements live in index.html; shared settings/code handling may require changes in several files.
 */

// Combine question generators using the teacher-selected settings and code seed.
function makeProblems(s) {
    if (![4, 5, 6, 7, 8].includes(s.version)) return makeProblemsLegacy(s);
    const r = rngFrom(s.seed), problems = [];
    if (s.graphCount) {
        let pool = graphCandidates(s);
        if (s.version === 7) pool = pool.filter(p => matchesGraphDirection(p, s.grid, s.graphDirection));
        if(s.version===8) pool=pool.filter(p=>typeMatches(p.b,s.graphBMask)&&
            ((matchesGraphDirection(p,s.grid,1)&&(s.graphDirectionMask&1)) ||
             (matchesGraphDirection(p,s.grid,2)&&(s.graphDirectionMask&2))));
        // Vertical lines are graph-skill-only and have no y-intercept or finite rise/run.
        if (s.version === 8 && (s.mask & 64) && (s.mask & 16)) {
            for (let x = 1 - s.grid; x < s.grid; x++) pool.push({ type: 'graph', verticalX: x });
        }
        if (s.graphCount > pool.length) throw Error('Not enough unique graphing equations: requested ' + s.graphCount + ', available ' + pool.length + '.');
        shuffle(r, pool);
        problems.push(...pool.slice(0, s.graphCount))
    }
    for (const type of ['extend', 'outputs']) {
        const n = type === 'extend' ? s.extendCount : s.outputsCount;
        if (n === 0) continue;
        let pool = makeTablePool(s, type);
        if (pool.length < n) throw Error(type === 'extend' ? 'Extend-table settings have too few possible questions. Select more slope and intercept types.' : 'Not enough output-table questions: requested ' + n + ', available ' + pool.length + '. Select more slope, intercept, or equation types.');
        shuffle(r, pool);
        const used = new Set();
        for (const p of pool) {
            const key = p.verticalX !== undefined ? 'vertical|' + p.verticalX : [p.rate, p.b, p.xs.join(',')].join('|');
            if (used.has(key)) continue;
            used.add(key);
            let orientation = type === 'extend' ? s.extendLayout : s.outputsLayout;
            if (s.version===8 && type==='outputs' && p.verticalX === undefined) {
                const x0=p.xs[0], x4=p.xs[4];
                const choices=[];
                if(x0===0&&(s.outputsXMask&1)) choices.push(1);
                if(x4===0&&(s.outputsXMask&2)) choices.push(2);
                if(x0<0&&x4>0&&(s.outputsXMask&4)) choices.push(4);
                if(s.outputsXMask&8) choices.push(8);
                p.xMode=choices[randint(r,0,choices.length-1)];
            }
            if(s.version===8 && p.undefinedSlope) p.rate=undefined;
            p.layout = orientation === 2 ? randint(r, 0, 1) : orientation;
            problems.push(p);
            if (used.size === n) break
        }
        if (used.size !== n) throw Error('Not enough unique tables for these settings.')
    }
    if (s.version >= 5) problems.push(...slopeProblems(s, r));
    if (s.version >= 6 && s.plotCount) problems.push(...plotProblems(s, r));
    if (s.version >= 7) problems.push(...connectionProblems(s, r));
    if (s.ordering === 1) shuffle(r, problems);
    return problems;
}
