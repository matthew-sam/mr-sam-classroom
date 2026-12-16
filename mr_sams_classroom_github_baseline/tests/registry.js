const fs=require('fs'), vm=require('vm'), path=require('path');
const root=path.resolve(__dirname,'..');
const ctx=vm.createContext({});
vm.runInContext(fs.readFileSync(root+'/shared/skill-registry.js','utf8'),ctx);
const map=vm.runInContext('Object.values(SKILL_REGISTRY).filter(x=>x.unit===4).map(x=>x.id)',ctx);
if(map.length!==10 || new Set(map).size!==10)throw Error('Registry must contain ten unique IDs');
for(let i=1;i<=10;i++)if(!map.includes('U4-S'+String(i).padStart(2,'0')))throw Error('Missing skill '+i);
console.log('REGISTRY PASS:',map.join(', '));

const curriculum=vm.runInContext('CURRICULUM_REGISTRY.U4',ctx);
const html=fs.readFileSync(root+'/index.html','utf8');
const primary=curriculum.learningTargets.flatMap(t=>t.skills);
if(curriculum.learningTargets.length!==5||new Set([...primary,...curriculum.miscSkills]).size!==10||map.some(id=>![...primary,...curriculum.miscSkills].includes(id)))throw Error('Invalid primary curriculum placement');
const targetBlocks=[...html.matchAll(/<details class="learning-target" data-learning-target-id="([^"]+)">/g)];
for(const [i,target] of curriculum.learningTargets.entries()){
 const start=targetBlocks.find(m=>m[1]===target.id);
 if(!start||start[1]!==target.id)throw Error('Incorrect target order');
 const segment=html.slice(start.index,targetBlocks[targetBlocks.indexOf(start)+1]?.[1]?.startsWith('U4-')?targetBlocks[targetBlocks.indexOf(start)+1].index:html.indexOf('id="miscSkillsPanel"'));
 const actual=[...segment.matchAll(/data-skill-id="([^"]+)"/g)].map(x=>x[1]);
 if(JSON.stringify(actual)!==JSON.stringify([...target.skills,...target.relatedSkills]))throw Error('Incorrect skill placement in '+target.id);
 if(!html.includes('data-learning-target-id="'+target.id+'"'))throw Error('Missing learning target '+target.id);
 for(const criterion of target.criteria)if(!html.includes('data-criterion-id="'+criterion.id+'"'))throw Error('Missing criterion '+criterion.id);
 for(const id of target.relatedSkills)if(!map.includes(id))throw Error('Unknown related skill '+id);
}
const activities=[...html.matchAll(/data-activity-id="([^"]+)"/g)].map(m=>m[1]);if(activities.length!==20||new Set(activities).size!==20)throw Error("Expected 20 distinct target activities");
console.log('CURRICULUM PASS: five targets and twenty independent activity placements');

if(html.indexOf('id="ordering"')>html.indexOf('<section class="unit-navigation">'))throw Error('Question order must be worksheet-wide');

const misc=html.slice(html.indexOf('id="miscSkillsPanel"'),html.indexOf('Unit 5 — Systems of Equations'));if(JSON.stringify([...misc.matchAll(/data-skill-id="([^"]+)"/g)].map(m=>m[1]))!==JSON.stringify(curriculum.miscSkills))throw Error('Misc placement');

if(!activities.includes('U5-LT02-S01'))throw Error('Missing systems activity');

const u2=vm.runInContext('CURRICULUM_REGISTRY.U2',ctx);if(u2.learningTargets.length!==3||u2.learningTargets[0].displayNumber!=='2.1a'||u2.learningTargets[1].id!=='U2-LT01B'||u2.learningTargets[1].displayNumber!=='2.1b'||u2.learningTargets[2].id!=='U2-LT02'||u2.learningTargets[0].skills.length!==3||u2.miscSkills.join(',')!=='U2-S01'||!activities.includes('U2-LT99-S01')||activities.includes('U2-LT01-S01'))throw Error('Unit 2 registry');
