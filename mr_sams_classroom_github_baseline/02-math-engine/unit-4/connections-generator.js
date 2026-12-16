/*
 * FILE: skills/connections-generator.js
 * DOES: Generate table–graph–equation problems.
 * CHANGE HERE: Edit construction of the three representation types and x=0 constraints.
 * IMPORTANT: Generated files in dist/ are outputs, not source files.
 * UI elements live in index.html; shared settings/code handling may require changes in several files.
 */

function connectionCandidatePool(s) {
    const grid = s.grid, source = graphCandidates(s).filter(p =>
        (p.n !== 0 || (s.mask & 64)) && p.d > 0 && Math.abs(p.b) <= grid &&
        (s.version !== 8 || typeMatches(p.b,s.graphBMask))
    );
    // Tables are built using three integer-coordinate points, always including x=0.
    const pool = [];
    for (const p of source) {
        const pts = validPoints(p, grid);
        if (pts.length < 3) continue;

        if(s.graphTableOnly){
            const chosen=pts.filter(q=>q[0]!==0);const candidates=chosen.length>=3?chosen:pts;
            const pairs=[candidates[0],candidates[Math.floor((candidates.length-1)/2)],candidates.at(-1)];
            pool.push({...p,graphTableOnly:true,xs:pairs.map(q=>q[0]),ys:pairs.map(q=>q[1])});continue;
        }
        const intercept = pts.find(q => q[0] === 0);
        if (!intercept) continue;

        const others = pts.filter(q => q[0] !== 0);
        // Keep this library bounded: take up to two alternative triplets per line.

        let selections = [[others[0],others[others.length-1]],[others[Math.floor((others.length-1)/2)],others[others.length-1]]];
        if (s.version===8 && s.connectZeroCenter) {
            const left=others.filter(pt=>pt[0]<0),right=others.filter(pt=>pt[0]>0);
            if (!left.length || !right.length)continue;
            selections=[[left[0],right[right.length-1]],[left[left.length-1],right[0]]];
        }

        for (const pair of selections) {
            if (!pair[0] || !pair[1] || pair[0] === pair[1]) continue;

            const pairs = [intercept, ...pair].sort((a, b) => a[0] - b[0]);

            pool.push({ ...p, xs: pairs.map(q => q[0]), ys: pairs.map(q => q[1]) });

        }
    }
    return pool;
}
function connectionProblems(s, r) {
    const out = [];
    const counts = [['connectTable', s.connectTableCount], ['connectGraph', s.connectGraphCount], ['connectEquation', s.connectEquationCount]];
    const pool = connectionCandidatePool(s);
    if (counts.some(([_, count]) => count > 0) && !pool.length) throw Error('No suitable table/graph/equation connections fit these graph settings.');
    for (const [type, count] of counts) {
        if (!count) continue;

        const items = shuffle(r, pool.slice());
        const seen = new Set();

        for (const p of items) {
            const key = p.n + '/' + p.d + '/' + p.b + '/' + p.xs.join(',');
            if (seen.has(key)) continue;
            seen.add(key);

            const lay = s.connectLayout === 2 ? randint(r, 0, 1) : s.connectLayout;

            out.push({ ...p, type, layout: lay });
            if (seen.size === count) break;

        }

        if (seen.size !== count) throw Error('Not enough distinct three-way connection questions for this combination of settings.');
    }
    return out;
}
