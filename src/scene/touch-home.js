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
export function touchHome(frame,desktop,signal,still,putDown,studio){
 const shell=document.createElement('section');
 shell.id='touch-shell';
 const icon=([name,top,bottom,drawing],i)=>`<button aria-label="${name}" data-launch="${i}"><svg aria-hidden="true" viewBox="0 0 64 64" fill="white" style="background:linear-gradient(${top},${bottom})">${drawing}</svg><span>${name}</span></button>`;
 shell.innerHTML=`
 <header><button data-home-button>‹ Home</button><time></time><button data-desk>Desk <span>⌄</span></button></header>
 <div class="touch-home">
  <div class="touch-page">
   <div class="touch-owner"><span></span><strong>Keith Goh</strong></div>
   <button class="touch-work" data-launch="work"><span class="work-title"><small>Keith Goh</small>Selected Work <b>↗</b></span>
    <span class="touch-covers">${[casebook.captures[1].image,casebook.demos.hang.image,casebook.demos.map.image,'./desktop-assets/desk-room.jpg'].map(src=>`<img src="${src}" alt="">`).join('')}</span>
   </button>
   <nav aria-label="Apps">${icons.map(icon).slice(0,4).join('')}</nav>
   <button class="phone-search" aria-haspopup="dialog"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>Search</button>
   <nav aria-label="Dock">${icons.map(icon).slice(4).join('')}</nav>
  </div>
 </div>
 <dialog aria-label="Search apps and projects" class="phone-finder">
  <form method="dialog"><input aria-label="Search apps and projects" type="search" placeholder="Search" autofocus autocomplete="off"><button>Cancel</button></form>
  <div></div>
 </dialog>
 <button class="touch-handle" aria-label="Home"></button>`;
 frame.append(shell);
 const home=shell.querySelector('.touch-home'),back=shell.querySelector('[data-home-button]');
 const body=document.body;
 let source,start;
 const finder=shell.querySelector('.phone-finder'),query=finder.querySelector('input'),results=finder.querySelector('div');
 const work=home.querySelector('.touch-work');
 function search(){
  const matches=[];
  function add(name,target,project){
   if(!name.toLowerCase().includes(query.value.trim().toLowerCase()))return;
   const row=document.createElement('button');
   row.textContent=name;
   row.prepend((target.querySelector('svg')||target.querySelector('img')).cloneNode(true));
   row.onclick=()=>{
    finder.close();
    launch(target);
    if(project!=null)desktop.querySelector('.front .work-index [data-project="'+project+'"]')?.click();
   };
   matches.push(row);
  }
  add('Selected Work',work);
  icons.forEach(([name],i)=>add(name,home.querySelector('[data-launch="'+i+'"]')));
  ['map','notes','hang','desk'].forEach((id,index)=>add(casebook.profiles.find(p=>p.id===id).title,work,index));
  results.replaceChildren(...matches);
  if(!matches.length)results.textContent='No results';
 }
 query.oninput=search;
 query.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();results.querySelector('button')?.click()}};
 home.querySelector('.phone-search').onclick=()=>{query.value='';search();finder.showModal();query.focus()};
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
 function clock(now){
  shell.querySelector('time').textContent=now.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});
  shell.querySelector('.touch-owner span').textContent=now.toLocaleDateString([],{weekday:'long',day:'numeric',month:'long'});
 }
 function sync(){
  const held=!!body.dataset.device&&body.classList.contains('expanded');
  if(finder.open&&(!held||!phone()))finder.close();
  shell.hidden=!held;
  const app=held&&!!source;
  home.inert=app;back.hidden=!app;
  body.classList.toggle('touch-app',app);
  desktop.inert=!!body.dataset.device&&!app;
  gameStates();
 }
 function phoneMotion(target,closing){
  const r=(target.querySelector('svg')||target).getBoundingClientRect();
  const x=r.x+r.width/2-innerWidth/2,y=r.y+r.height/2-innerHeight/2;
  const timing={duration:closing?280:370,easing:closing?'cubic-bezier(.6,0,.76,.55)':'cubic-bezier(.2,.81,.22,1)',direction:closing?'reverse':'normal'};
  for(const el of [desktop,home])el.getAnimations().filter(a=>a.id==='phone-flight').forEach(a=>a.cancel());
  desktop.animate([
   {visibility:'visible',transform:'translate('+x+'px,'+y+'px) scale('+r.width/innerWidth+','+r.height/innerHeight+')',borderRadius:'24%'},
   {visibility:'visible',transform:'none',borderRadius:'0'}
  ],{...timing,id:'phone-flight'});
  home.animate([
   {visibility:'visible',transform:'none',opacity:1},
   {visibility:'visible',transform:'scale(1.09)',opacity:0}
  ],{...timing,id:'phone-flight'});
 }
 function toHome(){
  if(!source)return;
  const target=source;source=null;sync();
  if(phone()&&!still())phoneMotion(target,true);
  else if(!still())home.animate([{transform:'scale(.94)',opacity:.35},{transform:'none',opacity:1}],{duration:245,easing:'ease-out'});
  if(document.activeElement===document.body)target.focus({preventScroll:true});
 }
 function launch(button){
  const key=button.dataset.launch;
  const action=key==='work'?key:icons[Number(key)][4];
  if(action==='outside'){document.querySelector('#outside').click();return}
  if(action==='studio'){studio();return}
  const r=button.getBoundingClientRect();
  source=button;sync();
  if(action==='work')portfolio('showcase');
  else if(action==='files')portfolio('gallery');
  else if(action==='settings')openSettings();
  else openFile(action);
  const win=desktop.querySelector('.front');
  if(win&&!still()){
   win.getAnimations().forEach(a=>a.cancel());
   if(phone()){phoneMotion(button,false);return}
   const x=r.x+r.width/2-innerWidth/2,y=r.y+r.height/2-innerHeight/2;
   win.animate([{transformOrigin:'center',transform:`translate(${x}px,${y}px) scale(.24)`,opacity:.1,borderRadius:'42px'},
    {transformOrigin:'center',transform:'none',opacity:1,borderRadius:'0'}],{duration:340,easing:'cubic-bezier(.2,.8,.18,1)'});
  }
 }
 home.onclick=e=>{const target=e.target.closest('[data-launch]');if(target)launch(target)};
 shell.querySelector('[data-desk]').onclick=putDown;
 back.onclick=toHome;
 const handle=shell.querySelector('.touch-handle');
 handle.onclick=toHome;
 handle.onpointerdown=e=>{start=e.clientY;handle.setPointerCapture(e.pointerId)};
 handle.onpointerup=e=>{if(start-e.clientY>18)toHome()};
 document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||shell.hidden||e.defaultPrevented||document.querySelector('dialog[open],:popover-open'))return;
  e.preventDefault();
  if(source)toHome();else putDown();
 },{capture:true,signal});
 signal.addEventListener('abort',()=>{shell.remove();body.classList.remove('touch-app')});
 return {sync,clock,focus(){(source?back:home.querySelector('button')).focus({preventScroll:true})}};
}
