'use strict';
const $=s=>document.querySelector(s);
const items=[
['Projects','folder',''],
['About','folder',''],
['Unfinished','folder','<p class="kicker">ARCHIVE / EXPERIMENTS</p><h1>Unfinished</h1><p>Two small arcade experiments live in the Games folder.</p><p><b>Star Post</b> is a memory game: follow the radio call and deliver mail to the stars in order. <b>Night Parcel</b> is a railway braking game.</p><button type="button" data-arcade>Open Games</button>'],
['making-of.txt','file','<p class="kicker">BUILD NOTES / 001</p><h1>Making the desk</h1><p>The room and its objects share one perspective camera. The monitor is an HTML desktop, so its files work with a keyboard as well as a pointer.</p><p>Codex and Astra helped build the desk prototype. The record is silent; the Games folder holds two original arcade experiments.</p><p class="minor">For the project stories, open the Projects folder.</p>'],
['readme.txt','file','<div class="readme-lines"><p>hey, welcome to my desk.</p><p>open the Projects folder for Alveo, the SMU map, and more.</p><p>you can write here, too.<span class="cursor" aria-hidden="true"></span></p></div>']
];
items.push(['Games','folder',''],['Star Post','game',''],['Night Parcel','game',''],['Terminal','terminal','']);
items.push(['Résumé.pdf','PDF',''],['Keith Goh.vcf','Contact',''],['Screenshot','Image','']);
items.push(['System Settings','Application',''],['Explore','Application','']);
const noteDefault='hey, welcome to my desk.\n\nopen the Projects folder for Alveo, the SMU map, and more.\n\nyou can write here, too.';
let note=noteDefault;
const priorWelcome='hey, welcome to my desk.\n\nopen Selected work for Alveo, HangOut w Me, and the story behind this room.\n\nyou can write here, too.';
try{const saved=sessionStorage.getItem('desk01.notepad');note=saved===null||saved===priorWelcome?noteDefault:saved}catch{}
function editor(host,footer){
  host.replaceChildren();const field=document.createElement('textarea');field.className='note-field';field.setAttribute('aria-label','Edit readme.txt');field.value=note;field.spellcheck=false;host.append(field);
  const reset=document.createElement('button'),pos=document.createElement('span'),projects=document.createElement('button');
  reset.textContent='Reset note';reset.title='Restore the original welcome note';
  projects.className='note-projects';projects.textContent='Projects ↗';projects.title='Open the Projects folder';
  projects.onclick=()=>{if(document.body.classList.contains('plain-mode'))plain(false);portfolio('showcase')};
  footer.replaceChildren(reset,projects,pos);
  function position(){const lines=field.value.slice(0,field.selectionDirection==='backward'?field.selectionStart:field.selectionEnd).split('\n');pos.textContent='Ln '+lines.length+', Col '+(Array.from(lines.at(-1)).length+1)}
  function save(){note=field.value;try{sessionStorage.setItem('desk01.notepad',note)}catch{}document.querySelectorAll('.note-field').forEach(f=>{if(f!==field){f.value=note;f.dispatchEvent(new Event('select'))}});position()}
  field.oninput=save;field.onselectionchange=field.onselect=field.onkeyup=field.onclick=position;
  reset.onclick=()=>{if(note!==noteDefault&&!confirm('Restore the original welcome note and discard your edits?'))return;field.value=noteDefault;field.setSelectionRange(0,0);save();field.focus()};position();
}
const icons={folder:'<img class="folder-art" src="./desktop-assets/blue-folder.svg" alt="" draggable="false">',file:'<svg aria-hidden="true" viewBox="0 0 100 82"><path fill="#e8e7e1" stroke="#c9cacf" d="M23 6h33l17 17v50q0 2-2 2H25q-2 0-2-2Z"/><path fill="#d4d3cd" d="M56 6v18h17Z"/><path d="M32 32h31m-31 6h26m-26 6h29m-29 6h23m-23 6h29m-29 6h21" stroke="#b6b6b5" stroke-width="1.6"/></svg>'};
icons.terminal='<svg class="shell-art" aria-hidden="true" viewBox="0 0 100 82" fill="none"><defs><linearGradient id="terminal-metal" x1="0" y1="0" x2=".28" y2="1"><stop stop-color="#c7c7c7"/><stop offset=".18" stop-color="#a4a4a4"/><stop offset=".55" stop-color="#828282"/><stop offset="1" stop-color="#5b5b5b"/></linearGradient><linearGradient id="terminal-glass" x1="0" y1="0" x2=".5" y2="1"><stop stop-color="#444444"/><stop offset="1" stop-color="#222222"/></linearGradient></defs><rect x="7" y="10" width="86" height="63" rx="7" fill="url(#terminal-metal)" stroke="#494949" stroke-width="1.6"/><path d="M9 19v-2q0-5 5-5h72q4 0 5 4" stroke="#e0e0e0" stroke-width="1.5"/><rect x="13" y="19" width="74" height="45" rx="3" fill="url(#terminal-glass)" stroke="#555555" stroke-width="2"/><path d="M15 63h69" stroke="#bdbdbd" opacity=".75"/><path d="m25 29 12 10-12 10m19 0h15" stroke="#f0f0f0" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 70h71q4 0 6-3" stroke="#434343" stroke-width="1.5"/></svg>';
const desktop=$('.desktop-screen'), menu=$('.menu'), files=$('#files');
const windows=new Map(), motion=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=(v,min,max)=>Math.max(min,Math.min(v,max));
let active,level=1;
const template=$('#win');
template.remove();
function animate(el,frames,ms=280,easing='cubic-bezier(.22,1,.36,1)'){
  if(!motion.matches&&!deskSettings.prefs.motion)return el.animate(frames,{duration:ms,easing});
}
// Read the visible position before interrupting a launch or resize. Animate
// from there to the new layout without doing layout work on every frame.
function fitFrom(el,before,ms=300){
  el.getAnimations().forEach(a=>a.cancel());
  const after=el.getBoundingClientRect();
  if(!before.width||!before.height||!after.width||!after.height)return;
  const dx=before.left-after.left,dy=before.top-after.top;
  const transform='translate('+dx+'px,'+dy+'px) scale('+before.width/after.width+','+before.height/after.height+')';
  animate(el,[{transformOrigin:'0 0',transform},{transformOrigin:'0 0',transform:'none'}],ms);
}
const launcher=i=>i===13?files.children[7]:i===12?$("#preferences"):i===11?files.children[0]:i>=9?files.children[1]:i===8?files.children[6]:i===6||i===7?files.children[5]:files.children[i];
function gameStates(){for(const win of windows.values()){const on=!desktop.inert&&win===active&&!win.hidden&&!win.closing&&!document.hidden&&!document.body.classList.contains('plain-mode')&&!document.querySelector('dialog[open]');win.game?.setActive(on);win.terminal?.setActive(on)}}
document.addEventListener('visibilitychange',gameStates);
new MutationObserver(gameStates).observe(document.body,{attributes:true,subtree:true,attributeFilter:['open']});
function syncWindows(){
  const single=desktop.classList.contains('single-pane');
  // A link that opens a third window leaves the pair before focus moves.
  if(desktop.hasAttribute('data-split')&&(!active?.dataset.tile||active.hidden||active.closing)){
    desktop.removeAttribute('data-split');
    for(const win of windows.values())delete win.dataset.tile;
  }
  // A maximised window still masks the desktop even when a smaller app is raised over it.
  const maxLayer=single?0:Math.max(0,...[...windows.values()].filter(win=>!win.hidden&&!win.closing&&win.state.maximized).map(win=>Number(win.style.zIndex)));
  const covered=maxLayer>0;
  desktop.classList.toggle('has-window',!!active&&!active.hidden);
  desktop.classList.toggle('note-and-icons',(active?.state.index===4||active?.state.index===0&&!active.matches('.reading,.viewer'))&&desktop.clientHeight>=410);
  desktop.classList.toggle('window-covered',covered);
  files.inert=covered;$('.player').inert=covered;
  for(const win of windows.values()){
    win.inert=win.hidden||win.closing||(win!==active&&!win.dataset.tile&&(single||Number(win.style.zIndex)<maxLayer));
    win.classList.toggle('front',win===active&&!win.hidden);
  }
  const index=active?.state.index;
  const apps={12:'Settings',0:'Finder',3:'TextEdit',4:'TextEdit',9:'Preview',10:'Contacts',11:'Preview'};
  $('#app-name').textContent=active?.dataset.app||apps[index]||items[index]?.[0]||'Finder';
  for(const b of [...files.children,$('#preferences')])b.classList.remove('running','minimised');
  for(const [i,win] of windows)if(win.minimised)launcher(i).classList.add('minimised');
  for(const [i,win] of windows)if(!win.hidden&&!win.closing)launcher(i).classList.add('running');
  gameStates();
}
function raise(win){
  if(win.hidden||win.closing)return;
  if(active!==win){active=win;win.style.zIndex=++level}
  syncWindows();
}
function windowMinimum(win){
  const {index}=win.state,W=desktop.clientWidth,H=desktop.clientHeight,available=Math.max(1,H-menu.offsetHeight-6);
  return [Math.min(index===8?280:index===6||index===7?(available<300?390:350):245,W-8),Math.min(index===13?280:index===12?260:index===0?190:index===8?245:index===6||index===7?300:122,available)];
}
function layoutWindow(win){
  const w=desktop.clientWidth,h=desktop.clientHeight,top=menu.offsetHeight;
  if(!w||!h)return;
  const browsing=win.state.index===0&&!win.classList.contains('reading');
  if(desktop.classList.contains('single-pane')){
    if((win.state.index===4||browsing&&!win.classList.contains('viewer')) && h>=410){
      const y=top+Math.min(145,Math.max(118,h*.247));
      Object.assign(win.style,{left:'4%',top:y+'px',width:'92%',height:Math.min(h-y-10,browsing?360:243)+'px'});
      return;
    }
    Object.assign(win.style,{left:'4px',top:(top+4)+'px',width:(w-8)+'px',height:(h-top-8)+'px'});return;
  }
  const {position,maximized,index}=win.state;
  const short=w>480&&h<375,compact=w<670||short;

  if(win.classList.contains('viewer')&&!position&&!maximized){
    if(document.body.classList.contains('expanded')){
      const width=Math.min(1280,w-22),height=Math.min(900,h-top-18);
      Object.assign(win.style,{width:width+'px',height:height+'px',left:(w-width)/2+'px',top:(h+top-height)/2+'px'});
      return;
    }
    if(compact&&h>=w){
      Object.assign(win.style,{left:'6px',top:(top+6)+'px',width:(w-12)+'px',height:(h-top-12)+'px'});
      return;
    }
    const width=Math.min(1140,compact?w-14:w*.765),height=Math.min(h-top-12,h*.85);
    Object.assign(win.style,{width:width+'px',height:height+'px',left:(compact?(w-width)/2:w*.025)+'px',top:(h+top-height)/2+'px'});
    return;
  }
  if(browsing&&!position&&!maximized){
    const width=Math.min(820,w*(compact?.94:.60));
    const y=compact?files.offsetTop+files.offsetHeight+6:Math.max(top+8,h*.16);
    const height=Math.min(510,h-y-8,Math.max(300,h*.72));
    if(height>=185){
      Object.assign(win.style,{width:width+'px',height:height+'px',top:y+'px',left:(compact?(w-width)/2:w*.195)+'px'});
      return;
    }
  }
  if(index===13&&!position&&!maximized){
    const width=Math.min(390,w-12),height=Math.min(510,h-top-14);
    Object.assign(win.style,{width:width+'px',height:height+'px',left:(w-width)/2+'px',top:top+(h-top-height)/2+'px'});
    return;
  }
  const read=index===4,game=index===6||index===7,caseFile=index===0||index===1||index===8||index>=9;
  const [minW,minH]=windowMinimum(win);
  const width=clamp(position?.width*w || (caseFile?Math.min(900,w*(compact?.92:.74)):game?Math.min(610,w*.94):compact?Math.min(w*.92,read?413:555):Math.max(320,w*(read?.36:.46))),minW,w-8);
  const startY=short?Math.max(top+63,files.offsetTop+files.offsetHeight+6):Math.max(148,h*.32,compact?files.offsetTop+files.offsetHeight+6:0);
  const compactHeight=Math.min(h-startY-5,Math.max(213,h*.55));
  const height=clamp(position?.height*h || (caseFile?Math.max((h-top)*.88,Math.min(350,h-top-12)):game?h-top-12:compact?Math.min(compactHeight,read?223:330):Math.max(206,h*(read?.39:.6))),minH,h-top-6);
  const x=position?position.x*w:caseFile||game||compact?(w-width)/2:w*(read?.212:.29+index*.04);
  const y=position?position.y*h:caseFile?top+6:game?top+6:compact?startY:h*(read?.19:.24+index*.05);
  const rect=maximized?[0,top,w,h-top]:[clamp(x,4,w-width-4),clamp(y,top+2,h-height-3),width,height];
  ['left','top','width','height'].forEach((key,i)=>win.style[key]=Math.round(rect[i])+'px');
}
// Keep the launchers visible in short panes until the visitor chooses a window.
let welcomeUntouched=true;
for(const event of ['pointerdown','keydown','input']){
  desktop.addEventListener(event,()=>{welcomeUntouched=false},{capture:true,once:true});
}
function reflow(){
  const w=desktop.clientWidth,h=desktop.clientHeight;
  const short=w>480&&h<375;
  if(welcomeUntouched){
    const note=windows.get(0);
    const shelf=matchMedia('(pointer:coarse)').matches&&w>=430&&h>=180&&w/h>=2;
    if(!shelf&&((w<=480&&h<290)||(short&&h<300))){
      if(note){note.hidden=true;active=null}
    }else if(!note||note.hidden)openFile(0,false);
  }
  if(w>480&&!active){const next=[...windows.values()].filter(v=>!v.hidden&&!v.closing).sort((a,b)=>b.style.zIndex-a.style.zIndex)[0];if(next)raise(next)}
  desktop.classList.toggle('single-pane',w<=480);
  desktop.classList.toggle('one-row',short);
  desktop.classList.toggle('two-rows',w<670&&!short);
  syncWindows();
  windows.forEach(layoutWindow);
}
new ResizeObserver(reflow).observe(desktop);
function move(win,x,y,w=win.offsetWidth,h=win.offsetHeight){
  const W=desktop.clientWidth,H=desktop.clientHeight;
  const [minW,minH]=windowMinimum(win);
  x=clamp(x,4,W-minW-4);y=clamp(y,menu.offsetHeight+2,H-minH-3);
  win.state.position={
    x:x/W,y:y/H,
    width:clamp(w,minW,W-x-4)/W,
    height:clamp(h,minH,H-y-3)/H
  };
  layoutWindow(win);
}
function discovered(detail){window.dispatchEvent(new CustomEvent('desk-found',{detail}))}
function drag(win,handle,resize){
  handle.onpointerdown=e=>{
    if(desktop.classList.contains('single-pane')||e.button!==0||win.state.maximized||e.target.closest('button,select'))return;
    handle.setPointerCapture(e.pointerId);
    const x=win.offsetLeft,y=win.offsetTop,w=win.offsetWidth,h=win.offsetHeight;
    handle.onpointermove=p=>{
      if(p.pointerId!==e.pointerId)return;
      const dx=p.clientX-e.clientX,dy=p.clientY-e.clientY;
      if(resize)move(win,x,y,w+dx,h+dy);
      else move(win,clamp(x+dx,4,desktop.clientWidth-w-4),clamp(y+dy,menu.offsetHeight+2,desktop.clientHeight-h-3));
    };
    handle.onlostpointercapture=()=>{
      if(resize&&(w!==win.offsetWidth||h!==win.offsetHeight))discovered('resize');
      handle.onpointermove=null;
      move(win,win.offsetLeft,win.offsetTop);
    };
  };
}
function maximise(win,manual=true){
  const before=win.getBoundingClientRect();
  win.state.maximized=!win.state.maximized;
  win.querySelector('.maximise').setAttribute('aria-label',win.state.maximized?'Restore window':'Maximise window');
  layoutWindow(win);syncWindows();
  fitFrom(win,before);
}
function launcherTransform(file,win){
  const a=file.getBoundingClientRect(),b=win.getBoundingClientRect();
  if(!a.width||!b.width)return 'translateY(6px) scale(.96)';
  const scale=Math.min(.22,a.width/b.width,a.height/b.height);
  return 'translate('+(a.left-b.left+(a.width-b.width*scale)/2)+'px,'+(a.top-b.top+(a.height-b.height*scale)/2)+'px) scale('+scale+')';
}
function hideWindow(win,minimise=false){
  welcomeUntouched=false;
  if(!win||win.hidden||win.closing)return;
  const {index}=win.state;
  const file=index===12&&!$('#preferences').offsetWidth?$('#app-name'):launcher(index);
  if(index===13)deskTasks.endTour();
  if(minimise)discovered('min');
  win.closing=true;win.minimised=minimise;
  const wasActive=win===active;syncWindows();
  const style=getComputedStyle(win);
  const from={opacity:style.opacity,transform:style.transform,transformOrigin:style.transformOrigin};
  win.getAnimations().forEach(a=>a.cancel());
  const to=minimise?launcherTransform(file,win):'translateY(4px) scale(.965)';
  const fx=animate(win,[from,{opacity:0,transform:to,transformOrigin:minimise?'0 0':'center'}],
    minimise?285:160,minimise?'cubic-bezier(.35,0,.2,1)':'cubic-bezier(.4,0,.8,.5)');
  const finish=()=>{
    win.hidden=true;win.classList.remove('front');
    if(!minimise){win.game?.destroy();win.terminal?.destroy();win.remove();windows.delete(index)}
    if(active===win){
      active=null;
      const next=[...windows.values()].filter(v=>!v.hidden&&!v.closing).sort((a,b)=>b.style.zIndex-a.style.zIndex)[0];
      if(next)raise(next);
    }
    syncWindows();
    if(wasActive&&document.activeElement===document.body){
      const target=file;
      const r=target.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
      (target.contains(hit)&&!target.inert?target:active||$('#power')).focus({preventScroll:true});
    }
  };
  if(fx)fx.onfinish=finish;else finish();

}
function createWindow(index){
  const win=template.cloneNode(true);
  const [name,type,content]=items[index];
  win.removeAttribute('id');win.className='file-window';
  win.state={index,maximized:false};
  win.setAttribute('aria-labelledby','title-'+index);
  const title=win.querySelector('#window-name');
  title.id='title-'+index;title.className='window-name';
  title.textContent=name+(type==='file'?' — TextEdit':'');
  const paper=win.querySelector('#paper');
  paper.removeAttribute('id');paper.className='paper';paper.innerHTML=content;
  win.classList.toggle('is-readme',index===4);
  win.querySelector('.status').textContent=index===4?'Ln 7, Col 35':type==='file'?'Plain text':'Folder';
  const close=win.querySelector('#close'),mini=win.querySelector('#minimise');
  mini.title='Minimise window';close.title='Close window';
  close.removeAttribute('id');close.className='close-window';mini.removeAttribute('id');
  mini.onclick=()=>hideWindow(win,true);
  close.onclick=()=>hideWindow(win);
  const max=document.createElement('button');
  max.className='maximise';max.textContent='□';max.setAttribute('aria-label','Maximise window');
  const lights=document.createElement('div');lights.className='lights';
  lights.append(close,mini,max);win.querySelector('.bar').prepend(lights);
  max.onclick=()=>{
    if(desktop.classList.contains('single-pane'))expand();
    else maximise(win);
  };
  const bar=win.querySelector('.bar');
  bar.ondblclick=e=>{if(!e.target.closest('button,select'))max.click()};
  const corner=document.createElement('span');
  corner.className='grip';corner.title='Resize window';win.append(corner);
  drag(win,bar,false);drag(win,corner,true);
  win.onpointerdown=win.onfocusin=()=>raise(win);
  win.onkeydown=e=>{
    if(e.target.closest('textarea,.game-stage,.terminal-stage')||desktop.classList.contains('single-pane')||!e.altKey||!e.key.startsWith('Arrow')||win.state.maximized)return;
    e.preventDefault();
    const dx=16*((e.key==='ArrowRight')-(e.key==='ArrowLeft'));
    const dy=16*((e.key==='ArrowDown')-(e.key==='ArrowUp'));
    if(e.shiftKey)move(win,win.offsetLeft,win.offsetTop,win.offsetWidth+dx,win.offsetHeight+dy);
    else move(win,clamp(win.offsetLeft+dx,4,desktop.clientWidth-win.offsetWidth-4),clamp(win.offsetTop+dy,menu.offsetHeight+2,desktop.clientHeight-win.offsetHeight-3));
  };
  windows.set(index,win);desktop.append(win);
  if(index===0)win.showCase=nightFiles.mount(win,openFile,()=>{layoutWindow(win);syncWindows()});
  if(index===1){casebook.owner(paper,portfolio);documents.profile(paper,openFile);win.querySelector('.status').textContent='About Keith'}
  if(index===13){
    win.classList.add('task-window');
    deskTasks.mount(paper,()=>setExpanded(false));
    win.querySelector('.status').hidden=true;
  }
  if(index===12)deskSettings.mount(win,paper,{
    about:()=>openFile(1),conditions,weather:selectWeather,sound:soundToggle,audible:()=>!muted,
    test:()=>window.dispatchEvent(new CustomEvent('desk-switch',{detail:{size:0,up:false,pan:0}})),
    clean:cleanUpDesktop,changed:()=>{time();if(!deskSettings.prefs.record&&playing)$('#record').click()}
  });
  if(index===9){documents.preview(paper);win.querySelector('.status').textContent='Preview · Page 1 of 1'}
  if(index===10){documents.contact(paper,openFile);win.querySelector('.status').textContent='Contacts · 1 card'}
  if(index===11)win.displayImage=source=>{
    documents.preview(paper,source);
    title.textContent=source.href.split('/').pop();win.querySelector('.status').title=source.querySelector('img').alt;
    win.querySelector('.status').textContent='Preview · '+source.closest('figure').querySelector('figcaption').textContent;
  };
  if(index===2)paper.querySelector('[data-arcade]').onclick=()=>openFile(5);
  if(index===4)editor(paper,win.querySelector('.status'));
  if(index===5){
    paper.classList.add('games-list');
    const stamps=[
      '<path fill="#f4c476" d="M4 5h1v3H4zM3 6h3v1H3zM18 3h2v1h-2zM2 16h3v1H2z"/><path fill="#78c7ad" d="M7 12h2v-2h3V8h3V6h5v5h-2v3h-2v3h-3v2h-2v-4H7z"/><path fill="#f7f0d3" d="M15 8h3v3h-3zM8 12h4v3H8z"/><path fill="#bc6950" d="M6 15h4v2H8v2H6v2H4v-3h2z"/><path fill="#ffce73" d="M8 15h2v2H8zM5 18h2v2H5z"/>',
      '<path fill="#a2b3ae" d="M4 5h3v2H4zM7 3h4v2H7zM12 2h2v1h-2z"/><path fill="#438981" d="M4 10h11v6H4zM14 7h6v9h-6z"/><path fill="#78c7ad" d="M3 9h5v2H3zM13 6h8v2h-8zM5 11h8v1H5z"/><path fill="#ffce73" d="M15 9h3v3h-3zM3 12h2v2H3zM3 15h18v2H3z"/><path fill="#a2b3ae" d="M4 17h4v3H4zM10 17h4v3h-4zM16 17h4v3h-4zM2 21h20v1H2z"/><path fill="#344865" d="M5 18h2v1H5zM11 18h2v1h-2zM17 18h2v1h-2z"/>'
    ];
    for(const [n,i] of [6,7].entries()){
      const button=document.createElement('button'),label=document.createElement('span');
      button.innerHTML='<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" shape-rendering="crispEdges"><path fill="#17243a" d="M2 0h20v2h2v20h-2v2H2v-2H0V2h2z"/>'+stamps[n]+'</svg>';
      label.textContent=items[i][0];button.append(label);button.title=items[i][0];button.onclick=()=>openFile(i);paper.append(button);
    }
  }
  if(index===8){
    paper.classList.add('terminal-stage');win.querySelector('.status').textContent='Desk terminal · local commands';
    const open=target=>{switch(target){
      case 'projects':portfolio('showcase');break;case 'about':openFile(1);break;
      case 'alveo':portfolio('notes');break;case 'map':portfolio('map');break;
      case 'hangout':portfolio('hang');break;case 'games':openFile(5);break;
      default:return false;
    }return true};
    import('./terminal.js?v=guide2').then(({mount})=>{
      if(!win.isConnected)return;win.terminal=mount(paper,{open,close:()=>hideWindow(win)});gameStates();
      if(active===win&&!win.hidden&&!win.closing&&!document.querySelector('dialog[open]'))win.terminal.focus();
    }).catch(()=>{if(win.isConnected)paper.textContent='The terminal could not load. Close this window and try again.'});
  }
  if(index===6||index===7){
    paper.classList.add('game-stage');paper.tabIndex=0;paper.setAttribute('role','region');paper.setAttribute('aria-label',name+' game area');win.querySelector('.status').textContent='Arcade';
    import(index===6?'./games/constellation.js?v=arcade4-audit1':'./games/train.js?v=arcade4-audit1').then(({mount})=>{
      if(!win.isConnected)return;win.game=mount(paper,{isMuted:()=>muted});gameStates();
    }).catch(()=>{if(win.isConnected)paper.textContent='Could not open the game. Close it and try again.'});
  }
  return win;
}
function openFile(index,focus=true){
  const existing=windows.get(index),win=existing||createWindow(index);
  const restoring=win.minimised;
  const current=win.closing?getComputedStyle(win):null;
  const interrupted=current&&{transform:current.transform,opacity:current.opacity,transformOrigin:current.transformOrigin};
  win.getAnimations().forEach(a=>a.cancel());
  win.hidden=false;win.closing=false;
  win.minimised=false;
  layoutWindow(win);raise(win);gameStates();
  // The automatic welcome window is not a user-launched app.
  if(focus)win.dataset.launched='';
  if(focus)discovered('app:'+index);
  if(index===6||index===7)discovered('game');
  if(focus){
    if(win.terminal)win.terminal.focus();else win.focus({preventScroll:true});
    if(!existing||restoring||interrupted){
      const transform=restoring?launcherTransform(launcher(index),win):'translateY(8px) scale(.94)';
      const transformOrigin=restoring?'0 0':'center';
      animate(win,[interrupted||{transform,opacity:0,transformOrigin},{transform:'none',opacity:1,transformOrigin}],restoring?310:245);
    }
  }
}
[0,1,2,3,4,5,8,13].forEach(i=>{const [name,type,content]=items[i];const b=document.createElement('button');b.innerHTML=nightFiles.desktopIcon(i,icons[type])+'<span>'+name.replace('making-of.txt','making-<wbr>of.txt')+'</span>';b.onclick=()=>{
    const hidden=[...windows.values()].filter(win=>win.minimised&&launcher(win.state.index)===b);
    const restore=hidden.sort((a,b)=>Number(b.style.zIndex)-Number(a.style.zIndex))[0];
    if(restore)openFile(restore.state.index);
    else if(i===0)portfolio('showcase');
    else openFile(i);
  };b.dataset.app=i;b.title=name+' · Drag to move';$('#files').append(b);if(i===13){b.id='discover';return}if(i===8){const link=document.createElement('button');link.textContent='Open desk terminal';link.onclick=()=>{plain(false);openFile(8)};$('#plain-content').append(link);return}if(i===5||i===1)return;const a=document.createElement('article');a.innerHTML=(i===4?'<h1>readme.txt</h1>':'')+content.replaceAll('<h1>','<h2>').replaceAll('</h1>','</h2>');$('#plain-content').append(a);if(i===0)casebook.plain(a);if(i===2)a.querySelector('[data-arcade]').onclick=()=>{plain(false);openFile(5)};if(i===4){const host=document.createElement('div'),foot=document.createElement('footer');a.querySelector('.readme-lines').replaceWith(host);a.append(foot);editor(host,foot)}});
