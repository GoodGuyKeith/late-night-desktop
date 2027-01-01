// Use the same app instances and project history as the monitor. The touch
// launcher supplies its own navigation, leaving desktop window chrome alone.
const icons=[
 ['About','#57bcff','#2169e0','<circle cx="32" cy="23" r="11"/><path d="M10 55c0-23 44-23 44 0Z"/>',1],
 ['Notes','#fff','#f9f7ee','<path fill="#ffc22f" d="M0 0h64v18H0z"/><path stroke="#ccc" stroke-width="1.5" d="M7 28h50M7 38h50M7 48h50"/>',4],
 ['Games','#fb7294','#bf245f','<path d="M11 28q3-13 15-8h12q12-5 15 8l4 15q-1 11-14-2H21Q8 54 7 43Z"/><path stroke="#d8376b" stroke-width="3" d="M16 31h12m-6-6v12"/><g fill="#d8376b"><circle cx="41" cy="33" r="2.5"/><circle cx="48" cy="28" r="2.5"/></g>',5],
 ['Terminal','#444854','#08090c','<path d="m13 19 13 12-13 12m18 1h19" stroke="white" stroke-width="4" fill="none"/>',8],
 ['Files','#fff','#ddecff','<path fill="#71c9ff" d="M7 15h19l5 5h26v27H7Z"/><rect x="7" y="24" width="50" height="27" rx="4" fill="#248eff"/>','files'],
 ['Studio','#38374b','#0f101e','<g stroke-width="3" fill="none" stroke-linejoin="round"><path stroke="#b195ff" d="m10 39 22 12 22-12"/><path stroke="#faaca6" d="m10 30 22 12 22-12"/><path stroke="#86dfff" d="m10 21 22-12 22 12-22 12Z"/></g>','studio'],
 ['Outside','#293d94','#68a9e5','<circle fill="#ffdb89" cx="24" cy="24" r="13"/><path d="M17 49a9 9 0 0 1 0-18 14 14 0 0 1 27 1 9 9 0 1 1 1 17Z"/>','outside'],
 ['Settings','#bfc7d6','#6a7586','<g fill="none" stroke="#303644"><circle cx="32" cy="32" r="18" stroke-width="9" stroke-dasharray="4 3.07"/><circle cx="32" cy="32" r="12" stroke-width="5"/></g>','settings']
];
// Last field is the project viewer tab, independent of Home ordering.
const projects=[
 ['Alveo','#55dfd0','#087f94','<path d="M14 9h29l7 7v39H14Z"/><path stroke="#94ced0" stroke-width="3" d="M20 21h20m-20 7h16m-16 7h10"/><path fill="#304663" d="m29 46 2-8 19-19 6 6-19 19Z"/>','notes',1],
 ['HangOut','#ffb45b','#ef5551','<rect x="10" y="15" width="44" height="40" rx="8"/><path stroke="#be423c" stroke-width="5" stroke-linecap="round" d="M21 11v9m22-9v9"/><path fill="none" stroke="#f37548" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" d="m21 36 8 8 14-15"/>','hang',2],
 ['SMU Map','#87da78','#2fa676','<path d="m0 31 64 19v9L0 40Z" fill="#ffd46c"/><path d="M10 64 28 0h9L19 64Z"/><path fill="#ef454b" stroke="white" stroke-width="2" d="M39 47Q24 30 24 23a15 15 0 1 1 30 0q0 7-15 24Z"/><circle cx="39" cy="23" r="6"/>','map',0],
 ['Desk 01','#786eca','#252351','<rect x="8" y="12" width="48" height="34" rx="5"/><path fill="#292954" d="M12 16h40v26H12Z"/><path d="M28 46h8l2 5h5v3H21v-3h5Z"/><path fill="#ffdb86" d="M35 20a10 10 0 1 0 8 14A10 10 0 0 1 35 20"/>','desk',3]
];
export function touchHome(frame,desktop,signal,still,putDown,studio){
 const shell=document.createElement('section');
 shell.id='touch-shell';
 const icon=([name,top,bottom,drawing],i,group)=>`<button aria-label="${name}" data-${group===projects?'shortcut':'launch'}="${i}"><svg aria-hidden="true" viewBox="0 0 64 64" fill="white" style="background:linear-gradient(${top},${bottom})">${drawing}</svg><span>${name}</span></button>`;
 shell.innerHTML=`
 <div class="touch-controls"><header><button data-home-button>‹ Home</button><time></time>
  <button class="pad-multi" aria-haspopup="dialog" aria-label="Multitasking"><svg viewBox="0 0 24 18" aria-hidden="true"><rect x="1" y="1" width="22" height="16" rx="4"/><path d="M12 1v16"/></svg>Split View</button>
  <button class="quick-trigger" aria-label="Control Center" aria-haspopup="dialog"></button>
  <svg class="phone-status" aria-hidden="true" viewBox="0 0 69 14" fill="currentColor">
   <path d="M1 12V9h3v3zm5 0V7h3v5zm5 0V4h3v8zm5 0V1h3v11z"/>
   <path fill="none" stroke="currentColor" stroke-width="2.2" d="M24 5Q32-2 40 5M27 8q5-4 10 0m-7 3q2-2 4 0"/>
   <rect x="45" y="2" width="21" height="10" rx="3" fill="none" stroke="currentColor" opacity=".72"/>
   <rect x="47" y="4" width="17" height="6" rx="1.4"/><path d="M68 5v4q2-2 0-4"/>
  </svg><button data-desk>Desk <span>⌄</span></button></header>
 <button class="touch-handle" aria-label="Home"></button></div>
 <div class="touch-home">
  <div class="touch-page">
   <div class="touch-owner"><div class="pad-dial" aria-hidden="true"><i></i><b></b></div><div><small></small><span></span></div></div>
   <button class="touch-work" data-launch="work"><span class="work-title"><small>Keith Goh</small>Selected Work <svg aria-hidden="true" viewBox="0 0 16 16"><path d="M3 13 13 3M4 3h9v9" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></span>
    <span class="touch-covers">${[casebook.captures[1].image,casebook.demos.hang.image,casebook.demos.map.image,'./desktop-assets/desk-room.jpg'].map(src=>`<img src="${src}" alt="">`).join('')}</span>
   </button>
   <nav aria-label="Apps">${icons.map(icon).slice(0,4).join('')}</nav>
   <nav class="phone-projects" aria-label="Projects">${projects.map(icon).join('')}</nav>
   <div class="phone-widgets">
    <button class="day-widget" aria-haspopup="dialog"><small></small><strong></strong><span></span></button>
    <button class="sky-widget" aria-haspopup="dialog"><small>Desk weather</small><strong></strong><span></span></button>
   </div>
   <button class="phone-search" aria-haspopup="dialog"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>Search</button>
   <nav aria-label="Dock">${icons.map(icon).slice(4).join('')}</nav>
  </div>
 </div>
 <dialog class="phone-switcher" aria-label="App Switcher">
  <div class="switch-track"></div>
  <button class="switch-home">Home</button>
 </dialog>
 <div class="pad-divider" role="separator" tabindex="0" aria-label="Resize Split View" aria-orientation="vertical" aria-valuenow="50"></div>
 <dialog class="pad-picker" aria-label="Multitasking"><form method="dialog">
  <strong>Split View</strong><button>Cancel</button></form><section></section></dialog>
 <dialog aria-label="Search apps and projects" class="phone-finder">
  <form method="dialog"><input aria-label="Search apps and projects" type="search" placeholder="Search" enterkeyhint="go" autofocus autocomplete="off"><button>Cancel</button></form>
  <div></div>
 </dialog>`;
 frame.append(shell);
 deskCalendar.bind(shell.querySelector('time'));
 deskCalendar.bind(shell.querySelector('.touch-owner'));
 const home=shell.querySelector('.touch-home'),back=shell.querySelector('[data-home-button]');
 const body=document.body;
 let source,drag;
 const finder=shell.querySelector('.phone-finder'),query=finder.querySelector('input'),results=finder.querySelector('div');
 const work=home.querySelector('.touch-work');
 const picker=shell.querySelector('.pad-picker');
 const splitButton=shell.querySelector('.pad-multi');
 const divider=shell.querySelector('.pad-divider');
 function resizePair(percent){
  const limit=Math.max(25,31000/innerWidth);
  const value=Math.max(limit,Math.min(100-limit,percent));
  frame.style.setProperty('--pad-split',value+'%');
  divider.setAttribute('aria-valuenow',Math.round(value));
 }
 divider.onpointerdown=e=>{
  if(e.isPrimary)divider.setPointerCapture(e.pointerId);
 };
 divider.onpointermove=e=>{
  if(divider.hasPointerCapture(e.pointerId))resizePair(100*e.clientX/innerWidth);
 };
 divider.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();
  resizePair(Number(divider.getAttribute('aria-valuenow'))+(e.key==='ArrowLeft'?-5:5));
 };
 const paired=()=>desktop.hasAttribute('data-split');
 function unpair(){
  if(!paired())return;
  desktop.removeAttribute('data-split');
  desktop.querySelectorAll('[data-tile]').forEach(win=>delete win.dataset.tile);
  syncWindows();
 }
 function layoutPair(){
  if(paired())resizePair(Number(divider.getAttribute('aria-valuenow')));
  if(innerWidth<640||body.dataset.device!=='tablet'){
   if(picker.open)picker.close();
   unpair();
  }
 }
 window.addEventListener('resize',layoutPair,{signal});
 splitButton.onclick=()=>{
  const first=desktop.querySelector('.file-window.front');
  if(!first)return;
  const list=picker.querySelector('section');
  list.replaceChildren();
  function option(label,run,art){
   const b=document.createElement('button');
   b.textContent=label;
   if(art)b.prepend(art.cloneNode(true));
   b.onclick=()=>{picker.close();run()};
   list.append(b);
  }
  if(paired()){
   const left=desktop.querySelector('[data-tile=left]'),right=desktop.querySelector('[data-tile=right]');
   option('Swap sides',()=>{left.dataset.tile='right';right.dataset.tile='left'});
   option('Equal widths',()=>resizePair(50));
   option('Wider left',()=>resizePair(62));
   option('Wider right',()=>resizePair(38));
   for(const win of [left,right])option('Keep '+win.dataset.tile+' only',()=>{
    raise(win);unpair();win.focus({preventScroll:true});
   });
  }else{
   for(const [label,id,tile,page] of [
    ['Notes',4,1],['Selected Work',0,'work','showcase'],['Files',0,4,'gallery'],
    ['Settings',12,7],['About',1,0],['Terminal',8,3]
   ]){
    if(first.state.index===id)continue;
    option(label,()=>{
     if(page)portfolio(page);else openFile(id);
     const second=desktop.querySelector('.file-window.front');
     if(!second||first===second)return;
     second.getAnimations().forEach(fx=>fx.cancel());
     first.dataset.tile='left';second.dataset.tile='right';
     desktop.dataset.split='';resizePair(50);
     syncWindows();
    },home.querySelector('[data-launch="'+tile+'"] '+(page==='showcase'?'img':'svg')));
   }
  }
  picker.showModal();
 };
 const dock=home.querySelector('nav:last-child');
 function remember(button){
  if(phone()||button===work||Number(button.dataset.launch)>=4)return;
  const key=button.dataset.recent??(button.dataset.shortcut!=null?'project-'+button.dataset.shortcut:button.dataset.launch);
  let recent=dock.querySelector('[data-recent="'+key+'"]');
  if(!recent){
   recent=document.createElement('button');
   recent.dataset.recent=key;
   recent.setAttribute('aria-label',button.getAttribute('aria-label'));
   recent.append(button.querySelector('svg').cloneNode(true));
   recent.onclick=()=>launch(recent,true,projects[button.dataset.shortcut]?.[5]);
  }
  dock.append(recent);
  const items=dock.querySelectorAll('[data-recent]');
  if(items.length>2)items[0].remove();
 }
 function search(){
  const matches=[];
  function add(name,target,project){
   if(!name.toLowerCase().includes(query.value.trim().toLowerCase()))return;
   const row=document.createElement('button');
   const label=document.createElement('span');
   label.textContent=name;
   row.append(label);
   if(project!=null){
    const type=document.createElement('small');
    type.textContent='Project';
    row.append(type);
   }
   row.prepend((target.querySelector('img')||target.querySelector('svg')).cloneNode(true));
   row.onclick=()=>{
    finder.close();
    if(target===calendarIcon){deskCalendar.open();return}
    launch(target.offsetWidth?target:work,true,project);
   };
   matches.push(row);
  }
  const calendarIcon=document.createElement('span');
  calendarIcon.innerHTML='<svg viewBox="0 0 32 32" style="background:white"><path fill="#ff514d" d="M0 0h32v8H0z"/><text x="16" y="27" font-size="18" text-anchor="middle">'+new Date().getDate()+'</text></svg>';
  add('Selected Work',work);
  icons.forEach(([name],i)=>add(name,home.querySelector('[data-launch="'+i+'"]')));
  projects.forEach(([, , , ,id,tab],i)=>add(casebook.profiles.find(p=>p.id===id).title,home.querySelector('[data-shortcut="'+i+'"]'),tab));
  add('Calendar',calendarIcon);
  results.replaceChildren(...matches);
  if(!matches.length)results.textContent='No results';
  results.scrollTop=0;
 }
 query.oninput=search;
 query.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();results.querySelector('button')?.click()}};
 function fitSearch(){
  if(finder.open)finder.style.setProperty('--visible-height',(window.visualViewport?.height||innerHeight)+'px');
 }
 window.visualViewport?.addEventListener('resize',fitSearch,{signal});
 home.querySelector('.phone-search').onclick=()=>{
  query.value='';search();finder.showModal();fitSearch();query.focus();
 };
 const phone=()=>body.dataset.device==='phone';
 const quick=phoneControls(shell,signal,still);
 const day=home.querySelector('.day-widget'),sky=home.querySelector('.sky-widget');
 day.onclick=deskCalendar.open;
 sky.onclick=()=>shell.querySelector('.quick-trigger').click();
 function updateSky(){
  const mode=document.documentElement.dataset.weather;
  const [name,temp,,,,path]=conditions[mode];
  sky.dataset.skyMode=mode;
  sky.querySelector('strong').textContent=temp+'°';
  sky.querySelector('span').innerHTML=weatherIcon(path)+name;
 }
 updateSky();
 window.addEventListener('desk-weather',updateSky,{signal});
 const recentApps=[];
 let gesture;
 home.addEventListener('touchstart',e=>{
  gesture=e.touches.length===1&&home.scrollTop===0?e.touches[0]:null;
 },{passive:true});
 home.addEventListener('touchend',e=>{
  if(!gesture||e.touches.length)return;
  const end=e.changedTouches[0];
  if(end.clientY-gesture.clientY>68&&Math.abs(end.clientX-gesture.clientX)<48)
   home.querySelector('.phone-search').click();
  gesture=null;
 },{passive:true});
 function clock(now,time){
  shell.querySelector('time').textContent=time;
  day.querySelector('small').textContent=now.toLocaleDateString([],{weekday:'long'});
  day.querySelector('strong').textContent=now.getDate();
  day.querySelector('span').textContent=now.toLocaleDateString([],{month:'long'});
  const widget=shell.querySelector('.touch-owner');
  widget.querySelector('small').textContent=now.toLocaleDateString([],{weekday:'long'});
  widget.querySelector('span').textContent=now.toLocaleDateString([],{day:'numeric',month:'short'});
  widget.style.setProperty('--hour',(now.getHours()*30+now.getMinutes()/2)+'deg');
  widget.style.setProperty('--minute',now.getMinutes()*6+'deg');
 }
 function sync(){
  const held=!!body.dataset.device&&body.classList.contains('expanded');
  if(switcher.open&&(!held||!phone()))leaveSwitcher();
  if(!held){clearTimeout(holdTimer);drag=null;if(motion.length||slide)finishMotion()}
  if(finder.open&&!held)finder.close();
  if(quick.open&&(!phone()||!held))quick.close();
  layoutPair();
  if(!held||!source){
   if(picker.open)picker.close();
   unpair();
  }
  // Lay out the phone launcher once while it is offstage. Waiting for
  // pickup to remove display:none forces text and icon layout at handoff.
  shell.hidden=!held&&!phone();
  shell.inert=!held;
  const app=held&&!!source;
  shell.querySelector('.touch-handle').setAttribute('aria-label',phone()?'App Switcher':'Home');
  home.inert=app;back.hidden=!app;
  body.classList.toggle('touch-app',app);
  desktop.inert=!!body.dataset.device&&(!app||switcher.open);
  gameStates();
 }
 // The app and its controls travel together above a stationary wallpaper.
 // Keep the same app mounted until the last frame, even on a quick reversal.
 const controls=shell.querySelector('.touch-controls');
 let motion=[],closing=false;
 let slide;
 function clearMotion(){
  clearSlide();
  for(const fx of motion){fx.onfinish=null;fx.cancel()}
  // A viewport change can finish a paused gesture before pointercancel.
  // Only pointerup is allowed to commit the swipe.
  if(drag?.tracking||drag?.horizontal){closing=false;drag=null}
  motion=[];shell.classList.remove('in-flight');
 }
 function finishMotion(){
  clearMotion();
  if(!closing)return;
  closing=false;
  const target=source;source=null;sync();
  if(target)remember(target);
  // Blur from the newly inert app may be deferred until after this frame.
  const active=document.activeElement;
  if(target&&!shell.inert&&(active===body||desktop.contains(active)||controls.contains(active)))
   target.focus({preventScroll:true});
 }
 function appMotion(target,exit){
  if(exit&&motion.length){
   closing=true;
   for(const fx of motion)fx.reverse();
   return;
  }
  closing=exit;
  if(!target.offsetWidth)target=work;
  const r=(target===work?work:target.querySelector('svg')||target).getBoundingClientRect();
  const x=r.x+r.width/2-innerWidth/2,y=r.y+r.height/2-innerHeight/2;
  // Keep the opening and return silhouettes anchored to the actual icon.
  const size=Math.max(.08,Math.min(.55,r.width/innerWidth,r.height/innerHeight));
  const timing={duration:exit?330:410,easing:exit?'cubic-bezier(.36,0,.62,.72)':'cubic-bezier(.22,.78,.22,1)',direction:exit?'reverse':'normal',fill:'both'};
  const frames=[
   {transform:'translate3d('+x+'px,'+y+'px,0) scale('+size+')',opacity:0,borderRadius:'48px'},
   {opacity:1,offset:.36},
   {borderRadius:'32px',offset:.8},
   {transform:'translate3d(0,0,0) scale(1)',opacity:1,borderRadius:'0'}
  ];
  shell.classList.add('in-flight');
  motion=[desktop,controls].map(el=>el.animate(frames,timing));
  motion.push(home.animate([{transform:'scale(1)'},{transform:'scale(1.075)'}],timing));
  motion[0].onfinish=finishMotion;
 }
 function toHome(){
  if(!source||closing)return;
  if(slide)clearMotion();
  if(!still()){appMotion(source,true);return}
  closing=true;finishMotion();

 }
 window.addEventListener('resize',finishMotion,{signal});
 function recordApp(win,button){
  const index=recentApps.findIndex(entry=>entry.win===win);
  if(index>=0)recentApps.splice(index,1);
  recentApps.unshift({win,button});
  for(let i=recentApps.length-1;i>=0;i--)if(!recentApps[i].win.isConnected)recentApps.splice(i,1);
 }
 // Preview both live windows without changing focus or recency until release.
 function clearSlide(){
  if(!slide)return;
  for(const fx of slide.effects){fx.onfinish=null;fx.cancel()}
  delete slide.next.win.dataset.switchAway;
  delete slide.current.dataset.switchAway;
  slide=null;
 }
 function beginSlide(){
  const next=recentApps.find(({win})=>win.isConnected&&!win.hidden&&!win.closing&&!win.matches('.front'));
  const current=desktop.querySelector('.file-window.front');
  if(!next||!current)return;
  const effects=[];
  if(!still()){
   next.win.dataset.switchAway='';
   for(const win of [current,next.win]){
    const fx=win.animate([],{duration:1,fill:'both'});
    fx.pause();fx.currentTime=0;effects.push(fx);
   }
  }
  slide={current,next,effects,span:innerWidth+12};
 }
 function slideFrame(x){
  return {transform:`translate3d(${x}px,0,0)`,borderRadius:Math.min(26,Math.abs(x)*.45)+'px'};
 }
 function moveSlide(dx,time){
  if(!slide)return;
  const {span,effects}=slide;
  const dt=time-drag.time;
  if(dt>0)drag.speed=(dx-drag.last)/dt;
  drag.time=time;drag.last=dx;
  slide.side=Math.sign(dx)||slide.side||1;
  slide.frames=[slideFrame(dx),slideFrame(dx-slide.side*span)];
  effects.forEach((fx,i)=>fx.effect.setKeyframes([slide.frames[i],slide.frames[i]]));
 }
 function settleSlide(gesture,e){
  if(!slide)return;
  const {next,current,side,span,effects,frames}=slide;
  const distance=Math.abs(gesture.last);
  const speed=e.timeStamp-gesture.time<90?gesture.speed*side:0;
  const commit=e.type==='pointerup'&&distance>24&&speed>-.45&&
   (distance>=Math.min(120,innerWidth*.29)||speed>.55);
  if(commit){
   if(effects.length)current.dataset.switchAway='';
   delete next.win.dataset.switchAway;
   openFile(next.win.state.index);
   source=next.button;recordApp(next.win,source);
  }
  if(!effects.length){clearSlide();return}
  const remaining=commit?span-distance:distance;
  const duration=Math.min(295,135+remaining*.46)/(1+Math.min(.35,Math.abs(speed)*.12));
  const end=commit?[side*span,0]:[0,-side*span];
  effects.forEach((fx,i)=>{
   fx.effect.setKeyframes([frames[i],slideFrame(end[i])]);
   fx.effect.updateTiming({duration,easing:'cubic-bezier(.22,.76,.26,1)'});
   fx.currentTime=0;fx.play();
  });
  effects[0].onfinish=clearSlide;
 }
 function launch(button,fromSearch=false,project){
  const key=project!=null?'work':button.dataset.launch??button.dataset.recent;
  const action=key==='work'?key:icons[Number(key)][4];
  if(action==='outside'){document.querySelector('#outside').click();return}
  if(action==='studio'){studio();return}
  // Keep Finder offstage while switching its shared project/files window.
  // A second launch can arrive before the previous animation finishes.
  clearMotion();closing=false;drag=null;
  if(source){source=null;sync()}
  // Files and Selected Work share Finder. Resume only a mounted project,
  // and always let an explicit search result choose its own destination.
  if(action==='work'&&!fromSearch&&desktop.querySelector('.viewer .project-content'))openFile(0);
  else if(action==='work')portfolio('showcase');
  else if(action==='files')portfolio('gallery');
  else if(action==='settings'){
   openSettings();
   if(phone())desktop.querySelector('.front.settings-window .paper')?.classList.add('pref-list');
  }
  else openFile(action);
  if(project!=null)desktop.querySelector('.front .work-index [data-project="'+project+'"]')?.click();
  const win=desktop.querySelector('.front');
  if(!win)return;
  win.getAnimations().forEach(a=>a.cancel());
  if(phone())recordApp(win,button);
  source=button;sync();
  if(win.terminal)win.terminal.focus();else win.focus({preventScroll:true});
  if(!still())appMotion(button,false);
 }
 home.onclick=e=>{
  const shortcut=e.target.closest('[data-shortcut]');
  if(shortcut)return launch(shortcut,true,projects[shortcut.dataset.shortcut][5]);
  const target=e.target.closest('[data-launch]');
  if(target)launch(target);
 };
 shell.querySelector('[data-desk]').onclick=putDown;
 back.onclick=toHome;
 // Keep real windows mounted, including the text selection, project and scroll state.
 // A transparent modal supplies the scroll rail and shields the previews from taps.
 const switcher=shell.querySelector('.phone-switcher'),track=switcher.querySelector('.switch-track');
 let cards=[],holdTimer;
 // Native scrolling owns inertia and snapping. Only the contents of each
 // slot move, so the stack never changes its own scroll geometry.
 function positionCards(){
  if(!cards.length)return;
  const width=innerWidth,height=innerHeight,step=cards[0].slot.getBoundingClientRect().width;
  if(!step)return;
  const page=track.scrollLeft/step,base=step/width;
  cards.forEach(({win,button,slot,exit,lift=0},i)=>{
   if(exit)return;
   const distance=i-page;
   const depth=Math.max(0,distance);
   const scale=base*(1-.15*(1-Math.exp(-depth*.6)));
   const offset=distance<0?distance*(step+10):width*.195*(1-Math.exp(-depth*.96));
   const x=width*(1-scale)/2+offset,y=height*(1-scale)/2+lift;
   const layer=cards.length-i;
   slot.style.zIndex=layer;
   win.style.setProperty('--card-layer',layer);
   win.style.setProperty('--card-transform',`translate3d(${x}px,${y}px,0) scale(${scale})`);
   button.style.transform=`translate3d(${offset-distance*step}px,${lift}px,0) scale(${scale/base})`;
   button.firstChild.style.opacity=Math.max(0,1-Math.abs(distance)*1.75);
  });
 }
 track.onscroll=positionCards;
 function clearCard(win){
  win.removeAttribute('data-preview-card');
  win.style.removeProperty('--card-transform');
  win.style.removeProperty('--card-layer');
 }
 function leaveSwitcher(){
  clearTimeout(holdTimer);
  if(!switcher.open)return;
  switcher.close();
  body.classList.remove('switching-apps');
  for(const {win,exit} of cards){
   exit?.cancel();
   clearCard(win);
  }
  cards=[];track.replaceChildren();
 }
 function switchHome(){
  leaveSwitcher();source=null;sync();
  work.focus({preventScroll:true});
 }
 switcher.querySelector('.switch-home').onclick=switchHome;
 switcher.oncancel=e=>{e.preventDefault();switchHome()};
 track.onclick=e=>{if(e.target===track)switchHome()};
 function resumeCard(card){
  const {win,button,origin}=card,r=button.getBoundingClientRect();
  leaveSwitcher();source=origin;sync();
  openFile(win.state.index);
  win.getAnimations().forEach(a=>a.cancel());
  recordApp(win,origin);
  if(!still())win.animate([{transformOrigin:'top left',transform:`translate(${r.x}px,${r.y-win.offsetTop}px) scale(${r.width/innerWidth})`,borderRadius:'32px'},
   {transformOrigin:'top left',transform:'none',borderRadius:'0'}],{duration:270,easing:'cubic-bezier(.22,.78,.22,1)'});
 }
 function dismissCard(card){
  const {win,button}=card;
  const index=cards.indexOf(card);
  if(index<0)return;
  const before=still()?null:cards.map(c=>c.win.style.getPropertyValue('--card-transform'));
  before?.splice(index,1);
  cards.splice(index,1);
  card.slot.remove();clearCard(win);
  hideWindow(win);
  if(!cards.length){switchHome();return}
  const next=cards[Math.min(index,cards.length-1)].button;
  next.parentElement.scrollIntoView({inline:'center',block:'nearest'});
  next.focus({preventScroll:true});positionCards();
  before?.forEach((transform,i)=>{
   const target=cards[i].win;
   const end=target.style.getPropertyValue('--card-transform');
   if(transform!==end)target.animate([{transform},{transform:end}],{duration:210,easing:'ease-out'});
  });
 }
 function makeCard(win){
  const id=win.state.index;
  const tile=({0:4,1:0,4:1,5:2,6:2,7:2,8:3,12:7})[id]??4;
  const origin=recentApps.find(entry=>entry.win===win)?.button||home.querySelector('[data-launch="'+tile+'"]');
  const name=({0:win.matches('.viewer')?'Selected Work':'Files',4:'Notes',12:'Settings'})[id]||items[id][0];
  const button=document.createElement('button');
  button.className='switch-card';button.dataset.window=id;
  button.setAttribute('aria-label','Open '+name);
  const caption=document.createElement('span');
  caption.append(home.querySelector('[data-launch="'+tile+'"] svg').cloneNode(true),name);
  button.append(caption);
  const slot=document.createElement('div');
  slot.className='switch-slot';slot.append(button);
  const card={win,button,origin,slot};
  button.setAttribute('aria-keyshortcuts','Delete Backspace');
  win.dataset.previewCard='';
  win.getAnimations().forEach(a=>a.cancel());
  let start,vertical=false;
  button.onpointerdown=e=>{
   if(!e.isPrimary)return;
   start=e.clientY;vertical=false;button.setPointerCapture(e.pointerId);
  };
  button.onpointermove=e=>{
   if(start==null)return;
   const dy=Math.min(0,e.clientY-start);
   if(dy<-10)vertical=true;
   if(vertical){card.lift=dy;positionCards()}
  };
  button.onpointerup=button.onpointercancel=e=>{
   if(start==null)return;
   const remove=e.type==='pointerup'&&start-e.clientY>Math.min(94,innerHeight*.15);
   start=null;
   if(remove){
    if(still()){dismissCard(card);return}
    const timing={duration:160,easing:'ease-in',fill:'forwards'};
    button.animate([{translate:'0 0'},{translate:'0 -100dvh'}],timing).onfinish=()=>{
     if(switcher.open)dismissCard(card);
    };
    card.exit=win.animate([{translate:'0 0'},{translate:'0 -100dvh'}],timing);
    return;
   }
   card.lift=0;positionCards();
  };
  button.onclick=e=>{if(!vertical||!e.detail)resumeCard(card)};
  button.onkeydown=e=>{
   if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();dismissCard(card)}
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault();
    const next=cards[cards.indexOf(card)+(e.key==='ArrowRight'?1:-1)];
    next?.button.focus({preventScroll:true});next?.slot.scrollIntoView({inline:'center',block:'nearest',behavior:still()?'instant':'smooth'});
   }
  };
  return card;
 }
 function showSwitcher(){
  if(!phone()||shell.inert||switcher.open||document.querySelector('dialog[open]'))return;
  const open=[...desktop.querySelectorAll('.file-window[data-launched]')].filter(win=>!win.hidden&&!win.closing);
  if(!open.length){
   closing=false;clearMotion();drag=null;ignoreTap=true;
   return;
  }
  // Measure before switching layout so the same window can settle into its card.
  const lifted=drag?.pose?desktop.querySelector('.front'):null;
  const before=lifted?.getBoundingClientRect();
  clearMotion();closing=false;drag=null;ignoreTap=true;
  open.sort((a,b)=>Number(b.style.zIndex)-Number(a.style.zIndex));
  cards=open.map(makeCard);
  track.replaceChildren(...cards.map(card=>card.slot));
  body.classList.add('switching-apps');
  switcher.showModal();desktop.inert=true;gameStates();
  track.scrollLeft=0;positionCards();
  if(!still()){
   for(const {win,button} of cards){
    const timing={duration:310,easing:'cubic-bezier(.2,.85,.26,1)'};
    if(win===lifted){
     const from=`translate3d(${before.left}px,${before.top}px,0) scale(${before.width/innerWidth},${before.height/innerHeight})`;
     win.animate([{transform:from},{transform:win.style.getPropertyValue('--card-transform')}],timing);
    }else win.animate([{translate:'12vw 0',opacity:0},{translate:'0 0',opacity:1}],timing);
    button.animate([{opacity:0},{opacity:1}],timing);
   }
  }
 }
 window.addEventListener('resize',()=>{
  clearTimeout(holdTimer);
  if(switcher.open)positionCards();
 },{signal});
 const handle=shell.querySelector('.touch-handle');
 // Scrub the same return animation used by Home, so release and
 // cancellation both continue from the frame under the finger.
 let ignoreTap=false;
 handle.onclick=e=>{
  if(ignoreTap&&e.detail)return;
  if(!source||(!e.detail&&phone()))showSwitcher();else toHome();
 };
 handle.onpointerdown=e=>{
  if(!e.isPrimary||closing||(!source&&!phone()))return;
  clearSlide();ignoreTap=false;
  drag={time:e.timeStamp,last:0,speed:0,id:e.pointerId,x:e.clientX,y:e.clientY,tracking:false};
  handle.setPointerCapture(e.pointerId);
 };
 handle.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return;
  const dx=Math.abs(e.clientX-drag.x);
  if(phone()&&!drag.tracking&&!drag.horizontal&&dx>8&&dx>Math.abs(drag.y-e.clientY)*1.2){
   if(source){clearMotion();beginSlide()}
   drag.horizontal=true;ignoreTap=true;
  }
  if(drag.horizontal)moveSlide(e.clientX-drag.x,e.timeStamp);
  const dy=Math.max(0,drag.y-e.clientY);
  if(phone()){
   if(drag.horizontal||dy<Math.min(62,innerHeight*.1)){
    clearTimeout(holdTimer);drag.pauseY=null;
   }else if(drag.pauseY==null||Math.abs(e.clientY-drag.pauseY)>10){
    drag.pauseY=e.clientY;
    clearTimeout(holdTimer);
    holdTimer=setTimeout(showSwitcher,260);
   }
  }
  if(drag.horizontal||still()||!source)return;
  if(!drag.tracking){
   if(dy<5||motion.length||(phone()&&dx>dy))return;
   appMotion(source,true);
   for(const fx of motion)fx.pause();
   drag.tracking=true;ignoreTap=true;
  }
  if(phone()){
   // Pin the grabbed point to the finger. Shrink around it instead of
   // scrubbing the launch animation towards an unrelated Home icon.
   const scale=Math.max(.58,1-dy/(innerHeight*.86));
   const x=e.clientX-drag.x+(drag.x-innerWidth/2)*(1-scale);
   const y=-dy+(drag.y-innerHeight/2)*(1-scale);
   const radius=Math.min(42,dy*.48);
   drag.pose={transform:`translate3d(${x}px,${y}px,0) scale(${scale})`,borderRadius:radius+'px',opacity:1};
   drag.wall={transform:'scale('+(1+.075*Math.max(0,1-dy/180))+')'};
   motion.forEach((fx,i)=>{
    if(!drag.ends)drag.ends=[];
    if(!drag.ends[i]){
     const frames=fx.effect.getKeyframes();
     drag.ends[i]=[frames[0],frames.at(-1)].map(({transform,opacity,borderRadius})=>
      i===2?{transform}:{transform,opacity,borderRadius});
    }
    const frame=i===2?drag.wall:drag.pose;
    fx.effect.setKeyframes([frame,frame]);
   });
   return;
  }
  const progress=Math.min(.83,dy/(innerHeight*.75));
  for(const fx of motion)fx.currentTime=progress*fx.effect.getTiming().duration;
 };
 function release(e){
  if(drag?.id!==e.pointerId)return;
  clearTimeout(holdTimer);
  const gesture=drag;drag=null;
  const {y,tracking,horizontal,pose,wall,ends}=gesture;
  if(!source){ignoreTap=Math.abs(y-e.clientY)>5;return}
  if(horizontal){
   ignoreTap=true;
   settleSlide(gesture,e);
   return;
  }
  const threshold=Math.min(56,innerHeight*.055);
  const commit=e.type==='pointerup'&&y-e.clientY>threshold;
  if(!tracking){
   if(Math.abs(y-e.clientY)>5)ignoreTap=true;
   if(commit)toHome();
   return;
  }
  closing=commit;
  if(pose){
   motion.forEach((fx,i)=>{
    fx.effect.setKeyframes([i===2?wall:pose,ends[i][commit?0:1]]);
    fx.effect.updateTiming({direction:'normal',duration:commit?285:245,easing:'cubic-bezier(.2,.78,.24,1)'});
    fx.currentTime=0;fx.play();
   });
   return;
  }
  if(!commit&&motion[0].currentTime===0){finishMotion();return}
  for(const fx of motion){
   if(!commit)fx.playbackRate=-1;
   fx.play();
  }
 }
 handle.onpointerup=handle.onpointercancel=handle.onlostpointercapture=release;
 document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||shell.inert||e.defaultPrevented||document.querySelector('dialog[open],:popover-open'))return;
  // Spotlight owns Escape while its search panel has focus.
  if(e.target.closest?.('.spotlight'))return;
  e.preventDefault();e.stopPropagation();
  if(source)toHome();else putDown();
 },{capture:true,signal});
 signal.addEventListener('abort',()=>{leaveSwitcher();clearMotion();shell.remove();body.classList.remove('touch-app')});
 return {sync,clock,focus(){(source?back:home.querySelector('button')).focus({preventScroll:true})}};
}

