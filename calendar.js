'use strict';

// Reminders belong to this browser. No background service or system permissions.
const deskCalendar=(()=>{
 const key='desk01.reminders.v1';
 const panel=document.createElement('dialog');
 panel.id='desk-calendar';
 panel.setAttribute('aria-label','Calendar and notifications');
 panel.innerHTML=`
  <header><strong>Calendar</strong><button data-today>Today</button><button data-close aria-label="Close calendar">×</button></header>
  <div class="cal-layout"><section>
   <div class="cal-month"><h2 aria-live="polite"></h2><button data-prev aria-label="Previous month">‹</button><button data-next aria-label="Next month">›</button></div>
   <div class="cal-days"></div>
   <form><label for="cal-name">New reminder</label>
    <input id="cal-name" placeholder="What do you want to remember?" maxlength="100" required autocomplete="off">
    <div><input type="date" aria-label="Reminder date" required><input type="time" aria-label="Reminder time" required></div>
    <button>Add reminder</button>
   </form>
   <small class="cal-info"></small>
  </section><section>
   <h2>Notifications</h2><div class="cal-due" aria-live="polite"></div>
   <h2 class="cal-heading"></h2><div class="cal-agenda"></div>
   <h2>Upcoming</h2><div class="cal-upcoming"></div>
  </section></div>`;
 const banner=document.createElement('button');
 banner.id='desk-alert';banner.hidden=true;banner.setAttribute('aria-live','polite');
 document.body.append(panel,banner);
 const get=s=>panel.querySelector(s);
 const date=get('[type=date]'),time=get('[type=time]'),title=get('#cal-name');
 const dayKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 const format=(d,opts)=>d.toLocaleDateString([],opts);
 let selected=new Date(),items=[],temporary=false,lastDay='',timer;
 function read(){
  try{
   const saved=JSON.parse(localStorage.getItem(key)||'[]');
   items=saved.filter(r=>typeof r?.name==='string'&&Number.isFinite(r.at)&&Math.abs(r.at)<8.64e15);
  }catch{temporary=true}
 }
 function save(){
  try{localStorage.setItem(key,JSON.stringify(items))}catch{temporary=true}
  refresh();
 }
 function list(container,rows,empty,due=false){
  container.replaceChildren();
  if(!rows.length){container.textContent=empty;return}
  for(const item of rows){
   const card=document.createElement('article'),name=document.createElement('strong'),stamp=document.createElement('small');
   name.textContent=item.name;
   const when=new Date(item.at),cycle=deskSettings.prefs.clock;
   stamp.textContent=format(when,{month:'short',day:'numeric',year:'numeric'})+' · '+when.toLocaleTimeString([],{hour:'numeric',minute:'2-digit',hourCycle:cycle==='auto'?undefined:cycle});
   card.append(name,stamp);
   function action(text,fn){
    const b=document.createElement('button');b.textContent=text;
    b.onclick=()=>{fn();save()};card.append(b);
   }
   if(due)action('Snooze 5 min',()=>{item.at=Date.now()+300000});
   action(due?'Done':'Remove',()=>items.splice(items.indexOf(item),1));
   container.append(card);
  }
 }
 function refresh(){
  const now=new Date(),today=dayKey(now),chosen=dayKey(selected);
  items.sort((a,b)=>a.at-b.at);
  const due=items.filter(r=>r.at<=now),future=items.filter(r=>r.at>now);
  document.body.classList.toggle('has-reminders',due.length>0);
  if(!due.length||panel.open)banner.hidden=true;
  lastDay=today;
  if(!panel.open)return;
  get('.cal-info').textContent=(temporary?'Only saved until you reload. ':'Saved in this browser. ')+'Alerts appear here while the portfolio is open.';
  date.value=chosen;
  const y=selected.getFullYear(),m=selected.getMonth(),grid=get('.cal-days');
  get('.cal-month h2').textContent=format(selected,{month:'long',year:'numeric'});
  grid.replaceChildren();
  for(let i=1;i<=7;i++){
   const label=document.createElement('small');
   label.textContent=format(new Date(2023,0,i),{weekday:'short'});grid.append(label);
  }
  const marked=new Set(items.map(r=>dayKey(new Date(r.at))));
  for(let i=1;i<=new Date(y,m+1,0).getDate();i++){
   const d=new Date(y,m,i),id=dayKey(d),b=document.createElement('button');
   b.textContent=i;b.dataset.day=id;
   if(i===1)b.style.gridColumnStart=d.getDay()+1;
   b.setAttribute('aria-label',format(d,{dateStyle:'full'})+(marked.has(id)?', reminder':''));
   b.setAttribute('aria-pressed',String(id===chosen));
   if(id===today)b.setAttribute('aria-current','date');
   b.classList.toggle('marked',marked.has(id));
   b.onclick=()=>{select(d);grid.querySelector('[aria-pressed=true]').focus({preventScroll:true})};
   grid.append(b);
  }
  const onDay=r=>dayKey(new Date(r.at))===chosen;
  get('.cal-heading').textContent=format(selected,{weekday:'long',month:'short',day:'numeric'});
  list(get('.cal-due'),due,'No new notifications',true);
  list(get('.cal-agenda'),future.filter(onDay),'No reminders scheduled');
  list(get('.cal-upcoming'),future.filter(r=>!onDay(r)),'No other reminders');
 }
 function select(day){
  time.setCustomValidity('');selected=day;refresh();
 }
 get('[data-prev]').onclick=()=>select(new Date(selected.getFullYear(),selected.getMonth()-1,1));
 get('[data-next]').onclick=()=>select(new Date(selected.getFullYear(),selected.getMonth()+1,1));
 get('[data-today]').onclick=()=>select(new Date());
 get('[data-close]').onclick=()=>panel.close();
 date.onchange=()=>{if(date.value)select(new Date(date.value+'T12:00'))};
 get('form').onsubmit=e=>{
  e.preventDefault();
  const when=new Date(date.value+'T'+time.value);
  if(!title.value.trim()){title.setCustomValidity('Enter a reminder name.');title.reportValidity();return}
  if(!Number.isFinite(+when)||when<=new Date()||dayKey(when)!==date.value||when.toTimeString().slice(0,5)!==time.value){
   time.setCustomValidity('Choose a valid future time.');time.reportValidity();return;
  }
  items.push({name:title.value.trim(),at:+when});
  selected=when;title.value='';save();
  get('.cal-heading').scrollIntoView({block:'nearest'});
 };
 panel.oninput=()=>{title.setCustomValidity('');time.setCustomValidity('')};
 function open(){
  const next=new Date(Date.now()+600000);
  time.setCustomValidity('');time.value=next.toTimeString().slice(0,5);
  selected=next;panel.showModal();refresh();panel.scrollTop=0;
 }
 function bind(el){
  el.tabIndex=0;el.setAttribute('role','button');el.setAttribute('aria-haspopup','dialog');
  el.title='Calendar and notifications';
  el.onclick=open;
  el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}};
 }
 banner.onclick=open;
 bind(document.querySelector('#clock'));
 let previous=Date.now();
 function tick(){
  const now=Date.now();
  if(document.hidden)return;
  const fresh=items.filter(r=>r.at>previous&&r.at<=now);
  previous=now;
  if(fresh.length||dayKey(new Date())!==lastDay)refresh();
  if(fresh.length&&!document.querySelector('dialog[open]')){
   banner.textContent='Reminder · '+fresh[0].name+(fresh.length>1?' +'+(fresh.length-1):'');
   banner.hidden=false;clearTimeout(timer);timer=setTimeout(()=>banner.hidden=true,8000);
  }
 }
 read();refresh();
 window.addEventListener('storage',e=>{if(e.key===key||e.key===null){read();refresh()}});
 document.addEventListener('visibilitychange',tick);
 setInterval(tick,1000);
 return {open,bind};
})();
