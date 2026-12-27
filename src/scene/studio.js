const controls=[
 ['power','Reading lamp',0,200],['warmth','Lamp warmth',-100,100],
 ['screen','Monitor glow',0,240],['windowLight','Window light',0,220],
 ['ev','Exposure',-2,2,.1],['shadow','Shadows',0,100],['reflection','Reflections',0,180]
];
const looks=[
 ['Original','#c1c9d5',100,0,100,100,0,100,100],
 ['Golden Hour','#ffba70',175,47,36,145,.3,75,140],
 ['Midnight','#697dea',34,-35,170,49,-.3,94,82],
 ['Noir','#a0a0a7',140,-72,4,8,-.6,100,28],
 ['Moonlight','#8ddaff',20,-96,75,195,.2,58,156],
 ['After Hours','#fa8764',119,84,210,30,-.2,85,128]
];
const modes=['Final','Clay','Wireframe','Materials','Lighting only','Normals'];
const values=look=>Object.fromEntries(controls.map(([id],i)=>[id,look[i+2]]));
const defaults={...values(looks[0]),mode:'Final',compare:false,second:'Wireframe',split:50};
const options=items=>items.map(name=>'<option>'+name+'</option>').join('');
const describe=(id,v)=>id==='ev'?(v>0?'+':'')+v.toFixed(1)+' EV':id==='warmth'?(v>0?'+':'')+v:v+'%';
const slider=([id,name,min,max,step=1])=>`<label class="mix-row"><span>${name}</span>
 <input type="range" aria-label="${name}" data-key="${id}" min="${min}" max="${max}" step="${step}"><output></output></label>`;

