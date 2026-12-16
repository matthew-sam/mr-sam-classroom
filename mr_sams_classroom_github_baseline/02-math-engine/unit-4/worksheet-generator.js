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
    if(s.version===9)return makeTargetProblems(s);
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
    if(isInequalityProblem(p.type))return inequalityIdentity(p);
    if(isUnit2Problem(p.type))return unit2Identity(p);
    if(p.type==='systemGraph')return 'systemGraph|'+p.lines.map(l=>l.verticalX!==undefined?'x='+l.verticalX:[l.n,l.d,l.b].join('/')).sort().join('|');
    const line = p.verticalX !== undefined ? 'x='+p.verticalX : p.undefinedSlope ? 'x='+(p.x ?? p.pts?.[0]?.[0] ?? p.xs?.[0]) : [p.n ?? p.rate,p.d ?? 1,p.b].join('/');
    if(p.graphTableOnly)return 'graphTableOnly|'+line;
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
    if(s.version===9)return regenerateTargetQuestion(s,problems,index,random);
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

 // Stable activity order is part of the class-code format. Append new entries only.
const TARGET_ACTIVITIES = [
 ['U4-LT01-S07','slopeGraph'],['U4-LT02-S05','slopeTable'],['U4-LT02-S06','slopePoints'],
 ['U4-LT03-S02','outputs'],['U4-LT03-S04','plotPairs'],['U4-LT03-S03','graph'],['U4-LT03-S10','connectEquation'],['U4-LT03-S08','connectTable'],
 ['U4-LT04-S09','connectGraph'],['U4-LT04-S07','slopeGraph'],
 ['U4-LT05-S01','extend'],['U4-LT05-S08','connectTable'],['U4-LT05-S05','slopeTable'],['U4-LT05-S06','slopePoints'],
 ['U4-LT99-S02','outputs'],['U4-LT99-S04','plotPairs'],['U4-LT99-S01','extend'],['U5-LT02-S01','systemGraph'],
 ['U2-LT01-S01','oneStep'], ['U2-LT01-S02','twoStep'], ['U2-LT01-S03','distribute'], ['U2-LT01-S04','combineTerms'],['U6-LT01-S01','oneInequality'],['U6-LT01-S02','twoInequality'],['U4-LT99-S09','connectGraph'],['U4-LT99-S10','connectEquation'],['U4-LT99-S08','connectTable'],['U2-LT99-S01','oneStep']
];
const CONNECTION_FIELDS=['mask','graphBMask','connectLayout','connectZeroCenter'];
const TARGET_FIELDS={oneInequality:['oneOperationMask','unit2Flags','inequalitySymbolMask','inequalityFlags'],twoInequality:['twoFirstMask','twoSecondMask','unit2Flags','inequalitySymbolMask','inequalityFlags'],oneStep:['oneOperationMask','unit2Flags'],twoStep:['twoFirstMask','twoSecondMask','unit2Flags'],distribute:['unit2Flags'],combineTerms:['combineMask','unit2Flags'],systemGraph:['mask','graphBMask','graphDirectionMask','systemSolutionMask'],graph:['mask','graphBMask','graphDirectionMask'],extend:['extendSlopeMask','extendBMask','extendLayout'],outputs:['outputsSlopeMask','outputsBMask','outputsXMask','formMask','outputsLayout'],plotPairs:['plotLayoutMask'],slopeTable:['slopeTableMask','slopeTableAsk','slopeTableLayout'],slopePoints:['slopePointsMask','slopePointsAsk','twoPointAid'],slopeGraph:['slopeGraphMask','slopeGraphAsk'],connectTable:CONNECTION_FIELDS,connectGraph:CONNECTION_FIELDS,connectEquation:CONNECTION_FIELDS};
function activityType(id){return TARGET_ACTIVITIES.find(a=>a[0]===id)?.[1]}
function activitySettings(s,a){
 const type=activityType(a.id), v={version:8,connectTableCount:0,connectGraphCount:0,connectEquationCount:0,connectLayout:0,askMask:1,graphDirection:0,plotCount:4,plotLayout:0,slopeUndefined:false,slopeTableCount:4,slopePointsCount:4,slopeGraphCount:4,slopeMask:7,slopeTableLayout:0,twoPointAid:true,graphCount:4,extendCount:4,outputsCount:4,mask:7,intercepts:0,grid:10,ordering:0,extendLayout:0,outputsLayout:0,extendRateMin:-10,extendRateMax:10,extendBMin:-10,extendBMax:10,outputsRateMin:-10,outputsRateMax:10,outputsBMin:-10,outputsBMax:10,outputsXMode:0,formMask:7,seed:12345,extendSlopeMask:15,extendBMask:7,outputsSlopeMask:15,outputsBMask:7,outputsXMask:15,graphBMask:7,graphDirectionMask:3,plotLayoutMask:3,slopeTableMask:7,slopePointsMask:7,slopeGraphMask:7,slopeTableAsk:1,slopePointsAsk:1,slopeGraphAsk:1,connectZeroCenter:true,warmupBucket:'C'};
 for(const k of Object.keys(v))if(k.endsWith('Count'))v[k]=0;
 v[type==='plotPairs'?'plotCount':type+'Count']=a.count;
 Object.assign(v,{seed:s.seed,grid:s.grid,ordering:0,warmupBucket:s.warmupBucket});
 TARGET_FIELDS[type].forEach((k,i)=>v[k]=['twoPointAid','connectZeroCenter'].includes(k)?!!a.options[i]:a.options[i]);
 if(a.id==='U4-LT99-S09'){v.graphTableOnly=true;v.connectZeroCenter=false;}
 if(a.id==='U4-LT05-S06'&&(a.options[2]&8)){v.twoPointAid=!!(a.options[2]&1);v.twoPointTable=!!(a.options[2]&2);v.twoPointYAxis=!!(a.options[2]&4);v.slopePointsMask&=~24;}
 // The extend layout byte carries an optional response mask in its high bits.
 // Values 0–2 are older codes (slope response only), unchanged.
 if(type==='extend' && v.extendLayout>=4){v.extendAsk=(v.extendLayout>>2)-1;v.extendLayout&=3;}
 return v;
}
function validateTargetSettings(s){
 if(!Number.isInteger(s.seed)||s.seed<0||s.seed>0xffffffff||![5,10].includes(s.grid)||![0,1].includes(s.ordering)||!['A','B','C','N'].includes(s.warmupBucket)||!Array.isArray(s.activities))throw Error('Invalid learning target settings.');
 let count=0;const used=new Set();
 for(const a of s.activities){
 const type=activityType(a.id);
 if(!type||used.has(a.id)||!Number.isInteger(a.count)||a.count<1||a.count>40||!Array.isArray(a.options)||(a.options.length!==TARGET_FIELDS[type].length&&!(type==='systemGraph'&&[0,3].includes(a.options.length))&&!(isUnit2Problem(type)&&a.options.length===unit2LegacyLength(type)))||a.options.some(x=>!Number.isInteger(x)||x<0||x>255))throw Error('Invalid skill settings.');
 used.add(a.id);count+=a.count;
 if(isInequalityProblem(type)){validateInequalityOptions(type,a.options);continue;}
 if(isUnit2Problem(type)){validateUnit2Options(type,a.options);continue;}
 if(type==='systemGraph'){if(a.options.length)validateSystemOptions(s,a.options);continue;}
 if(type==='slopePoints'&&!(a.id==='U4-LT05-S06'?[0,1,8,9,10,11,12,13,14,15]:[0,1]).includes(a.options[2]))throw Error('Invalid two-point aid settings.');
 const v=activitySettings(s,a);
 if(type==='extend' && a.options[2]>2 && (a.options[2]<4 || a.options[2]>34 || (a.options[2]&3)>2))throw Error('Invalid extend response settings.');
 if(type.startsWith('connect')&&(!(v.mask&64)||!allowedSlopes(v.mask).length||!v.graphBMask))throw Error('Choose slope and y-intercept types for each connection skill.');
 validate(v);
 }
 if(count<1||count>40)throw Error('Choose 1–40 questions total.');
 if(s.questionEdits!==undefined){if(!s.questionEdits||typeof s.questionEdits!=='object'||Array.isArray(s.questionEdits))throw Error('Invalid question edits.');for(const [slot,e] of Object.entries(s.questionEdits)){if(!Number.isInteger(+slot)||+slot<0||+slot>=count||!e||!Array.isArray(e.options)||e.options.length>8||e.options.some(n=>!Number.isInteger(n)||n<0||n>255)||!Number.isInteger(e.candidate)||e.candidate<0||e.candidate>0xffffff||Object.hasOwn(s.questionOverrides||{},slot))throw Error('Invalid question edit.');}}
 if(s.skillOrder && s.ordering!==0)throw Error('Skill ordering requires grouped practice.');
 if(s.questionOrder!==undefined && (s.ordering!==1||!Array.isArray(s.questionOrder)||s.questionOrder.length!==count||new Set(s.questionOrder).size!==count||s.questionOrder.some(i=>!Number.isInteger(i)||i<0||i>=count)))throw Error('Invalid custom question order.');
 if(s.mastery){const counts={};for(const a of s.activities){const t=a.id.split('-').slice(0,2).join('-');counts[t]=(counts[t]||0)+a.count;if(/-LT99$/.test(t))throw Error('Prerequisite skills are not mastery targets.');}if(s.ordering!==0||s.warmupBucket!=='N'||Object.values(counts).some(n=>n!==3))throw Error('Mastery checks require three questions per target.');}
}
function tagActivity(p,a,v){return {...p,activityId:a.id,learningTargetId:a.id.split('-').slice(0,2).join('-'),...(p.type==='slopePoints'?{twoPointAid:v.twoPointAid,...(v.twoPointTable!==undefined?{twoPointTable:v.twoPointTable,twoPointYAxis:v.twoPointYAxis}:{})}:{}),...(v?.graphTableOnly?{graphTableOnly:true}:{}),...(p.type==='extend'&&v.extendAsk!==undefined?{askMask:v.extendAsk}:{})}}
function makeTargetProblems(s){
 validateTargetSettings(s);
 const r=rngFrom(s.seed), problems=[], used=new Set();
 // Preserve the immutable class-code registry order within each target, but
 // visit units and targets numerically even when future activities are appended.
 const orderedActivities=TARGET_ACTIVITIES.slice().sort(([a],[b])=>{
     const x=/^U(\d+)-LT(\d+)([A-Z]?)/.exec(a),y=/^U(\d+)-LT(\d+)([A-Z]?)/.exec(b);
     return Number(x[1])-Number(y[1]) || Number(x[2])-Number(y[2]) || x[3].localeCompare(y[3]) || (s.skillOrder ? s.activities.findIndex(t=>t.id===a)-s.activities.findIndex(t=>t.id===b) : 0);
 });
 for(const [id,type] of orderedActivities){
 const a=s.activities.find(a=>a.id===id);if(!a)continue;
 const v=type==='systemGraph'||isUnit2Problem(type)||isInequalityProblem(type)?null:activitySettings(s,a);
 for(let p of (isInequalityProblem(type)?makeInequalityProblems(s,a):isUnit2Problem(type)?makeUnit2Problems(s,a):type==='systemGraph'?makeSystemProblems(s,a.count,a.options):makeProblems(v))){
 if(used.has(questionIdentity(p))){
 const pool=questionCandidatePool(v,type).filter(q=>!used.has(questionIdentity(replacementQuestion(v,p,q))));
 if(!pool.length)throw Error('Not enough unique questions across learning targets for '+id+'.');
 p=replacementQuestion(v,p,pool[randint(r,0,pool.length-1)]);
 }
 used.add(questionIdentity(p));problems.push(tagActivity(p,a,v));
 }
 }
 if(s.ordering===1)shuffle(r,problems);
 for(const [slot,candidate] of Object.entries(s.questionOverrides||{})){
 const i=Number(slot), p=problems[i], a=s.activities.find(a=>a.id===p?.activityId);
 if(!a||!Number.isInteger(i)||!Number.isInteger(candidate)||candidate<0)throw Error('Invalid question replacement.');
 const v=p.type==='systemGraph'||isUnit2Problem(p.type)||isInequalityProblem(p.type)?null:activitySettings(s,a), q=isInequalityProblem(p.type)?inequalityPool(p.type,a.options)[candidate]:isUnit2Problem(p.type)?unit2Pool(p.type,a.options)[candidate]:p.type==='systemGraph'?systemCandidatePool(s.grid,a.options)[candidate]:questionCandidatePool(v,p.type)[candidate];
 if(!q)throw Error('Invalid replacement candidate.');
 problems[i]=tagActivity(p.type==='systemGraph'||isUnit2Problem(p.type)||isInequalityProblem(p.type)?q:replacementQuestion(v,p,q),a,v);
 }
 for(const [slot,e] of Object.entries(s.questionEdits||{})){const original=problems[+slot],a=s.activities.find(a=>a.id===original?.activityId);if(!a)throw Error('Invalid edited question.');const ctx=questionEditContext(s,a,e.options);const q=ctx.pool[e.candidate];if(!q)throw Error('Invalid edited candidate.');problems[+slot]=questionEditCandidate(ctx,q,e.candidate);}
 if(new Set(problems.map(questionIdentity)).size!==problems.length)throw Error('Duplicate worksheet question.');
 return s.questionOrder ? s.questionOrder.map(i=>problems[i]) : problems;
}
function regenerateTargetQuestion(s,problems,index,random){
 const p=problems[index],a=s.activities.find(a=>a.id===p?.activityId);
 if(!a)throw Error('Question not found.');
 const edit=s.questionEdits?.[s.questionOrder?.[index]??index];if(edit)return customizeTargetQuestion(s,problems,index,edit.options,random);
 if(isInequalityProblem(p.type))return regenerateInequalityQuestion(s,problems,index,random);
 if(isUnit2Problem(p.type))return regenerateUnit2Question(s,problems,index,random);
 if(p.type==='systemGraph')return regenerateSystemQuestion(s,problems,index,random);
 const v=activitySettings(s,a), result=regenerateQuestion(v,problems,index,random);
 return {settings:{...s,questionOverrides:{...s.questionOverrides,[s.questionOrder?.[index] ?? index]:result.settings.questionOverrides[index]}},problems:result.problems.map((q,i)=>i===index?tagActivity(q,a,v):q)};
}

