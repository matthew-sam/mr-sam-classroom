const fs=require('fs'), vm=require('vm'), path=require('path');
const root=path.resolve(__dirname,'..');
const ctx=vm.createContext({});
vm.runInContext(fs.readFileSync(root+'/shared/skill-registry.js','utf8'),ctx);
const map=vm.runInContext('Object.values(SKILL_REGISTRY).map(x=>x.id)',ctx);
if(map.length!==10 || new Set(map).size!==10)throw Error('Registry must contain ten unique IDs');
for(let i=1;i<=10;i++)if(!map.includes('U4-S'+String(i).padStart(2,'0')))throw Error('Missing skill '+i);
console.log('REGISTRY PASS:',map.join(', '));
