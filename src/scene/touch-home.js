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
  <svg class="phone-status" aria-hidden="true" viewBox="0 0 69 14" fill="currentColor">
   <path d="M1 12V9h3v3zm5 0V7h3v5zm5 0V4h3v8zm5 0V1h3v11z"/>
   <path fill="none" stroke="currentColor" stroke-width="2.2" d="M24 5Q32-2 40 5M27 8q5-4 10 0m-7 3q2-2 4 0"/>
   <rect x="45" y="2" width="21" height="10" rx="3" fill="none" stroke="currentColor" opacity=".72"/>
   <rect x="47" y="4" width="17" height="6" rx="1.4"/><path d="M68 5v4q2-2 0-4"/>
  </svg><button data-desk>Desk <span>⌄</span></button></header>
 <button class="touch-handle" aria-label="Home"></button></div>
 <div class="touch-home">
  <div class="touch-page">
   <div class="touch-owner"><span></span><strong>Keith Goh</strong></div>
   <button class="touch-work" data-launch="work"><span class="work-title"><small>Keith Goh</small>Selected Work <svg aria-hidden="true" viewBox="0 0 16 16"><path d="M3 13 13 3M4 3h9v9" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></span>
    <span class="touch-covers">${[casebook.captures[1].image,casebook.demos.hang.image,casebook.demos.map.image,'./desktop-assets/desk-room.jpg'].map(src=>`<img src="${src}" alt="">`).join('')}</span>
   </button>
   <nav aria-label="Apps">${icons.map(icon).slice(0,4).join('')}</nav>
   <nav class="phone-projects" aria-label="Projects">${projects.map(icon).join('')}</nav>
   <button class="phone-search" aria-haspopup="dialog"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>Search</button>
   <nav aria-label="Dock">${icons.map(icon).slice(4).join('')}</nav>
  </div>
 </div>
 <dialog aria-label="Search apps and projects" class="phone-finder">
  <form method="dialog"><input aria-label="Search apps and projects" type="search" placeholder="Search" enterkeyhint="go" autofocus autocomplete="off"><button>Cancel</button></form>
  <div></div>
 </dialog>`;
 frame.append(shell);
 const home=shell.querySelector('.touch-home'),back=shell.querySelector('[data-home-button]');
 const body=document.body;
 let source,drag;
 const finder=shell.querySelector('.phone-finder'),query=finder.querySelector('input'),results=finder.querySelector('div');
 const work=home.querySelector('.touch-work');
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
    launch(target.offsetWidth?target:work,true,project);
   };
   matches.push(row);
  }
  add('Selected Work',work);
  icons.forEach(([name],i)=>add(name,home.querySelector('[data-launch="'+i+'"]')));
  projects.forEach(([, , , ,id,tab],i)=>add(casebook.profiles.find(p=>p.id===id).title,home.querySelector('[data-shortcut="'+i+'"]'),tab));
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
 let gesture;
 home.addEventListener('touchstart',e=>{
  gesture=phone()&&e.touches.length===1&&home.scrollTop===0?e.touches[0]:null;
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
  shell.querySelector('.touch-owner span').textContent=now.toLocaleDateString([],{weekday:'long',day:'numeric',month:'long'});
 }
 function sync(){
  const held=!!body.dataset.device&&body.classList.contains('expanded');
  if(!held){drag=null;if(motion.length)finishMotion()}
  if(finder.open&&(!held||!phone()))finder.close();
  // Lay out the phone launcher once while it is offstage. Waiting for
  // pickup to remove display:none forces text and icon layout at handoff.
  shell.hidden=!held&&!phone();
  shell.inert=!held;
  const app=held&&!!source;
  home.inert=app;back.hidden=!app;
  body.classList.toggle('touch-app',app);
  desktop.inert=!!body.dataset.device&&!app;
  gameStates();
 }
 // The app and its controls travel together above a stationary wallpaper.
 // Keep the same app mounted until the last frame, even on a quick reversal.
 const controls=shell.querySelector('.touch-controls');
 let motion=[],closing=false;
 function clearMotion(){
  for(const fx of motion){fx.onfinish=null;fx.cancel()}
  // A viewport change can finish a paused gesture before pointercancel.
  // Only pointerup is allowed to commit the swipe.
  if(drag?.tracking){closing=false;drag=null}
  motion=[];shell.classList.remove('in-flight');
 }
 function finishMotion(){
  clearMotion();
  if(!closing)return;
  closing=false;
  const target=source;source=null;sync();
  // Blur from the newly inert app may be deferred until after this frame.
  const active=document.activeElement;
  if(target&&!shell.inert&&(active===body||desktop.contains(active)||controls.contains(active)))
   target.focus({preventScroll:true});
 }
 function phoneMotion(target,exit){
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
  if(phone()&&!still()){phoneMotion(source,true);return}
  closing=true;finishMotion();
  if(!still())home.animate([{transform:'scale(.94)',opacity:.35},{transform:'none',opacity:1}],{duration:245,easing:'ease-out'});
 }
 window.addEventListener('resize',finishMotion,{signal});
 function launch(button,fromSearch=false,project){
  const key=project!=null?'work':button.dataset.launch;
  const action=key==='work'?key:icons[Number(key)][4];
  if(action==='outside'){document.querySelector('#outside').click();return}
  if(action==='studio'){studio();return}
  const r=button.getBoundingClientRect();
  // Keep Finder offstage while switching its shared project/files window.
  // A second launch can arrive before the previous animation finishes.
  if(phone()){
   clearMotion();closing=false;drag=null;
   if(source){source=null;sync()}
  }else{source=button;sync()}
  // Files and Selected Work share Finder. Resume only a mounted project,
  // and always let an explicit search result choose its own destination.
  if(action==='work'&&phone()&&!fromSearch&&desktop.querySelector('.viewer .project-content'))openFile(0);
  else if(action==='work')portfolio('showcase');
  else if(action==='files')portfolio('gallery');
  else if(action==='settings'){
   openSettings();
   if(phone())desktop.querySelector('.front.settings-window .paper')?.classList.add('pref-list');
  }
  else openFile(action);
  if(project!=null)desktop.querySelector('.front .work-index [data-project="'+project+'"]')?.click();
  const win=desktop.querySelector('.front');
  if(phone()){
   if(!win)return;
   win.getAnimations().forEach(a=>a.cancel());
   source=button;sync();
   if(win.terminal)win.terminal.focus();else win.focus({preventScroll:true});
   if(!still())phoneMotion(button,false);
   return;
  }
  if(win&&!still()){
   win.getAnimations().forEach(a=>a.cancel());
   const x=r.x+r.width/2-innerWidth/2,y=r.y+r.height/2-innerHeight/2;
   win.animate([{transformOrigin:'center',transform:`translate(${x}px,${y}px) scale(.24)`,opacity:.1,borderRadius:'42px'},
    {transformOrigin:'center',transform:'none',opacity:1,borderRadius:'0'}],{duration:340,easing:'cubic-bezier(.2,.8,.18,1)'});
  }
 }
 home.onclick=e=>{
  const shortcut=e.target.closest('[data-shortcut]');
  if(shortcut)return launch(shortcut,true,projects[shortcut.dataset.shortcut][5]);
  const target=e.target.closest('[data-launch]');
  if(target)launch(target);
 };
 shell.querySelector('[data-desk]').onclick=putDown;
 back.onclick=toHome;
 const handle=shell.querySelector('.touch-handle');
 // Scrub the same return animation used by Home, so release and
 // cancellation both continue from the frame under the finger.
 let ignoreTap=false;
 handle.onclick=e=>{if(!ignoreTap||!e.detail)toHome()};
 handle.onpointerdown=e=>{
  if(!e.isPrimary||closing||!source)return;
  ignoreTap=false;
  drag={id:e.pointerId,y:e.clientY,tracking:false};
  handle.setPointerCapture(e.pointerId);
 };
 handle.onpointermove=e=>{
  if(drag?.id!==e.pointerId||!phone()||still())return;
  const dy=Math.max(0,drag.y-e.clientY);
  if(!drag.tracking){
   if(dy<5||motion.length)return;
   phoneMotion(source,true);
   for(const fx of motion)fx.pause();
   drag.tracking=true;ignoreTap=true;
  }
  const progress=Math.min(.83,dy/(innerHeight*.75));
  for(const fx of motion)fx.currentTime=progress*fx.effect.getTiming().duration;
 };
 function release(e){
  if(drag?.id!==e.pointerId)return;
  const {y,tracking}=drag;drag=null;
  const threshold=phone()?Math.min(56,innerHeight*.055):18;
  const commit=e.type==='pointerup'&&y-e.clientY>threshold;
  if(!tracking){
   if(phone()&&Math.abs(y-e.clientY)>5)ignoreTap=true;
   if(commit)toHome();
   return;
  }
  closing=commit;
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
 signal.addEventListener('abort',()=>{clearMotion();shell.remove();body.classList.remove('touch-app')});
 return {sync,clock,focus(){(source?back:home.querySelector('button')).focus({preventScroll:true})}};
}
