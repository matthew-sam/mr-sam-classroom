/* Unit 5: introductory systems with exactly one integer intersection. */
const SYSTEM_POOLS=new Map();
function systemCandidatePool(grid){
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
function makeSystemProblems(s,count){const pool=systemCandidatePool(s.grid);if(count>pool.length)throw Error('Not enough systems.');return shuffle(rngFrom(s.seed),pool.slice()).slice(0,count)}
function regenerateSystemQuestion(s,problems,index,random=Math.random){
 const pool=systemCandidatePool(s.grid),used=new Set(problems.map(questionIdentity)),eligible=[];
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