// Keep DOM order stable. The window manager uses each launcher's original index.
function arrangeDesktop(){
  const icons=[...files.children],layouts=new Map();
  let gesture,ignoreClick=false,pointerType;
  const mode=()=>desktop.classList.contains('one-row')?'short':desktop.classList.contains('two-rows')?'compact':'wide';
  const rect=el=>{
    const r=el.getBoundingClientRect(),d=desktop.getBoundingClientRect();
    return {x:r.left-d.left,y:r.top-d.top,w:r.width,h:r.height};
  };
  const overlaps=(a,b)=>a.x<b.x+b.w-1&&b.x<a.x+a.w-1&&a.y<b.y+b.h-1&&b.y<a.y+a.h-1;
  function select(button){
    for(const icon of icons){
      icon.classList.toggle('chosen',icon===button);
      icon.setAttribute('aria-pressed',String(icon===button));
    }
  }
  function place(button,pos){
    button.style.translate='';
    const base=rect(button);
    button.style.translate=(pos.x-base.x)+'px '+(pos.y-base.y)+'px';
  }
  function bounded(pos){
    return {...pos,x:clamp(pos.x,0,desktop.clientWidth-pos.w),
      y:clamp(pos.y,menu.offsetHeight,desktop.clientHeight-pos.h)};
  }
  function remember(){
    const width=desktop.clientWidth,height=desktop.clientHeight;
    layouts.set(mode(),icons.map(button=>{
      const {x,y,w,h}=rect(button);
      return [x/(width-w),y/(height-h)];
    }));
  }
  function restore(){
    if(gesture)finish(false);
    if(!layouts.size)return;
    icons.forEach(button=>button.style.translate='');
    const saved=layouts.get(mode());
    if(!saved)return;
    const player=rect($('.player'));
    const targets=icons.map((button,i)=>{
      const {w,h}=rect(button),[x,y]=saved[i];
      return bounded({x:x*(desktop.clientWidth-w),y:y*(desktop.clientHeight-h),w,h});
    });
    // Fall back to the responsive grid when there is no longer room.
    if(targets.some((p,i)=>overlaps(p,player)||targets.slice(0,i).some(q=>overlaps(p,q))))return;
    icons.forEach((button,i)=>place(button,targets[i]));
  }
  function finish(commit){
    const {button,start,moving}=gesture;
    gesture=null;
    if(!moving)return;
    ignoreClick=true;
    button.classList.remove('dragging');
    const end=rect(button);
    const hits=icons.filter(b=>b!==button&&overlaps(end,rect(b)));
    if(!commit||overlaps(end,rect($('.player')))||hits.length>1){
      place(button,start);return;
    }
    if(hits.length){
      const other=hits[0],dest=rect(other);
      place(other,start);place(button,dest);
    }
    remember();discovered('move');
  }
  select(null);
  desktop.addEventListener('pointerdown',e=>{
    if(!e.target.closest('#files button'))select(null);
  },true);
  files.addEventListener('pointerdown',e=>{
    const button=e.target.closest('button');
    if(!button||!e.isPrimary||gesture)return;
    ignoreClick=false;pointerType=e.pointerType;select(button);
    if(e.button!==0)return;
    button.focus({preventScroll:true});
    gesture={button,id:e.pointerId,x:e.clientX,y:e.clientY,start:rect(button)};
    const shift=button.style.translate;
    button.style.translate='';
    gesture.base=rect(button);
    button.style.translate=shift;
    button.setPointerCapture(e.pointerId);
  });
  files.addEventListener('pointermove',e=>{
    if(gesture?.id!==e.pointerId)return;
    const {button,start}=gesture,dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
    if(!gesture.moving&&Math.hypot(dx,dy)<(e.pointerType==='touch'?10:5))return;
    gesture.moving=true;button.classList.add('dragging');
    const p=bounded({...start,x:start.x+dx,y:start.y+dy});
    button.style.translate=(p.x-gesture.base.x)+'px '+(p.y-gesture.base.y)+'px';
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture']){
    files.addEventListener(type,e=>{if(e.pointerId===gesture?.id)finish(type==='pointerup')});
  }
  files.addEventListener('click',e=>{
    if(!e.detail)return; // Keyboard, assistive technology and menu actions.
    const touch=['touch','pen'].includes(e.pointerType||pointerType)||e.sourceCapabilities?.firesTouchEvents;
    if(ignoreClick||(!touch&&e.detail!==2)){e.preventDefault();e.stopPropagation()}
    ignoreClick=false;
  },true);
  files.addEventListener('keydown',e=>{
    if(e.key!=='Escape')return;
    if(gesture)finish(false);
    select(null);e.preventDefault();
  });
  new ResizeObserver(restore).observe(desktop);
  return ()=>{layouts.delete(mode());select(null);icons.forEach(b=>b.style.translate='')};
}
const cleanUpDesktop=arrangeDesktop();
desktop.addEventListener('click',e=>{
  const link=e.target.closest('.product-shot a:has(img)');
  if(!link||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();openFile(11);windows.get(11).displayImage(link);
});
function portfolio(page){openFile(0);windows.get(0).showCase(page,true)}
nightFiles.contextMenu(desktop,portfolio,openFile);
function openSettings(page){
  openFile(12);
  if(page)windows.get(12).settingsPage(page);
}
$('#preferences').onclick=()=>openSettings();
$('#find-file').innerHTML=nightFiles.icon('search');
const spotlight=systemSearch(desktop,openFile,portfolio);
$('#find-file').onclick=spotlight;
nightFiles.menuBar(desktop,menu,{
  System:()=>[
    ['About Keith',()=>openFile(1)],
    ['System Settings…',()=>openSettings(),{divide:true}],
    ['Change Wallpaper…',()=>openSettings('wallpaper')],
    ['Calendar & Notifications…',deskCalendar.open],
    ['Sleep',sleepDesktop,{divide:true}],
    ['Shut Down',()=>{sleepDesktop();window.close()}]
  ],
  Finder:()=>[['About Keith',()=>openFile(1)],['Desktop',()=>portfolio('home')],['Projects',()=>portfolio('showcase')],['Clean Up Desktop',cleanUpDesktop],['Résumé.pdf',()=>openFile(9),{divide:true}],['Contact Keith',()=>openFile(10)],['System Settings…',()=>openSettings(),{divide:true}]],
  File:()=>[['Open Projects',()=>portfolio('showcase')],['Open readme.txt',()=>openFile(4)],['Find…',spotlight],...(active?[['Close Window',()=>hideWindow(active)]]:[])],
  View:()=>[['as Icons',()=>folderMode('grid')],['as List',()=>folderMode('list')],['as Gallery',()=>portfolio('showcase')],['Clean Up Desktop',cleanUpDesktop,{divide:true}],[document.body.classList.contains('expanded')?'Back to Desk':'Expand Desktop',expand]],
  Go:()=>[['Desktop',()=>portfolio('home')],['Recents',()=>portfolio('recent')],['Projects',()=>portfolio('showcase')],['Games',()=>openFile(5)],['Terminal',()=>openFile(8)]],
  Window:()=>[...(!windows.size?[['Open Finder',()=>portfolio('showcase')]]:[]),...(active?[['Minimise',()=>hideWindow(active,true)],['Zoom',()=>active.querySelector('.maximise').click()]]:[]),...[...windows.keys()].map((i,n)=>[i===0?'Finder':windows.get(i).querySelector('.window-name').textContent,()=>openFile(i),{checked:active===windows.get(i),divide:n===0&&!!active}])],
  Help:()=>[['Explore the desk',()=>openFile(13)],['Welcome note',()=>openFile(4)],['Making the desk',()=>openFile(3)],['Text-only portfolio',()=>plain(true)]]
});
function folderMode(mode){
  const win=windows.get(0);
  if(!win||win.classList.contains('reading')||win.classList.contains('viewer'))portfolio('gallery');else openFile(0);
  windows.get(0).querySelector('[data-action="'+mode+'"]').click();
}
document.addEventListener('keydown',e=>{
  if(!desktop.inert&&(e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'&&!document.querySelector('dialog[open]')&&!document.body.matches('.plain-mode,.asleep,.looking-out')&&!e.target.closest('input,textarea,.terminal-stage')){
    e.preventDefault();spotlight();
  }
});
reflow();
function setExpanded(on,manual=true){
  if(document.body.classList.contains('expanded')===on)return;
  if(manual&&desktop.deviceTransition)return desktop.deviceTransition(on);
  const before=desktop.getBoundingClientRect();
  document.body.classList.toggle('expanded',on);
  const text=document.querySelector('.expand-project span');if(text)text.textContent=on?'Back to desk':'Focus';
  const label=on?'Back to desk':'Expand desktop';$('#expand').title=label;$('#expand').setAttribute('aria-label',label);$('#expand').setAttribute('aria-pressed',String(on));reflow();
  if(manual)fitFrom(desktop,before,335);
}
function focusProjects(win){
  if(desktop.deviceTransition)return expand();
  const start=win.getBoundingClientRect(),opening=!document.body.classList.contains('expanded');
  setExpanded(opening,false);
  fitFrom(win,start,335);
}
function expand(){setExpanded(!document.body.classList.contains('expanded'))}
$('#expand').onclick=expand;
// On phones without WebGL, open the current desktop directly. The visitor
// can still choose Back to desk to use the illustrated room.
function showMobileDesktop(){
  if(matchMedia('(pointer:coarse) and (max-width:700px), (pointer:coarse) and (max-height:500px)').matches){
    setExpanded(true,false);
  }
}
if(window.deskSceneBoot?.mode==='illustrated')showMobileDesktop();
else window.addEventListener('desk-scene-fallback',showMobileDesktop,{once:true});
const cityView=$('#city-view'),sleepView=$('#sleep-view');
// A local scene selector. Readings describe the preset, independent of location.
const cloudPath='M6 16a4 4 0 1 1 .6-8A6 6 0 0 1 18 9a3.5 3.5 0 1 1 0 7Z';
const conditions={
  dusk:['Dusk',28,0,6,69,'M19 14a8 8 0 0 1-9-10 8.5 8.5 0 1 0 9 10ZM18 3v6m-3-3h6'],
  mist:['Mist',23,0,3,97,'M4 6h12m-9 4h14M2 14h15M6 18h13'],
  rain:['Rain',24,4,12,91,cloudPath+'M7 19l-1 2m6-2-1 2m6-2-1 2'],
  storm:['Storm',22,18,31,96,cloudPath+'M13 12l-3 6h4l-2 4']
};
const weatherPanel=$('#weather-panel');
function weatherIcon(path){
  return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>';
}
for(const [id,[label,,,,,path]] of Object.entries(conditions)){
  const button=document.createElement('button');
  button.dataset.mode=id;
  button.innerHTML=weatherIcon(path)+label;
  button.onclick=()=>selectWeather(id);
  weatherPanel.querySelector('.weather-choices').append(button);
}
function selectWeather(id){
  const [label,temp,rain,wind,humidity,path]=conditions[id];
  document.documentElement.dataset.weather=id;
  for(const trigger of [$('#weather'),$('#city-weather')]){
    trigger.innerHTML=weatherIcon(path)+'<span>'+temp+'°</span>';
    trigger.title='Change weather · '+label+' · '+temp+'°C';
    trigger.setAttribute('aria-label',trigger.title);
  }
  weatherPanel.querySelector('.weather-now').innerHTML=
    '<strong>'+temp+'°C</strong><b>'+label+'</b><span>Rain<br>'+rain+' mm/h</span><span>Wind<br>'+wind+' km/h</span><span>Humidity<br>'+humidity+'%</span>';
  for(const btn of weatherPanel.querySelectorAll('button'))btn.setAttribute('aria-pressed',String(btn.dataset.mode===id));
  windows.get(12)?.refreshSettings();
  window.dispatchEvent(new Event('desk-weather'));
  try{localStorage.setItem('desk-weather',id)}catch{}
}
let initialWeather='rain';
try{const saved=localStorage.getItem('desk-weather');if(Object.hasOwn(conditions,saved))initialWeather=saved}catch{}
selectWeather(initialWeather);
function positionWeather(){
  const rect=$(cityView.open?'#city-weather':'#weather').getBoundingClientRect();
  weatherPanel.style.left=clamp(rect.right-weatherPanel.offsetWidth,8,innerWidth-weatherPanel.offsetWidth-8)+'px';
  weatherPanel.style.top=Math.max(6,Math.min(rect.bottom+7,innerHeight-weatherPanel.offsetHeight-6))+'px';
}
weatherPanel.addEventListener('toggle',()=>{if(weatherPanel.matches(':popover-open'))positionWeather()});
window.addEventListener('resize',()=>{if(weatherPanel.matches(':popover-open'))positionWeather()});
$('#outside').onclick=()=>{
 weatherPanel.hidePopover();
 cityView.append(weatherPanel);
 document.body.classList.add('looking-out');
 cityView.showModal();
};
function backInside(){
 weatherPanel.hidePopover();document.body.append(weatherPanel);
 document.body.classList.remove('looking-out');
 cityView.close();
 $('#outside').focus({preventScroll:true});
}
$('#back-inside').onclick=backInside;
cityView.oncancel=e=>{e.preventDefault();backInside()};
function sleepDesktop(){
 document.body.classList.add('asleep');
 sleepView.showModal();
 if(synth)void synth.suspend().catch(()=>{});
}
sleepView.oncancel=e=>e.preventDefault();
$('#wake').onclick=()=>{
 document.body.classList.remove('asleep');
 sleepView.close();
 if(synth&&!muted)void synth.resume().catch(()=>{});
 $('#power').focus({preventScroll:true});
};
function plain(on){document.body.classList.toggle('plain-mode',on);$('#desk').hidden=on;$('#plain-page').hidden=!on;gameStates();$(on?'#return':'#expand').focus()}
$('#return').onclick=()=>plain(false);
let muted=true,playing=false,synth;
// Original resonant impacts in 90 ms slots. No third-party audio.
// Each row gives the first slot, variation count and playback speed.
const switchProfiles=[
 [0,12,1], [12,5,.97], [17,3,.92], [20,4,.945], [24,4,.98],
 [28,10,1], [38,4,.96] // ordinary and stabilised releases
];
const lastStrike=new Map();
let switchBus,switchBank;
async function loadSwitches(ctx){
 const response=await fetch('./desktop-assets/desk-switches.wav');
 if(!response.ok)throw Error('Keyboard samples unavailable');
 const bank=await ctx.decodeAudioData(await response.arrayBuffer());
 const rate=bank.sampleRate,length=Math.round(rate*.09);
 return Array.from({length:42},(_,i)=>{
   const sound=ctx.createBuffer(1,length,rate);
   bank.copyFromChannel(sound.getChannelData(0),0,Math.round(i*.09*rate));
   return sound;
 });
}
window.addEventListener('desk-switch',async ({detail:{size,up,pan}})=>{
 if(muted||!synth||!switchBus)return;
 const bus=switchBus,at=synth.currentTime;
 try{
   if(synth.state==='suspended')void synth.resume().catch(()=>{});
   const bank=await switchBank;
   if(!bank||bus!==switchBus||synth.currentTime-at>.15)return;
   const source=synth.createBufferSource(),gain=synth.createGain();
   const group=up?(size>=2?6:5):size;
   const [first,count,speed]=switchProfiles[group],previous=lastStrike.get(group);
   let take=Math.floor(Math.random()*(previous===undefined?count:count-1));
   if(previous!==undefined&&take>=previous)take++;
   lastStrike.set(group,take);
   source.buffer=bank[first+take];
   source.playbackRate.value=speed*(.99+Math.random()*.02);
   gain.gain.value=deskSettings.prefs.volume/100*(up?.088:.26)*(.93+Math.random()*.14);
   source.connect(gain);
   if(synth.createStereoPanner){
     const stereo=synth.createStereoPanner();stereo.pan.value=pan;gain.connect(stereo);stereo.connect(switchBus);
   }else gain.connect(switchBus);
   source.start();
 }catch{/* Audio is optional. Keyboard input and visuals still work. */}
});
function soundToggle(){
 muted=!muted;
 const button=$('#sound');
 button.classList.toggle('audible',!muted);
 button.title=muted?'Sound muted':'Interface sounds on';
 button.setAttribute('aria-label','Interface sound');
 button.setAttribute('aria-pressed',String(!muted));
 windows.get(12)?.refreshSettings();
 document.dispatchEvent(new Event('desk-sound-change'));
 if(muted){
   // Disconnect any strikes still ringing. Re-enabling uses a fresh bus.
   switchBus?.disconnect();switchBus=null;
   return;
 }
 try{
   synth??=new AudioContext();
   switchBank??=loadSwitches(synth).catch(()=>{switchBank=null;return null});
   void synth.resume().catch(()=>{});
   switchBus=synth.createGain();switchBus.connect(synth.destination);
   const o=synth.createOscillator(),g=synth.createGain();
   o.frequency.value=330;g.gain.setValueAtTime(.024,synth.currentTime);
   g.gain.exponentialRampToValueAtTime(.0001,synth.currentTime+.1);
   o.connect(g);g.connect(switchBus);o.start();o.stop(synth.currentTime+.1);
 }catch{/* The desktop remains usable without Web Audio. */}
}
$('#sound').setAttribute('aria-label','Interface sound');$('#sound').setAttribute('aria-pressed','false');$('#sound').onclick=soundToggle;
$('#record').onclick=()=>{playing=!playing;$('#record').classList.toggle('playing',playing);$('#record').setAttribute('aria-pressed',String(playing));$('#record').setAttribute('aria-label',playing?'Stop record':'Turn record on');$('#record-label').textContent=playing?'Record turning. No track loaded.':'Record stopped. No track loaded.';};
function time(){
 const now=new Date(),clock=$('#clock'),cycle=deskSettings.prefs.clock;
 clock.querySelector('span').textContent=now.toLocaleDateString([],{weekday:'short',month:'short',day:'numeric'});
 clock.querySelector('b').textContent=now.toLocaleTimeString([],{hour:'numeric',minute:'2-digit',hourCycle:cycle==='auto'?undefined:cycle});
 clock.dateTime=now.toISOString();
 const outsideTime=cityView.querySelector('.outside-time');
 outsideTime.dateTime=clock.dateTime;
 outsideTime.textContent=clock.querySelector('span').textContent+'  '+clock.querySelector('b').textContent;
}
time();setInterval(time,30000);
document.addEventListener('keydown',e=>{if(desktop.inert||e.defaultPrevented||weatherPanel.matches(':popover-open')||e.isComposing||(e.target.closest('.terminal-stage')&&e.composedPath()[0]?.matches?.('input'))||e.target.closest('textarea,.game-stage')||document.querySelector('dialog[open]')||e.key!=='Escape')return;if(document.body.classList.contains('plain-mode'))plain(false);else if(active)hideWindow(active);else if(document.body.classList.contains('expanded'))expand()});
