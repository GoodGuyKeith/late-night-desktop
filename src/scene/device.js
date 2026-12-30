import {touchHome} from './touch-home.js?v=glass1';
import {glassTransform} from './touch-layout.js?v=touch2';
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
  <span class="device-clock"><span></span><time></time></span>
  <span class="device-prompt"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m6 15 6-6 6 6"/></svg>Tap to pick up</span>
  <span class="device-line"></span>`;
 frame.append(face);
 const shade=document.createElement('div');
 shade.id='device-shade';frame.before(shade);
 const clock=face.querySelector('time');
 const still=()=>reduce.matches||deskSettings.prefs.motion;
 function project(T,camera,glass,w,h,W,H){
  const rect=frame.getBoundingClientRect();
  face.style.transform=glassTransform(T,camera,glass,w,h,W,H,rect.width,rect.height);
 }
 let home;
 let kind='',flight=null,timer,startY,keyboard=false;
 const held=()=>body.classList.contains('expanded');
 function tick(){
  const now=new Date(),cycle=deskSettings.prefs.clock;
  home?.clock(now);
  clock.textContent=now.toLocaleTimeString([],{hour:'numeric',minute:'2-digit',hourCycle:cycle==='auto'?undefined:cycle});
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
  if(!up)showShell(true);
  else if(!still())frame.animate([{opacity:.45},{opacity:1}],
   {duration:230,easing:'cubic-bezier(.2,.8,.2,1)'});
  if(keyboard){if(up)home.focus();else face.focus({preventScroll:true})}
 }
 function travel(up,byKey=document.activeElement?.matches(':focus-visible')){
  if(!kind||flight||up===held())return;
  keyboard=byKey;
  if(!up){setExpanded(false,false);sync();layout()}
  tick();
  if(still()){settle(up);return}
  const rect=frame.getBoundingClientRect();
  const dx=innerWidth/2-rect.left-rect.width/2,dy=innerHeight/2-rect.top-rect.height/2;
  const scale=Math.max(innerWidth/rect.width,innerHeight/rect.height)*1.08;
  const middle=1+(scale-1)*.18;
  body.classList.add('device-moving');
  showShell(false);
  const timing={duration:up?600:510,direction:up?'normal':'reverse',easing:'cubic-bezier(.4,0,.21,1)'};
  shade.animate([{opacity:0},{opacity:1}],timing);
  const frames=[
   {transform:face.style.transform,offset:0},
   {transform:`perspective(1100px) translate(${dx*.4}px,${dy*.4-Math.min(38,innerHeight*.044)}px) rotateX(-6deg) rotateY(5deg) rotateZ(-1.4deg) scale(${middle})`,offset:.43},
   {transform:`translate(${dx}px,${dy}px) scale(${scale})`,offset:1}
  ];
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
  clearInterval(timer);flight?.cancel();face.remove();shade.remove();
  delete desktop.deviceTransition;delete body.dataset.device;
  desktop.inert=false;body.classList.remove('device-moving');
  frame.setAttribute('aria-label','Portfolio monitor');
 });
 face.hidden=true;resize();
 return {kind:()=>kind,project};
}
