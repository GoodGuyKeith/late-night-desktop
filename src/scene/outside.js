// Coordinates are reference rays in the same 1672 × 941 sketch as city.js.
export function outsideView(dialog,city,project,reduce,signal){
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const tools=dialog.querySelector('.look-tools'),points=new Map();
 const output=tools.querySelector('output'),follow=tools.querySelector('[data-look=train]');
 let w,h,base,x,y,z,home,mode='',service,tween,lastTime=0,changed=false,active=false;
 const on=(type,fn)=>dialog.addEventListener(type,fn,{signal,passive:false});
 const eventButton=tools.querySelector('[data-look=event]'),hint=tools.querySelector('small');
 const intro=hint.textContent;
 const picker=dialog.querySelector('#neighbourhood'),landmark=tools.querySelector('[data-look=clock]');
 const originals=[eventButton,landmark,follow].map(b=>[b.innerHTML,b.title,b.getAttribute('aria-label')]);
 const places={
  river:['Launch fireworks','Pagoda','Shinkansen','M2 8l10-5 10 5H2Zm2 6 8-5 8 5H4Zm2 6 6-5 6 5H6Z'],
  harbour:['Signal beacon','Lighthouse','ferry','M4 21h16M7 21l2-12h6l2 12M8 5l4-3 4 3v4H8V5ZM1 6h4m14 0h4'],
  mountain:['Watch meteors','Observatory','cable car','M3 20h18V14H3Zm2-6a7 7 0 0 1 14 0M11 10l6-8']
 };
 let location='city',scene;
 const icon=d=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>';
 const trigger=dialog.querySelector('#place-trigger'),menu=dialog.querySelector('#place-menu');
 const artwork={
  city:'M2 21h20M4 21V8h6v13m0-16h9v16M14 5V2m0 7h1m-1 4h1m-1 4h1M7 12v1m0 3v1',
  river:places.river[3],harbour:places.harbour[3],
  mountain:'M1 20 9 5l4 7 3-5 7 13ZM6 11l3 2 2-4m2 3 2 4'
 };
 // The select remains the shared source of truth for System Settings.
 menu.replaceChildren();
 const options=Array.from(picker.options,option=>{
  const row=document.createElement('button');
  row.type='button';row.dataset.place=option.value;
  row.setAttribute('role','menuitemradio');row.tabIndex=-1;
  row.innerHTML=icon(artwork[option.value])+'<span></span>'+icon('m5 12 4 4L19 6');
  row.querySelector('span').textContent=option.text;
  row.onclick=()=>{
   menu.hidePopover();trigger.focus({preventScroll:true});
   picker.value=option.value;picker.dispatchEvent(new Event('change',{bubbles:true}));
  };
  menu.append(row);
  return row;
 });
 function reflectPlace(){
  const current=picker.selectedIndex;
  options.forEach((row,i)=>row.setAttribute('aria-checked',String(i===current)));
  trigger.querySelector('span').textContent=picker.options[current].text;
  trigger.querySelector('.place-icon')?.remove();
  const glyph=options[current].firstElementChild.cloneNode(true);
  glyph.classList.add('place-icon');trigger.prepend(glyph);
  trigger.setAttribute('aria-label','Outside environment, '+picker.options[current].text);
 }
 trigger.onkeydown=e=>{
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
   e.preventDefault();e.stopPropagation();menu.showPopover();
  }
 };
 menu.addEventListener('toggle',()=>{
  const open=menu.matches(':popover-open');
  trigger.setAttribute('aria-expanded',String(open));
  if(open)options[picker.selectedIndex].focus();
 },{signal});
 menu.onkeydown=e=>{
  const i=options.indexOf(document.activeElement),n=options.length;
  const next={ArrowDown:(i+1)%n,ArrowUp:(i+n-1)%n,Home:0,End:n-1}[e.key];
  if(next!==undefined){e.preventDefault();options[next].focus()}
  if(e.key==='Tab'){menu.hidePopover();trigger.focus()}
  e.stopPropagation();
 };
 function changePlace(){
  reflectPlace();
  if(location===picker.value)return;
  const watching=active;
  leave();location=picker.value;
  scene=city.setPlace(location);
  const config=places[location];
  const labels=config&&[config[0],config[1],'Follow '+config[2]];
  [eventButton,landmark,follow].forEach((b,i)=>{
   const [html,title,label]=originals[i];
   b.innerHTML=html;b.title=labels?.[i]||title;b.setAttribute('aria-label',labels?.[i]||label);
  });
  if(scene){
   eventButton.querySelector('b').textContent=config[0];
   landmark.innerHTML=icon(config[3])+'<b>'+config[1]+'</b>';
   if(location==='harbour')follow.innerHTML=icon('M2 14l10-4 10 4-4 6H6ZM6 12V6h12v6M12 6V2')+'<b></b>';
   if(location==='mountain')follow.innerHTML=icon('M2 7l20-5M12 5v5M4 10h16v11H4ZM4 16h16')+'<b></b>';
   follow.querySelector('b').textContent=labels[2];
  }
  hint.textContent=guidance();
  if(watching)resize(w,h);
 }
 function guidance(){
  if(mode==='train')return 'Select Follow again to stop';
  return innerWidth<740?'Drag to pan · Pinch to zoom':'Drag to look around · Scroll or pinch to zoom';
 }
 let notice,press;
 function say(message){
  clearTimeout(notice);hint.textContent=message;hint.classList.add('notice');
  notice=setTimeout(()=>{hint.classList.remove('notice');hint.textContent=guidance()},4300);
 }
 function playEvent(){
  select('');
  if(scene){
   scene.play(lastTime,reduce.matches,Math.min(1050,w/base));
   const goal=location==='harbour'?scene.landmark:{x:836,y:location==='river'?142:99,z:Math.max(1,w/base/1050)};
   tween={from:{x,y,z},goal,start:performance.now()};
   say(places[location][0]);return;
  }
  city.stars.visible=true;
  const goal={x:835,y:-62,z:Math.min(4,w/base/165)};
  tween={from:{x,y,z},goal,start:performance.now()};
  say('The Big Dipper');
 }
 function bounds(){
  const dx=w/(2*base*z),dy=h/(2*base*z);
  x=clamp(x,-420+dx,2092-dx);y=clamp(y,-205+dy,734-dy);
  changed=true;
 }
 function select(value){
  mode=value;tween=null;
  if(!hint.classList.contains('notice'))hint.textContent=guidance();
  follow.setAttribute('aria-pressed',String(mode==='train'));
  dialog.classList.add('explored');
 }
 function resize(width,height){
  if(!hint.classList.contains('notice'))hint.textContent=guidance();
  w=width;h=height;base=Math.max(w/2050,h/740);
  home=scene?836+clamp((1370-w/base)/970,0,1)*(scene.landmark.x-836):836+Math.max(0,1-w/(base*1570))*730;
  if(!active||(!mode&&!tween&&z===1&&!dialog.classList.contains('explored'))){
   x=home;y=300;z=1;
  }
  active=true;bounds();
 }
 function leave(){
  if(menu.matches(':popover-open'))menu.hidePopover();
  if(!active)return;
  active=false;points.clear();select('');
  clearTimeout(notice);hint.textContent=intro;hint.classList.remove('notice');press=null;
  dialog.classList.remove('dragging','explored');
 }
 on('close',leave);
 window.addEventListener('desk-location',changePlace,{signal});
 changePlace();
 const focus=time=>scene?scene.route(time):city.trainFocus(time,service);
 function aim(id){
  if(id==='train'&&mode==='train'){select('');return}
  select(id==='train'?'train':'');
  service=undefined;
  const target=scene?.landmark;
  const goal=id==='train'?{...focus(lastTime),z:clamp(w/base/420,scene&&location!=='mountain'?1:1.6,4)}:
   id==='clock'?(target?{...target,z:clamp(w/base/310,1,target.z)}:{x:779,y:244,z:4}):{x:home,y:300,z:1};
  service=goal.service;
  tween={from:{x,y,z},goal,start:performance.now()};
 }
 function zoom(factor,u=w/2,v=h/2){
  select('');
  const next=clamp(z*factor,1,4),delta=(1/z-1/next)/base;
  x+=(u-w/2)*delta;y+=(v-h/2)*delta;z=next;bounds();
 }
 function pan(dx,dy){
  select('');x+=dx/(base*z);y+=dy/(base*z);bounds();
 }
 // Anchor each native popover to its menu title, even on narrow touch screens.
 const menus=[menu,...tools.querySelectorAll('.outside-menu')];
 function alignMenus(){
  for(const panel of menus){
   if(!panel.matches(':popover-open'))continue;
   const anchor=dialog.querySelector('[popovertarget="'+panel.id+'"]');
   const left=anchor.getBoundingClientRect().left;
   panel.style.left=clamp(left,6,innerWidth-panel.offsetWidth-6)+'px';
   panel.style.top=tools.parentElement.getBoundingClientRect().bottom+3+'px';
  }
 }
 for(const panel of menus){
  const anchor=dialog.querySelector('[popovertarget="'+panel.id+'"]');
  panel.addEventListener('toggle',()=>{
   anchor.setAttribute('aria-expanded',String(panel.matches(':popover-open')));
   alignMenus();
  },{signal});
  if(panel===menu)continue;
  const buttons=[...panel.querySelectorAll('button')];
  anchor.onkeydown=e=>{
   if(e.key!=='ArrowDown')return;
   e.preventDefault();panel.showPopover();buttons[0].focus();
  };
  panel.onkeydown=e=>{
   if(!['ArrowUp','ArrowDown'].includes(e.key))return;
   e.preventDefault();
   const i=buttons.indexOf(document.activeElement);
   buttons[(i+(e.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length].focus();
  };
 }
 window.addEventListener('resize',alignMenus,{signal});
 tools.onclick=e=>{
  const action=e.target.closest('button')?.dataset.look;
  if(!action)return;
  if(action!=='in'&&action!=='out')e.target.closest('.outside-menu')?.hidePopover();
  if(action==='event')playEvent();
  else if(action==='in'||action==='out')zoom(action==='in'?1.4:1/1.4);
  else aim(action);
 };
 on('wheel',e=>{
  if(!active||e.target!==dialog)return;
  e.preventDefault();
  zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode?16:1),-180,180)*(e.ctrlKey?.009:.003)),e.clientX,e.clientY);
 });
 on('dblclick',e=>{
  if(active&&e.target===dialog)zoom(z>=3.95?.25:2,e.clientX,e.clientY);
 });
 function gesture(){
  const [a,b]=points.values();
  return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}:a;
 }
 on('pointerdown',e=>{
  if(!active||e.target!==dialog||e.button!==0||points.size>=2)return;
  points.set(e.pointerId,{x:e.clientX,y:e.clientY});
  press=points.size===1?{x:e.clientX,y:e.clientY}:null;
  dialog.setPointerCapture(e.pointerId);dialog.classList.add('dragging');
 });
 on('pointermove',e=>{
  if(!points.has(e.pointerId))return;
  if(press&&Math.hypot(e.clientX-press.x,e.clientY-press.y)<5)return;
  press=null;
  const before=gesture();points.set(e.pointerId,{x:e.clientX,y:e.clientY});
  const after=gesture();
  if(after.d)zoom(after.d/before.d,before.x,before.y);
  pan(before.x-after.x,before.y-after.y);
 });
 for(const type of ['pointerup','pointercancel','lostpointercapture'])on(type,e=>{
  press=null;
  points.delete(e.pointerId);if(!points.size)dialog.classList.remove('dragging');
 });
 on('keydown',e=>{
  if(!active||e.target===picker||e.altKey||e.ctrlKey||e.metaKey||dialog.querySelector(':popover-open'))return;
  const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(dir)pan(dir[0]*w*.09,dir[1]*h*.09);
  else if(['+','=','-'].includes(e.key))zoom(e.key==='-'?1/1.2:1.2);
  else if(['Home','0'].includes(e.key))aim('reset');
  else return;
  e.preventDefault();e.stopPropagation();
 });
 function step(ms,time,frameDelta=0){
  // Track the ferry at the same simulation time used for the hull and wake.
  if(location==='harbour')time+=frameDelta;
  lastTime=time;
  if(!active)return false;
  const target=mode==='train'?focus(time):null;
  if(tween){
   const {from,goal,start}=tween;
   if(target){goal.x=target.x;goal.y=target.y}
   const t=reduce.matches?1:clamp((ms-start)/640,0,1),k=t*t*(3-2*t);
   x=from.x+(goal.x-from.x)*k;y=from.y+(goal.y-from.y)*k;z=from.z+(goal.z-from.z)*k;
   bounds();if(t===1)tween=null;
  }else if(target){
   // Stay at the end of the line instead of snapping to the opposite horizon.
   if(target.x>2010||target.x<x-1500)select('');
   else if(!reduce.matches||changed){x=target.x;y=target.y;bounds()}
  }
  if(!changed)return false;
  changed=false;
  project(w,h,x,y,base*z);
  const label=Number(z.toFixed(1))+'×';
  if(output.value!==label)output.value=label;
  return true;
 }
 return {resize,step,leave};
}
