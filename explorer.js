'use strict';
// The explorer only exposes the curated portfolio catalogue.
const nightFiles=(()=>{
 const paths={
  preferences:'M6 3h12a3.5 3.5 0 0 1 0 7H6a3.5 3.5 0 0 1 0-7ZM6 14h12a3.5 3.5 0 0 1 0 7H6a3.5 3.5 0 0 1 0-7ZM7 6.5h.2M17 17.5h.2',
  minimise:'M5 12h14',zoom:'M4 10V4h6m4 16h6v-6M4 4l6 6m4 4 6 6',close:'m6 6 12 12M6 18 18 6',
  folder:'M2 6q0-2 2-2h6l2 3h8q2 0 2 2v9q0 2-2 2H4q-2 0-2-2ZM3 10h18',
  home:'M3 4h18v13H3zM8 21h8m-4-4v4',recent:'M3 12a9 9 0 1 0 3-6L3 9m0-5v5h5m4-2v6l4 2',
  back:'m15 5-7 7 7 7',forward:'m9 5 7 7-7 7',search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
  showcase:'M3 4h18v11H3zM3 19h3m3 0h2m3 0h2m3 0h2',
  grid:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',list:'M4 6h1m4 0h11M4 12h1m4 0h11M4 18h1m4 0h11',
  notes:'M5 19l1-5L17 3l4 4-11 11-5 1Zm9-13 4 4M13 20h8',
  map:'M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3ZM9 3v15M15 6v15',
  hang:'M4 5h16v16H4zM4 10h16M8 3v4m8-4v4m-7 8 2 2 4-4',
  desk:'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11ZM17 3v6m-3-3h6',
  person:'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21a8 7 0 0 1 16 0',
  games:'M8 6h8q4 0 5 7l1 5q-1 5-7-1H9q-6 6-7 1l1-5q1-7 5-7ZM6 12h5m-2.5-2.5v5M16 13h.1M18 10h.1',
  draft:'M5 4v16m0-9h14M5 5h14v15M3 20h18M10 5v6',
  doc:'M5 2h10l4 4v16H5ZM14 2v6h5M9 12h6m-6 4h5',play:'M6 3v18l14-9Z',
  photo:'M3 4h18v16H3zM3 17l6-6 4 4 3-3 5 5M15 8h.1',
  shell:'m5 5 7 7-7 7m8 0h6'
 };
 const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';
 let serial=0;
 function folder(k){
  const n='night'+serial++;
  const [lip,top,base,tab,ink]=k==='draft'
   ?['#d9e6fb','#abbfdc','#728bb3','#51688b','#354c70']
   :['#cef5ff','#81d6ff','#379af0','#1975cc','#08539e'];
  // The tab ends inside the front panel so no corners peek out at small sizes.
  const mark=`<path d="${paths[k]}" fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
  return `<svg viewBox="0 0 100 82" aria-hidden="true">
   <defs>
    <linearGradient id="${n}" x2="0" y2="1">
     <stop stop-color="${lip}"/><stop offset=".07" stop-color="${top}"/>
     <stop offset=".92" stop-color="${base}"/><stop offset="1" stop-color="${tab}"/>
    </linearGradient>
   </defs>
   <path d="M5 48V14Q5 5 14 5H34C42 5 42 14 51 14H86Q95 14 95 23V48Z" fill="${tab}" stroke="${top}" stroke-width="1.3"/>
   <rect x="10" y="19" width="80" height="25" rx="5" fill="${lip}"/>
   <path d="M3 32Q3 23 12 23H88Q97 23 97 32L95 67Q94.5 77 85 77H15Q5.5 77 5 67Z" fill="url(#${n})" stroke="${lip}" stroke-opacity=".6"/>
   <g transform="translate(33.2 33.5) scale(1.4)">
    <g transform="translate(0 1)" stroke="${lip}" opacity=".52">${mark}</g>
    <g stroke="${ink}" opacity=".69">${mark}</g>
   </g></svg>`;
 }
 function desktopIcon(i,fallback){
  if(i===10)return desktopIcon(1);
  if(i===9)return '<svg viewBox="0 0 100 82" aria-hidden="true"><rect x="22" y="3" width="56" height="76" rx="7" fill="#fff"/><path d="M32 17h26M32 25h36M32 33h36" stroke="#98acc6" stroke-width="3"/><rect x="15" y="43" width="56" height="24" rx="5" fill="#d54c43"/><text x="43" y="61" font-size="17" font-weight="700" text-anchor="middle" fill="white">PDF</text></svg>';
  if(i===0||i===2)return folder(i===0?'grid':'draft');
  const n='tile'+serial++;
  if(i===3||i===4){
   return `<svg class="text-document" viewBox="0 0 100 82" aria-hidden="true">
    <defs><linearGradient id="${n}" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#dfe6f1"/></linearGradient></defs>
    <path d="M23 72V10q0-6 6-6h31l17 17v51q0 6-6 6H29q-6 0-6-6Z" fill="url(#${n})" stroke="#ffffffaa"/>
    <path d="M60 4v13q0 5 5 5h12" fill="#bac8d8"/><path d="M31 19h21" stroke="#7496bf" stroke-width="5"/>
    <path d="M31 31h37M31 38h37M31 45h26M31 57h32M31 64h18" stroke="#8491a5" stroke-width="2.1"/>
   </svg>`;
  }
  const k={12:'preferences',1:'person',5:'games',8:'shell'}[i];
  if(!k)return fallback;
  const [top,bottom,ink]={preferences:['#adb5c6','#4c5668','#fff'],person:['#85e6e1','#1e8397','#edfffa'],games:['#ddacff','#7445ca','#fffaff'],shell:['#434852','#090c10','#eaf5ff']}[k];
  return `<svg viewBox="0 0 100 82" aria-hidden="true">
   <defs><linearGradient id="${n}" x2="0" y2="1"><stop stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs>
   <rect x="14" y="5" width="72" height="72" rx="18" fill="url(#${n})" stroke="#ffffff90" stroke-width="1.6"/>
   <rect x="17" y="8" width="66" height="66" rx="16" fill="none" stroke="#ffffff40"/>
   <path d="${paths[k]}" transform="translate(24 15) scale(2.17)" fill="none" stroke="${ink}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
 }
 function fileArt(f){
  if(f.name.endsWith('.txt'))return desktopIcon(3);
  if(f.index!=null)return desktopIcon(f.index,icons[f.kind]);
  if(!f.parent)return folder(f.art);
  if(f.art==='photo')return '<i class="file-type capture-tile"><img src="'+casebook.demos[f.parent].image+'" alt=""></i>';
  if(f.art==='doc')return '<svg viewBox="0 0 100 82" aria-hidden="true"><rect x="22" y="3" width="56" height="76" rx="6" fill="#faf8ee"/><rect x="28" y="10" width="44" height="23" rx="3" fill="#315a82"/><path d="M30 43h31m-31 7h41m-41 7h41m-41 7h28" stroke="#899baa" stroke-width="3"/><path d="M34 17h19m-19 7h30" stroke="#ecf6ff" stroke-width="3"/></svg>';
  return '<i class="file-type app-tile '+f.parent+'">'+icon(f.parent)+'</i>';
 }
 const recent=[];
 function mount(win,openFile,onDemo,relayout){
  const paper=win.querySelector('.paper'),status=win.querySelector('.status'),title=win.querySelector('.window-name');
  win.classList.add('night-files');
  const bar=win.querySelector('.bar');
  const projects=casebook.profiles.map(p=>({key:p.id,name:p.title,kind:'Folder',art:p.id,info:p.category}));
  const contents=casebook.profiles.flatMap(p=>{
   const d=casebook.demos[p.id];
   const file=(kind,name,art)=>({key:p.id+'/'+art,name,art,kind,parent:p.id,info:p.title});
   return [file('Document','Case study.html','doc'),...(d?[file('Application',p.title+'.app','play'),file('Image','Screenshots','photo')]:[file('Text','making-of.txt','notes')])];
  });
  const all=[...projects,...contents];
  const lookup=key=>all.find(f=>f.key===key);
  const tools=(k,label)=>'<button data-action="'+k+'" aria-label="'+label+'" title="'+label+'">'+icon(k)+'</button>';
  const places=[['home','Desktop'],['folder','Projects'],['showcase','Gallery'],['recent','Recents']];
  const history=['gallery'];
  let at=0,list=false,current='gallery',view,search='';
  function preview(file,source){
   const id=file.parent||file.key;
   const p=casebook.profiles.find(item=>item.id===id),demo=casebook.demos[id];
   const panel=document.createElement('div');
   panel.className='quick-look';panel.setAttribute('role','dialog');panel.setAttribute('aria-label',p.title+' preview');
   panel.innerHTML='<header><button aria-label="Close preview">×</button><b>'+p.title+'</b><button>Open</button></header>'+
    (demo?'<img src="'+demo.image+'" alt="'+demo.alt+'">':folder('desk'))+
    '<p>'+p.lead+'</p>';
   const [close,open]=panel.querySelectorAll('button');
   function dismiss(){panel.remove();source.focus({preventScroll:true})}
   close.onclick=dismiss;open.onclick=()=>{dismiss();source.click()};
   panel.onkeydown=e=>{
    if(e.key==='Escape'||e.key===' '){e.preventDefault();e.stopPropagation();dismiss()}
   };
   panel.onfocusout=e=>{if(!panel.contains(e.relatedTarget))panel.remove()};
   win.append(panel);close.focus({preventScroll:true});
  }
  // Keep the selected project when returning from a document or demo.
  let featured=0;
  function gallery(){
   view.className='file-view showcase';
   const profiles=casebook.profiles;
   view.innerHTML='<section aria-live="polite"></section><div class="filmstrip" role="group" aria-label="Choose a project"></div>';
   const page=view.firstChild,strip=view.lastChild;
   function choose(index,focus=false){
    featured=(index+profiles.length)%profiles.length;
    const p=profiles[featured],d=casebook.demos[p.id];
    const art=d?'<img src="'+d.image+'" alt="'+d.alt+'">':folder('desk');
    page.innerHTML='<button class="project-art" aria-label="Open '+p.title+' '+(d?'screenshots':'build notes')+'">'+art+'</button>'+
     '<div class="project-info"><small>'+p.category+'</small><h2>'+p.title+'</h2><p>'+p.lead+'</p>'+
     '<div><button data-read>Case study</button><button data-try>'+(d?'Try demo':'Build notes')+'</button></div>'+
     (d?.attribution?'<a class="map-source" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a>':'')+'</div>';
    page.querySelector('.project-art').onclick=()=>visit(p.id+(d?'/photo':'/notes'));
    page.querySelector('[data-read]').onclick=()=>visit(p.id+'/doc');
    page.querySelector('[data-try]').onclick=()=>visit(p.id+(d?'/play':'/notes'));
    Array.from(strip.children).forEach((button,i)=>{
     button.setAttribute('aria-pressed',String(i===featured));
     button.tabIndex=i===featured?0:-1;
    });
    status.textContent=(featured+1)+' of '+profiles.length+'   ·   '+p.status;
    if(focus)strip.children[featured].focus({preventScroll:true});
   }
   profiles.forEach((p,i)=>{
    const b=document.createElement('button'),d=casebook.demos[p.id];
    b.title=p.title;b.setAttribute('aria-label',p.title);
    b.innerHTML=d?'<img src="'+d.image+'" alt="">':folder('desk');
    b.onclick=()=>choose(i,true);strip.append(b);
   });
   view.onkeydown=e=>{
    if(e.altKey||e.metaKey||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
    e.preventDefault();
    choose(({ArrowLeft:featured-1,ArrowRight:featured+1,Home:0,End:profiles.length-1})[e.key],true);
   };
   choose(featured,true);
  }
  function visit(key){
   if(key===current)return;
   history.splice(++at,Infinity,key);render(key);
  }
  function render(key){
   if(win.demoSizing||win.querySelector('.demo-open'))onDemo(false);
   current=key;
   const entry=lookup(key),parent=entry?.parent;
   const project=lookup(parent);
   const reading=!!parent;
   win.dataset.location=key;
   win.classList.toggle('reading',reading);
   paper.className='paper file-browser';
   paper.innerHTML=`<div class="file-tools"><span class="history-tools">${tools('back','Back')}${tools('forward','Forward')}</span><div class="crumbs"></div>${tools('grid','Icon view')}${tools('list','List view')}${tools('showcase','Gallery view')}${tools('search','Search files')}</div><div class="file-body"><aside></aside><div class="file-view" tabindex="-1"></div></div>`;
   bar.querySelector('.file-tools')?.remove();
   bar.append(paper.querySelector('.file-tools'));
   view=paper.querySelector('.file-view');
   const label=entry?.name||({gallery:'Projects',showcase:'Gallery',home:'Desktop',recent:'Recent',search:'Search'})[key];
   title.textContent=reading?project.name+' — '+label:'Keith’s files';
   const crumbs=bar.querySelector('.crumbs');
   function link(host,text,dest,art=''){
    const b=document.createElement('button');b.innerHTML=art;b.append(text);b.onclick=()=>visit(dest);host.append(b);
    if(dest===key)b.setAttribute('aria-current','page');
    return b;
   }
   if(entry){
    link(crumbs,'Projects','gallery');crumbs.insertAdjacentHTML('beforeend',icon('forward'));
    if(reading){link(crumbs,project.name,parent);crumbs.insertAdjacentHTML('beforeend',icon('forward'))}
   }
   crumbs.append(label);
   const side=paper.querySelector('aside');
   const location=document.createElement('button');
   location.className='location';location.setAttribute('aria-haspopup','menu');
   const caption=document.createElement('span');caption.textContent=label;location.append(caption);
   location.setAttribute('aria-label','Go to folder, '+label);
   location.setAttribute('aria-expanded','false');
   location.entries=()=>[
    ...places.map(([k,name])=>[k==='folder'?'gallery':k,name]),
    ...projects.map(p=>[p.key,p.name])
   ].map(([dest,name],i)=>[name,()=>visit(dest),{checked:key===dest,divide:i===places.length}]);
   crumbs.after(location);
   side.innerHTML='<strong>Favourites</strong>';
   for(const [k,name] of places)link(side,name,k==='folder'?'gallery':k,icon(k));
   side.insertAdjacentHTML('beforeend','<strong>Projects</strong>');
   for(const f of projects)link(side,f.key==='map'?'SMU Map':f.name,f.key,icon(f.art));
   const tool=k=>bar.querySelector('[data-action="'+k+'"]');
   tool('back').disabled=!at;tool('forward').disabled=at===history.length-1;
   tool('back').onclick=()=>render(history[--at]);tool('forward').onclick=()=>render(history[++at]);
   tool('search').onclick=()=>{visit('search');paper.querySelector('input').focus()};
   tool('showcase').hidden=reading||!['gallery','showcase'].includes(key);
   tool('showcase').setAttribute('aria-pressed',String(key==='showcase'));
   tool('showcase').onclick=()=>{
    const item=view.querySelector('.selected')?.dataset.file;
    if(item)featured=projects.findIndex(f=>f.key===item);
    visit('showcase');
   };
   function mode(value){
    list=value;view.classList.toggle('rows',list);
    for(const k of ['grid','list'])tool(k).setAttribute('aria-pressed',String(key!=='showcase'&&list===(k==='list')));
   }
   for(const k of ['grid','list']){
    tool(k).hidden=reading;tool(k).onclick=()=>{mode(k==='list');if(key==='showcase')visit('gallery')};
   }
   mode(list);
   relayout();
   if(key==='showcase'){gallery();return}
   if(reading){
    recent.splice(0,recent.length,key,...recent.filter(x=>x!==key).slice(0,9));
    status.textContent=project.name+'  /  '+entry.kind;
    if(entry.art==='photo'){
     view.className='file-view casebook shots';view.innerHTML=casebook.productShot(parent);casebook.bind(view);
    }else if(entry.art==='notes'){
     view.className='file-view build-note';view.innerHTML=items[3][2];
    }else{
     view.className='file-view casebook';
     const show=casebook.mount(view,parent,()=>openFile(2),onDemo,()=>visit('gallery'),id=>visit(id+'/doc'));
     view.onclick=e=>{
      const id=e.target.closest('[data-examine]')?.dataset.examine;
      if(id==='notes')visit(id+'/photo');
      else if(id==='desk')visit(id+'/notes');
      else if(id)show.launch(id);
     };
     if(entry.art==='play')show.launch(parent);
     else {const heading=view.querySelector('h2');heading.tabIndex=-1;heading.focus({preventScroll:true})}
    }
    return;
   }
   const desktopEntries=[0,1,2,3,4,5,8,9,10,12].map(i=>({name:items[i][0],kind:items[i][1],info:i===9?'PDF · Keith Goh':i===10?'Contact · LinkedIn · GitHub':'',index:i}));
   const pool=key==='home'?desktopEntries:key==='recent'?recent.map(lookup):key==='gallery'?projects:entry?contents.filter(f=>f.parent===key):[...all,...desktopEntries.slice(1)];
   const grid=document.createElement('div');grid.className='file-grid';
   grid.classList.toggle('mixed',key==='search'||key==='recent');
   function select(b){
    grid.querySelector('.selected')?.classList.remove('selected');
    b.classList.add('selected');
    status.replaceChildren();
    const action=(name,run)=>{
     const button=document.createElement('button');
     button.textContent=name;button.onclick=run;status.append(button);
    };
    if(b.preview)action('Quick Look',b.preview);
    action('Open',()=>b.click());
   }
   function fill(query=''){
    const fold=text=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    const q=fold(query.trim());
    const matches=pool.filter(f=>fold([f.name,f.info,f.kind].join(' ')).includes(q));
    grid.replaceChildren();
    for(const f of matches){
     const b=document.createElement('button');
     const art=fileArt(f);
     b.innerHTML=art+'<span>'+f.name+'</span><small>'+(f.parent&&entry?f.kind:f.info||f.kind)+'</small>';
     b.dataset.file=f.key||'desktop-'+f.index;
     if(f.key){
      b.onkeydown=e=>{
       if(e.key===' '&&!e.repeat){e.preventDefault();preview(f,b)}
      };
      b.preview=()=>preview(f,b);
     }
     b.title=[f.name,f.info].filter(Boolean).join(' · ');
     b.onclick=e=>{
      if(e.detail===1&&e.pointerType!=='touch'&&e.pointerType!=='pen'&&!e.sourceCapabilities?.firesTouchEvents&&matchMedia('(any-hover:hover)').matches){
       select(b);return;
      }
      if(f.index===0)visit('gallery');
      else if(f.index!=null)openFile(f.index);
      else visit(f.key);
     };
     grid.append(b);
    }
    if(!matches.length)grid.textContent=key==='recent'?'Open a project file to see it here.':'No matching files';
    status.textContent=matches.length+' item'+(matches.length===1?'':'s')+'   ·   '+label;
   }
   if(key==='search'){
    const input=document.createElement('input');input.type='search';input.placeholder='Search projects and files';input.setAttribute('aria-label',input.placeholder);
    input.value=search;input.oninput=()=>fill(search=input.value);
    input.onkeydown=e=>{if(e.key==='Enter')grid.querySelector('button')?.click()};
    view.append(input);
   }
   view.append(grid);fill(key==='search'?search:'');
   view.onkeydown=e=>{
    if(e.target.matches('button')&&e.metaKey&&e.key==='ArrowDown'){e.preventDefault();e.target.click();return}
    if(!e.target.matches('button')||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
    const cells=[...grid.children],columns=getComputedStyle(grid).gridTemplateColumns.split(' ').length;
    const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-columns,ArrowDown:columns}[e.key];
    e.preventDefault();e.stopPropagation();
    const next=cells[cells.indexOf(e.target)+delta];
    if(next){select(next);next.focus()}
   };
   if(key==='search')view.querySelector('input').focus();else if(win.contains(document.activeElement)||document.activeElement===document.body&&at)grid.querySelector('button')?.focus({preventScroll:true});
  }
  win.addEventListener('keydown',e=>{
   if(e.metaKey&&e.key==='ArrowUp'&&!e.target.matches('input,textarea')){
    e.preventDefault();
    visit(lookup(current)?.parent||(current==='gallery'?'home':'gallery'));
    return;
   }
   if(e.key==='Escape'&&at&&!view.classList.contains('demo-open')){e.preventDefault();render(history[--at])}
  });
  render('gallery');
  return key=>{
   const dest=lookup(key)&&!lookup(key).parent?key+'/doc':key;
   if(current===dest&&view.classList.contains('demo-open'))render(dest);
   else visit(dest);
   if(key==='search')view.querySelector('input').select();
  };
 }
 // Share menu rows and keyboard behaviour across the desktop and Finder.
 const menuArt={'System Settings…':'preferences','Change Wallpaper…':'photo','Clean Up Desktop':'grid',Minimise:'minimise',Zoom:'zoom','Expand Desktop':'zoom','Back to Desk':'home','Close Window':'close',Open:'folder','About Keith':'person',Desktop:'home',Projects:'folder',Gallery:'showcase',Recents:'recent',
  'Open Projects':'folder','Open readme.txt':'doc','Find…':'search','as Icons':'grid','as List':'list',
  'as Gallery':'showcase',Games:'games',Terminal:'shell','Welcome note':'notes','Making the desk':'doc',
  'Quick Look':'search','Read case study':'doc','Try demo':'play','Recent files':'recent','Search files':'search'};
 function populate(panel,items,close,origin){
  panel.replaceChildren();
  panel.setAttribute('role','menu');
  panel.setAttribute('aria-label',origin.getAttribute('aria-label')||origin.textContent);
  for(const [name,action,options={}] of items){
   const row=document.createElement('button');
   row.setAttribute('role',options.checked==null?'menuitem':'menuitemradio');
   if(options.checked!=null)row.setAttribute('aria-checked',options.checked);
   if(options.divide||['Find…','Close Window','Expand Desktop','Back to Desk','Recent files','Text-only portfolio'].includes(name))row.className='divided';
   const mark=document.createElement('span');
   mark.setAttribute('aria-hidden','true');
   if(options.checked)mark.textContent='✓';
   else if(menuArt[name])mark.innerHTML=icon(menuArt[name]);
   row.append(mark,name);
   if(name==='Find…'){
    const hint=document.createElement('kbd');hint.textContent=/Mac|iPhone|iPad/.test(navigator.platform)?'⌘K':'Ctrl K';row.append(hint);
   }
   row.onclick=()=>{close();action()};panel.append(row);
  }
  panel.hidden=false;panel.scrollTop=0;
  panel.onkeydown=e=>{
   const rows=[...panel.children],i=rows.indexOf(e.target);
   switch(e.key){
    case 'Escape':close();origin.focus({preventScroll:true});break;
    case 'ArrowDown':rows[(i+1)%rows.length].focus();break;
    case 'ArrowUp':rows[(i+rows.length-1)%rows.length].focus();break;
    case 'Home':rows[0].focus();break;
    case 'End':rows.at(-1).focus();break;
    default:return;
   }
   e.preventDefault();e.stopPropagation();
  };
 }
 function contextMenu(desktop,portfolio,openFile){
  const popup=document.createElement('div');
  popup.className='night-menu';popup.hidden=true;desktop.append(popup);
  const close=()=>{popup.hidden=true};
  document.addEventListener('pointerdown',e=>{if(!popup.contains(e.target))close()},true);
  document.addEventListener('focusin',e=>{if(!popup.contains(e.target))close()});
  window.addEventListener('resize',close);
  desktop.addEventListener('contextmenu',e=>{
   const item=e.target.closest('#files button,.file-grid button');
   if(!item&&!e.target.matches('.desktop-screen,.wallpaper,#files,.file-grid,.file-view:not(.casebook)'))return;
   e.preventDefault();
   const origin=item||desktop.querySelector('#app-name');
   const actions=[];
   if(item){
    actions.push(['Open',()=>item.click()]);
    if(item.preview)actions.push(['Quick Look',item.preview]);
    const key=item.dataset.file;
    if(casebook.profiles.some(p=>p.id===key)){
     actions.push(['Read case study',()=>portfolio(key)]);
     if(casebook.demos[key])actions.push(['Try demo',()=>portfolio(key+'/play')]);
    }
   }else actions.push(['Change Wallpaper…',()=>openSettings('wallpaper')],['System Settings…',()=>openSettings()],['Projects',()=>portfolio('gallery')],['About Keith',()=>openFile(1)],['Terminal',()=>openFile(8)]);
   actions.push(['Recent files',()=>portfolio('recent')],['Search files',()=>portfolio('search')]);
   populate(popup,actions,close,origin);
   const box=desktop.getBoundingClientRect(),rect=origin.getBoundingClientRect();
   popup.style.left=Math.max(0,Math.min((e.clientX||rect.left)-box.left,box.width-popup.offsetWidth))+'px';
   popup.style.top=Math.max(0,Math.min((e.clientY||rect.top)-box.top,box.height-popup.offsetHeight))+'px';
   popup.firstChild.focus({preventScroll:true});
  });
 }
 function menuBar(desktop,menu,commands){
  const popup=document.createElement('div');
  popup.className='night-menu';popup.hidden=true;desktop.append(popup);
  let selected;
  function dismiss(){
   if(selected)selected.setAttribute('aria-expanded','false');
   selected=null;popup.hidden=true;
  }
  function show(button,entries){
   dismiss();selected=button;button.setAttribute('aria-expanded','true');
   const rows=entries();
   if(button.dataset.command==='View'){
    ['grid','list','showcase'].forEach((key,i)=>{
     rows[i][2]={checked:!!desktop.querySelector('.night-files:not([hidden]) [data-action="'+key+'"][aria-pressed=true]')};
    });
   }
   if(button.dataset.command==='Finder'&&!menu.querySelector('[data-command=Window]').offsetWidth){
    rows.push(['Find…',()=>menu.querySelector('#find-file').click()],...commands.Window());
   }
   populate(popup,rows,dismiss,button);
   const box=desktop.getBoundingClientRect(),r=button.getBoundingClientRect();
   popup.style.left=Math.max(3,Math.min(r.left-box.left,box.width-popup.offsetWidth-3))+'px';
   popup.style.top=Math.max(menu.offsetHeight,Math.min(r.bottom-box.top+2,box.height-popup.offsetHeight-3))+'px';
   popup.firstChild.focus({preventScroll:true});
  }
  desktop.addEventListener('click',e=>{
   const b=e.target.closest('.location');
   if(b)selected===b?dismiss():show(b,b.entries);
  });
  for(const [name,entries] of Object.entries(commands)){
   const b=name==='Finder'?menu.querySelector('#app-name'):document.createElement('button');
   if(name!=='Finder'){b.textContent=name;menu.querySelector('#menu-tools').before(b)}
   b.className='app-command';b.setAttribute('aria-haspopup','menu');b.dataset.command=name;b.setAttribute('aria-expanded','false');
   b.onkeydown=e=>{
    if(!['ArrowDown','ArrowUp'].includes(e.key))return;
    e.preventDefault();show(b,entries);
    if(e.key==='ArrowUp')popup.lastChild.focus();
   };
   b.onclick=()=>selected===b?dismiss():show(b,entries);
   b.onpointerenter=e=>{if(e.pointerType==='mouse'&&selected?.matches('.app-command')&&selected!==b)show(b,entries)};
  }
  document.addEventListener('pointerdown',e=>{if(!popup.contains(e.target)&&!e.target.closest('.app-command,.location'))dismiss()},true);
  document.addEventListener('focusin',e=>{if(!popup.contains(e.target)&&!e.target.closest('.app-command,.location'))dismiss()});
  window.addEventListener('resize',dismiss);
  popup.addEventListener('keydown',e=>{
   if(!selected?.matches('.app-command')||!['ArrowLeft','ArrowRight'].includes(e.key))return;
   e.preventDefault();
   const buttons=[...menu.querySelectorAll('.app-command')].filter(b=>b.offsetWidth);
   const next=buttons[(buttons.indexOf(selected)+(e.key==='ArrowLeft'?-1:1)+buttons.length)%buttons.length];
   show(next,commands[next.dataset.command]);
  });
 }
 return {desktopIcon,mount,icon,contextMenu,menuBar};
})();
