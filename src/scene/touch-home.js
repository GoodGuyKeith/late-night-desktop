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
 const icon=([name,top,bottom,drawing],i)=>`<button data-launch="${i}"><svg aria-hidden="true" viewBox="0 0 64 64" fill="white" style="background:linear-gradient(${top},${bottom})">${drawing}</svg>${name}</button>`;
 shell.innerHTML=`
 <header><button data-home-button>‹ Home</button><time></time><button data-desk>Desk <span>⌄</span></button></header>
 <div class="touch-home">
  <div class="touch-page">
   <div class="touch-owner"><span></span><strong>Keith Goh</strong></div>
   <button class="touch-work" data-launch="work"><span>Selected Work <b>↗</b></span>
    <span class="touch-covers">${[casebook.captures[1].image,casebook.demos.hang.image,casebook.demos.map.image,'./desktop-assets/desk-room.jpg'].map(src=>`<img src="${src}" alt="">`).join('')}</span>
   </button>
   <nav aria-label="Apps">${icons.map(icon).slice(0,4).join('')}</nav>
   <nav aria-label="Dock">${icons.map(icon).slice(4).join('')}</nav>
  </div>
 </div>
 <button class="touch-handle" aria-label="Home"></button>`;
 frame.append(shell);
 const home=shell.querySelector('.touch-home'),back=shell.querySelector('[data-home-button]');
 const body=document.body;
 let source,start;
 function clock(now){
  shell.querySelector('time').textContent=now.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});
  shell.querySelector('.touch-owner span').textContent=now.toLocaleDateString([],{weekday:'long',day:'numeric',month:'long'});
 }
 function sync(){
  const held=!!body.dataset.device&&body.classList.contains('expanded');
  shell.hidden=!held;
  const app=held&&!!source;
  home.inert=app;back.hidden=!app;
  body.classList.toggle('touch-app',app);
  desktop.inert=!!body.dataset.device&&!app;
  gameStates();
 }
 function toHome(){
  if(!source)return;
  const target=source;source=null;sync();
  if(!still())home.animate([{transform:'scale(.94)',opacity:.35},{transform:'none',opacity:1}],{duration:245,easing:'ease-out'});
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
