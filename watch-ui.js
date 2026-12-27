import {pause} from './src/scene/construction.js';
const css=document.createElement('link');css.rel='stylesheet';css.href=new URL('./watch-ui.css?v=studio1',import.meta.url);document.head.append(css);
const svg='<svg viewBox="0 0 80 145" aria-hidden="true"><defs><linearGradient id="wi-metal"><stop stop-color="#626360"/><stop offset=".27" stop-color="#b3aba0"/><stop offset=".5" stop-color="#666966"/><stop offset=".83" stop-color="#a7a39c"/><stop offset="1" stop-color="#6c6962"/></linearGradient></defs><g stroke="#514f4d" fill="url(#wi-metal)"><rect x="25" y="4" width="30" height="137" rx="6"/><path d="M26 13h28m-28 9h28m-28 9h28m-28 9h28m-28 65h28m-28 9h28m-28 9h28m-28 9h28"/><rect x="66" y="65" width="6" height="10" rx="2"/><circle cx="40" cy="71" r="31"/></g><circle cx="40" cy="71" r="25.5" fill="#222824" stroke="#e2d9c9"/><g stroke="#d7cdb6" stroke-width="2"><path d="M40 48v5m0 37v5M17 71h5m36 0h5M40 71l-9-9m9 9 14-10"/></g><circle cx="40" cy="71" r="2" fill="#c9af86"/></svg>';
const desk=document.createElement('button');desk.className='wi-desk';desk.type='button';desk.setAttribute('aria-label','Inspect the watch on the desk');desk.innerHTML='<img src="./watch-desk.webp" alt="" draggable="false"><span>Inspect watch</span>';document.querySelector('#desk').append(desk);
const plain=document.createElement('button');plain.type='button';plain.className='wi-plain';plain.textContent='Inspect the watch prototype';document.querySelector('#plain-page').append(plain);
const dlg=document.createElement('dialog');
dlg.className='wi-inspect';
dlg.setAttribute('aria-labelledby','wi-title');
dlg.innerHTML=`<article>
<header><button data-c="close" autofocus>‹ &nbsp; Back to desk</button><div class="wi-header-actions"><button class="wi-notes-toggle" type="button" aria-expanded="false" aria-controls="wi-notes"><svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="2.8" width="12" height="14.4" rx="2"/><path d="M7.5 3v14M10 7h3m-3 3h2"/></svg><span>Field notes</span></button><details><summary>Controls &nbsp; ···</summary><aside><select aria-label="Inspect component" disabled><option value="-1">All components</option></select>
<div class="wi-tools" role="group" aria-label="Watch controls"></div>
<small class="wi-hint">Drag to rotate; pinch or use +/− to zoom. Use the slider (or scroll) to separate or assemble. Select a separated part for a closer look.</small>
</aside></details></div></header>
<section class="wi-stage" aria-label="Watch viewer. Drag or use arrow keys to rotate." tabindex="0">
<div class="wi-art">${svg}</div></section>
<section class="wi-notes" id="wi-notes" aria-labelledby="wi-notes-title" hidden>
<div class="wi-notes-head"><span>Field notes</span><button class="wi-notes-close" type="button" aria-label="Close field notes"><svg viewBox="0 0 16 16" width="16" height="16" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true"><path d="m4 4 8 8m0-8-8 8"/></svg></button></div>
<div class="wi-notes-copy" tabindex="0" role="group" aria-labelledby="wi-notes-title"><h3 id="wi-notes-title"></h3><p></p></div><span class="wi-notes-cue" aria-hidden="true" hidden>More below ↓</span>
</section>
<footer><div class="wi-id"><h2 id="wi-title">Overseas Dual Time</h2><small hidden></small><p class="wi-static-notice" hidden>Static illustration · 3D viewing is unavailable on this device.</p></div>
<div class="wi-split"><button data-c="assembled">Assembled</button>
<input aria-label="Exploded view" type="range" min="0" max="100" value="0" step="1">
<button data-c="split">Exploded</button></div>
<button data-c="flip">Turn over &nbsp; ↻</button></footer></article>`;
document.body.append(dlg);
const slider=dlg.querySelector('input'), split=dlg.querySelector('[data-c=split]');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const stage=dlg.querySelector('.wi-stage'),hint=dlg.querySelector('.wi-hint'),tools=dlg.querySelector('.wi-tools');
for(const [key,label,icon] of [['left','Rotate left','←'],['right','Rotate right','→'],['up','Tilt up','↑'],['down','Tilt down','↓'],['plus','Zoom in','+'],['minus','Zoom out','−'],['reset','Reset view','Reset']]){const b=document.createElement('button');b.type='button';b.dataset.c=key;b.title=label;b.setAttribute('aria-label',label);b.textContent=icon;tools.append(b)}
let rim,renderer,scene,cam,model,loading,origin,failed=false;
let pointerOpener=false,lastPointer=null;
function rememberPointer(e){lastPointer={x:e.clientX,y:e.clientY}}
dlg.addEventListener('pointermove',rememberPointer,{passive:true});
dlg.addEventListener('pointerdown',rememberPointer,{passive:true});
let spin,tilt,zoom,spread,goal,frame,previous,turnTarget,rotor=0;
let zoomTarget=1,chosen=-1,focusAmount=0,focusGoal=0,ray,gesture,stagePoint,transition;
const chooser=dlg.querySelector('select'), panel=dlg.querySelector('details');
const title=dlg.querySelector('h2'), assembled=dlg.querySelector('[data-c=assembled]');
function updateHeading(){
  title.textContent=focusGoal?chooser.selectedOptions[0].textContent:names[kind];
  assembled.hidden=!!focusGoal;
  slider.hidden=!!focusGoal;
  split.textContent=focusGoal?'‹  All parts':'Exploded';
  split.parentElement.classList.toggle('isolated',!!focusGoal);
}
dlg.addEventListener('pointerdown',e=>{if(!panel.contains(e.target))panel.open=false});
const tag=document.createElement('span');tag.className='wi-tag';tag.hidden=true;
stage.append(tag);
const cue=document.createElement('div');cue.className='part-cue';stage.append(cue);
const pins=Array.from({length:3},()=>{
  const pin=document.createElement('button');
  pin.className='part-pin';pin.hidden=true;
  pin.onpointerdown=e=>e.stopPropagation();
  pin.onclick=()=>{if(!busy)focusPart(Number(pin.dataset.index))};
  stage.append(pin);return pin;
});
const inspected=new Set();
try{
  const saved=JSON.parse(localStorage.getItem('desk-parts-v1'));
  if(Array.isArray(saved))for(const id of saved)inspected.add(id);
}catch{}
function guideParts(parts,w,h,moving){
  const isolated=focusGoal||focusAmount>.01;
  const show=!moving&&!isolated&&spread>=.6;
  const note=isolated?'Drag to rotate · All parts to return':show?'Select a part to inspect':'Drag to rotate · Pinch or use + / − to zoom';
  if(cue.textContent!==note)cue.textContent=note;
  const placed=[];
  const projection=show&&new T3.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
  const order=kind==='watch'?[1,4,6]:kind==='pen'?[2,0,parts.length-1]:[0,parts.length-1,Math.floor(parts.length/2)];
  for(const i of new Set([...order,...parts.keys()])){
    if(!show||placed.length===pins.length)break;
    const part=parts[i];if(!part)continue;
    const point=model.userData.centers?.[i]?.clone()||new T3.Vector3(.46,0,[.255,.17,.22,.16,0,-.14,-.30,-.34][i]);
    point.applyMatrix4(part.matrixWorld).project(cam);
    // Project the top of the component so the pin clears the surface as it turns.
    const bounds=new T3.Box3().setFromObject(part);
    bounds.applyMatrix4(projection);
    const x=(1+point.x)*w/2,y=(1-bounds.max.y)*h/2-16;
    if(x<19||y<19||x>w-19||y>h-48||placed.some(p=>Math.hypot(p.x-x,p.y-y)<58))continue;
    const pin=pins[placed.length];
    pin.hidden=inspected.has(kind+':'+i);
    if(pin.dataset.index!==String(i)||pin.title!==part.name){
      pin.dataset.index=i;pin.title=part.name;pin.setAttribute('aria-label','Inspect '+part.name);
    }
    pin.style.left=x.toFixed(1)+'px';pin.style.top=y.toFixed(1)+'px';
    placed.push({x,y});
  }
  pins.forEach((pin,i)=>{if(i>=placed.length)pin.hidden=true});
}

