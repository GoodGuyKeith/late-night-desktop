// The hit targets already follow the objects. Use them for both pointer
// hints and the tour, so neither needs a second set of screen coordinates.
(()=>{
 const $=s=>document.querySelector(s),desk=$('#desk'),body=document.body;
 const windowView=document.createElement('button');
 windowView.id='window-view';windowView.setAttribute('aria-label','Explore outside');
 windowView.onclick=()=>$('#outside').click();
 desk.prepend(windowView);
 const guide=document.createElement('aside');
 guide.id='discovery';guide.setAttribute('aria-label','Explore the desk');
 guide.innerHTML=`
  <div class="guide-bar">
   <button id="discover" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="m16.5 7.5-3 6-6 3 3-6Z"/></svg>Explore</button>
   <button id="guide-start">Take tour</button>
   <button id="guide-close" aria-label="Close Explore">×</button>
  </div>
  <section id="progress-panel" hidden aria-label="Discovery progress">
   <header><strong>Discoveries</strong><output></output></header>
   <progress aria-label="Discovery progress"></progress>
   <div class="guide-list"></div>
   <footer><label><input type="checkbox" checked> Show hints</label><small>Saved on this device</small></footer>
  </section>
  <section id="tour" hidden>
   <div aria-live="polite"><strong></strong><p></p></div>
   <footer><small></small><button id="guide-prev">Back</button><button id="guide-next">Next</button></footer>
  </section>
  <div id="desk-label" hidden></div>
  <button id="try-key" aria-label="Try the keyboard"></button>`;
 body.append(guide);
 const steps=[
  ['[data-desk-item=watch]','Inspect watch','Pick up the watch to turn it over, or use the lid to close the box.'],
  ['[data-desk-item=pen]','Inspect pen','Pick up the pen and turn it to see the nib and barrel.'],
  ['[data-desk-item=car]','Inspect model car','Open the car and choose Exploded to see how its parts fit together.'],
  ['#try-key','Try the keyboard','Type or tap a key. The speaker in the menu bar turns on key sounds.'],
  ['#record','Spin record','Select the record to start or stop the silent turntable.'],
  ['#window-view','Explore outside','Select the view beyond the monitor to change locations and follow a vehicle.']
 ];
 const trigger=$('#discover'),start=$('#guide-start'),close=$('#guide-close'),tour=$('#tour'),label=$('#desk-label');
 const next=$('#guide-next'),prev=$('#guide-prev'),key=$('#try-key');
 const progress=$('#progress-panel'),toggle=progress.querySelector('input');
 const discoveries=[
  ['Desk',...steps.map(([_,title,text],id)=>[id,title,text])],
  ['Up close',['split','Separate a model','Inspect the watch, pen or car and select Exploded.'],
   ['part','Look inside a component','Select a dot on a separated part or choose a part in Controls.']],
  ['Desktop',['move','Move a desktop icon','Drag a file or folder into a free spot. On touch screens, hold first.'],
   ['min','Minimise a window','Use the amber window button. Select its desktop icon to restore it.'],
   ['resize','Resize a window','Drag the lower right corner of a window on a larger screen.'],
   ['game','Open a game','Open Games and choose Star Post or Night Parcel.'],
   ['secret','Find the hidden file','Open Terminal and try ls -a in the home directory.']],
  ['Outside',['river','Visit Japanese Riverside','Open Outside and choose the riverside from the top menu.'],
   ['harbour','Visit Coastal Harbour','Open Outside and choose the harbour from the top menu.'],
   ['mountain','Visit Mountain Observatory','Open Outside and choose the observatory from the top menu.'],
   ['event:river','Launch fireworks','Select Fireworks in Japanese Riverside.'],
   ['follow','Follow a vehicle','Use the last control in the Outside toolbar.'],
   ['landmark','Visit a landmark','Choose the landmark button next to Follow.']]
 ];
 let mode='',index=0,hovered;
 const storage='desk-discovery-v1';
 let visited=new Set();
 try{
  const saved=JSON.parse(localStorage.getItem(storage));
  if(Array.isArray(saved))visited=new Set(saved);
  toggle.checked=localStorage.getItem('desk-hints')!=='off';
 }catch{}
 function save(){try{localStorage.setItem(storage,JSON.stringify([...visited]))}catch{}}
 const rows=new Map();
 for(const [name,...entries] of discoveries){
  const header=document.createElement('h3');
  header.textContent=name;$('.guide-list').append(header);
  for(const [id,title,text] of entries){
   const row=document.createElement('details');
   row.name='discovery-tip';
   row.innerHTML='<summary><i aria-hidden="true"></i><span></span></summary><p></p>';
   row.querySelector('span').textContent=title;row.querySelector('p').textContent=text;
   $('.guide-list').append(row);rows.set(id,row);
  }
 }
 function refresh(){
  let count=0;
  for(const [id,row] of rows){
   const done=visited.has(id);
   row.classList.toggle('found',done);
   row.querySelector('summary').setAttribute('aria-label',row.querySelector('span').textContent+(done?', discovered':', not yet discovered'));
   if(done)count++;
  }
  progress.querySelector('output').textContent=count+' / '+rows.size;
  const bar=progress.querySelector('progress');bar.max=rows.size;bar.value=count;
  for(const icon of document.querySelectorAll('#files button[data-app]')){
   icon.dataset.visited=String(visited.has('app:'+icon.dataset.app));
  }
  for(const row of document.querySelectorAll('#place-menu [data-place]')){
   row.dataset.visited=String(visited.has(row.dataset.place));
   row.title=visited.has(row.dataset.place)?'Visited':'Not yet visited';
  }
 }
 function preferences(){
  body.classList.toggle('desk-hints',toggle.checked);
  try{localStorage.setItem('desk-hints',toggle.checked?'on':'off')}catch{}
 }
 toggle.onchange=()=>{preferences();draw()};
 preferences();
 window.addEventListener('desk-found',e=>used(e.detail));
 const outside=$('#city-view');
 function visit(){
  if(!outside.open)return;
  used(5);used($('#neighbourhood').value);refresh();
 }
 new MutationObserver(visit).observe(outside,{attributes:true,attributeFilter:['open']});
 window.addEventListener('desk-location',visit);
 window.addEventListener('DOMContentLoaded',refresh);
 refresh();
 window.addEventListener('desk-visible',()=>requestAnimationFrame(draw));
 const target=i=>i===0&&$('[data-desk-item=watch]')?.style.display==='none'?$('#box-lid'):$(steps[i][0]);
 function mark(i){
  const el=target(i);
  if(!el)return;

  if(mode==='tour'&&index===i)el.dataset.hint='focus';
  else if(!visited.has(i)&&toggle.checked)el.dataset.hint='on';
  else delete el.dataset.hint;
 }
 function draw(){
  document.querySelectorAll('[data-hint]').forEach(el=>delete el.dataset.hint);
  guide.dataset.mode=mode;
  trigger.setAttribute('aria-pressed',String(mode==='explore'));
  tour.hidden=mode!=='tour';start.hidden=!mode||!tour.hidden;close.hidden=!mode;
  label.hidden=true;
  progress.hidden=mode!=='explore';
  if(toggle.checked||mode==='tour')steps.forEach((_,i)=>mark(i));
  if(mode==='tour'){
   tour.querySelector('strong').textContent=target(index)?.id==='box-lid'?'Open watch box':steps[index][1];
   tour.querySelector('p').textContent=steps[index][2];
   tour.querySelector('small').textContent=(index+1)+' / '+steps.length;
   prev.disabled=!index;
   next.textContent=index===steps.length-1?'Done':'Next';
  }
 }
 function show(value){
  mode=value;draw();
  if(value==='explore')refresh();
 }
 trigger.onclick=()=>show(mode==='explore'?'':'explore');
 start.onclick=()=>{index=0;show('tour');next.focus()};
 const finish=()=>{show('');trigger.focus({preventScroll:true})};
 close.onclick=finish;
 next.onclick=()=>{if(index===steps.length-1)return finish();index++;draw()};
 prev.onclick=()=>{if(index)index--;draw();if(!index)next.focus()};
 key.onclick=()=>window.dispatchEvent(new Event('desk-demo-key'));
 function identify(el){
  if(!el?.closest)return -1;
  if(el.closest('#box-lid')&&target(0)?.id==='box-lid')return 0;
  return steps.findIndex(([s])=>el.closest(s));
 }
 function hint(i){
  hovered=i;
  if(!toggle.checked||i<0||mode==='tour'||body.matches('.expanded,.looking-out,.plain-mode')||document.querySelector('dialog[open]')){
   label.hidden=true;return;
  }
  const el=target(i);if(!el)return;
  const r=el.getBoundingClientRect();
  label.textContent=el.id==='box-lid'?'Open watch box':i===4&&el.getAttribute('aria-pressed')==='true'?'Stop record':steps[i][1];
  label.hidden=false;
  const x=i===5?Number(windowView.dataset.x):r.left+r.width/2;
  const y=i===5?Number(windowView.dataset.y)+16:
   i===0?($('#box-lid')?.getBoundingClientRect().top??r.top)-58:r.top-55;
  label.style.left=Math.max(6,Math.min(innerWidth-label.offsetWidth-6,x-label.offsetWidth/2))+'px';
  label.style.top=Math.max(5,y)+'px';
 }
 document.addEventListener('pointerover',e=>{if(e.pointerType!=='touch')hint(identify(e.target))});
 document.addEventListener('pointerleave',()=>hint(-1));
 document.addEventListener('focusin',e=>hint(e.target.matches(':focus-visible')?identify(e.target):-1));
 document.addEventListener('focusout',()=>hint(-1));
 window.addEventListener('desk-key-hover',e=>hint(e.detail?3:-1));
 function used(i){
  if(i<0)return;
  if(!visited.has(i)){
   visited.add(i);save();refresh();
   if(typeof i==='number'&&toggle.checked)mark(i);
  }
  if(hovered===i)hint(-1);
 }
 document.addEventListener('click',e=>{
  const i=identify(e.target);
  const action=e.target.closest('[data-look]')?.dataset.look;
  if(action==='train')used('follow');
  if(action==='clock')used('landmark');
  if(action==='event')used('event:'+$('#neighbourhood').value);
  if(i>=0)used(i);
  if(!guide.contains(e.target)&&mode==='explore')show('');
 },true);
 window.addEventListener('desk-switch',e=>{if(!e.detail.up)used(3)});
 document.addEventListener('keydown',e=>{
  if(mode&&e.key==='Escape'&&!$('dialog[open],:popover-open')&&!body.matches('.expanded,.plain-mode')){
   e.preventDefault();finish();
  }
 },true);
 let ready=false;
 window.addEventListener('desk-guide-layout',e=>{
  const {x,y,edge}=e.detail;
  windowView.style.height=edge+'px';
  const screen=$('.monitor-frame').getBoundingClientRect();
  const above=screen.top>104&&screen.left<124;
  const wx=above?innerWidth*.16:innerWidth-screen.left*.46;
  const wy=above?screen.top*.57:edge*.55;
  windowView.dataset.x=wx;windowView.dataset.y=wy;
  windowView.style.setProperty('--wx',wx+'px');
  windowView.style.setProperty('--wy',wy+'px');
  guide.classList.toggle('tight',screen.top<57&&screen.left<218);
  guide.classList.toggle('compact',screen.left<215);
  key.style.left=x+'px';key.style.top=(y+6)+'px';
  if(ready){draw();return}
  ready=true;
  requestAnimationFrame(draw);
  draw();
 });
})();