// Phone-only quick controls. Brightness affects the simulated display only.
function phoneControls(shell,signal,still){
 const panel=document.createElement('dialog');
 panel.className='quick-panel';
 panel.setAttribute('aria-label','Control Center');
 const glyph=path=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>';
 const sun=glyph('M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4');
 const speaker=glyph('M3 9h4l5-4v14l-5-4H3ZM16 9q3 3 0 6m3-9q6 6 0 12');
 panel.innerHTML=`
 <form method="dialog"><strong>Control Center</strong><button aria-label="Close Control Center">×</button></form>
 <div class="quick-grid">
  <button data-sound>${speaker}<span>Sound</span></button>
  <button data-motion>${glyph('M15 3a9 9 0 1 0 6 12A10 10 0 0 1 15 3Z')}<span>Reduce Motion</span></button>
  <label class="quick-bright">${sun}<input aria-label="Phone brightness" type="range" min="0" max="100" value="100"></label>
  <label class="quick-volume">${speaker}<input aria-label="Keyboard volume" type="range" min="0" max="100"></label>
  <section><strong>Desk weather</strong><div>${Object.entries(conditions).map(([id,[label,,,,,path]])=>`<button data-sky="${id}">${glyph(path)}${label}</button>`).join('')}</div></section>
  <section><strong>Wallpaper</strong><div>${['Tidal Glass','Dusk Folds','Night Train'].map((name,i)=>`<button data-art="${i}"><i></i>${name}</button>`).join('')}</div></section>
 </div>
 <button data-calendar>${glyph('M4 5h16v16H4ZM4 10h16M8 3v4m8-4v4')}Calendar & Notifications</button>
 <button class="quick-home" aria-label="Dismiss Control Center"></button>`;
 shell.append(panel);
 const get=s=>panel.querySelector(s),sound=get('[data-sound]'),motion=get('[data-motion]');
 const [brightness,volume]=panel.querySelectorAll('input');
 const arts=['tidal-glass.svg','dusk-folds.svg','midnight-viaduct.webp'];
 function wallpaper(index){
  document.body.style.setProperty('--phone-art','url("./desktop-assets/'+arts[index]+'")');
  for(const b of panel.querySelectorAll('[data-art]'))b.setAttribute('aria-pressed',String(+b.dataset.art===index));
 }
 for(const b of panel.querySelectorAll('[data-art]')){
  b.querySelector('i').style.backgroundImage='url("./desktop-assets/'+arts[b.dataset.art]+'")';
  b.onclick=()=>{
   wallpaper(+b.dataset.art);
   try{localStorage.setItem('desk01.phone.art',b.dataset.art)}catch{}
  };
 }
 try{wallpaper(Math.max(0,['0','1','2'].indexOf(localStorage.getItem('desk01.phone.art'))))}catch{wallpaper(0)}
 function update(){
  sound.setAttribute('aria-pressed',document.querySelector('#sound').getAttribute('aria-pressed'));
  motion.setAttribute('aria-pressed',String(deskSettings.prefs.motion));
  volume.value=deskSettings.prefs.volume;
  for(const input of [brightness,volume])input.parentElement.style.setProperty('--level',input.value+'%');
  for(const b of panel.querySelectorAll('[data-sky]'))b.setAttribute('aria-pressed',String(document.documentElement.dataset.weather===b.dataset.sky));
 }
 sound.onclick=()=>{soundToggle();update()};
 motion.onclick=()=>{deskSettings.quickAdjust(+volume.value,!deskSettings.prefs.motion);update()};
 volume.oninput=()=>{deskSettings.quickAdjust(+volume.value,deskSettings.prefs.motion);update()};
 brightness.oninput=()=>{
  document.body.style.setProperty('--phone-dim',.7*(1-brightness.value/100));
  brightness.parentElement.style.setProperty('--level',brightness.value+'%');
 };
 for(const b of panel.querySelectorAll('[data-sky]'))b.onclick=()=>{selectWeather(b.dataset.sky);update()};
 get('[data-calendar]').onclick=()=>{panel.close();deskCalendar.open()};
 const bar=get('.quick-home');
 let down;
 bar.onclick=()=>panel.close();
 bar.onpointerdown=e=>{down=e.clientY;bar.setPointerCapture(e.pointerId)};
 bar.onpointerup=e=>{if(down-e.clientY>30)panel.close()};
 panel.addEventListener('click',e=>{
  if(e.target!==panel)return;
  const r=panel.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close();
 });
 const trigger=shell.querySelector('.quick-trigger');
 trigger.onclick=()=>{
  if(panel.open)return;
  update();panel.showModal();panel.scrollTop=0;
  if(!still())panel.animate([{opacity:0,transform:'translateY(-32px) scale(.97)'},{opacity:1,transform:'none'}],{duration:230,easing:'ease-out'});
 };
 let start;
 const header=shell.querySelector('header');
 header.addEventListener('touchstart',e=>{
  start=document.body.dataset.device==='phone'&&e.touches.length===1?e.touches[0]:null;
 },{passive:true,signal});
 header.addEventListener('touchend',e=>{
  if(!start)return;
  const end=e.changedTouches[0],from=start;start=null;
  if(end.clientY-from.clientY<52||Math.abs(end.clientX-from.clientX)>60)return;
  if(from.clientX>innerWidth*.65)trigger.click();
  else deskCalendar.open();
 },{passive:true,signal});

 return panel;
}
