import {createStudio} from './studio.js?v=padflight1';
// The device stays in the room until the interactive surface takes its place.
const apps=[
 ['Alveo','Notebook','#2353bb','<path fill="#fff" d="M17 16h30v34H17z"/><path stroke="#8ec5ff" stroke-width="3" d="M23 16v34m5-24h13m-13 6h9"/><path fill="#f9bd65" d="m32 41 2-7 16-16 5 5-16 16z"/>'],
 ['Freeform','Drawing canvas','#eeeef8','<path fill="none" stroke-linecap="round" stroke-width="5" stroke="#338cff" d="M13 41Q26 6 32 17T24 44T43 33"/><path fill="none" stroke-linecap="round" stroke-width="5" stroke="#ee7281" d="M34 44q14-30 16-15t-6 17"/>'],
 ['Studio','Desk controls','#202438','<g fill="none" stroke-width="2.6" stroke-linejoin="round"><path stroke="#92e4ff" d="M32 11 51 22 32 33 13 22Z"/><path stroke="#bda4ff" d="M13 22v21l19 11 19-11V22M32 33v21"/><path stroke="#ffb79f" d="m13 33 19 11 19-11"/></g>'],
 ['Photos','Photo gallery','#fff',['#ffaf28','#ff664b','#ef489b','#8958df','#4097f6','#34caca','#63cb61','#ffe034'].map((c,i)=>'<ellipse cx="32" cy="19" rx="6.8" ry="11" fill="'+c+'" opacity=".84" transform="rotate('+i*45+' 32 32)"/>').join('')]
];
const icon=([,,,art])=>'<svg class="pad-icon" viewBox="0 0 64 64" aria-hidden="true">'+art+'</svg>';
const clamp=n=>Math.min(1,Math.max(0,n));
const smooth=n=>clamp(n)**2*(3-2*clamp(n));
export function setupTablet(T,tablet,camera,reduce,signal,showMesh,repaint,engine){
 const hit=document.createElement('button');
 hit.id='pickup-ipad';hit.setAttribute('aria-label','Pick up iPad');
 document.querySelector('#desk').append(hit);
 const dlg=document.createElement('dialog');
 dlg.id='ipad';dlg.setAttribute('aria-label','iPad');
 dlg.innerHTML=`
  <button class="pad-dim" aria-label="Put iPad back on desk"></button>
  <div class="pad-device">
   <div class="pad-pencil"></div>
   <div class="pad-screen">
    <div class="pad-display">
    <img class="pad-wall" src="./desktop-assets/dusk-folds.webp" alt="" draggable="false">
    <div class="pad-status" aria-hidden="true"><span>iPad</span><svg viewBox="0 0 52 14"><path d="M1 4q9-7 18 0M4 7q6-5 12 0M7 10q3-3 6 0M9 12h2" fill="none" stroke="currentColor" stroke-width="2"/><rect x="25" y="1" width="23" height="12" rx="3" fill="none" stroke="currentColor"/><path fill="currentColor" d="M27 3h18v8H27zM50 5h1v4h-1z"/></svg></div>
    <section class="pad-home" aria-label="Home screen" inert>
     <div class="pad-today"><time></time><span></span></div>
     <nav aria-label="Apps">${apps.map(app=>`<button style="--tile:${app[2]}">${icon(app)}${app[0]}</button>`).join('')}</nav>
    </section>
    <button class="pad-lock" aria-label="Unlock iPad" autofocus>
     <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 10V7a6 6 0 0 1 12 0v3h1a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2zm3 0h6V7a3 3 0 0 0-6 0z"/></svg>
     <span></span><time></time><small>Swipe up or tap to open</small>
    </button>
    <section class="pad-app" hidden>
     <button class="pad-home-link">‹ &nbsp; Home</button>
     <div></div>
     <button class="pad-indicator" aria-label="Return to Home Screen"></button>
    </section>
    </div>
   </div>
  </div>`;
 document.body.append(dlg);
 const $=s=>dlg.querySelector('.pad-'+s);
 const device=$('device'),lock=$('lock'),home=$('home'),app=$('app'),back=$('dim');
 let studio;
 const tiles=[...home.querySelectorAll('button')];
 const portrait=matchMedia('(orientation: portrait)');
 const still=()=>reduce.matches||document.querySelector('.desktop-screen')?.dataset.motion==='true';
 const screen=tablet.getObjectByName('Sleeping screen');
 const rest=new T.Vector3(),rotation=new T.Quaternion(),q=new T.Quaternion(),matrix=new T.Matrix4();
 const flat=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-Math.PI/2);
 const quarter=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),Math.PI/2);
 const upright=new T.Quaternion();
 let W,H,x,y,span,focal,progress=0,flight,clock,selected,swipe,launch;
 function align(w,h){
  W=w;H=h;
  rest.set(0,.012,0).applyMatrix4(tablet.matrixWorld).applyMatrix4(camera.matrixWorldInverse);
  focal=h*camera.projectionMatrix.elements[5]/2;
  span=.277*tablet.scale.x*focal/-rest.z;
  rest.applyMatrix4(camera.projectionMatrix);
  x=(rest.x+1)*w/2;y=(1-rest.y)*h/2;
  rotation.copy(camera.quaternion).invert().multiply(tablet.quaternion).multiply(flat);
  const width=Math.max(44,Math.min(span*.94,2*(w-x))),height=Math.max(44,span*.29);
  hit.style.cssText=`left:${Math.min(w-width,x-width/2)}px;top:${Math.min(h-height,y-height/2)}px;width:${width}px;height:${height}px`;
  if(dlg.open&&!dlg.classList.contains('direct-studio'))pose(progress);
 }
 // Use the desk camera's off-axis projection for the glass. Rotate the plane
 // in camera space, then ease perspective away as it comes up to eye level.
 function pose(t){
  progress=t;
  const tall=portrait.matches;
  // Clear the right edge before the long diagonal swings across a narrow phone.
  const dx=(x-W/2)*(tall?(1-t)**3:(1-t)*(1-.18*t));
  const dy=(y-H/2)*(1-t)-Math.min(H*.08,54)*Math.sin(Math.PI*t);
  const s=span/(tall?device.offsetHeight:device.offsetWidth);
  const scale=s+(1-s)*smooth(tall?(t-.19)/.81:(t-.06)/.94);
  q.copy(rotation);
  if(tall)q.multiply(quarter);
  q.slerp(upright,smooth((t-.04)/.96));
  const m=matrix.makeRotationFromQuaternion(q).elements;
  const px=dx+camera.projectionMatrix.elements[8]*W/2;
  const py=dy-camera.projectionMatrix.elements[9]*H/2;
  const column=(i,sign)=>{
   const z=m[i+2]*(1-t)/focal;
   return [m[i]+px*z,-m[i+1]+py*z,0,-z].map(v=>v*sign*scale);
  };
  device.style.transform=`translate(${dx}px,${dy}px) matrix3d(${[...column(0,1),...column(4,-1),0,0,1,0,0,0,0,1]})`;
  dlg.style.setProperty('--light',smooth((t-.27)/.68));
  dlg.style.setProperty('--wake',smooth((t-.55)/.37));
  dlg.style.setProperty('--snap',smooth((t-.18)/.51));
 }
 function tick(){
  const now=new Date(),cycle=deskSettings.prefs.clock;
  const time=now.toLocaleTimeString([],{hour:'numeric',minute:'2-digit',hourCycle:cycle==='auto'?undefined:cycle});
  const date=now.toLocaleDateString([],{weekday:'long',day:'numeric',month:'long'});
  if(lock.querySelector('time').textContent===time&&lock.querySelector('span').textContent===date)return;
  for(const el of [lock,$('today')]){
   el.querySelector('time').textContent=time;
   el.querySelector('span').textContent=date;
  }
 }
 function travel(up){
  cancelAnimationFrame(flight);
  const from=progress,to=up?1:0,start=performance.now();
  const duration=still()?0:Math.abs(to-from)*(up?840:720);
  dlg.classList.add('moving');
  function frame(now){
   const t=duration?clamp((now-start)/duration):1;
   pose(from+(to-from)*smooth(t));
   if(t<1){flight=requestAnimationFrame(frame);return}
   dlg.classList.remove('moving');
   if(up)lock.focus({preventScroll:true});
   else{
    showMesh(true);dlg.close();clearInterval(clock);
    launch?.cancel();app.hidden=true;selected=null;
    dlg.classList.remove('unlocked');lock.inert=false;home.inert=true;
   }
  }
  frame(start);
 }
 function glow(on){
  screen.material.emissive.setHex(on?0x142547:0);
  repaint();
 }
 hit.onpointerenter=e=>{if(e.pointerType!=='touch')glow(true)};
 hit.onpointerleave=()=>glow(false);
 hit.onclick=()=>{
  if(document.querySelector('dialog[open]'))return;
  dlg.classList.toggle('still',still());
  tick();clock=setInterval(tick,1000);
  dlg.showModal();showMesh(false);travel(true);
 };
 // Raise Live Control before measuring an icon or starting the return flight.
 let raising=false;
 async function leaveStudio(next){
  if(raising)return;
  if(studio?.goBack()&&!still()){
   raising=true;
   await Promise.allSettled(device.getAnimations().map(animation=>animation.finished));
   raising=false;
   if(!dlg.open)return;
  }
  studio?.close();next();
 }
 back.onclick=()=>{
  if(!dlg.matches('.moving,.direct-studio'))leaveStudio(()=>travel(false));
 };
 function unlock(){
  if(dlg.classList.contains('moving')||lock.inert)return;
  dlg.classList.add('unlocked');lock.inert=true;home.inert=false;
  tiles[0].focus({preventScroll:true});
 }
 lock.onclick=unlock;
 function transition(open){
  if(!open&&launch?.playState==='running'){
   if(launch.playbackRate>0&&!launch.onfinish)launch.reverse();
   launch.onfinish=finishClose;
   return;
  }
  launch?.cancel();
  const tile=selected.querySelector('svg').getBoundingClientRect(),r=app.getBoundingClientRect();
  const x=tile.x+tile.width/2-r.x-r.width/2,y=tile.y+tile.height/2-r.y-r.height/2;
  const small={transform:`translate(${x}px,${y}px) scale(${tile.width/r.width},${tile.height/r.height})`,borderRadius:'24%',opacity:.4};
  const large={transform:'none',borderRadius:'0%',opacity:1};
  launch=app.animate(open?[small,large]:[large,small],{duration:still()?0:open?420:320,easing:open?'cubic-bezier(.2,.8,.2,1)':'cubic-bezier(.4,0,.25,1)'});
  if(!open)launch.onfinish=finishClose;
 }
 function finishClose(){
  app.hidden=true;home.inert=false;selected.focus({preventScroll:true});selected=null;
 }
 tiles.forEach((tile,i)=>tile.onclick=()=>{
  const info=apps[i];
  selected=tile;home.inert=true;
  app.style.setProperty('--tile',info[2]);
  app.classList.remove('is-studio');
  if(info[0]==='Studio'){
   studio??=createStudio(dlg,engine);
   studio.open();
  }else app.querySelector('div').innerHTML=icon(info)+'<h2>'+info[0]+'</h2><p>'+info[1]+' · Coming soon</p>';
  app.setAttribute('aria-label',info[0]);app.hidden=false;
  transition(true);$('home-link').focus({preventScroll:true});
 });
 function openStudio(){
  if(dlg.open)return;
  device.style.removeProperty('transform');
  dlg.classList.add('direct-studio','unlocked');
  dlg.classList.toggle('still',still());
  dlg.showModal();lock.inert=true;
  tiles[2].click();
  launch?.cancel();
 }
 function goHome(){
  if(dlg.classList.contains('direct-studio')){
   leaveStudio(()=>{
    dlg.close();dlg.classList.remove('direct-studio','unlocked');
    selected=null;app.hidden=true;lock.inert=false;
   });
   return;
  }
  if(selected&&!dlg.classList.contains('moving'))leaveStudio(()=>transition(false))}
 $('home-link').onclick=$('indicator').onclick=goHome;
 dlg.oncancel=e=>{e.preventDefault();if(studio?.goBack())return;if(selected&&!dlg.classList.contains('moving'))goHome();else travel(false)};
 dlg.onpointerdown=e=>{swipe=e.target.closest('.pad-screen')&&!e.target.closest('.studio')?{id:e.pointerId,y:e.clientY}:null};
 dlg.onpointerup=e=>{
  if(swipe?.id===e.pointerId&&swipe.y-e.clientY>36){
   if(selected)goHome();else unlock();
  }
  swipe=null;
 };
 signal.addEventListener('abort',()=>{
  clearInterval(clock);cancelAnimationFrame(flight);launch?.cancel();dlg.close();dlg.remove();hit.remove();
 });
 return {align,openStudio};
}
