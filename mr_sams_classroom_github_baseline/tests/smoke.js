const fs=require('fs'),vm=require('vm');
const root=require('path').resolve(__dirname,'..');
const paths=['shared/math.js','02-math-engine/unit-4/tables.js','02-math-engine/unit-4/slope.js','02-math-engine/unit-4/connections-generator.js','02-math-engine/unit-4/slope-generator.js','02-math-engine/unit-4/plotting-generator.js','02-math-engine/unit-2/equations.js','02-math-engine/unit-6/inequalities.js','02-math-engine/unit-5/systems.js','02-math-engine/unit-4/worksheet-generator.js','02-math-engine/core/codes.js'];
const code=paths.map(p=>fs.readFileSync(root+'/'+p,'utf8')).join('\n');
const cx=vm.createContext({console,Math,Number,Array,Map,Set,Error});
vm.runInContext(code,cx);
const defaults={version:8,connectTableCount:0,connectGraphCount:0,connectEquationCount:0,connectLayout:0,askMask:1,graphDirection:0,plotCount:4,plotLayout:0,slopeUndefined:false,slopeTableCount:4,slopePointsCount:4,slopeGraphCount:4,slopeMask:7,slopeTableLayout:0,twoPointAid:true,graphCount:4,extendCount:4,outputsCount:4,mask:7,intercepts:0,grid:10,ordering:0,extendLayout:0,outputsLayout:0,extendRateMin:-10,extendRateMax:10,extendBMin:-10,extendBMax:10,outputsRateMin:-10,outputsRateMax:10,outputsBMin:-10,outputsBMax:10,outputsXMode:0,formMask:7,seed:12345,extendSlopeMask:15,extendBMask:7,outputsSlopeMask:15,outputsBMask:7,outputsXMask:15,graphBMask:7,graphDirectionMask:3,plotLayoutMask:3,slopeTableMask:7,slopePointsMask:7,slopeGraphMask:7,slopeTableAsk:1,slopePointsAsk:1,slopeGraphAsk:1,connectZeroCenter:true,warmupBucket:'C'};
const arg=JSON.stringify(defaults);vm.runInContext(`var s=${arg};validate(s);var ps=makeProblems(s);var code=encode(s);var decoded=decode(code);var ps2=makeProblems(decoded);`,cx);
console.log('LENGTH',cx.code.length,'PROBS',cx.ps.length,'TYPES',cx.ps.map(p=>p.type));
console.log('SAME',JSON.stringify(cx.ps)===JSON.stringify(cx.ps2));
for(let i=0;i<100;i++){
 const x={...defaults,seed:i*37921,connectTableCount:2,connectGraphCount:2,connectEquationCount:2,plotCount:1,extendCount:2,outputsCount:2,graphCount:2,slopeTableCount:2,slopePointsCount:2,slopeGraphCount:2};
 cx.testS=x;
 try{vm.runInContext('var a=makeProblems(testS);var b=makeProblems(decode(encode(testS)));if(JSON.stringify(a)!==JSON.stringify(b)) throw Error("mismatch");',cx)}catch(e){console.error('FAILED',i,e.message);process.exit(1)}
}
console.log('100 RANDOM SEED TESTS PASS');
const legacy={...defaults,version:7,connectTableCount:1,connectGraphCount:1,connectEquationCount:1,plotCount:1,graphCount:2,extendCount:2,outputsCount:2,slopeTableCount:2,slopePointsCount:2,slopeGraphCount:2,extendRateMin:1,extendRateMax:3,extendBMin:-2,extendBMax:2,outputsRateMin:1,outputsRateMax:3,outputsBMin:-2,outputsBMax:2,seed:50505,askMask:1};
cx.legacy=legacy;vm.runInContext('var oldcode=encode(legacy);var olda=makeProblems(legacy);var oldb=makeProblems(decode(oldcode))',cx);
console.log('LEGACY 65',cx.oldcode.length,'MATCH',JSON.stringify(cx.olda)===JSON.stringify(cx.oldb));
const edge={...defaults,seed:99,extendSlopeMask:16,extendBMask:7,extendCount:2,outputsCount:0,graphCount:0,plotCount:0,slopeTableCount:0,slopePointsCount:0,slopeGraphCount:0};cx.testS=edge;vm.runInContext('var edgeP=makeProblems(testS);var edgeR=makeProblems(decode(encode(testS)))',cx);console.log('EXTEND UNDEFINED',cx.edgeP.map(x=>x.undefinedSlope),JSON.stringify(cx.edgeP)===JSON.stringify(cx.edgeR));
const connection={...defaults,seed:3,graphCount:0,extendCount:0,outputsCount:0,plotCount:0,slopeTableCount:0,slopePointsCount:0,slopeGraphCount:0,connectTableCount:3,connectGraphCount:3,connectEquationCount:3};cx.testS=connection;vm.runInContext('var cp=makeProblems(testS)',cx);console.log('CONNECTION CENTER 0',cx.cp.every(p=>p.xs[1]===0));

const targetSettings={version:9,seed:12345,grid:10,ordering:0,warmupBucket:'N',activities:[
{id:'U4-LT01-S07',count:3,options:[103,1]},
{id:'U4-LT04-S07',count:3,options:[103,7]},
{id:'U4-LT03-S08',count:2,options:[103,7,0,1]},
{id:'U4-LT05-S08',count:2,options:[103,7,1,0]}]};
cx.targetSettings=targetSettings;
vm.runInContext(`var tp=makeProblems(targetSettings);if(new Set(tp.map(questionIdentity)).size!==10)throw Error('duplicate target problems');if(tp.filter(p=>p.activityId==='U4-LT01-S07').some(p=>p.askMask!==1)||tp.filter(p=>p.activityId==='U4-LT04-S07').some(p=>p.askMask!==7))throw Error('target settings not independent');if(JSON.stringify(tp)!==JSON.stringify(makeProblems(decode(encode(targetSettings)))))throw Error('target roundtrip');for(let i=0;i<tp.length;i++){const next=regenerateQuestion(targetSettings,tp,i,()=>0.1);if(JSON.stringify(next.problems)!==JSON.stringify(makeProblems(decode(encode(next.settings)))))throw Error('target regeneration roundtrip')}`,cx);
console.log('LEARNING TARGET SETTINGS AND REGENERATION PASS');