const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const progress=t=>t*t*(3-2*t);
const detail=dlg.querySelector('.wi-id small');
const captions=[
  'Sapphire · The clear cover over the dial',
  'Bezel · Six polished recesses',
  'Hands · Local time and a red UTC pointer',
  'Dial · Sunburst blue with a pointer date',
  'Case · Integrated steel links and crown',
  'Movement · 5110 DT/2 visual study',
  'Rotor · A weighted arc winds the spring',
  'Back · A clear window into the movement'
];
let driverYaw=.53,driverPitch=.31;
function focusPart(i){
  tag.hidden=true;
  if(!model)return;
  if(i>=0){
    if(chosen!==i)focusAmount=0;
    if(model.userData.parts[i].name==='Steering wheel'){
      driverYaw=spin;driverPitch=tilt;turnTarget=spin;
    }
    inspected.add(kind+':'+i);
    try{localStorage.setItem('desk-parts-v1',JSON.stringify([...inspected]))}catch{}
    chosen=i;
    focusGoal=1;
    window.dispatchEvent(new CustomEvent('desk-found',{detail:'part'}));
    slider.disabled=true;
    detail.textContent=kind==='watch'?captions[i]:model.userData.parts[i].name;
    zoom=zoomTarget=1;
  }else{
    focusGoal=0;
    slider.disabled=false;
    detail.textContent='Concept model · Illustrative movement';
  }
  chooser.value=String(i);
  if(panel.open)panel.querySelector('summary').focus();
  panel.open=false;updateHeading();
  if(reduce.matches)focusAmount=focusGoal;
  animate();
}
chooser.onchange=()=>focusPart(+chooser.value);
// Project the lowest link into the stage so its contact follows the bracelet.
const ground=document.createElement('div');
ground.className='wi-ground';stage.prepend(ground);
let lastGround='';
function shadeDesk(parts,w,h,height){
  const body=parts[4];
  let low=Infinity,x=0;
  const e=body.matrixWorld.elements;
  for(const p of model.userData.linkEnds){
    const y=e[1]*p.x+e[5]*p.y+e[9]*p.z+e[13];
    if(y<low){low=y;x=e[0]*p.x+e[4]*p.y+e[8]*p.z+e[12]}
  }
  const px=h/height,top=h*.5-low*px;
  const fade=body.visible?progress(clamp((travel-.76)/.24,0,1))*clamp((top/h-.62)*3.5,0,1)*body.scale.x:0;
  const key=[Math.round(w*.5+x*px),Math.round(top),Math.round(px),fade.toFixed(2)];
  const state=key.join(',');
  if(state===lastGround)return;
  lastGround=state;
  ground.style.cssText='left:'+key[0]+'px;top:'+key[1]+'px;width:'+key[2]*2.25+'px;opacity:'+key[3];
}
function paint(){
  if(failed||!dlg.open||!model)return;
  const w=stage.clientWidth,h=stage.clientHeight;
  if(!w||!h)return;
  // Keep the inspection framing, extending the frustum through the UI margins
  // during travel so a low desk position never clips the model.
  const moving=dlg.classList.contains('carrying');
  const r=stage.getBoundingClientRect(),cw=moving?innerWidth:w,ch=moving?innerHeight:h;
  if(cam.width!==cw||cam.height!==ch){
    renderer.setSize(cw,ch,false);
    cam.width=cw;cam.height=ch;
  }
  const aspect=w/h;
  const portrait=clamp((1.38-aspect)/.57,0,1);
  const t=progress(spread);
  const span=Math.max(4.91,2.95/aspect);
  const roll=portrait*1.54;
  // Fit the projected stack in both axes, including intermediate aspect ratios.
  const exploded=Math.max(4.99,9.5*Math.sin(roll)+1.1,5.10/aspect,
      (8.98*Math.cos(roll)+1.03)/aspect);
  const partHeight=chosen===4?Math.max(5.06,2.8/aspect):Math.max(2.13,2.23/aspect);
  let height=((span+(exploded-span)*t)*(1-focusAmount)+partHeight*focusAmount)/zoom;
  const prop=kind!=='watch',car=kind==='car';
  const portraitTurn=clamp((1.05-aspect)/.46,0,1);
  const selected=car&&chosen>=0?model.userData.parts[chosen].name:'';
  if(prop){
    const wide=(car?5.1:4.15)+(car?2.9:2.25)*t;
    const nib=kind==='pen'&&chosen===2;
    const closeups={
      wheel:[1.04,.89],brake:[.53,.49],wing:[2.08,1.26],cover:[1.97,1.37],unit:[1.1,.713]
    };
    const [partWidth,partDepth]=selected==='Steering wheel'?[.34,.226]:
      selected==='Cockpit'?[.88,.605]:selected==='Halo'?[1.025,.74]:selected==='Rear wing'?[1.56,1.18]:closeups[selected.split(' ').pop()]||[4.97,2.8];
    const tall=3.07+2.64*t;
    const narrow=car?tall+(partDepth-tall)*focusAmount:1.44-(nib?1.01*focusAmount:0);
    const length=chosen<0?wide:car?partWidth:nib?.7:2.4;
    const extent=wide+(length-wide)*focusAmount;
    const a=portraitTurn*Math.PI*.5;
    height=Math.max(narrow,extent*Math.sin(a)+narrow*Math.cos(a),
      (extent*Math.cos(a)+narrow*Math.sin(a))/aspect)/zoom;
  }
  if(selected==='Steering wheel'){
    const fit=Math.max(.226,.322/aspect)/zoom;
    height+=(fit-height)*focusAmount;
  }
  cam.top=height/2;cam.bottom=-cam.top;cam.right=cam.top*aspect;cam.left=-cam.right;
  if(moving){
    const unit=height/h;
    cam.left-=r.left*unit;cam.top+=r.top*unit;
    cam.right=cam.left+cw*unit;cam.bottom=cam.top-ch*unit;
  }
  cam.updateProjectionMatrix();
  const angle=progress(clamp(spread*1.55,0,1))*(1-focusAmount);
  model.rotation.set(tilt-.075*angle,spin-.635*angle,-.16+angle*(.07-portrait*1.37),'ZYX');
  if(prop){
    const overhead=car?t*(1-focusAmount):0;
    const turnSide=selected.includes(' right ')?Math.PI*focusAmount:0;
    const driver=selected==='Steering wheel'?focusAmount:0;
    model.rotation.set(tilt+.61*overhead-driverPitch*driver+(selected==='Cockpit'?.55*focusAmount:0)+(selected==='Power unit'?.22*focusAmount:0),spin-Math.atan2(Math.sin(driverYaw+Math.PI/2),Math.cos(driverYaw+Math.PI/2))*driver-.41*overhead+turnSide+(selected.endsWith('wing')?.54*focusAmount:0),
      (car?0:.24)+portraitTurn*1.39*(1-driver),'ZYX');
  }
  model.userData.explode(spread,focusAmount);
  if(!prop){
  model.userData.rotor.rotation.z=chosen===6?rotor*(1-focusAmount):rotor;
  model.userData.tick(new Date());
  }
  const parts=model.userData.parts;
  for(let j=0;j<parts.length;j++){
    const group=parts[j];
    group.visible=j===chosen||focusAmount<.999;
    if(j!==chosen){
      const sign=j<chosen?1:-1;
      group.position.z+=sign*focusAmount*6.5;
      group.scale.setScalar(1-focusAmount*.95);
    }else group.scale.setScalar(1);
  }
  const shift=prop||chosen<0?0:parts[chosen].position.z+[.255,.17,.22,.16,0,-.14,-.30,-.34][chosen];
  model.position.set(0,0,-shift*focusAmount).applyQuaternion(model.quaternion);
  if(prop){
    model.position.set(0,0,0);
    if(chosen>=0)model.position.copy(model.userData.centers[chosen]).add(parts[chosen].position)
      .multiplyScalar(-focusAmount).applyQuaternion(model.quaternion);
  }
  model.scale.setScalar(1);
  if(moving&&pose){
    // Lift before turning. Reverse the same path so the object reaches
    // its final angle and size before its contact shadow settles.
    const unit=height/h,blend=progress(clamp(travel/.16,0,1));
    // Clear the cushion vertically before drifting sideways. Let the last
    // few centimetres of descent happen with the desk rotation locked.
    const shift=travel*(.22+.78*travel);
    const turn=progress(clamp((travel-.13)/.85,0,1));
    const size=progress(clamp((travel-.09)/.91,0,1));
    const pixels=pose.scale+(1/unit-pose.scale)*size;
    const x=pose.x+(r.left+w/2-pose.x)*shift;
    const y=pose.y+(r.top+h/2-pose.y)*travel-Math.min(54,h*.09)*Math.sin(Math.PI*travel)*(1-travel);
    model.position.set((x-r.left-w/2)*unit,(r.top+h/2-y)*unit,0);
    model.scale.setScalar(pixels*unit);
    model.quaternion.slerp(pose.q,1-turn);

    // The desk uses an off-axis perspective camera. At contact, reproduce
    // its homogeneous divide around the inspection model's centre (z=0).
    // Release perspective only after the two renders have stopped overlapping.
    const k=(1-progress(clamp((travel-.16)/.55,0,1)))/(pose.focal*unit);
    const m=cam.projectionMatrix.elements;
    m[8]=pose.cx*k;m[9]=pose.cy*k;m[11]=-k;
    m[12]+=cam.position.z*m[8];m[13]+=cam.position.z*m[9];m[15]-=cam.position.z*k;
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    origin.carry(pose,x,y,pixels,model.quaternion,blend);
    renderer.domElement.style.opacity=String(blend);
    if(blend===0)return;
  }else renderer.domElement.style.opacity='1';
  // Move the strip reflection across the finish as it enters the light.
  const lit=progress(clamp((travel-.12)/.78,0,1));
  rim.position.x=4.5-2.7*lit;
  rim.intensity=lit*(car?2.1:1.6);
  renderer.toneMappingExposure=.82+lit*(car?.22:.16);
  renderer.render(scene,cam);
  guideParts(parts,w,h,moving);
  if(!prop)shadeDesk(parts,w,h,height);
  else{
    // Project the long axis so the soft shadow follows rotation on phones too.
    const m=model.matrixWorld.elements,px=h/height;
    const length=car?4.6:3.8;
    const width=px*(length*Math.abs(m[0])+(car?1.55:.36)*Math.abs(m[8])+.42);
    const drop=px*(length*Math.abs(m[1])*.5+(car?.68:.31));
    const alpha=progress(clamp((travel-.65)/.35,0,1))*(1-t)*(1-focusAmount);
    ground.style.cssText='left:50%;top:'+(h/2+drop)+'px;width:'+width+'px;opacity:'+alpha*.76+';aspect-ratio:9;transform:translate(-50%,-50%)';
  }
}
function loop(now){
  frame=0;
  if(!dlg.open||!model||dlg.classList.contains('carrying'))return;
  const dt=Math.min(65,now-previous||16);previous=now;
  const ease=reduce.matches?1:1-Math.exp(-dt/105);
  if(transition){
    const f=reduce.matches?1:clamp((now-transition.at)/transition.duration,0,1);
    spread=transition.from+(goal-transition.from)*f;
    if(f>=1)transition=null;
  }else spread+=(goal-spread)*ease;
  if(Math.abs(goal-spread)<.0005)spread=goal;
  slider.value=Math.round(spread*100);
  slider.style.setProperty('--amount',slider.value+'%');
  spin+=(turnTarget-spin)*ease;
  if(Math.abs(turnTarget-spin)<.001)spin=turnTarget;
  focusAmount+=(focusGoal-focusAmount)*ease;
  if(Math.abs(focusAmount-focusGoal)<.001)focusAmount=focusGoal;
  if(!focusGoal&&!focusAmount)chosen=-1;
  zoom+=(zoomTarget-zoom)*ease;
  if(Math.abs(zoom-zoomTarget)<.001)zoom=zoomTarget;
  const active=zoom!==zoomTarget||transition||goal!==spread||turnTarget!==spin||focusAmount!==focusGoal;
  // The weight settles toward six rather than winding up on every flip.
  const rotorTarget=-.08+.21*Math.sin(spin)-tilt*.4+spread*.12;
  const impulse=clamp(turnTarget-spin,-1,1)*.88;
  rotor+=(rotorTarget+(reduce.matches?0:impulse)-rotor)*ease;
  const ticking=kind==='watch'&&!reduce.matches;
  if(ticking&&(spread>.32||focusGoal||Math.cos(spin)<0))model.userData.wind(now/1000);
  paint();
  if(ticking||active||Math.abs(rotor-rotorTarget)>.003)animate();
}
function animate(){if(!frame)frame=requestAnimationFrame(loop)}
function separate(value,manual=false){
  tag.hidden=true;
  if(value>=.6&&goal<.6)window.dispatchEvent(new CustomEvent('desk-found',{detail:'split'}));
  goal=clamp(value,0,1);
  if(goal>0)zoomTarget=Math.min(zoomTarget,1);
  updateHeading();
  transition=null;
  if(manual||reduce.matches){
    spread=goal;slider.value=Math.round(value*100);
  }else{
    transition={from:spread,at:performance.now(),duration:Math.max(320,1350*Math.abs(goal-spread))};
  }
  animate();
}
function scrub(amount){
  if(focusGoal)return;
  separate(goal+amount,true);
}
slider.oninput=()=>separate(+slider.value/100,true);
// A still watch needs just one clock update per second in reduced motion.
setInterval(()=>{
  if(!failed&&dlg.open&&!document.hidden&&kind==='watch'&&model&&reduce.matches)animate();
},1000);
reduce.addEventListener('change',()=>{if(dlg.open&&model&&!failed)animate()});
// One static plate for the out-of-focus window and reflected light on walnut.
function studioBackdrop(){
  const plate=document.createElement('canvas');
  plate.width=1600;plate.height=900;plate.className='wi-room';
  plate.setAttribute('aria-hidden','true');
  const k=plate.getContext('2d');
  let seed=12345;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  function pool(x,y,r,color){
    const g=k.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,'transparent');
    k.fillStyle=g;k.fillRect(x-r,y-r,2*r,2*r);
  }
  k.fillStyle='#0a101b';k.fillRect(0,0,1600,900);
  pool(1200,100,560,'#25416a');
  for(let i=0;i<50;i++){
    const x=850+rand()*800,y=30+rand()*236;
    pool(x,y,9+rand()*26,rand()>.73?'#ffb86dbf':'#91bafa60');
  }
  for(const x of [958,978,1145,1159,1430,1447,1466]){
    pool(x,100+Math.sin(x*.027)*46,22,'#ffb863cf');
  }
  for(let i=0;i<1600;i++){
    const x=760+rand()*840,y=rand()*300;
    k.fillStyle='rgba(190,218,253,'+rand()*.28+')';
    k.fillRect(x,y,rand()*2,rand()**4*19+2);
  }
  k.filter='blur(10px)';k.fillStyle='#090b11';
  k.fillRect(716,-30,121,420);k.fillRect(1220,-30,44,420);
  k.fillRect(0,290,1600,160);k.filter='none';
  pool(130,40,750,'#94532a');
  k.save();k.transform(1,.085,0,1,0,382);
  k.fillStyle='#281c19';k.fillRect(0,0,1600,600);
  pool(177,277,550,'#b16a39');pool(96,267,190,'#edac6585');pool(1380,25,790,'#1c2b43');
  for(let i=0;i<16000;i++){
    const x=rand()*1800-200,y=rand()*540;
    k.fillStyle=rand()>.5?'#ffdaa00c':'#0c060c19';
    k.fillRect(x,y,rand()**3*270,rand()*2);
  }
  k.restore();
  const shade=k.createLinearGradient(0,0,0,900);
  shade.addColorStop(0,'#06050938');shade.addColorStop(.5,'#06050972');
  shade.addColorStop(.71,'#06050940');shade.addColorStop(1,'#060509eb');
  k.fillStyle=shade;k.fillRect(0,0,1600,900);
  dlg.prepend(plate);return plate;
}
// Once the room has been baked into the reflections, reuse the canvas for
// a matte sweep. Keep the brightest area behind the silhouette on narrow screens.
function finishBackdrop(id){
  const plate=dlg.querySelector('.wi-room');
  if(plate.dataset.finish===id)return;
  plate.dataset.finish=id;
  const k=plate.getContext('2d');
  const [base,key,edge,floor]={
    watch:['#0b111b','#51667c','#9e724e','#495363'],
    pen:['#140f11','#947253','#506279','#75503a'],
    car:['#101117','#555966','#983431','#53434a']
  }[id];
  k.fillStyle=base;k.fillRect(0,0,1600,900);
  function glow(x,y,w,h,color,angle=0){
    k.save();k.translate(x,y);k.rotate(angle);k.scale(w,h);
    const g=k.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,color);g.addColorStop(.48,color+'80');g.addColorStop(1,color+'00');
    k.fillStyle=g;k.fillRect(-1,-1,2,2);k.restore();
  }
  glow(1360,490,720,310,edge,-.42);
  glow(585,330,990,460,key,.38);
  glow(780,684,1020,170,floor);
  const shade=k.createLinearGradient(0,0,0,900);
  for(const [stop,color] of [[0,'#050509bc'],[.36,'#05050908'],[.76,'#05050933'],[1,'#050509ee']])shade.addColorStop(stop,color);
  k.fillStyle=shade;k.fillRect(0,0,1600,900);
}
// Reflect the original window, walnut and amber pool even in the studio.
// Linear radiances above 1 keep a bright edge as the watch turns.
function lightRoom(T,plate){
  const env=new T.Scene();
  env.background=new T.Color(.018,.021,.032);
  function panel(x,y,z,w,h,r,g,b,map=null){
    const plane=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({
      color:new T.Color(r,g,b),map,side:T.DoubleSide,toneMapped:false
    }));
    plane.position.set(x,y,z);plane.lookAt(0,0,0);env.add(plane);
    return plane;
  }
  const view=new T.CanvasTexture(plate);
  view.colorSpace=T.SRGBColorSpace;
  panel(0,0,-5,14,8,2.8,2.8,3.3,view);
  panel(-4,1.15,2.45,1.7,7,4.2,2.43,1.39).rotateZ(-.19);
  panel(-2,1,4,1.19,6.5,1.04,.92,.85).rotateZ(.21);
  panel(-.6,3.6,1.2,6,2.1,2.4,2.33,2.28);
  panel(0,-3.4,.2,9,8,.31,.142,.071);
  panel(-2.1,-2.8,1,4,1,.89,.42,.18);
  panel(1.7,-.45,4.3,1,6,1.57,1.78,2.24).rotateZ(.22);
  for(const z of [-2.6,-.63,1.34]){
    panel(4,1.2,z,1.8,4.8,.52,.78,1.25);
    panel(3.95,2.3,z,.18,4,1.6,2.45,3.8);
  }
  panel(1.2,3,-3,5,.42,3.8,4.25,5);
  panel(-3,.5,-2.5,.42,6,4,2.7,1.6);
  const pm=new T.PMREMGenerator(renderer);
  scene.environment=pm.fromScene(env,.012).texture;
  pm.dispose();view.dispose();
  env.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});
  rim=new T.DirectionalLight(0xc1dbff,0);rim.position.set(4.5,3,-4);scene.add(rim);
  scene.add(new T.HemisphereLight(0xffebd8,0x735345,.38));
  for(const [x,y,z,p] of [[-3,4,3,1.35],[4,1,3,.64],[-4,2,-3,1.28]]){
    const l=new T.DirectionalLight(x<0?0xffdfbf:0xd2e2ff,p);
    l.position.set(x,y,z);scene.add(l);
  }
}
async function init(){
  if(loading)return loading;
  return loading=(async()=>{
    try{
      const [T,watchModule,props]=await Promise.all([
        import('./vendor/three.module.min.js'),import('./watch-model.js?v=pickup3'),
        import('./src/scene/props.js?v=pickup3')
      ]);
      T3=T;buildWatch=watchModule.prepareWatch;inspectProp=props.prepareProp;
      renderer=new T.WebGLRenderer({alpha:true,antialias:true});
      renderer.setPixelRatio(Math.min(Math.max(devicePixelRatio,1.45),2));
      renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.97;
      scene=new T.Scene();cam=new T.OrthographicCamera(-3,3,3,-3,.1,50);cam.position.z=12;
      await pause();
      const plate=studioBackdrop();
      await pause();
      lightRoom(T,plate);
      ray=new T.Raycaster();stagePoint=new T.Vector2();
      chooser.disabled=false;
      stage.append(renderer.domElement);stage.classList.add('wi-ready');
    }catch(e){
      failed=true;renderer?.domElement.remove();dlg.querySelector('.wi-room')?.remove();
      stage.classList.remove('wi-ready');renderer?.dispose();
    }
  })();
}
function reset(){
  spin=turnTarget=kind==='car'?.53:kind==='pen'?-.13:-.29;tilt=kind==='car'?.31:kind==='pen'?1.12:.11;zoom=zoomTarget=1;rotor=0;
  chosen=-1;focusGoal=focusAmount=0;slider.disabled=false;
  chooser.value='-1';detail.textContent='Concept model · Illustrative movement';
  separate(0,true);
}
let busy=false,travel=1,pose=null,kind='watch',T3,inspectProp,buildWatch;
const models=new Map(),names={watch:'Overseas Dual Time',pen:'Platinum #3776 Century',car:'SF-26 · 44'};
const fieldNotes={
  watch:"For me, this is an endgame watch. I love how versatile it is, but what really draws me in is the finishing. The longer I look at it, the more little details I notice, and that's what makes it so special to me.",
  pen:"My very first fountain pen, and the one that got me into the hobby. It makes even an ordinary page of notes feel a little more deliberate. There’s something particularly satisfying about finding an ink and nib combination that feels just right.",
  car:"I've always been a Lewis Hamilton supporter. Beyond watching him race, what keeps me interested in F1 is everything that goes on behind the scenes. I find it fascinating how a small engineering decision or a change in strategy can completely alter the outcome of a race."
};
const notesPane=dlg.querySelector('#wi-notes'), notesToggle=dlg.querySelector('.wi-notes-toggle');
const notesClose=notesPane.querySelector('.wi-notes-close'), notesCopy=notesPane.querySelector('.wi-notes-copy'),notesCue=notesPane.querySelector('.wi-notes-cue');
function updateNotesCue(){
  notesCue.hidden=notesPane.hidden||notesCopy.scrollHeight-notesCopy.clientHeight-notesCopy.scrollTop<=2;
}
notesCopy.addEventListener('scroll',updateNotesCue,{passive:true});
new ResizeObserver(updateNotesCue).observe(notesCopy);
function showNotes(show,moveFocus=false){
  if(show)panel.open=false;
  notesPane.hidden=!show;
  dlg.classList.toggle('wi-notes-open',show);
  notesToggle.setAttribute('aria-expanded',String(show));
  if(show)notesCopy.scrollTop=0;
  updateNotesCue();
  if(moveFocus)(show?notesClose:notesToggle).focus({preventScroll:true});
}
notesToggle.addEventListener('click',()=>{if(!busy)showNotes(notesPane.hidden,true)});
notesClose.addEventListener('click',()=>showNotes(false,true));
panel.addEventListener('toggle',()=>{if(panel.open&&!notesPane.hidden)showNotes(false)});

