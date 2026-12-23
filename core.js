(function(root){
'use strict';
const TASK_CATEGORIES=['Study','Personal','Work','Errands','Health','Other'];
const EVENT_TYPES=['Class','Study','Work','Personal','Appointment','Other'];
const EXPENSE_CATEGORIES=['Food','Transport','Education','Shopping','Bills','Entertainment','Other'];
const ICONS=['✓','✦','☀','◷','♧','✎','♪','♡','⚡','▣'];
const CURRENCIES=['PKR','USD','EUR','GBP','AED','INR','SAR','CAD','AUD'];
const PRIORITY=['High','Medium','Low'];
function uid(){return typeof crypto!=='undefined'&&crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)}
function dateKey(date=new Date()){const d=date instanceof Date?date:new Date(date);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function parseDate(s){return new Date(s+'T12:00:00')}
function validDate(s){return typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!Number.isNaN(parseDate(s).getTime())&&dateKey(parseDate(s))===s}
function addDays(s,n){const d=parseDate(s);d.setDate(d.getDate()+n);return dateKey(d)}
function diffDays(a,b){const utc=s=>Date.UTC(+s.slice(0,4),+s.slice(5,7)-1,+s.slice(8,10));return Math.round((utc(a)-utc(b))/86400000)}
function weekDates(s){const d=parseDate(s),offset=(d.getDay()+6)%7;return Array.from({length:7},(_,i)=>addDays(s,i-offset))}
function monthKey(s=dateKey()){return s.slice(0,7)}
function validMonth(s){return typeof s==='string'&&/^\d{4}-\d{2}$/.test(s)&&validDate(s+'-01')}
function minutes(t){if(typeof t!=='string'||!/^\d{2}:\d{2}$/.test(t))return NaN;let[h,m]=t.split(':').map(Number);return h>=0&&h<24&&m>=0&&m<60?h*60+m:NaN}
function timeString(m){m=Math.min(1439,Math.max(0,Math.round(m)));return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
function timeLabel(t){let m=typeof t==='number'?t:minutes(t);if(!Number.isFinite(m))return '—';let h=Math.floor(m/60);return ((h+11)%12+1)+':'+String(m%60).padStart(2,'0')+' '+(h<12?'AM':'PM')}
function formatDate(s,opts={weekday:'long',day:'numeric',month:'long',year:'numeric'}){return validDate(s)?parseDate(s).toLocaleDateString('en-GB',opts):'No date'}
function eventDuration(e){return Math.max(0,minutes(e.end)-minutes(e.start))}
function overlap(a,b){return minutes(a.start)<minutes(b.end)&&minutes(b.start)<minutes(a.end)}
function conflicted(events,event,ignoreId=''){return events.find(e=>e.id!==ignoreId&&e.date===event.date&&overlap(e,event))}
function eventSort(a,b){return a.date.localeCompare(b.date)||minutes(a.start)-minutes(b.start)||a.title.localeCompare(b.title)}
function taskSort(a,b){if(a.completed!==b.completed)return Number(a.completed)-Number(b.completed);let ad=a.due||'9999-12-31',bd=b.due||'9999-12-31';return ad.localeCompare(bd)||PRIORITY.indexOf(a.priority)-PRIORITY.indexOf(b.priority)||a.title.localeCompare(b.title)}
function expenseTotal(expenses,month){return expenses.filter(x=>x.date.startsWith(month)).reduce((n,x)=>n+x.amount,0)}
function taskStatus(t,date=dateKey()){return t.completed?'Completed':t.due&&t.due<date?'Overdue':t.due===date?'Due today':t.due?'Upcoming':'No deadline'}
function streak(h,today=dateKey()){let count=0,date=h.checks.includes(today)?today:addDays(today,-1),seen=new Set(h.checks);while(seen.has(date)&&count<20000){count++;date=addDays(date,-1)}return count}
function weekRate(h,date=dateKey()){let days=weekDates(date).filter(d=>d<=dateKey()),done=days.filter(d=>h.checks.includes(d)).length;return{done,total:days.length}}
function fresh(name='Guest'){return{schema:1,demo:false,profile:{name,currency:'PKR',dayStart:'09:00',dayEnd:'21:00',focus:25,break:5},tasks:[],events:[],habits:[],expenses:[],budgets:{},sessions:[],timer:{phase:'focus',status:'idle',remaining:1500,duration:1500,endsAt:null,taskId:null,id:null}}}
function demo(today=dateKey()){let s=fresh('Guest'),y=addDays(today,-1),tomorrow=addDays(today,1);s.demo=true;const ts=(title,category,priority,due,estimate,completed=false)=>({id:uid(),title,category,priority,due,estimate,completed,notes:'',created:today,completedAt:completed?today:''});
 s.tasks=[ts('Revise Computer Networks','Study','High',today,60),ts('Finish algorithms assignment','Study','High',today,90),ts('Reply to project mentor','Work','Medium',today,15),ts('Buy notebooks','Errands','Low',tomorrow,30),ts('Review yesterday’s lecture','Study','Medium',today,35,true),ts('Submit lab report','Study','High',tomorrow,45)];
 const ev=(title,type,start,end)=>({id:uid(),title,type,date:today,start,end,source:'manual',taskId:null});s.events=[ev('Computer Networks lecture','Class','09:00','10:00'),ev('Project team meeting','Work','11:30','12:15'),ev('Lunch with a friend','Personal','13:00','13:45'),ev('Library study session','Study','16:00','17:00')];
 s.habits=[{id:uid(),title:'Read for 15 minutes',icon:'✎',checks:[addDays(today,-3),addDays(today,-2),y]},{id:uid(),title:'Morning walk',icon:'☀',checks:[addDays(today,-2),y,today]},{id:uid(),title:'Plan tomorrow',icon:'✓',checks:[y]}];
 const exp=(title,category,amount,date)=>({id:uid(),title,category,amount,date});s.expenses=[exp('Campus lunch','Food',450,today),exp('Ride to university','Transport',320,today),exp('Notebooks','Education',850,y),exp('Coffee','Food',350,y),exp('Mobile data','Bills',1000,today)];s.budgets[monthKey(today)]=12000;
 s.sessions=[{id:uid(),taskId:s.tasks[4].id,title:s.tasks[4].title,minutes:25,date:today,completedAt:new Date(today+'T10:00:00').getTime()},{id:uid(),taskId:null,title:'Study session',minutes:25,date:y,completedAt:new Date(y+'T15:30:00').getTime()}];return s}
const safeText=(s,max=160)=>typeof s==='string'?s.trim().slice(0,max):'';
const validId=s=>typeof s==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(s);
const num=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
const enumValue=(v,list)=>list.includes(v);
function validateState(input,{preserveTimer=false}={}){
 if(!input||typeof input!=='object'||input.schema!==1)throw new Error('This is not a supported DayFlow backup.');
 let p=input.profile; if(!p||!safeText(p.name,50)||!CURRENCIES.includes(p.currency)||!Number.isFinite(minutes(p.dayStart))||!Number.isFinite(minutes(p.dayEnd))||minutes(p.dayEnd)<=minutes(p.dayStart)||!num(p.focus,1,180)||!num(p.break,1,60))throw new Error('Invalid profile settings.');
 let s=fresh(safeText(p.name,50));s.demo=input.demo===true;s.profile={name:safeText(p.name,50),currency:p.currency,dayStart:p.dayStart,dayEnd:p.dayEnd,focus:Math.round(p.focus),break:Math.round(p.break)};
 const validateArray=(name,fn)=>{let arr=input[name];if(!Array.isArray(arr)||arr.length>20000)throw new Error('Invalid '+name+' records.');let ids=new Set();return arr.map(a=>{if(!a||!validId(a.id)||ids.has(a.id))throw new Error('Invalid or duplicated '+name+' ID.');ids.add(a.id);return fn(a)})}
 s.tasks=validateArray('tasks',t=>{if(!safeText(t.title)||!enumValue(t.category,TASK_CATEGORIES)||!enumValue(t.priority,PRIORITY)||t.due&&!validDate(t.due)||!num(t.estimate,5,1440)||typeof t.completed!=='boolean')throw new Error('Invalid task record.');return{id:t.id,title:safeText(t.title),category:t.category,priority:t.priority,due:t.due||'',estimate:Math.round(t.estimate),completed:t.completed,notes:safeText(t.notes,1000),created:validDate(t.created)?t.created:dateKey(),completedAt:t.completed&&validDate(t.completedAt)?t.completedAt:''}})
 s.events=validateArray('events',e=>{if(!safeText(e.title)||!validDate(e.date)||!enumValue(e.type,EVENT_TYPES)||!Number.isFinite(minutes(e.start))||!Number.isFinite(minutes(e.end))||minutes(e.end)<=minutes(e.start)||!['manual','auto'].includes(e.source))throw new Error('Invalid planner event.');return{id:e.id,title:safeText(e.title),type:e.type,date:e.date,start:e.start,end:e.end,source:e.source,taskId:validId(e.taskId)&&s.tasks.some(t=>t.id===e.taskId)?e.taskId:null}})
 for(let i=1,events=s.events.sort(eventSort);i<events.length;i++){let a=events[i-1],b=events[i];if(a.date===b.date&&overlap(a,b))throw new Error('The backup contains overlapping planner events.')}
 s.habits=validateArray('habits',h=>{if(!safeText(h.title)||!ICONS.includes(h.icon)||!Array.isArray(h.checks)||h.checks.some(d=>!validDate(d)))throw new Error('Invalid habit record.');return{id:h.id,title:safeText(h.title),icon:h.icon,checks:[...new Set(h.checks)].sort()}})
 s.expenses=validateArray('expenses',e=>{if(!safeText(e.title)||!enumValue(e.category,EXPENSE_CATEGORIES)||!validDate(e.date)||!num(e.amount,.01,1e9))throw new Error('Invalid expense record.');return{id:e.id,title:safeText(e.title),category:e.category,date:e.date,amount:Math.round(e.amount*100)/100}})
 s.sessions=validateArray('sessions',r=>{if(!safeText(r.title)||!num(r.minutes,1,180)||!validDate(r.date)||!num(r.completedAt,0,8640000000000000))throw new Error('Invalid focus session.');return{id:r.id,title:safeText(r.title),taskId:validId(r.taskId)&&s.tasks.some(t=>t.id===r.taskId)?r.taskId:null,minutes:Math.round(r.minutes),date:r.date,completedAt:r.completedAt}})
 if(!input.budgets||typeof input.budgets!=='object'||Array.isArray(input.budgets))throw new Error('Invalid budgets.');for(let [k,v] of Object.entries(input.budgets)){if(!validMonth(k)||!num(v,0,1e9))throw new Error('Invalid monthly budget.');s.budgets[k]=Math.round(v*100)/100}
 s.timer={phase:'focus',status:'idle',remaining:s.profile.focus*60,duration:s.profile.focus*60,endsAt:null,taskId:null,id:null};const t=input.timer;if(preserveTimer&&t&&['focus','break'].includes(t.phase)&&['idle','paused','running'].includes(t.status)&&num(t.duration,60,10800)&&num(t.remaining,0,t.duration)&&(!(t.status==='running')||num(t.endsAt,0,8640000000000000))){s.timer={phase:t.phase,status:t.status,remaining:t.remaining,duration:t.duration,endsAt:t.status==='running'?t.endsAt:null,taskId:validId(t.taskId)&&s.tasks.some(a=>a.id===t.taskId)?t.taskId:null,id:validId(t.id)?t.id:uid()}}
 return s;
}
function taskRank(t,date){const d=t.due?diffDays(t.due,date):30;return PRIORITY.indexOf(t.priority)*9+Math.min(25,Math.max(-20,d)*3)}
function autoPlan(s,date,config={}){
 if(!validDate(date))throw new Error('Choose a valid day.');let start=minutes(config.start||s.profile.dayStart),end=minutes(config.end||s.profile.dayEnd);if(config.nowMinute!==undefined)start=Math.max(start,Math.ceil(config.nowMinute/5)*5);
 if(!Number.isFinite(start)||!Number.isFinite(end)||end<=start)return{blocks:[],unscheduled:[],available:0,allocated:0,invalid:true};
 let fixed=s.events.filter(e=>e.date===date&&e.source!=='auto').sort(eventSort),intervals=fixed.map(e=>[Math.max(start,minutes(e.start)),Math.min(end,minutes(e.end))]).filter(([a,b])=>b>a).sort((a,b)=>a[0]-b[0]);
 let free=[],cursor=start;for(let [a,b] of intervals){if(a>cursor)free.push([cursor,a]);cursor=Math.max(cursor,b)}if(cursor<end)free.push([cursor,end]);
 const totalFree=free.reduce((n,[a,b])=>n+b-a,0),horizon=config.horizon===undefined?3:config.horizon,eligible=s.tasks.filter(t=>!t.completed&&(horizon===null||!t.due||t.due<=addDays(date,horizon))).sort((a,b)=>taskRank(a,date)-taskRank(b,date)||taskSort(a,b));
 const blocks=[],unscheduled=[];let slot=0;
 for(let t of eligible){let plannedElsewhere=s.events.filter(e=>e.taskId===t.id&&e.date>=date&&!(e.date===date&&e.source==='auto')).reduce((n,e)=>n+eventDuration(e),0),remaining=Math.max(0,t.estimate-plannedElsewhere);while(remaining>0&&slot<free.length){let [a,b]=free[slot],capacity=b-a;if(capacity<5){slot++;continue}let duration=Math.min(60,remaining,capacity);if(duration<5){slot++;continue}blocks.push({id:uid(),title:t.title,type:t.category==='Study'?'Study':t.category==='Work'?'Work':'Personal',date,start:timeString(a),end:timeString(a+duration),source:'auto',taskId:t.id});remaining-=duration;free[slot][0]=Math.min(b,a+duration+10);if(free[slot][0]>=b)slot++}if(remaining>0)unscheduled.push({id:t.id,title:t.title,minutes:remaining})}
 return{blocks,unscheduled,available:totalFree,allocated:blocks.reduce((n,b)=>n+eventDuration(b),0),invalid:false}
}
function applyPlan(s,date,blocks){s.events=s.events.filter(e=>!(e.date===date&&e.source==='auto'));s.events.push(...blocks);s.events.sort(eventSort)}
function timerSeconds(t,now=Date.now()){return t.status==='running'?Math.max(0,Math.ceil((t.endsAt-now)/1000)):Math.max(0,t.remaining)}
function timerReset(s,phase=s.timer.phase,taskId=s.timer.taskId){let sec=(phase==='focus'?s.profile.focus:s.profile.break)*60;s.timer={phase,status:'idle',remaining:sec,duration:sec,endsAt:null,taskId:phase==='focus'?taskId:null,id:null}}
function settleTimer(s,now=Date.now()){
 let t=s.timer;if(t.status!=='running'||timerSeconds(t,now)>0)return null;let result={phase:t.phase};
 if(t.phase==='focus'){const id=t.id||uid(),task=s.tasks.find(x=>x.id===t.taskId),title=task?.title||'Focus session';if(!s.sessions.some(x=>x.id===id))s.sessions.push({id,taskId:task?.id||null,title,minutes:Math.round(t.duration/60),date:dateKey(t.endsAt),completedAt:t.endsAt});result.title=title;timerReset(s,'break',null)}else timerReset(s,'focus',null);return result
}
function startTimer(s,now=Date.now()){settleTimer(s,now);let t=s.timer;if(t.status==='running')return false;if(t.status==='idle'){t.duration=(t.phase==='focus'?s.profile.focus:s.profile.break)*60;t.remaining=t.duration;t.id=uid()}t.status='running';t.endsAt=now+t.remaining*1000;return true}
function pauseTimer(s,now=Date.now()){if(settleTimer(s,now))return false;let t=s.timer;if(t.status!=='running')return false;t.remaining=timerSeconds(t,now);t.status='paused';t.endsAt=null;return true}
function formatTimer(seconds){seconds=Math.max(0,Math.ceil(seconds));return String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0')}
function formatDuration(m){return m<60?m+' min':Math.floor(m/60)+'h'+(m%60?' '+m%60+'m':'')}
function monthTotals(s,month){let records=s.expenses.filter(x=>x.date.startsWith(month)).sort((a,b)=>b.date.localeCompare(a.date)||a.title.localeCompare(b.title)),total=records.reduce((n,x)=>n+x.amount,0),budget=s.budgets[month]||0,byCategory=EXPENSE_CATEGORIES.map(category=>({category,amount:records.filter(x=>x.category===category).reduce((n,e)=>n+e.amount,0)})).filter(x=>x.amount>0).sort((a,b)=>b.amount-a.amount);return{records,total,budget,remaining:budget-total,byCategory}}
root.DayFlowCore={TASK_CATEGORIES,EVENT_TYPES,EXPENSE_CATEGORIES,ICONS,CURRENCIES,PRIORITY,uid,dateKey,validDate,parseDate,addDays,diffDays,weekDates,monthKey,validMonth,minutes,timeString,timeLabel,formatDate,eventDuration,overlap,conflicted,eventSort,taskSort,taskStatus,streak,weekRate,fresh,demo,validateState,taskRank,autoPlan,applyPlan,timerSeconds,timerReset,settleTimer,startTimer,pauseTimer,formatTimer,formatDuration,expenseTotal,monthTotals};
})(typeof window!=='undefined'?window:globalThis);
