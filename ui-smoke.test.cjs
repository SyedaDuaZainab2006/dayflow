'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const noop=()=>{},els=new Map(),listeners={};
class Element{constructor(){this.innerHTML='';this.textContent='';this.hidden=false;this.open=false;this.style={setProperty:noop};this.classList={toggle:noop,remove:noop,contains:()=>false};this.mockValues={};this.submit=new ElementStub()}setAttribute(){}addEventListener(){}querySelector(){return this.submit}showModal(){this.open=true}close(){this.open=false}click(){}append(){}remove(){}}
class ElementStub{constructor(){this.disabled=false}}
const element=id=>{if(!els.has(id))els.set(id,new Element());return els.get(id)};
const doc={getElementById:element,querySelector:s=>element('query-'+s),querySelectorAll:()=>[],addEventListener:(type,fn)=>(listeners[type]||=[]).push(fn),createElement:()=>new Element(),body:new Element(),title:''};
const storage=new Map(),ctx={console,document:doc,localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},window:null,setTimeout:()=>0,clearTimeout:noop,setInterval:noop,scrollTo:noop,addEventListener:noop,innerWidth:1200,FormData:class{constructor(form){this.values=form.mockValues}get(key){return this.values[key]??null}}};ctx.window=ctx;vm.createContext(ctx);
for(let file of ['core.js','app.js'])vm.runInContext(fs.readFileSync(require('node:path').join(__dirname,file),'utf8'),ctx,{filename:file});
const run=s=>vm.runInContext(s,ctx),html=()=>element('view').innerHTML,dialog=()=>element('dialog-body').innerHTML;
assert.match(html(),/Tasks for the day/);assert.match(html(),/Focus session/);assert.match(html(),/Spending this month/);
for(const [v,word] of [['planner','Daily agenda'],['tasks','Task list'],['habits','Weekly habit tracker'],['money','Monthly budget'],['focus','Recent sessions'],['settings','Data &amp; backup']]){run('navigate("'+v+'")');assert(html().includes(word)||html().includes(word.replace('&amp;','&')),v);assert(!html().includes('undefined'));assert(!html().includes('NaN'))}
function submit(values){let f=element('dialog-form');f.mockValues=values;f.onsubmit({target:f,preventDefault:noop})}
run('navigate("tasks");taskForm()');assert.match(dialog(),/New task/);let num=run('data.tasks.length');submit({title:'UI smoke task',category:'Study',priority:'High',due:'2026-12-24',estimate:'30',notes:'example'});assert.equal(run('data.tasks.length'),num+1);assert.match(element('task-results').innerHTML,/UI smoke task/);assert.equal(element('dialog').open,false);
run('taskForm(data.tasks.at(-1).id)');submit({title:'UI edited task',category:'Study',priority:'Medium',due:'2026-12-24',estimate:'60',notes:''});assert.equal(run('data.tasks.at(-1).title'),'UI edited task');
run('navigate("planner");eventForm()');let dates=run('data.events[0].date');let eventCount=run('data.events.length');submit({title:'Overlapping event',date:dates,type:'Class',start:'09:15',end:'09:45'});assert.equal(run('data.events.length'),eventCount);assert.match(element('form-error').textContent,/overlaps/);assert.equal(element('dialog').open,true);
submit({title:'New event',date:dates,type:'Personal',start:'19:00',end:'19:30'});assert.equal(run('data.events.length'),eventCount+1);assert.match(html(),/New event/);
run('navigate("habits");habitForm()');submit({title:'Practice piano',icon:'♪'});assert.match(html(),/Practice piano/);
run('navigate("money");expenseForm()');submit({title:'UI test expense',amount:'125.5',category:'Food',date:dates});assert.match(html(),/UI test expense/);
run('budgetForm()');submit({budget:'20000'});assert.equal(run('data.budgets[selectedMonth]'),20000);
run('navigate("planner");selectedDate=C.addDays(C.dateKey(),1)');element('dialog-form').mockValues={start:'09:00',end:'21:00',scope:'all'};run('smartPlan()');assert.match(element('plan-preview').innerHTML,/Task time scheduled/);submit({start:'09:00',end:'21:00',scope:'all'});assert(run('data.events.some(e=>e.source==="auto"&&e.date===selectedDate)'));assert.match(html(),/Daily agenda/);
run('navigate("focus");timerAction()');assert.equal(run('data.timer.status'),'running');run('timerAction()');assert.equal(run('data.timer.status'),'paused');run('timerAction();data.timer.endsAt=Date.now()-1;tick()');assert.equal(run('data.timer.phase'),'break');
run('navigate("settings");startFresh()');assert.match(dialog(),/Start a fresh workspace/);submit({});assert.equal(run('data.tasks.length'),0);assert.equal(run('data.demo'),false);assert.match(html(),/Nothing due/);assert.equal(JSON.parse(storage.get('dayflow-workspace-v1')).tasks.length,0);
console.log('PASS UI runtime smoke test: all views, CRUD, conflict rejection, smart scheduling, timer, budget and reset (mocked DOM).');