function reorderTargetQuestions(s,from,to){
 const n=s.activities.reduce((sum,a)=>sum+a.count,0);
 if(s.version!==9||s.ordering!==1||![from,to].every(i=>Number.isInteger(i)&&i>=0&&i<n))throw Error('Invalid question move.');
 const order=s.questionOrder?.slice()||Array.from({length:n},(_,i)=>i);
 order.splice(to,0,order.splice(from,1)[0]);
 const settings={...s,questionOrder:order};
 return {settings,problems:makeProblems(settings)};
}
// Representative fixed coverage; a new seed changes the actual questions.
// Default assessment options, separate from worksheet-builder preferences.
// Future basic/proficient/mastery levels can provide different option sets.
const MASTERY_SKILL_OPTIONS={
 'U2-LT01-S02':[3,3,4], 'U2-LT01-S03':[0], 'U2-LT01-S04':[15,0],
 'U4-LT01-S07':[111,1], 'U4-LT02-S05':[103,1,0], 'U4-LT02-S06':[103,1,1],
 'U4-LT03-S03':[103,7,3], 'U4-LT04-S07':[103,4],
 'U4-LT05-S05':[103,4,0], 'U4-LT05-S06':[103,4,13],
 'U5-LT02-S01':[103,7,3,7],
 'U6-LT01-S01':[15,4,15,1], 'U6-LT01-S02':[3,3,4,15,1]
};
function masteryActivitiesForTarget(target){
 return Object.keys(MASTERY_SKILL_OPTIONS).filter(id=>id.split('-').slice(0,2).join('-')===target);
}
function masterySettings(targets,seed,grid=10){
 if(!targets.length||new Set(targets).size!==targets.length||targets.some(t=>{const n=masteryActivitiesForTarget(t).length;return n<1||n>3}))throw Error('Select at least one available learning target.');
 const rng=rngFrom(seed),activities=[];
 for(const t of targets){
 const ids=masteryActivitiesForTarget(t),counts=ids.map(()=>1);
 for(let n=ids.length;n<3;n++)counts[randint(rng,0,ids.length-1)]++;
 ids.forEach((id,i)=>activities.push({id,count:counts[i],options:MASTERY_SKILL_OPTIONS[id].slice()}));
 }
 const s={version:9,seed,grid,ordering:0,warmupBucket:'N',mastery:true,activities};
 validateTargetSettings(s);return s;
}

