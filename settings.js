'use strict';
// Store only the local desktop preferences. Weather already has its own saved preset.
const deskSettings=(()=>{
 const key='desk-settings-v1';
 const themes={midnight:'Midnight',graphite:'Graphite',plum:'Plum'};
 const accents={blue:['Blue','#236cda'],violet:['Violet','#7952ce'],pink:['Rose','#b53972'],orange:['Amber','#a65616'],green:['Green','#257c55'],teal:['Teal','#067582']};
 const walls={starry:'Starry Night',viaduct:'Blue Hour',local:'Last Train',aurora:'Aurora'};
 const place=document.querySelector('#neighbourhood');
 const locations=Object.fromEntries([...place.options].map(o=>[o.value,o.text]));
 const defaults={place:'city',theme:'midnight',accent:'blue',wall:'starry',dim:0,solid:false,record:true,clock:'auto',motion:false,volume:100};
 const prefs={...defaults};
 let stored=true;
 try{
  const data=JSON.parse(localStorage.getItem(key)||'{}');
  for(const [k,v] of Object.entries(defaults)){
   const value=data[k],options={place:locations,theme:themes,accent:accents,wall:walls,clock:{auto:1,h12:1,h23:1}}[k];
   if(typeof value!==typeof v)continue;
   if(options&&!Object.hasOwn(options,value))continue;
   if(typeof v==='number'&&(value<0||value>(k==='dim'?65:100)))continue;
   prefs[k]=value;
  }
 }catch{stored=false}
 const screen=document.querySelector('.desktop-screen');
 let previousPlace;
 place.onchange=()=>{
  prefs.place=place.value;
  try{localStorage.setItem(key,JSON.stringify(prefs));stored=true}catch{stored=false}
  apply();
  const field=screen.querySelector('[data-outside-place]');
  if(field)field.value=prefs.place;
 };
 function persist(){
  try{localStorage.setItem(key,JSON.stringify(prefs));stored=true}catch{stored=false}
 }
 function apply(){
  place.value=prefs.place;
  if(previousPlace!==prefs.place){
   previousPlace=prefs.place;
   window.dispatchEvent(new Event('desk-location'));
  }
  for(const name of ['theme','accent','wall','solid','record','motion'])screen.dataset[name]=prefs[name];
  for(const surface of [screen,document.querySelector('#discovery'),document.querySelector('#city-view'),document.querySelector('#weather-panel'),document.querySelector('#sleep-view')]){
   surface.dataset.theme=prefs.theme;
   surface.dataset.solid=prefs.solid;
   surface.style.setProperty('--selection',accents[prefs.accent][1]);
  }
  screen.style.setProperty('--shade',prefs.dim/100);
 }
 apply();
 const categories=[
  ['appearance','Appearance','#626b83','M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M12 2v20M15 5v14m3-11v8','theme accent color colour transparency'],
  ['wallpaper','Wallpaper','#3386da','M3 5h18v14H3zM3 16l5-6 5 6 3-4 5 6M16 9h.1','background brightness dim'],
  ['desktop','Desktop & Menu Bar','#7163cf','M2 4h20v14H2zM2 8h20M9 21h6','clock time record widget motion'],
  ['weather','Weather','#1689d2','M6 16a4 4 0 1 1 .6-8A6 6 0 0 1 18 9a3.5 3.5 0 1 1 0 7ZM8 19l-1 2m6-2-1 2m6-2-1 2','rain dusk mist storm sky environment outside location harbour mountain river'],
  ['sound','Sound','#d94b68','M3 9h4l5-4v14l-5-4H3zM15 8q4 4 0 8m3-11q7 7 0 14','audio keyboard volume mute']
 ];
 function mount(win,host,api){
  win.classList.add('settings-window');
  const inner=s=>host.querySelector(s);
  const symbol=path=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'"/></svg>';
  host.innerHTML=`<nav aria-label="System Settings">
   <label class="pref-search">${nightFiles.icon('search')}<input type="search" placeholder="Search" aria-label="Search settings"></label>
   <button class="pref-profile"><b>KG</b><span>Keith Goh<small>View profile</small></span></button>
   ${categories.map(([id,title,tint,path])=>`<button data-pane="${id}"><i style="background-color:${tint}">${symbol(path)}</i>${title}</button>`).join('')}
   <p hidden>No matching settings</p>
   <button class="pref-reset">Restore Defaults…</button>
   <p class="pref-storage" role="status" hidden>Changes last this visit only.</p>
  </nav><section class="pref-detail"><header><button class="pref-back" aria-label="All settings">${nightFiles.icon('back')}</button><h2></h2></header><div class="pref-content"></div></section>`;
  const content=inner('.pref-content'),query=inner('input'),nav=inner('nav');
  const row=(label,control,detail='')=>`<div class="pref-row"><div>${label}${detail?'<small>'+detail+'</small>':''}</div>${control}</div>`;
  const toggle=(k,label,description)=>row(label,`<button role="switch" aria-label="${label}" data-switch="${k}"></button>`,description);
  const range=(k,label,max)=>row(label,`<div class="pref-range"><input type="range" min="0" max="${max}" value="${prefs[k]}" aria-label="${label}" data-range="${k}"><output>${prefs[k]}%</output></div>`);
  const choices=(k,options,art)=>`<div class="pref-choices ${k}">${Object.entries(options).map(([id,label])=>`<button data-choice="${k}" data-value="${id}">${art(id)}${label}</button>`).join('')}</div>`;
  const pages={
   appearance:()=>`<div class="pref-group">${choices('theme',themes,id=>`<div data-theme="${id}" class="style-sample"><i></i><b></b></div>`)}
    ${row('Accent colour','<div class="pref-swatches">'+Object.entries(accents).map(([id,[name,color]])=>`<button title="${name}" aria-label="${name}" data-choice="accent" data-value="${id}" style="--swatch:${color}"></button>`).join('')+'</div>')}</div>
    <div class="pref-group">${toggle('solid','Reduce transparency','Use solid backgrounds for menus and sidebars.')}</div>`,
   wallpaper:()=>`<div class="pref-group">${choices('wall',walls,id=>`<div class="wall-sample" data-wall="${id}"></div>`)}
    ${range('dim','Dim wallpaper',65)}</div>`,
   desktop:()=>`<div class="pref-group">${toggle('record','Show record player')}${toggle('motion','Reduce window motion','Skip animations when opening, zooming and minimising windows.')}</div>
    <div class="pref-group">${row('Clock format','<select aria-label="Clock format"><option value="auto">Automatic</option><option value="h12">12-hour</option><option value="h23">24-hour</option></select>','The clock hides on narrow displays.')}${row('Icon positions','<button data-clean>Clean Up</button>')}</div>`,
   weather:()=>`<div class="pref-group">${row('Outside','<select aria-label="Outside environment" data-outside-place>'+place.innerHTML+'</select>')}${choices('sky',Object.fromEntries(Object.entries(api.conditions).map(([id,c])=>[id,c[0]])),id=>`<div class="sky-sample ${id}">${symbol(api.conditions[id][5])}<strong>${api.conditions[id][1]}°</strong></div>`)}
    <div class="pref-row" data-forecast></div></div><p>Simulated weather for the view outside your window.</p>`,
   sound:()=>`<div class="pref-group">${toggle('sound','Interface sounds','Keyboard and game sounds start muted each visit.')}${range('volume','Keyboard volume',100)}${row('Mechanical keys','<button data-test>Test sound</button>')}</div>`,
   reset:()=>`<div class="pref-group"><div class="pref-row">Restore the original appearance, wallpaper, clock, record player, motion, sound, Station Quarter and rainy weather? Your notes and icon positions will stay as they are.</div>
    <div class="pref-row"><button data-cancel>Cancel</button><button data-confirm>Restore Defaults</button></div></div>`
  };
  function sync(){
   const volume=inner('[data-range=volume]');
   if(volume){volume.value=prefs.volume;volume.nextElementSibling.textContent=prefs.volume+'%'}
   const sky=document.documentElement.dataset.weather;
   for(const b of content.querySelectorAll('[data-choice]')){
    const k=b.dataset.choice;
    b.setAttribute('aria-pressed',String((k==='sky'?sky:prefs[k])===b.dataset.value));
   }
   for(const b of content.querySelectorAll('[data-switch]')){
    const k=b.dataset.switch;
    b.setAttribute('aria-checked',String(k==='sound'?api.audible():prefs[k]));
   }
   if(inner('[data-test]'))inner('[data-test]').disabled=!api.audible()||!prefs.volume;
   if(inner('select'))inner('select').value=inner('[data-outside-place]')?prefs.place:prefs.clock;
   if(inner('[data-forecast]')){
    const [name,temp,rain,wind,humidity]=api.conditions[sky];
    inner('[data-forecast]').innerHTML=[name+' · '+temp+'°C',rain+' mm/h rain',wind+' km/h wind',humidity+'% humidity'].map(text=>'<span>'+text+'</span>').join('');
   }
   inner('.pref-storage').hidden=stored;
  }
  function save(){
   apply();api.changed();
   persist();sync();
  }
  function show(id){
   host.dataset.page=id;
   host.classList.remove('pref-list');
   for(const button of nav.querySelectorAll('[data-pane]'))button.setAttribute('aria-current',String(button.dataset.pane===id));
   inner('h2').textContent=categories.find(c=>c[0]===id)?.[1]||'Restore Defaults';
   content.innerHTML=pages[id]();content.scrollTop=0;sync();
  }
  nav.querySelectorAll('[data-pane]').forEach(button=>button.onclick=()=>show(button.dataset.pane));
  query.oninput=()=>{
   const term=query.value.trim().toLowerCase();
   for(const [id,title,,,keywords] of categories)inner('[data-pane="'+id+'"]').hidden=!(title+' '+keywords).toLowerCase().includes(term);
   inner('nav p').hidden=!!inner('[data-pane]:not([hidden])');
  };
  query.onkeydown=e=>{if(e.key==='Enter')inner('[data-pane]:not([hidden])')?.click()};
  inner('.pref-profile').onclick=api.about;
  inner('.pref-reset').onclick=()=>show('reset');
  inner('.pref-back').onclick=()=>host.classList.add('pref-list');
  content.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   const {choice,value,switch:k}=b.dataset;
   if(choice==='sky')api.weather(value);
   else if(choice){prefs[choice]=value;save()}
   else if(k==='sound')api.sound();
   else if(k){prefs[k]=!prefs[k];save()}
   else if(b.hasAttribute('data-test'))api.test();
   else if(b.hasAttribute('data-clean')){api.clean();b.textContent='Done'}
   else if(b.hasAttribute('data-cancel'))show('appearance');
   else if(b.hasAttribute('data-confirm')){
    Object.assign(prefs,defaults);api.weather('rain');if(api.audible())api.sound();
    save();query.value='';query.oninput();show('appearance');
   }
  };
  content.oninput=e=>{
   const k=e.target.dataset.range;
   if(k){prefs[k]=e.target.valueAsNumber;e.target.nextElementSibling.textContent=prefs[k]+'%';save()}
   else if(e.target.matches('select')){prefs[e.target.matches('[data-outside-place]')?'place':'clock']=e.target.value;save()}
  };
  win.refreshSettings=sync;
  win.settingsPage=show;
  show('appearance');
 }
 function quickAdjust(volume,motion){
  prefs.volume=volume;prefs.motion=motion;
  apply();persist();screen.querySelector('.settings-window')?.refreshSettings();
 }
 return {prefs,mount,quickAdjust};
})();
