/* Unit 5: introductory systems with exactly one integer intersection. */
const SYSTEM_POOLS=new Map();
function systemCandidatePool(grid,options=[]){
 if(options.length)return configuredSystemPool(grid,options);
 if(SYSTEM_POOLS.has(grid))return SYSTEM_POOLS.get(grid);
 const slopes=allowedSlopes(103).filter(l=>Math.abs(l.n)<=3&&l.d<=3),pool=[];
 // Construct around the solution, rather than searching for intersections.
 for(let x=-grid+1;x<grid;x++)for(let y=-grid+1;y<grid;y++){
 const lines=slopes.map(l=>({...l,b:y-l.n*x/l.d})).filter(l=>Number.isInteger(l.b)&&Math.abs(l.b)<grid&&validPoints(l,grid).length>=2);
 for(let i=0;i<lines.length;i++)for(let j=i+1;j<lines.length;j++){
 const a=lines[i],b=lines[j];if(a.n*b.d===b.n*a.d)continue;
 pool.push({type:'systemGraph',lines:[a,b],solution:[x,y]});
 }}
 SYSTEM_POOLS.set(grid,pool);return pool;
}
function makeSystemProblems(s,count,options=[]){const pool=systemCandidatePool(s.grid,options);if(count>pool.length)throw Error('Not enough unique intersecting systems for these settings. Select more slope, intercept, or movement types.');return shuffle(rngFrom(s.seed),pool.slice()).slice(0,count)}
function regenerateSystemQuestion(s,problems,index,random=Math.random){
 const activity=s.activities.find(a=>a.id===problems[index].activityId);
 const pool=systemCandidatePool(s.grid,activity.options),used=new Set(problems.map(questionIdentity)),eligible=[];
 for(let i=0;i<pool.length;i++)if(!used.has(questionIdentity(pool[i])))eligible.push(i);
 if(!eligible.length)throw Error('No other unique system fits.');
 const c=eligible[Math.floor(random()*eligible.length)],updated=problems.slice(),a=s.activities.find(a=>a.id===problems[index].activityId);
 updated[index]=tagActivity(pool[c],a,null);
 return {settings:{...s,questionOverrides:{...s.questionOverrides,[s.questionOrder?.[index]??index]:c}},problems:updated};
}
function systemPrompt(p){return 'Solve the system by graphing.<div class="system-equations"><span>1: '+formatEquation(p.lines[0])+'</span><span>2: '+formatEquation(p.lines[1])+'</span></div>'}
function systemAnswerCorrect(p,points,values){
 return p.lines.every((l,i)=>Array.isArray(points[i])&&points[i].length===2&&points[i][0].join(',')!==points[i][1].join(',')&&points[i].every(q=>graphPointMatches(l,q)))&&['sx','sy'].every((k,i)=>String(values[k]??'').trim()!==''&&Number(values[k])===p.solution[i]);
}

 // Use the exact Unit 4 candidate pool, including vertical-line exceptions.
 function validateSystemOptions(s,options){
 const [mask,graphBMask,graphDirectionMask]=options;
 if(!(mask&64)||(mask&~127)||!Number.isInteger(graphBMask)||graphBMask<0||graphBMask>7||!Number.isInteger(graphDirectionMask)||graphDirectionMask<0||graphDirectionMask>3)throw Error('Invalid systems graph settings.');
 if(!allowedSlopes(mask).length&&!(mask&16))throw Error('Choose at least one valid slope type.');
 if(!(mask&16)&&(!graphBMask||!graphDirectionMask))throw Error('Choose y-intercept and slope movement types.');
 }
 function systemLinePoints(l,g){return l.verticalX!==undefined?Array.from({length:2*g+1},(_,i)=>[l.verticalX,i-g]):validPoints(l,g)}
 function configuredSystemPool(grid,options){
 const key=grid+':'+options.join(',');if(SYSTEM_POOLS.has(key))return SYSTEM_POOLS.get(key);
 const [mask,graphBMask,graphDirectionMask]=options;
 const lines=worksheetGraphPool({version:8,grid,mask,graphBMask,graphDirectionMask,intercepts:0});
 // Bucket by visible integer intersection. Distinct nonparallel lines occur together at exactly one point.
 const buckets=new Map();
 for(const line of lines)for(const q of systemLinePoints(line,grid)){
 const k=q.join(',');if(!buckets.has(k))buckets.set(k,{solution:q,lines:[]});buckets.get(k).lines.push(line);
 }
 const pool=[];
 for(const {solution,lines} of buckets.values())for(let i=0;i<lines.length;i++)for(let j=i+1;j<lines.length;j++){
 const a=lines[i],b=lines[j];if(a.verticalX!==undefined&&b.verticalX!==undefined)continue;
 if(a.verticalX===undefined&&b.verticalX===undefined&&a.n*b.d===b.n*a.d)continue;
 pool.push({type:'systemGraph',lines:[a,b],solution});
 }
 // Bound cache growth as the teacher explores combinations.
 if(SYSTEM_POOLS.size>=8)SYSTEM_POOLS.delete(SYSTEM_POOLS.keys().next().value);
 SYSTEM_POOLS.set(key,pool);return pool;
 }
