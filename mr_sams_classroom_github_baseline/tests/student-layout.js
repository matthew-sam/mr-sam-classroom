const fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.resolve(__dirname,'..');
const src=p=>fs.readFileSync(root+'/'+p,'utf8');
const ctx=vm.createContext({console,URLSearchParams,setTimeout:fn=>fn(),clearTimeout(){}});
vm.runInContext(`
const elements=new Map(), cache=new Map();
class Element {
 constructor(){this.children=[];this.dataset={};this.attrs={};this.classList={toggle(){}};this.events={};this.hidden=false;}
 set innerHTML(value){this.markup=value}
 get innerHTML(){return this.markup||''}
 append(e){this.children.push(e);for(const m of (e.innerHTML||'').matchAll(/id="([^"]+)"/g))elements.set(m[1],new Element())}
 prepend(e){this.children.unshift(e)}
 insertAdjacentHTML(){}
 insertBefore(e){this.children.push(e)}
 querySelector(q){return q.startsWith('#')?elements.get(q.slice(1)):this.children.find(e=>e.dataset.questionIndex===q.split('"')[1])}
 replaceChildren(){this.children=[]}
 setAttribute(k,v){this.attrs[k]=v}
 addEventListener(k,v){this.events[k]=v}
 scrollIntoView(){}
 remove(){}
}
const $=id=>{if(!elements.has(id))elements.set(id,new Element());return elements.get(id)};
const document={createElement:()=>new Element(),getElementById:id=>elements.get(id),body:new Element()};
const window={scrollTo(){}},location={search:'?teacher',protocol:'http:'};
const localStorage={setItem:(k,v)=>cache.set(k,v),getItem:k=>cache.get(k)||null};
let currentQuestion=0,studentProblems=[],studentAnswers=[],studentSettings=null;
const skillInfo=p=>({id:p.type}),skillLabel=p=>p.type,learningTargetInfo=()=>null,problemPrompt=p=>p.type,isSlope=p=>p.type==='slopeTable';
const makeProblems=s=>s.problems,setMode=()=>{},encode=()=> 'TEST';
const draws=[];
function drawStudentGraph(i){draws.push(i)}
function studentTable(i){$('graph'+i).value=studentAnswers[i].values.x||''}
function renderSlopeStudent(i){$('graph'+i).value=studentAnswers[i].values.m||''}
function renderPlotStudent(i){draws.push(i)}
function renderConnection(i){draws.push(i)}
function checkTable(i){studentAnswers[i].feedback=studentAnswers[i].values.x==='2'?'Correct!':'Wrong'}
function checkSlope(i){studentAnswers[i].feedback='Correct!'}
function checkPlot(i){studentAnswers[i].feedback='Correct!'}
function checkConnection(i){studentAnswers[i].feedback='Correct!'}
function graphPointMatches(){return true}
`,ctx);
vm.runInContext(src('03-student-experience/student.js')+'\n'+src('shared/storage.js')+'\n'+src('05-lesson-activities/lesson.js'),ctx);
vm.runInContext(`
const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
const settings={grid:10,ordering:0,warmupBucket:'N',problems:[{type:'outputs'},{type:'graph'},{type:'slopeTable'},{type:'connectTable'}]};
goStudent(settings);
assert($('studentProblems').children.length===1,'single view default');
studentAnswers[0].values.x='2';
switchStudentLayout('all');
assert($('studentProblems').children.length===4,'all four cards rendered');
assert($('studentTopNav').hidden&&$('studentNav').hidden,'navigation hidden');
$('check0').onclick();assert(studentAnswers[0].correct&&studentAnswers[0].checks===1,'check first card');
studentAnswers[1].points=[[0,0],[1,1]];$('check1').onclick();
assert(studentAnswers[1].correct&&studentAnswers[1].checks===1&&studentAnswers[0].checks===1,'check graph independently');
studentAnswers[2].values.m='3/2';$('studentProblems').children[2].events.focusin();
switchStudentLayout('single');
assert(currentQuestion===2&&$('studentProblems').children[0].dataset.questionIndex==='2','return to last interacted question');
assert(studentAnswers[0].values.x==='2'&&studentAnswers[1].points.length===2&&studentAnswers[2].values.m==='3/2','switch preserves answers');
$('toggleProgress').onclick();assert($('lessonProgress').hidden&&$('toggleProgress').attrs['aria-expanded']==='false','hide progress');
switchStudentLayout('all');assert($('lessonProgress').hidden,'progress remains hidden');
$('check3').onclick();assert(studentAnswers[3].correct&&studentAnswers[3].checks===1,'check connection independently');
safeSave();goStudent(settings);
assert(studentLayout==='all'&&progressCollapsed&&$('studentProblems').children.length===4,'reload layout and preference');
assert(studentAnswers[0].correct&&studentAnswers[1].points.length===2&&studentAnswers[2].values.m==='3/2'&&studentAnswers[3].checks===1,'reload saved work');
$('toggleProgress').onclick();assert(!$('lessonProgress').hidden,'restore progress panel');
`,ctx);
console.log('STUDENT LAYOUT, PROGRESS AND SAVE/RESTORE PASS');