export function createStudio(dlg,engine){
 const app=dlg.querySelector('.pad-app');
 const root=document.createElement('section');
 root.className='studio';
 root.innerHTML=`
 <header><strong>Studio</strong>
  <button data-do="undo" aria-label="Undo last change" title="Undo last change"><svg viewBox="0 0 24 24"><path d="M9 4 3 10l6 6M3 10h11a7 7 0 0 1 7 7v2"/></svg></button>
  <button data-do="reset">Reset</button>
  <button data-do="live" aria-pressed="false"><i></i><span>Live</span></button>
 </header>
 <div class="mix-preview">
  <canvas aria-label="Desk lighting preview"></canvas>
  <input class="mix-divider" data-key="split" type="range" aria-label="Render comparison divider" min="0" max="100">
 </div>
 <div class="mix-bar">
  <div role="group" aria-label="Studio tools"><button data-tab="light">Lighting</button><button data-tab="render">Render</button></div>
  <select class="mix-presets" aria-label="Lighting preset">${options(looks.map(l=>l[0]))}<option disabled>Custom</option></select>
  <button data-do="compare" aria-pressed="false">Compare</button>
 </div>
 <div class="mix-controls">
  <div class="mix-light">
   <div class="mix-looks">${looks.map(([name,color],i)=>`<button data-look-id="${i}" style="--swatch:${color}"><i></i>${name}</button>`).join('')}</div>
   <select class="mix-pick" aria-label="Live lighting control">${options(controls.map(c=>c[1]))}</select>
   <div class="mix-sliders">${controls.map(slider).join('')}</div>
  </div>
  <div class="mix-render">
   <div class="mix-modes">${modes.map((name,i)=>`<button data-mode="${name}"><i class="ball-${i}"></i>${name}</button>`).join('')}</div>
   <div class="mix-pair">
    <select data-key="mode" aria-label="Main render mode">${options(modes)}</select>
    <select data-key="second" aria-label="Right render mode">${options(modes)}</select>
    <label>Split<input data-key="split" aria-label="Comparison position" type="range" min="0" max="100"></label>
   </div>
  </div>
 </div>`;
 const $=s=>root.querySelector(s),all=s=>root.querySelectorAll(s);
 const undo=$('[data-do=undo]'),live=$('[data-do=live]'),compare=$('[data-do=compare]');
 const presets=$('.mix-presets');
 const history=[];
 let settings={...defaults},tab='light',active=false,drag;
 function sync(){
  root.dataset.tab=tab;
  root.classList.toggle('split',settings.compare);
  undo.disabled=!history.length;
  for(const el of all('[data-key]')){
   const id=el.dataset.key,value=settings[id];
   el.value=value;
   if(el.type==='range'){
    el.style.setProperty('--pct',(value-el.min)/(el.max-el.min)*100+'%');
    if(el.nextElementSibling){
     const text=describe(id,value);
     el.nextElementSibling.textContent=text;
     el.setAttribute('aria-valuetext',text);
    }
   }
  }
  for(const el of all('[data-tab]'))el.setAttribute('aria-pressed',el.dataset.tab===tab);
  const index=looks.findIndex(look=>controls.every(([key],i)=>settings[key]===look[i+2]));
  presets.value=looks[index]?.[0]??'Custom';
  for(const el of all('[data-look-id]'))el.setAttribute('aria-pressed',+el.dataset.lookId===index);
  for(const el of all('[data-mode]'))el.setAttribute('aria-pressed',el.dataset.mode===settings.mode);
  compare.setAttribute('aria-pressed',settings.compare);
 }
 function save(){
  if(history.length===40)history.shift();
  history.push(settings);
 }
 function change(patch,remember=true){
  if(remember)save();
  settings={...settings,...patch};sync();
  engine.update(settings,controls.some(([id])=>id in patch));
 }
 const pick=$('.mix-pick');
 pick.onchange=()=>all('.mix-row').forEach((row,i)=>row.classList.toggle('chosen',i===pick.selectedIndex));
 pick.onchange();
 function toggleLive(on){
  dlg.classList.toggle('studio-live',on);
  live.setAttribute('aria-pressed',on);
  live.querySelector('span').textContent=on?'Done':'Live';
  live.setAttribute('aria-label',on?'Exit Live Control':'Live Control');
  $('.mix-controls').scrollTop=0;
 }
 function goBack(){
  if(!dlg.classList.contains('studio-live'))return false;
  toggleLive(false);return true;
 }
 function preset(i){change(values(looks[i]))}
 presets.onchange=()=>preset(presets.selectedIndex);
 root.onclick=e=>{
  const button=e.target.closest('button');
  if(!button)return;
  const {tab:next,mode,lookId,do:action}=button.dataset;
  if(next){
   tab=next;$('.mix-controls').scrollTop=0;
   if(tab==='light'&&(settings.mode!=='Final'||settings.compare))change({mode:'Final',compare:false});
   else sync();
  }else if(mode)change({mode});
  else if(lookId!==undefined)preset(+lookId);
  else if(action==='reset')change(defaults);
  else if(action==='undo'){
   const previous=history.pop();
   if(previous.compare||previous.mode!=='Final')tab='render';
   change(previous,false);
  }else if(action==='live')toggleLive(!dlg.classList.contains('studio-live'));
  else if(action==='compare')change({compare:!settings.compare,second:settings.mode===settings.second?(settings.mode==='Final'?'Clay':'Final'):settings.second});
 };
 root.oninput=e=>{
  const el=e.target,key=el.dataset.key;
  if(!key)return;
  const value=el.type==='range'?Number(el.value):el.value;
  const patch={[key]:value};
  if(settings.compare&&key==='mode'&&value===settings.second)patch.second=settings.mode;
  if(key==='second'&&value===settings.mode)patch.mode=settings.second;
  change(patch,drag!==el);
  if(el.type==='range')drag=el;
 };
 root.onchange=root.onfocusout=()=>{drag=null};
 function open(){
  active=true;root.inert=false;app.classList.add('is-studio');
  app.querySelector('div').replaceChildren(root);
  toggleLive(false);sync();engine.open($('canvas'),settings);
 }
 function close(){
  if(!active)return;
  active=false;root.inert=true;drag=null;toggleLive(false);engine.close();
 }
 return {open,close,goBack};
}