/* Per-question settings are keyed by original (pre-manual-reorder) slot. */
function questionEditContext(s,activity,options){
 const a={id:activity.id,count:1,options:options.slice()},type=activityType(a.id);
 validateTargetSettings({version:9,seed:s.seed,grid:s.grid,ordering:0,warmupBucket:'N',activities:[a]});
 const special=isUnit2Problem(type)||isInequalityProblem(type)||type==='systemGraph';
 const v=special?null:activitySettings(s,a);
 const pool=isUnit2Problem(type)?unit2Pool(type,options):isInequalityProblem(type)?inequalityPool(type,options):type==='systemGraph'?systemCandidatePool(s.grid,options):questionCandidatePool(v,type);
 return {s,a,type,v,pool,special};
}
function questionEditCandidate(ctx,q,index){
 const {a,type,v,special}=ctx;
 if(special)return tagActivity(q,a,v);
 const original={type};
 const r=rngFrom((ctx.s.seed^Math.imul(index+1,2654435761))>>>0);
 if(['extend','outputs','slopeTable','connectTable','connectGraph','connectEquation','plotPairs'].includes(type)){
 const layout=type==='extend'?v.extendLayout:type==='outputs'?v.outputsLayout:type==='slopeTable'?v.slopeTableLayout:type==='plotPairs'?((v.plotLayoutMask&3)===3?2:(v.plotLayoutMask&2)?1:0):v.connectLayout;
 original.layout=layout===2?randint(r,0,1):layout;
 }
 if(type.startsWith('slope'))original.askMask=v[type+'Ask'];
 return tagActivity(replacementQuestion(v,original,q),a,v);
}
function customizeTargetQuestion(s,problems,index,options,random=Math.random){
 const original=problems[index],a=s.activities.find(a=>a.id===original?.activityId);if(!a)throw Error('Question not found.');
 const ctx=questionEditContext(s,a,options),used=new Set(problems.filter((_,i)=>i!==index).map(questionIdentity)),originalKey=questionIdentity(original),eligible=[],fallback=[];
 for(let i=0;i<ctx.pool.length;i++){const q=questionEditCandidate(ctx,ctx.pool[i],i),key=questionIdentity(q);if(!used.has(key)){fallback.push(i);if(key!==originalKey)eligible.push(i);}}
 const choices=eligible.length?eligible:fallback;if(!choices.length)throw Error('No unique question fits these settings.');
 const candidate=choices[Math.min(choices.length-1,Math.floor(random()*choices.length))],slot=s.questionOrder?.[index]??index;
 const overrides={...s.questionOverrides};delete overrides[slot];
 const settings={...s,questionOverrides:overrides,questionEdits:{...s.questionEdits,[slot]:{options:options.slice(),candidate}}};
 const updated=problems.slice();updated[index]=questionEditCandidate(ctx,ctx.pool[candidate],candidate);
 return {settings,problems:updated};
}
function questionOptionsAt(s,problems,index){const p=problems[index],slot=s.questionOrder?.[index]??index;return (s.questionEdits?.[slot]?.options||s.activities.find(a=>a.id===p.activityId).options).slice();}
