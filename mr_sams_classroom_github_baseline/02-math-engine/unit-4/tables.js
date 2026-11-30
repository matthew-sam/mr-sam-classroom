/*
 * FILE: skills/tables.js
 * DOES: Generate extend-a-pattern and input/output problems.
 * CHANGE HERE: Edit question creation rules for x/y tables. Coordinate with core/codes.js for new teacher settings.
 * IMPORTANT: Generated files in dist/ are outputs, not source files.
 * UI elements live in index.html; shared settings/code handling may require changes in several files.
 */

function tableProblemLegacy(r, type, mode) {
    let rate, b, step, x0;
    if (mode === 0) {
        rate = randint(r, 1, 4);
        b = randint(r, -3, 4);
        step = 1;
        x0 = randint(r, -3, 0)
    }
    else {
        rate = randint(r, -4, 4);
        b = randint(r, -5, 5);
        step = randint(r, 0, 1) === 0 ? 1 : 2;
        x0 = randint(r, -5, -1)
    }
    const xs = Array.from({ length: 5 }, (_, i) => x0 + i * step), ys = xs.map(x => rate * x + b);
    return { type, rate, b, xs, ys, missing: type === 'extend' ? [2, 3, 4] : [1, 2, 3, 4], version: 3, layout: 0 };
}
function makeProblemsLegacy(s) {
    const r = rngFrom(s.seed), problems = [];
    if (s.graphCount) {
        let pool = graphCandidates(s);
        if (s.version === 7) pool = pool.filter(p => matchesGraphDirection(p, s.grid, s.graphDirection));
        if (s.graphCount > pool.length) throw Error('Not enough graphing equations.');
        shuffle(r, pool);
        problems.push(...pool.slice(0, s.graphCount))
    }
    for (const type of ['extend', 'outputs']) {
        const n = type === 'extend' ? s.extendCount : s.outputsCount;
        let keys = new Set(), attempt = 0;
        while (keys.size < n && attempt < 10000) {
            attempt++;
            const p = tableProblemLegacy(r, type, s.tableMode), key = [p.rate, p.b, p.xs[0], p.xs[1] - p.xs[0]].join(',');
            if (keys.has(key)) continue;
            keys.add(key);
            problems.push(p)
        }
        if (keys.size < n) throw Error('Not enough table problems.')
    }
    if (s.ordering === 1) shuffle(r, problems);
    return problems;
}
function rangeCandidateValues(min, max) {
    return Array.from({ length: max - min + 1 }, (_, i) => min + i)
}
function makeTablePool(s, type) {
    const isExtend = type === 'extend';
    if (s.version === 8) return makeTablePoolV13(s,type);
    const rmin = isExtend ? s.extendRateMin : s.outputsRateMin, rmax = isExtend ? s.extendRateMax : s.outputsRateMax, bmin = isExtend ? s.extendBMin : s.outputsBMin, bmax = isExtend ? s.extendBMax : s.outputsBMax;
    const pool = [];
    for (let m = rmin; m <= rmax; m++)for (let b = bmin; b <= bmax; b++) {
        if (!isExtend) {
            const full = (s.formMask & 1) !== 0 && m !== 0 && m !== 1 && b !== 0;
            const noM = (s.formMask & 2) !== 0 && m === 1 && b !== 0;
            const noB = (s.formMask & 4) !== 0 && m !== 0 && m !== 1 && b === 0;
            if (!(full || noM || noB)) continue;
        }

        const steps = isExtend ? [1, 2] : [1];

        for (const step of steps) for (let x0 = -10; x0 <= 10 - 4 * step; x0++) {
            if (s.version === 7 && isExtend && x0 !== 0 && x0 !== -step) continue;

            if (s.version === 7 && !isExtend && s.outputsXMode === 0 && ![-2, -1, 0].includes(x0)) continue;

            if (!isExtend) {
                if (s.outputsXMode === 1 && x0 !== 0) continue;
                if (s.outputsXMode === 0 && x0 > 2) continue;
            }

            const xs = Array.from({ length: 5 }, (_, i) => x0 + i * step), ys = xs.map(x => m * x + b);

            if (xs.some(x => Math.abs(x) > 10) || ys.some(y => Math.abs(y) > 10)) continue;
            // Output-table displays a supplied output at row 1; pattern tables hide both x and y in rows 3–5.

            pool.push({ type, rate: m, b, xs, ys, missing: isExtend ? [2, 3, 4] : [1, 2, 3, 4], version: 4, layout: 0 });

        }
    }
    return pool;
}

/* V13: Generate table questions from selectable types rather than min/max ranges.
 * Fractional slopes are included only when the generated y-values remain integers.
 * Undefined slopes use repeated x values and therefore have no y-intercept.
 */
