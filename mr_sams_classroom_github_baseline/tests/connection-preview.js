const fs=require('fs'),vm=require('vm'),path=require('path'),root=path.resolve(__dirname,'..');
const files=['shared/math.js','03-student-experience/slope.js','03-student-experience/connections.js'];
const cx=vm.createContext({});
const teacher=fs.readFileSync(root+'/01-teacher-builder/teacher.js','utf8');
vm.runInContext(files.map(p=>fs.readFileSync(root+'/'+p,'utf8')).join('\n')+'\n'+teacher.slice(teacher.indexOf('function equationFields'),teacher.indexOf('function slopeResponse')),cx);
vm.runInContext(`
function assert(ok,msg){if(!ok)throw Error(msg)}
assert(connectEquationMarkup({}).includes('eq-preview'),'shared preview markup');
const ans={values:{}};
function mount(){
 const m={dataset:{field:'eqM'},value:''},b={dataset:{field:'eqB'},value:''},preview={innerHTML:''};
 const host={querySelectorAll:()=>[m,b],querySelector:()=>preview};
 bindConnectionInputs(host,ans,()=>{});
 return {m,b,preview};
}
let ui=mount();ui.m.value='3/2';ui.m.oninput();ui.b.value='-2';ui.b.oninput();
assert(ui.preview.innerHTML.includes('→ y = ')&&ui.preview.innerHTML.includes('numerator">3')&&ui.preview.innerHTML.includes(' − 2'),'fraction and negative intercept');
ui.b.value='2';ui.b.onchange();assert(ui.preview.innerHTML.includes(' + 2'),'intercept change');
ui=mount();assert(ui.preview.innerHTML.includes(' + 2'),'graph rerender retains preview');
ui.m.value='-1';ui.m.oninput();assert(ui.preview.innerHTML==='→ y = −x + 2','slope change');
ui.b.value='';ui.b.oninput();assert(ui.preview.innerHTML==='','cleared incomplete preview');
`,cx);
console.log('CONNECTION LIVE EQUATION PREVIEW PASS');