function setInspectorLabels(id,isStatic=false){
  const label=names[id];
  stage.setAttribute('aria-label',isStatic?label+' static illustration':label+' viewer. Drag or use arrow keys to rotate.');
  tools.setAttribute('aria-label',label+' controls');
}
function showStatic(id){
  dlg.classList.add('wi-static');
  panel.hidden=slider.parentElement.hidden=dlg.querySelector('[data-c=flip]').hidden=true;
  dlg.querySelector('.wi-static-notice').hidden=false;
  stage.removeAttribute('tabindex');
  stage.setAttribute('role','img');
  setInspectorLabels(id,true);
  const art=stage.querySelector('.wi-art');
  if(id==='watch')art.innerHTML=svg;
  else{
    const image=new Image();
    image.src=new URL(id==='pen'?'./prop-assets/fountain-pen.webp':'./prop-assets/open-wheel.webp',import.meta.url);
    image.alt='';
    art.replaceChildren(image);
  }
  title.textContent=names[id];
  dlg.showModal();
  dlg.querySelector('[data-c=close]').focus();
}
// A hover, keyboard focus and click can all target the same object.
// Share one preparation job. Keep the live inspector untouched until mount.
function prepare(btn){
  const id=btn.dataset.deskItem||'watch';
  if(!models.has(id)){
    const pending=(async()=>{
      await init();
      if(failed)return;
      const object=id==='watch'?await buildWatch(T3,true,btn.inspectionSource):await inspectProp(T3,id,btn.inspectionSource);
      await renderer.compileAsync(object,cam,scene);
      // Upload the buffers on a tiny hidden canvas before the lift. Never
      // replace the scene while another object is being inspected.
      if(!dlg.open&&(!busy||origin===btn)){
        if(model)scene.remove(model);
        renderer.setSize(8,8,false);cam.width=cam.height=0;
        scene.add(object);renderer.render(scene,cam);scene.remove(object);
      }
      return object;
    })();
    models.set(id,pending);
    pending.catch(()=>models.delete(id));
  }
  return models.get(id);
}
function mount(id,object){
  if(model)scene.remove(model);
  kind=id;
  setInspectorLabels(id);
  model=object;scene.add(model);
  chooser.length=1;
  model.userData.parts.forEach((g,i)=>chooser.add(new Option(g.name,i)));
  lastGround='';
  finishBackdrop(id);
}
function transfer(out){
  const duration=reduce.matches||!pose?0:out?820:710;
  let width=innerWidth,height=innerHeight,previousTime,elapsed=0;
  busy=true;dlg.classList.add('carrying');
  function step(now){
    // Do not skip lift-off when a shader compiles on the first frame.
    // A queued animation timestamp can predate the synchronous first paint.
    if(previousTime!==undefined)elapsed+=clamp(now-previousTime,0,50);
    previousTime=Math.max(previousTime??now,now);
    const t=duration?clamp(elapsed/duration,0,1):1;
    // Longer ease into the viewing pose, shorter approach back to the desk.
    const u=out?t:1-t;
    travel=progress(u)+(out?1.8:-1.2)*u*u*(1-u)*(1-u);
    if(width!==innerWidth||height!==innerHeight){
      width=innerWidth;height=innerHeight;pose=origin.deskPose?.();
    }
    dlg.style.setProperty('--room-scale',1+.075*(1-travel));
    dlg.style.setProperty('--chrome',progress(clamp((travel-.77)/.23,0,1)));
    dlg.style.setProperty('--carry',progress(clamp((travel-.07)/.7,0,1)));
    paint();
    if(t<1){requestAnimationFrame(step);return}
    if(!out){origin.land?.();dlg.close()}
    dlg.classList.remove('carrying');busy=false;
    if(out){paint();animate()}
  }
  step(performance.now());
}
async function open(e){
  if(busy||dlg.open)return;
  busy=true;origin=e.currentTarget;
  // Keyboard/assistive activation has click detail 0. Keep its visible focus on return.
  pointerOpener=e.detail>0&&origin.matches('.wi-desk[data-desk-item]');
  if(pointerOpener)rememberPointer(e);
  delete origin.dataset.pointerReturn;
  const noteKind=origin.dataset.deskItem||'watch';
  showNotes(false);
  notesPane.querySelector('h3').textContent=names[noteKind];
  notesCopy.querySelector('p').textContent=fieldNotes[noteKind];
  origin.setAttribute('aria-busy','true');
  origin.beginLift?.();
  // On a direct activation give the desk its first visible frame before
  // creating the inspector context or starting a new subassembly.
  if(origin.beginLift&&!reduce.matches&&!models.has(noteKind)){
    await new Promise(resolve=>requestAnimationFrame(()=>setTimeout(resolve,0)));
  }
  let object;
  try{object=await prepare(origin)}catch(e){console.warn('Inspector preparation failed',e);failed=true}
  origin.removeAttribute('aria-busy');
  if(failed){origin.endLift?.();busy=false;showStatic(noteKind);return}
  mount(noteKind,object);
  reset();
  pose=origin.deskPose?.();origin.endLift?.();
  dlg.showModal();dlg.querySelector('[data-c=close]').focus();
  transfer(true);
}
function putDown(){
  if(busy||!dlg.open)return;
  // Set this before native dialog.close() restores focus, avoiding a one-frame flash.
  if(pointerOpener)origin.dataset.pointerReturn='quiet';
  showNotes(false);panel.open=false;tag.hidden=true;
  if(failed){dlg.close();return}
  busy=true;pts.clear();
  turnTarget=spin;
  if(focusGoal)focusPart(-1);
  separate(0);zoomTarget=1;
  if(transition)transition.duration=350;
  const join=()=>{
    if(!reduce.matches&&(focusAmount>.01||spread>.002||Math.abs(zoom-1)>.02)){
      requestAnimationFrame(join);return;
    }
    chosen=-1;focusAmount=spread=0;transition=null;zoom=1;
    pose=origin.deskPose?.();transfer(false);
  };
  join();
}
dlg.oncancel=e=>{e.preventDefault();if(!notesPane.hidden)showNotes(false,true);else putDown()};
// Wait for deliberate interest before allocating inspector resources.
desk.dataset.deskItem='watch';desk.onclick=plain.onclick=open;
for(const id of ['car','pen']){
  const btn=document.createElement('button');
  btn.type='button';btn.className='wi-desk other-prop';btn.dataset.deskItem=id;
  btn.setAttribute('aria-label',id==='car'?'Inspect the Formula 1 model':'Inspect the fountain pen');
  const label=document.createElement('span');label.textContent=id==='car'?'Inspect Formula 1 model':'Inspect fountain pen';btn.append(label);
  btn.onclick=open;desk.parentNode.append(btn);
}
for(const btn of desk.parentNode.querySelectorAll('.wi-desk[data-desk-item]')){
  let dwell;
  const warm=()=>{
    if(!busy&&!dlg.open&&!document.hidden&&!failed)prepare(btn);
  };
  btn.addEventListener('pointerenter',e=>{
    if(e.pointerType!=='touch')dwell=setTimeout(warm,110);
  });
  btn.addEventListener('pointerleave',()=>clearTimeout(dwell));
  btn.addEventListener('focus',()=>{if(btn.matches(':focus-visible'))warm()});
  // Forget stale mouse focus only on blur or deliberate keyboard input, not mousemove.
  const resumeKeyboard=()=>{delete btn.dataset.pointerReturn};
  btn.addEventListener('blur',resumeKeyboard);
  btn.addEventListener('keydown',e=>{if(e.key!=='Escape')resumeKeyboard()});
  btn.addEventListener('pointerleave',()=>{
    if(!dlg.open&&btn.hasAttribute('data-pointer-return'))btn.dataset.pointerReturn='away';
  });
}
window.addEventListener('hashchange',()=>{
  if(location.hash==='#watch'&&!dlg.open)desk.click();
});
function cmd(k){
  if(k==='close'){putDown();return}
  if(busy)return
  if(failed)return;
  if(k==='split'){
    if(focusGoal)focusPart(-1);
    else separate(1);
  }
  if(k==='assembled')separate(0);
  if(k==='flip')turnTarget+=Math.PI;
  if(k==='left')turnTarget-=.27;
  if(k==='right')turnTarget+=.27;
  if(k==='up')tilt-=.22;
  if(k==='down')tilt+=.22;
  if(k==='plus')zoomTarget*=1.22;
  if(k==='minus')zoomTarget/=1.22;
  if(k==='reset'){panel.open=false;reset()}
  zoomTarget=clamp(zoomTarget,.65,2.6);tilt=clamp(tilt,-Math.PI/2,Math.PI/2);
  animate();
}
dlg.onclick=e=>{const b=e.target.closest('[data-c]');if(b)cmd(b.dataset.c)};
dlg.addEventListener('close',()=>{
  showNotes(false);panel.open=false;pts.clear();
  if(location.hash==='#watch')history.replaceState(null,'',location.pathname+location.search);
  (origin===plain&&document.querySelector('#plain-page').hidden?desk:origin)?.focus({preventScroll:true});
  // If the cursor left during inspection, the next genuine hover should work immediately.
  if(pointerOpener&&lastPointer&&!origin.contains(document.elementFromPoint(lastPointer.x,lastPointer.y))){
    origin.dataset.pointerReturn='away';
  }
});
window.addEventListener('keydown',e=>{
  if(dlg.open&&!notesPane.hidden){
    if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();showNotes(false,true);return}
    if(notesPane.contains(e.target))return;
  }
  if(dlg.open&&panel.open&&e.key==='Escape'){e.preventDefault();panel.open=false;panel.querySelector('summary').focus();return}
  if(dlg.open&&busy){e.preventDefault();e.stopImmediatePropagation();return}
  if(!dlg.open||failed&&e.key!=='Escape'||e.target===chooser&&e.key!=='Escape'||e.target===slider&&e.key!=='Escape')return;
  if(e.key==='PageUp'||e.key==='PageDown'){
    e.preventDefault();if(!focusGoal)separate(e.key==='PageUp'?1:0);return;
  }
  const k={Escape:focusGoal?'split':'close',ArrowLeft:'left',ArrowRight:'right',
    ArrowUp:'up',ArrowDown:'down','+':'plus','=':'plus','-':'minus',Home:'reset'}[e.key];
  if(k){e.preventDefault();e.stopImmediatePropagation();cmd(k)}
},true);
const pts=new Map();
function dist(){const [a,b]=pts.values();return Math.hypot(a.x-b.x,a.y-b.y)}
function pick(e){
  if(busy||!model||focusGoal||spread<.6)return -1;
  const r=stage.getBoundingClientRect();
  stagePoint.set((e.clientX-r.left)*2/r.width-1,1-(e.clientY-r.top)*2/r.height);
  ray.setFromCamera(stagePoint,cam);
  let part=ray.intersectObject(model,true)[0]?.object;
  while(part&&part.parent!==model)part=part.parent;
  // Preserve exact hits. Only expand into empty space around the small hub.
  if(!part&&kind==='car'){
    const i=model.userData.parts.findIndex(p=>p.name==='Steering wheel');
    if(i>=0){
      const hub=model.userData.centers[i].clone().applyMatrix4(model.userData.parts[i].matrixWorld).project(cam);
      if(Math.hypot((hub.x-stagePoint.x)*r.width/2,(hub.y-stagePoint.y)*r.height/2)<22)return i;
    }
  }
  return model.userData.parts.indexOf(part);
}
stage.onpointerleave=()=>tag.hidden=true;
stage.onpointerdown=e=>{
  tag.hidden=true;
  if(failed||busy||e.button!==0)return;
  stage.setPointerCapture(e.pointerId);
  pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
  gesture=pts.size===1?{x:e.clientX,y:e.clientY}:null;
};
stage.onpointermove=e=>{
  if(failed)return;
  const prev=pts.get(e.pointerId);
  if(!prev){
    const part=pick(e);
    stage.style.cursor=part>=0?'pointer':'grab';
    tag.hidden=part<0;
    if(part>=0){
      tag.textContent=model.userData.parts[part].name;
      const bounds=stage.getBoundingClientRect();
      tag.style.left=clamp(e.clientX-bounds.left+14,0,bounds.width-tag.offsetWidth)+'px';
      tag.style.top=clamp(e.clientY-bounds.top+16,0,bounds.height-tag.offsetHeight)+'px';
    }
    return;
  }
  stage.style.cursor='grabbing';
  if(gesture&&Math.hypot(gesture.x-e.clientX,gesture.y-e.clientY)>5)gesture=null;
  const d=pts.size===2?dist():0;
  pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(d)zoomTarget=zoom=clamp(zoom*dist()/d,.65,2.6);
  else if(pts.size===1){
    turnTarget=spin+=(e.clientX-prev.x)*.012;
    tilt=clamp(tilt+(e.clientY-prev.y)*.01,-Math.PI/2,Math.PI/2);
  }
  animate();
};
stage.onpointerup=e=>{
  if(gesture){
    const part=pick(e);
    if(part>=0)focusPart(part);
  }
  gesture=null;pts.delete(e.pointerId);stage.style.cursor='grab';
};
stage.onpointercancel=stage.onlostpointercapture=e=>{pts.delete(e.pointerId);gesture=null};
stage.addEventListener('wheel',e=>{
  if(failed)return;
  e.preventDefault();
  if(busy)return;
  const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?500:1);
  if(e.ctrlKey||e.shiftKey||focusGoal)zoomTarget=clamp(zoomTarget*Math.exp(-delta*.002),.65,2.6);
  else scrub(-delta/640);
  animate();
},{passive:false});
// The transfer loop already draws on resize. Avoid a second render when
// the modal opens, and give the large MSAA buffer back after the visit.
new ResizeObserver(()=>{if(!busy)paint()}).observe(stage);
let releaseTimer;
function shrinkInspector(){
  if(!dlg.open&&!busy&&renderer&&!failed){
    renderer.setSize(1,1,false);cam.width=cam.height=0;
  }
}
dlg.addEventListener('close',()=>{
  clearTimeout(releaseTimer);
  releaseTimer=setTimeout(shrinkInspector,8000);
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)shrinkInspector()});
if(location.hash==='#watch')desk.click();
