import {touchHome} from './touch-home.js?v=stack2';
import {glassTransform} from './touch-layout.js?v=audit2';
// Classify the CSS viewport, not the user agent. Turning a handset sideways
// keeps the handset; a narrow desktop window still gets the monitor.
export function deviceKind(width,height,touch){
 if(!touch)return '';
 const short=Math.min(width,height),long=Math.max(width,height);
 if(short<=480||short<=540&&long/short>=1.45)return 'phone';
 return short<=1100&&long<=1500?'tablet':'';
}

export function setupDevice(frame,reduce,signal,showShell,studio,layout){
 const touch=matchMedia('(pointer:coarse)');
 const body=document.body,desktop=frame.querySelector('.desktop-screen');
 const face=document.createElement('button');
 face.id='lift-device';
 face.innerHTML=`
  <span class="island"></span>
  <span class="lock-symbol"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3"/><rect x="4" y="10" width="16" height="12" rx="3" fill="currentColor" stroke="none"/></svg></span>
  <span class="device-clock"><span></span><time></time></span>
  <span class="lock-sky"></span><span class="lock-alert">Reminders due</span>
  <span class="device-prompt"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m6 15 6-6 6 6"/></svg>Tap to pick up</span>
  <span class="device-line"></span>`;
 frame.append(face);
 function lockWeather(){
  const [name,temp,,,,path]=conditions[document.documentElement.dataset.weather];
  face.querySelector('.lock-sky').innerHTML=weatherIcon(path)+'<b>'+temp+'°</b> '+name;
 }
 lockWeather();
 window.addEventListener('desk-weather',lockWeather,{signal});
 const shade=document.createElement('div');
 shade.id='device-shade';frame.before(shade);
 const veil=document.createElement('div');
 veil.id='device-wallpaper';frame.before(veil);
 const clock=face.querySelector('time');
 const still=()=>reduce.matches||deskSettings.prefs.motion;
 function project(T,camera,glass,w,h,W,H){
  const rect=frame.getBoundingClientRect();
  face.style.transform=glassTransform(T,camera,glass,w,h,W,H,rect.width,rect.height);
 }
 let home,cover;
 function wallpaper(enter){
  const from=enter&&cover?Number(getComputedStyle(veil).opacity):0;
  if(cover){cover.onfinish=null;cover.cancel()}
  cover=veil.animate([{opacity:from},{opacity:1}],{
   duration:enter?140:220,direction:enter?'normal':'reverse',fill:'both',easing:'ease-in-out'
  });
  if(!enter)cover.onfinish=()=>{cover.cancel();cover=null};
 }
 let kind='',flight=null,timer,startY,keyboard=false;
 const held=()=>body.classList.contains('expanded');
 function tick(){
  const now=new Date(),cycle=deskSettings.prefs.clock;
  clock.textContent=now.toLocaleTimeString([],{hour:'numeric',minute:'2-digit',hourCycle:cycle==='auto'?undefined:cycle});
  home?.clock(now,clock.textContent);
  clock.classList.toggle('long-time',clock.textContent.length>7);
  clock.previousElementSibling.textContent=now.toLocaleDateString([],{weekday:'long',day:'numeric',month:'long'});
 }
 function sync(){
  home?.sync();
  face.hidden=!kind||held();
  frame.setAttribute('aria-label',!kind?'Portfolio monitor':kind==='phone'?'Portfolio phone':'Portfolio tablet');
 }
 function settle(up){
  flight?.cancel();flight=null;
  body.classList.remove('device-moving');
  if(up!==held())setExpanded(up,false);
  sync();
  if(cover)wallpaper(false);
  if(!up)showShell(true);
  else if(kind==='phone'&&!still()){
   const page=frame.querySelector('.touch-page');
   if(!body.classList.contains('touch-app'))page.animate([{transform:'scale(1.12)'},{transform:'none'}],{duration:310,easing:'cubic-bezier(.2,.75,.22,1)'});
  }
  else if(!still())frame.animate([{opacity:.45},{opacity:1}],
   {duration:230,easing:'cubic-bezier(.2,.8,.2,1)'});
  if(keyboard){if(up)home.focus();else face.focus({preventScroll:true})}
 }
 function travel(up,byKey=document.activeElement?.matches(':focus-visible')){
  if(!kind||flight||up===held()||cover?.effect.getTiming().direction==='normal')return;
  keyboard=byKey;
  if(!up&&kind==='phone'&&!still()){
   wallpaper(true);
   cover.onfinish=()=>{if(held()&&kind==='phone')move(false);else wallpaper(false)};
   return;
  }
  move(up);
 }
 function move(up){
  if(!up){
   if(kind==='phone'&&!still())body.classList.add('device-moving');
   setExpanded(false,false);sync();layout();
  }
  tick();
  if(still()){settle(up);return}
  const rect=frame.getBoundingClientRect();
  const dx=innerWidth/2-rect.left-rect.width/2,dy=innerHeight/2-rect.top-rect.height/2;
  const scale=Math.max(innerWidth/rect.width,innerHeight/rect.height)*1.08;
  const middle=1+(scale-1)*.18;
  body.classList.add('device-moving');
  showShell(false);
  const phone=kind==='phone';
  const timing=phone?{duration:up?490:455,direction:up?'normal':'reverse',
   easing:up?'cubic-bezier(.32,.04,.18,1)':'cubic-bezier(.58,0,.71,.94)'}:{duration:up?600:510,direction:up?'normal':'reverse',easing:'cubic-bezier(.4,0,.21,1)'};
  shade.animate([{opacity:0},{opacity:1}],timing);
  const frames=[
   {transform:face.style.transform,offset:0},
   {transform:`perspective(1100px) translate(${dx*.4}px,${dy*.4-Math.min(38,innerHeight*.044)}px) rotateX(-6deg) rotateY(5deg) rotateZ(-1.4deg) scale(${middle})`,offset:.43},
   {transform:`translate(${dx}px,${dy}px) scale(${scale})`,offset:1}
  ];
  if(phone){
   // A single interpolation keeps velocity continuous through the tilt.
   frames.splice(1,1);
   if(up){
    cover?.cancel();
    cover=veil.animate([{opacity:0,offset:.65},{opacity:1}],{duration:timing.duration,fill:'both'});
   }else wallpaper(false);
  }
  flight=face.animate(frames,{...timing,fill:'both'});
  flight.onfinish=()=>settle(up);
 }
 function resize(){
  if(flight)settle(flight.effect.getTiming().direction==='normal');
  const next=deviceKind(innerWidth,innerHeight,touch.matches);
  if(next===kind)return;
  kind=next;
  clearInterval(timer);
  if(kind){
   body.dataset.device=kind;
   face.querySelector('.device-prompt').lastChild.textContent=kind==='phone'?'Swipe up to open':'Tap to pick up';
   home??=touchHome(frame,desktop,signal,still,()=>travel(false),studio);
   face.setAttribute('aria-label',kind==='phone'?'Pick up iPhone':'Pick up iPad and open portfolio');
   desktop.deviceTransition=travel;
   tick();timer=setInterval(tick,15000);
  }else{
   face.style.transform='';
   delete body.dataset.device;
   delete desktop.deviceTransition;
  }
  sync();
 }
 face.onclick=e=>travel(true,e.detail===0);
 face.onpointerdown=e=>{startY=e.clientY;face.setPointerCapture(e.pointerId)};
 face.onpointerup=e=>{if(startY!==null&&startY-e.clientY>32)travel(true,false);startY=null};
 face.onpointercancel=()=>{startY=null};
 window.addEventListener('resize',resize,{signal});
 touch.addEventListener('change',resize,{signal});
 signal.addEventListener('abort',()=>{
  clearInterval(timer);flight?.cancel();face.remove();shade.remove();cover?.cancel();veil.remove();
  delete desktop.deviceTransition;delete body.dataset.device;
  desktop.inert=false;body.classList.remove('device-moving');
  frame.setAttribute('aria-label','Portfolio monitor');
 });
 face.hidden=true;resize();
 return {kind:()=>kind,project};
}
