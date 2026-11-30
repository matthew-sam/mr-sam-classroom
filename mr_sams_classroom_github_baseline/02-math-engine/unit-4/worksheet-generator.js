/*
 * FILE: skills/worksheet-generator.js
 * DOES: Assemble one complete worksheet.
 * CHANGE HERE: Edit skill order, shuffle, or which generators combine into a worksheet.
 * IMPORTANT: Generated files in dist/ are outputs, not source files.
 * UI elements live in index.html; shared settings/code handling may require changes in several files.
 */

// Shared graph pool; regeneration uses the exact same eligibility rules.
function worksheetGraphPool(s) {
    let pool = graphCandidates(s);
    if (s.version === 7) pool = pool.filter(p => matchesGraphDirection(p, s.grid, s.graphDirection));
    if(s.version===8) pool=pool.filter(p=>typeMatches(p.b,s.graphBMask)&&
        ((matchesGraphDirection(p,s.grid,1)&&(s.graphDirectionMask&1)) ||
         (matchesGraphDirection(p,s.grid,2)&&(s.graphDirectionMask&2))));
    // Vertical lines are graph-skill-only and have no y-intercept or finite rise/run.
    if (s.version === 8 && (s.mask & 64) && (s.mask & 16)) {
        for (let x = 1 - s.grid; x < s.grid; x++) pool.push({ type: 'graph', verticalX: x });
    }
    return pool;
}

// Combine question generators using the teacher-selected settings and code seed.
function makeProblems(s) {
    if (![4, 5, 6, 7, 8].includes(s.version)) return makeProblemsLegacy(s);
    const r = rngFrom(s.seed), problems = [];
    if (s.graphCount) {
        let pool = worksheetGraphPool(s);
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
        if(type==='outputs' && s.version===8 && (s.outputsSlopeMask&128))pool=balanceOutputSlopes(pool,r);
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
    return applyQuestionOverrides(s, problems);
}

// Individual replacements are stored as indexes into the original skill's deterministic pool.
// The base seed, question ordering, and all other problems remain unchanged.
function questionCandidatePool(s, type) {
    if (type === 'graph') return worksheetGraphPool(s);
    if (type === 'extend' || type === 'outputs') return makeTablePool(s, type);
    if (type === 'plotPairs') return plotCandidatePool(s);
    if (['slopeTable','slopePoints','slopeGraph'].includes(type)) return slopePool(s, type);
    if (['connectTable','connectGraph','connectEquation'].includes(type)) return connectionCandidatePool(s);
    throw Error('Unsupported question type.');
}
function questionIdentity(p) {
    const line = p.verticalX !== undefined ? 'x='+p.verticalX : p.undefinedSlope ? 'x='+(p.x ?? p.pts?.[0]?.[0] ?? p.xs?.[0]) : [p.n ?? p.rate,p.d ?? 1,p.b].join('/');
    if (p.type === 'graph' || p.type === 'slopeGraph' || p.type === 'connectGraph' || p.type === 'connectEquation') return p.type+'|'+line;
    if (p.type === 'slopePoints') return p.type+'|'+p.pts.map(pt=>pt.join(',')).sort().join(';');
    if (p.type === 'outputs') return p.type+'|'+line+'|'+p.xs.join(',');
    return p.type+'|'+p.xs.join(',')+'|'+p.ys.join(',');
}
function replacementQuestion(s, original, candidate) {
    const p = {...candidate, type:original.type};
    if (original.layout !== undefined) p.layout = original.layout;
    if (original.askMask !== undefined) p.askMask = original.askMask;
    if (p.type === 'outputs' && s.version === 8 && p.verticalX === undefined) {
        const x0=p.xs[0], x4=p.xs[4], choices=[];
        if(x0===0&&(s.outputsXMask&1))choices.push(1);
        if(x4===0&&(s.outputsXMask&2))choices.push(2);
        if(x0<0&&x4>0&&(s.outputsXMask&4))choices.push(4);
        if(s.outputsXMask&8)choices.push(8);
        p.xMode=choices[0];
    }
    if (s.version === 8 && p.type === 'extend' && p.undefinedSlope) p.rate=undefined;
    return p;
}
function applyQuestionOverrides(s, problems) {
    if (!s.questionOverrides || !Object.keys(s.questionOverrides).length) return problems;
    if (s.version !== 8) throw Error('Question replacements require current lesson settings.');
    const pools=new Map(), changed=[];
    for (const [rawIndex, candidateIndex] of Object.entries(s.questionOverrides)) {
        const index=Number(rawIndex), original=problems[index];
        if (!Number.isInteger(index)||index<0||!original||!Number.isInteger(candidateIndex)||candidateIndex<0)
            throw Error('Invalid question replacement.');
        if(!pools.has(original.type))pools.set(original.type,questionCandidatePool(s,original.type));
        const candidate=pools.get(original.type)[candidateIndex];
        if(!candidate)throw Error('Invalid replacement candidate.');
        problems[index]=replacementQuestion(s,original,candidate);
        changed.push(index);
    }
    for(const index of changed) {
        const key=questionIdentity(problems[index]);
        if(problems.some((p,i)=>i!==index&&questionIdentity(p)===key))throw Error('Duplicate replacement question.');
    }
    return problems;
}
function regenerateQuestion(s, problems, index, random=Math.random) {
    const original=problems[index];
    if(!original)throw Error('Question not found.');
    const used=new Set(problems.map(questionIdentity)), pool=questionCandidatePool(s,original.type);
    const eligible=[], seen=new Set();
    for(let i=0;i<pool.length;i++){
        const p=replacementQuestion(s,original,pool[i]), key=questionIdentity(p);
        if(used.has(key)||seen.has(key))continue;
        seen.add(key);eligible.push(i);
    }
    if(!eligible.length)throw Error('No other unique question fits these settings.');
    const candidateIndex=eligible[Math.floor(random()*eligible.length)];
    const settings={...s,questionOverrides:{...s.questionOverrides,[index]:candidateIndex}};
    const updated=problems.slice();
    updated[index]=replacementQuestion(s,original,pool[candidateIndex]);
    return {settings,problems:updated};
}


// Rotate through distinct rates before repeating a rate in new output-table lessons.
function balanceOutputSlopes(pool,r) {
    const groups=new Map();
    for(const p of pool){
        const key=p.verticalX!==undefined?'undefined':p.n+'/'+p.d;
        if(!groups.has(key))groups.set(key,[]);
        groups.get(key).push(p);
    }
    const keys=shuffle(r,[...groups.keys()]), ordered=[];
    for(let i=0;ordered.length<pool.length;i++)for(const key of keys){
        const p=groups.get(key)[i];
        if(p)ordered.push(p);
    }
    return ordered;
}