function typeMatches(value, mask) {
    return value>0 ? !!(mask&1) : value<0 ? !!(mask&2) : !!(mask&4);
}
function makeTablePoolV13(s,type) {
    const isExtend=type==='extend', slopeMask=isExtend?s.extendSlopeMask:s.outputsSlopeMask;
    const bMask=isExtend?s.extendBMask:s.outputsBMask;
    const slopeChoices=allowedSlopes(slopeMask & 111);
    if (isExtend && (slopeMask&16)) slopeChoices.push({undefinedSlope:true});
    const pool=[];
    // Output-table vertical relations are independent of intercept, equation form and x-pattern settings.
    // The table uses its existing -10..10 number range, with one unique question per equation.
    if (!isExtend && (slopeMask & 64) && (slopeMask & 16)) {
        for (let x = -9; x <= 9; x++) {
            const ys = Array.from({length:5}, (_,i) => ((x + 10 + i) % 21) - 10);
            pool.push({type, verticalX:x, xs:Array(5).fill(x), ys, missing:[1,2,3,4], version:8, layout:0});
        }
    }
    if (!isExtend && (slopeMask & 128)) return pool.concat(expandedOutputPool(s));
    for (const q of slopeChoices) for (let b=-8;b<=8;b++) {
        if (!q.undefinedSlope && !typeMatches(b,bMask)) continue;
        for (let step=1;step<=3;step++) for(let x0=-9;x0<=9;x0++) {
            let xs=Array.from({length:5},(_,i)=>x0+i*step);
            if(xs.some(x=>x>10 || x< -10)) continue;
            if(q.undefinedSlope){
                // The five rows describe the same x-coordinate: a vertical relationship.
                // The supplied rows have varied y-values and slope is undefined.
                const ys=Array.from({length:5},(_,i)=>-4+i*2);
                pool.push({type,undefinedSlope:true,rate:0,b:0,xs:xs.map(()=>x0),ys,missing:[2,3,4],version:8,layout:0});
                continue;
            }
            const ys=xs.map(x=>q.n*x/q.d+b);
            if(ys.some(y=>!Number.isInteger(y) || Math.abs(y)>10))continue;
            if (isExtend && ![xs[0],xs[1]].includes(0)) continue;
            if(!isExtend){
                if(!xs.includes(0))continue;
                const start=xs[0]===0, end=xs[4]===0, spans=xs[0]<0&&xs[4]>0;
                const permitted=(start&&(s.outputsXMask&1))||(end&&(s.outputsXMask&2))||
                  (spans&&(s.outputsXMask&4))||(s.outputsXMask&8);
                if(!permitted)continue;
                const full=(s.formMask&1) && q.n!==q.d && b!==0;
                const noM=(s.formMask&2) && q.n===q.d && b!==0;
                const noB=(s.formMask&4) && b===0;
                if(!(full||noM||noB))continue;
            }
            pool.push({type,rate:q.n/q.d,n:q.n,d:q.d,b,xs,ys,
                missing:isExtend?[2,3,4]:[1,2,3,4],version:8,layout:0});
        }
    }
    return pool;
}


// New output-only range. Keep legacy candidate order unchanged for existing codes and replacements.
function expandedOutputPool(s) {
    const mask=s.outputsSlopeMask, slopes=[], pool=[];
    for(let n=-5;n<=5;n++) {
        if(n===0 ? (mask&8) : (mask&32) && (n>0 ? mask&1 : mask&2))slopes.push({n,d:1});
    }
    if(mask&4)for(let d=2;d<=5;d++)for(let n=-5;n<=5;n++) {
        if(n!==0 && gcd(Math.abs(n),d)===1 && (n>0 ? mask&1 : mask&2))slopes.push({n,d});
    }
    for(const q of slopes)for(let b=-8;b<=8;b++){
        if(!typeMatches(b,s.outputsBMask))continue;
        const full=(s.formMask&1)&&q.n!==q.d&&b!==0;
        const noM=(s.formMask&2)&&q.n===q.d&&b!==0;
        const noB=(s.formMask&4)&&b===0;
        if(!(full||noM||noB))continue;
        // Fractional coefficients use denominator-sized steps to keep all outputs integral.
        for(const step of (q.d>1?[q.d]:[1,2,3]))for(let k=0;k<=4;k++){
            const xs=Array.from({length:5},(_,i)=>(i-k)*step);
            const start=k===0,end=k===4,spans=k>0&&k<4;
            if(!((start&&(s.outputsXMask&1))||(end&&(s.outputsXMask&2))||(spans&&(s.outputsXMask&4))||(s.outputsXMask&8)))continue;
            const ys=xs.map(x=>q.n*x/q.d+b);
            if(xs.some(x=>Math.abs(x)>20)||ys.some(y=>!Number.isInteger(y)||Math.abs(y)>28))continue;
            pool.push({type:'outputs',rate:q.n/q.d,n:q.n,d:q.d,b,xs,ys,missing:[1,2,3,4],version:8,layout:0});
        }
    }
    return pool;
}
