'use strict';
const $=id=>document.getElementById(id);
const KEY='lopkollen-v1';
const initial=()=>({version:1,entries:buildPlan(),animations:true});
let state,saveError=false;
try {const saved=localStorage.getItem(KEY);state=saved?validate(JSON.parse(saved)):initial();}catch(e){state=initial();saveError=true;}
let now=new Date(),today=isoDate(now), initialMonth=today<'2027-01-01'?'2027-01-01':today;
let year=fromISO(initialMonth).getFullYear(),month=fromISO(initialMonth).getMonth(),selectedDay=null,tab='home',editing=null,toastTimer,undoAction=null;
const el=(tag,cls,txt)=>{const elem=document.createElement(tag);if(cls)elem.className=cls;if(txt!==undefined)elem.textContent=txt;return elem;};
const Swedish=new Intl.DateTimeFormat('sv-SE',{day:'numeric',month:'short'});
const longDate=new Intl.DateTimeFormat('sv-SE',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
const shortDate=s=>Swedish.format(fromISO(s));
const monthKey=()=>year+'-'+String(month+1).padStart(2,'0');
const sorted=(arr)=>arr.slice().sort((a,b)=>a.date.localeCompare(b.date)||a.title.localeCompare(b.title,'sv'));
const chip=(node,type)=>node.style.setProperty('--chip',TYPES[type].color);
const newID=()=>globalThis.crypto?.randomUUID?.()||'p-'+Date.now()+'-'+Math.random().toString(36).slice(2);
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(state));return true;}catch(e){toast('Kunde inte spara lokalt. Exportera en säkerhetskopia.');return false;}};
function validate(s){
 if(!s||s.version!==1||!Array.isArray(s.entries)||s.entries.length>3000)throw Error('Fel format.');
 const ids=new Set();
 const entries=s.entries.map(x=>{
 if(!x||!Object.hasOwn(TYPES,x.type)||typeof x.id!=='string'||!x.id||ids.has(x.id)||typeof x.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(x.date)||!Number.isFinite(+fromISO(x.date))||isoDate(fromISO(x.date))!==x.date||typeof x.title!=='string'||!x.title.trim()||typeof x.done!=='boolean')throw Error('Felaktigt pass.');
 ids.add(x.id);
 return {id:x.id,date:x.date,type:x.type,title:x.title.slice(0,100),pace:String(x.pace||'').slice(0,100),notes:String(x.notes||'').slice(0,2000),optional:!!x.optional,done:x.done,result:String(x.result||'').slice(0,100),completedAt:typeof x.completedAt==='string'?x.completedAt:null};
 });
 return {version:1,entries,animations:s.animations!==false};
}
const completed=()=>state.entries.filter(x=>x.done);
const xp=()=>completed().reduce((sum,x)=>sum+TYPES[x.type].xp,0);
const ranks=['Startklar','I rörelse','Pannben','Löparglädje','Måljägare','Tävlingsform','Milslukare','Löparlegend'];
function toast(message,undo){
 clearTimeout(toastTimer);undoAction=undo||null;
 const box=$('toast');box.replaceChildren(el('span','',message));
 if(undo){const b=el('button','','Ångra');b.onclick=()=>{const f=undoAction;undoAction=null;if(f)f();box.classList.remove('show');};box.append(b);}
 box.classList.add('show');toastTimer=setTimeout(()=>{box.classList.remove('show');undoAction=null;},undo?6500:3500);
}
function celebrate(){
 if(!state.animations||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const box=$('confetti');box.replaceChildren();
 for(let i=0;i<34;i++){const p=el('i','particle');p.style.cssText='--left:'+Math.random()*100+'%;--size:'+(5+Math.random()*5)+'px;--duration:'+(1.4+Math.random()*1.1)+'s;--delay:'+Math.random()*.25+'s;--drift:'+((Math.random()-.5)*140)+'px;--rotate:'+(Math.random()*1000-500)+'deg;--color:'+['#d2f879','#82bfff','#ff8b89','#c7acff','#6bd9d0'][i%5];box.append(p);}
 setTimeout(()=>box.replaceChildren(),3000);
}
function badges(){
 const done=completed(),train=done.filter(x=>x.type!=='race'), count=t=>done.filter(x=>t.includes(x.type)).length;
 return [
 ['✓','Första steget','Bocka av ditt första träningspass.',train.length,1],
 ['↗','Nu rullar det','Genomför 5 träningspass.',train.length,5],
 ['⚡','Fart på benen','Genomför 5 intervall- eller tröskelpass.',count(['interval','threshold']),5],
 ['★','Många mil','Genomför 10 långpass.',count(['long']),10],
 ['▲','Stigfinnaren','Genomför 10 terrängpass.',count(['trail']),10],
 ['🏁','Startlinjen','Genomför ett lopp.',count(['race']),1],
 ['◆','Halvvägs','Genomför 50 träningspass.',train.length,50],
 ['♛','Hundraklubben','Genomför 100 träningspass.',train.length,100],
 ['🏆','Tävlingssäsong','Genomför 4 lopp.',count(['race']),4]
 ];
}
function toggle(id,activityCard=null){
 const x=state.entries.find(x=>x.id===id);if(!x)return;
 const previous=!!x.done,completedAt=x.completedAt,before=badges().filter(b=>b[3]>=b[4]).length,oldLevel=Math.floor(xp()/100);
 x.done=!x.done;x.completedAt=x.done?new Date().toISOString():null;
 if(!save()){x.done=previous;x.completedAt=completedAt;return;}
 const undo=()=>{const item=state.entries.find(y=>y.id===id);if(item){item.done=previous;item.completedAt=completedAt;save();render();}};
 const finish=()=>{
  render();
  if(x.done){const after=badges().filter(b=>b[3]>=b[4]).length;let msg='Pass avklarat! +'+TYPES[x.type].xp+' XP';if(Math.floor(xp()/100)>oldLevel)msg+=' · Ny nivå!';else if(after>before)msg+=' · Nytt märke!';toast(msg,undo);celebrate();}
  else toast('Passet är tillbaka i kalendern.',undo);
 };
 if(x.done&&activityCard&&state.animations&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  activityCard.classList.add('finishing');activityCard.setAttribute('aria-busy','true');
  activityCard.querySelectorAll('button').forEach(b=>b.disabled=true);
  setTimeout(finish,420);
 }else finish();
}
function renderStats(){
 const points=xp(),level=Math.floor(points/100)+1,rem=points%100,done=completed();
 $('levelLabel').textContent='Nivå '+level;$('levelNumber').textContent=String(level).padStart(2,'0');
 $('rank').textContent=ranks[Math.min(level-1,ranks.length-1)];
 $('xpBar').style.width=rem+'%';$('xpTrack').setAttribute('aria-valuenow',rem);$('xpTrack').setAttribute('aria-valuemin',0);$('xpTrack').setAttribute('aria-valuemax',100);
 $('xpText').textContent=points+' XP';$('nextLevel').textContent=(100-rem)+' XP till nästa nivå';
 $('doneCount').textContent=done.filter(x=>x.type!=='race').length;
 $('remainingCount').textContent=state.entries.filter(x=>x.type!=='race'&&!x.done).length;
 const total=state.entries.filter(x=>x.type!=='race').length, progress=total?Math.round(done.filter(x=>x.type!=='race').length/total*100):0;
 $('seasonProgress').style.width=progress+'%';$('seasonText').textContent=progress+' % av träningsplanen';
 $('raceCount').textContent=done.filter(x=>x.type==='race').length+'/'+state.entries.filter(x=>x.type==='race').length;
 const upcoming=sorted(state.entries.filter(x=>x.type==='race'&&!x.done&&x.date>=today))[0];
 const container=$('nextRace');container.replaceChildren();if(!upcoming){container.hidden=true;return;}container.hidden=false;
 const info=el('div','race-info'),eyebrow=el('div','eyebrow','Nästa lopp');
 info.append(eyebrow,el('h3','',upcoming.title),el('p','muted',shortDate(upcoming.date)));
 const utcDay=s=>{const [y,m,d]=s.split('-').map(Number);return Date.UTC(y,m-1,d);};
 const cd=el('div','countdown'),d=Math.round((utcDay(upcoming.date)-utcDay(today))/86400000);
 cd.append(el('strong','',String(Math.round(d))),el('span','',d===0?'Idag!':'dagar kvar'));container.append(info,cd);
}
function renderCalendar(){
$('monthTitle').textContent=new Date(year,month,1).toLocaleDateString('sv-SE',{month:'long',year:'numeric'});
 const days=$('days');days.replaceChildren();
 const start=(new Date(year,month,1).getDay()+6)%7,num=new Date(year,month+1,0).getDate(),length=Math.ceil((start+num)/7)*7;
 for(let i=0;i<length;i++){
 const day=i-start+1,d=new Date(year,month,day),ds=isoDate(d),outside=day<1||day>num,btn=el('button','day'+(outside?' outside':'')+(ds===today?' is-today':'')+(ds===selectedDay?' selected':''));
 btn.type='button';btn.disabled=outside;btn.append(el('span','day-num',d.getDate()));let matches=sorted(state.entries.filter(x=>x.date===ds&&!x.done));
 btn.setAttribute('aria-label',longDate.format(d)+(matches.length?', '+matches.map(x=>TYPES[x.type].label+': '+x.title).join(', '):', inga planerade pass'));btn.setAttribute('aria-pressed',String(ds===selectedDay));
 if(!outside){const markers=el('span','day-markers');markers.setAttribute('aria-hidden','true');for(const x of matches.slice(0,4)){const c=el('span','day-dot');chip(c,x.type);markers.append(c);}if(matches.length>4)markers.append(el('span','more-dot','+'));btn.append(markers);btn.onclick=()=>{selectedDay=selectedDay===ds?null:ds;renderCalendar();renderAgenda();};}
 days.append(btn);
 }
}
function entryCard(x){
 const box=el('article','entry'+(x.done?' done':'')+(!x.done&&x.date<today?' overdue':''));chip(box,x.type);
 const d=fromISO(x.date),date=el('div','entry-date');date.append(el('b','',String(d.getDate())),el('span','',d.toLocaleDateString('sv-SE',{month:'short'})));
 const info=el('button','entry-info');info.type='button';info.title='Visa eller redigera pass';info.setAttribute('aria-label','Visa eller redigera '+x.title);
 info.append(el('b','',x.title));
 const meta=[TYPES[x.type].label,x.optional?'Frivilligt':'',x.result||''].filter(Boolean).join(' · ');
 info.append(el('span','kind',meta));info.onclick=()=>openEditor(x);
 const check=el('button','complete-btn','✓');check.type='button';check.setAttribute('aria-label',(x.done?'Återställ ':'Bocka av ')+x.title);check.onclick=()=>toggle(x.id);
 box.append(date,info,check);return box;
}
function empty(title,body){const div=el('div','empty-state');div.append(el('b','',title),el('span','',body));return div;}
function renderHome(){
 const pending=sorted(state.entries.filter(x=>!x.done));
 const next=pending[0],slot=$('nextActivity'),list=$('upcomingList');
 slot.replaceChildren();list.replaceChildren();
 if(!next){
  const card=el('div','activity-empty');card.append(el('div','activity-empty-check','✓'),el('h2','','Alla aktiviteter avklarade'),el('p','muted','Bra jobbat!'));slot.append(card);
  list.append(empty('Inga kommande aktiviteter','Lägg till ett pass när du vill.'));return;
 }
 const card=el('article','activity-card');chip(card,next.type);
 const details=el('button','activity-details');details.type='button';details.setAttribute('aria-label','Visa eller redigera '+next.title);
 const tag=el('span','activity-type'),dot=el('span','activity-dot');tag.append(dot,document.createTextNode(TYPES[next.type].label));
 const dateText=next.date===today?'Idag':next.date===addDays(today,1)?'Imorgon':shortDate(next.date);
 const date=el('span','activity-date',dateText+(next.optional?' · Frivilligt':''));
 const title=el('span','activity-title',next.title);
 details.append(tag,date,title);
 if(next.pace)details.append(el('span','activity-pace',next.pace));
 details.onclick=()=>openEditor(next);
 const complete=el('button','activity-complete');complete.type='button';complete.setAttribute('aria-label','Bocka av '+next.title);
 const circle=el('span','activity-check'),label=el('span','activity-check-label','Bocka av');
 circle.append(el('span','check-stroke'));complete.append(circle,label);
 complete.onclick=()=>{if(!next.done)toggle(next.id,card);};
 card.append(details,complete);slot.append(card);
 const upcoming=pending.slice(1,11);
 if(!upcoming.length)list.append(empty('Inga fler aktiviteter',''));
 else upcoming.forEach(x=>list.append(entryCard(x)));
}
function renderAgenda(){
 const start=monthKey(),all=sorted(state.entries.filter(x=>!x.done&&x.date.startsWith(start))),list=selectedDay?all.filter(x=>x.date===selectedDay):all;
 $('agendaTitle').textContent=selectedDay?shortDate(selectedDay):'Månadens pass';$('agendaSub').textContent=list.length+' kvar';$('clearDay').hidden=!selectedDay;
 const agenda=$('agenda');agenda.replaceChildren();
 if(!list.length){const count=state.entries.filter(x=>x.done&&x.date.startsWith(start)&&(!selectedDay||x.date===selectedDay)).length;agenda.append(empty(count?'Avklarat!':'Inga planerade pass',count?'Bra jobbat. Du hittar genomförda pass i historiken.':'Lägg till ett pass om du vill.'));}else list.forEach(x=>agenda.append(entryCard(x)));
}
function renderHistory(){
 const list=completed().sort((a,b)=>(b.completedAt||b.date).localeCompare(a.completedAt||a.date));$('historyList').replaceChildren();if(!list.length)$('historyList').append(empty('Här börjar resan','När du bockar av ett pass dyker det upp här.'));else list.forEach(x=>$('historyList').append(entryCard(x)));
}
function renderRaces(){
 const c=$('raceList');c.replaceChildren();const arr=sorted(state.entries.filter(x=>x.type==='race'));
 if(!arr.length)c.append(empty('Inga lopp inlagda','Lägg till nästa tävling.'));arr.forEach(x=>{const card=el('article','race-card'),d=el('div','race-date',longDate.format(fromISO(x.date))+(x.done?' · ✓ Genomfört':''));card.append(d,el('h3','',x.title),el('p','',x.pace));if(x.result)card.append(el('p','', 'Resultat: '+x.result));const actions=el('div','race-actions'),edit=el('button','subtle','Redigera'),done=el('button','primary',x.done?'Återställ':'Bocka av lopp');edit.onclick=()=>openEditor(x);done.onclick=()=>toggle(x.id);actions.append(edit,done);card.append(actions);c.append(card);});
}
function renderBadges(){
 const c=$('badgeList'),all=badges();c.replaceChildren();$('badgeCount').textContent=all.filter(b=>b[3]>=b[4]).length+' av '+all.length;all.forEach(b=>{const yes=b[3]>=b[4],card=el('article','badge-card '+(yes?'unlocked':'locked')),track=el('div','badge-progress'),bar=el('div');bar.style.width=Math.min(100,b[3]/b[4]*100)+'%';track.append(bar);card.append(el('div','badge-icon',b[0]),el('h3','',b[1]),el('p','',b[2]),track,el('span','badge-meta',yes?'Upplåst!':b[3]+' / '+b[4]));c.append(card);});
}
function render(){today=isoDate(new Date());renderStats();renderHome();renderCalendar();renderAgenda();renderHistory();renderRaces();renderBadges();document.querySelectorAll('.tabs button').forEach(b=>{b.classList.toggle('active',b.dataset.tab===tab);b.setAttribute('aria-pressed',String(b.dataset.tab===tab));});for(const t of ['home','calendar','history','races','badges'])$(t+'View').hidden=tab!==t;}
function navigate(delta){const d=new Date(year,month+delta,1);year=d.getFullYear();month=d.getMonth();selectedDay=null;renderCalendar();renderAgenda();}
function openEditor(x=null,type='easy'){
 editing=x?.id||null;$('editorTitle').textContent=x?'Redigera pass':type==='race'?'Lägg till lopp':'Nytt pass';$('type').value=x?.type||type;$('title').value=x?.title||'';$('date').value=x?.date||(tab==='home'?today:selectedDay||(today.startsWith(monthKey())?today:monthKey()+'-01'));$('pace').value=x?.pace||'';$('notes').value=x?.notes||'';$('optional').checked=!!x?.optional;$('result').value=x?.result||'';$('deleteBtn').hidden=!x;$('resultField').hidden=$('type').value!=='race'&&!x?.done;$('editor').showModal();
}
const goDate=(s)=>{const d=fromISO(s);year=d.getFullYear();month=d.getMonth();selectedDay=null;};
Object.entries(TYPES).forEach(([key,v])=>{const opt=el('option','',v.label);opt.value=key;$('type').append(opt);const label=el('span'),dot=el('i','dot');chip(dot,key);label.append(dot,document.createTextNode(v.short));$('legend').append(label);});
$('type').onchange=()=>{$('resultField').hidden=$('type').value!=='race'&&!state.entries.find(x=>x.id===editing)?.done;};
$('editForm').onsubmit=e=>{
 e.preventDefault();const old=state.entries.find(x=>x.id===editing),title=$('title').value.trim(),date=$('date').value;
 if(!title||!date){toast('Fyll i namn och datum.');return;}
 const data={id:old?.id||newID(),type:$('type').value,title,date,pace:$('pace').value.trim(),notes:$('notes').value.trim(),optional:$('optional').checked,done:old?.done||false,result:$('result').value.trim(),completedAt:old?.completedAt||null};
 const previous=state.entries;state.entries=old?previous.map(x=>x.id===old.id?data:x):[...previous,data];if(!save()){state.entries=previous;return;}
 $('editor').close();goDate(date);render();toast(old?'Pass uppdaterat.':'Pass tillagt!');
};
$('deleteBtn').onclick=()=>{const x=state.entries.find(x=>x.id===editing);if(!x||!confirm('Ta bort "'+x.title+'"?'))return;const old=state.entries;state.entries=old.filter(y=>y.id!==x.id);if(!save()){state.entries=old;return;}$('editor').close();render();toast('Pass borttaget.',()=>{state.entries.push(x);save();render();});};
$('prev').onclick=()=>navigate(-1);$('next').onclick=()=>navigate(1);
$('today').onclick=()=>{goDate(today);selectedDay=today;renderCalendar();renderAgenda();};
$('clearDay').onclick=()=>{selectedDay=null;renderCalendar();renderAgenda();};
$('addHome').onclick=()=>openEditor();$('addBtn').onclick=()=>openEditor();$('addRace').onclick=()=>openEditor(null,'race');
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;render();window.scrollTo({top:0,behavior:'instant'});});
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>$(b.dataset.close).close());
$('settingsBtn').onclick=()=>{$('animations').checked=state.animations;$('settings').showModal();};
$('animations').onchange=()=>{state.animations=$('animations').checked;save();};
$('backup').onclick=()=>{const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=el('a');a.href=url;a.download='lopkollen-sakerhetskopia-'+today+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);};
$('restore').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{const next=validate(JSON.parse(await file.text()));if(confirm('Ersätt alla nuvarande pass med säkerhetskopian?')){const old=state;state=next;if(save()){$('settings').close();render();toast('Säkerhetskopia återställd.');}else state=old;}}catch(err){alert('Kunde inte läsa säkerhetskopian. Kontrollera att det är en export från Löpkollen.');}e.target.value='';};
$('reset').onclick=()=>{if(confirm('Återställa originalplanen? Alla ändringar, resultat och avbockningar försvinner. Exportera gärna en säkerhetskopia först.')){const old=state;state=initial();if(save()){$('settings').close();render();toast('Originalkalender återställd.');}else state=old;}};
document.querySelector('.brand').onclick=e=>{e.preventDefault();tab='home';render();window.scrollTo({top:0,behavior:'smooth'});};
render();
if(saveError)toast('Kunde inte läsa sparad kalender. Exportera gärna en säkerhetskopia.');
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
