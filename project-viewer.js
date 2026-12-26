'use strict';
// Finder owns the window geometry and navigation history. The viewer owns the
// selected project, its media and a single, short-lived live application.
function projectViewer(win,visit){
 const profiles=['map','notes','hang','desk'].map(id=>casebook.profiles.find(p=>p.id===id));
 const short=['SMU Map','Alveo','HangOut','Desk 01'];
 const actions=[casebook.demos.map.illustrative?'View route example':'Open map','Try handwriting','Open poll','Build notes'];
 const bar=win.querySelector('.bar');
 const top=document.createElement('div');top.className='preview-top';
 const body=document.createElement('section');body.className='viewer-body';
 let selected=1,mode=0,slide=0,frame=null;
 const pages=casebook.captures;
 const image=(src,alt)=>'<img src="'+src+'" alt="'+alt+'">';
 const art=p=>p.id==='desk'?nightFiles.desktopIcon(0):image(casebook.demos[p.id].image,casebook.demos[p.id].alt);
 function dispose(){
  frame=null;
  body.replaceChildren();body.remove();top.remove();win.classList.remove('viewer');
 }
 function launch(){
  if(selected===3){visit('desk/notes');return}
  mode=2;render();
 }
 function leave(){
  if(mode!==2||!win.classList.contains('viewer'))return false;
  mode=0;render();
  top.querySelector('[data-mode="0"]').focus({preventScroll:true});
  return true;
 }
 function load(d){
  const host=body.querySelector('.live-body');
  const next=document.createElement('iframe');
  next.className='demo-frame';next.title=d.name;next.referrerPolicy='no-referrer';
  next.onload=()=>{
   if(frame!==next)return;
   host.classList.add('loaded');
   try{
    next.contentDocument.addEventListener('keydown',e=>{
     if(e.key==='Escape'&&!e.defaultPrevented&&!next.contentDocument.querySelector('dialog[open],[role=dialog]')){
      e.preventDefault();leave();
     }
    });
   }catch{}
  };
  next.src=d.url;frame=next;host.append(next);
 }
 function render(){
  const p=profiles[selected],d=casebook.demos[p.id],live=mode===2,notes=p.id==='notes';
  const tabs=['Overview','Design notes',...(d?[notes?'Sketchpad':p.id==='hang'?'Try poll':d.illustrative?'Example':'Live map']:[])];
  top.innerHTML='<button data-files title="Browse project files" aria-label="Browse project files">'+nightFiles.icon('folder')+'</button><strong>'+(mode?p.title:'Projects')+'</strong><nav aria-label="Project view">'+tabs.map((label,i)=>'<button aria-pressed="'+(mode===i)+'" data-mode="'+i+'">'+label+'</button>').join('')+'</nav>';
  const strip=profiles.map((e,i)=>'<button data-project="'+i+'" aria-pressed="'+(selected===i)+'">'+art(e)+'<span>'+short[i]+'</span></button>').join('');
  const page=notes?pages[slide]:d;
  const gallery=notes?'<figcaption><button data-slide="-1" aria-label="Previous screenshot">‹</button><button data-full>'+page.label+' · '+(slide+1)+'/'+pages.length+'</button><button data-slide="1" aria-label="Next screenshot">›</button></figcaption>':'';
  const picture=page?'<figure><button class="shot" data-full title="Enlarge screenshot">'+image(page.image,page.alt)+'</button>'+gallery+'</figure>':'';
  const more=mode===1?'<details class="case-more"><summary>'+p.follow+'</summary><p>'+p.tradeoff+'</p></details>':'';
  const compare=notes&&mode===1?'<button class="compare" data-compare>'+(slide===1?'Show library':'Hide library')+'</button>':'';
  const action=compare||'<button class="launch" data-open>'+actions[selected]+'</button>';
  const main=live?'<main class="live-body"><span class="loader">Opening '+p.title+'…</span></main>':
    '<main class="project-page '+p.id+'">'+picture+'<article><h1>'+(mode?p.heading:p.title)+'</h1><p>'+(mode?p.story:p.lead)+'</p><small>'+(mode?p.detail:p.role)+'</small><div>'+action+'</div>'+more+'</article></main>';
  const controls=live?'<button data-return>Back</button><a href="'+d.url+'" target="_blank" rel="noopener">Open in tab ↗</a>':'';
  body.dataset.mode=['gallery','story','live'][mode];
  frame=null;
  body.innerHTML='<div class="project-content">'+main+'<footer><nav aria-label="Choose project">'+strip+'</nav>'+controls+'<button class="expand-project" data-expand aria-label="Toggle expanded desktop"><span>'+(document.body.classList.contains('expanded')?'Back to desk':'Expand')+'</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 7V2h5M9 14h5V9M2 2l5 5m2 2 5 5"/></svg></button></footer></div>';
  if(live)load(d);
  const moreInfo=body.querySelector('.case-more');
  if(moreInfo)moreInfo.ontoggle=()=>{
   const article=moreInfo.closest('article');
   article.scrollTop=moreInfo.open?article.scrollHeight:0;
  };
 }
 function changeSlide(step){
  slide=(slide+step+pages.length)%pages.length;
  const page=pages[slide],img=body.querySelector('.shot img');
  img.src=page.image;img.alt=page.alt;
  body.querySelector('figcaption [data-full]').textContent=page.label+' · '+(slide+1)+'/'+pages.length;
  const compare=body.querySelector('[data-compare]');
  if(compare)compare.textContent=slide===1?'Show library':'Hide library';
 }
 function enlarge(){
  const dialog=document.createElement('dialog');dialog.className='viewer-full';
  dialog.innerHTML='<div><button data-less aria-label="Previous screenshot">‹</button><strong></strong><button data-more aria-label="Next screenshot">›</button><button data-zoom>Zoom in</button><button data-close>Close ×</button></div><section></section>';
  const single=selected!==1;
  dialog.querySelectorAll('[data-less],[data-more]').forEach(b=>b.hidden=single);
  const zoom=dialog.querySelector('[data-zoom]');
  function paint(){
   const p=profiles[selected],page=single?casebook.demos[p.id]:pages[slide];
   dialog.querySelector('strong').textContent=single?p.title:page.label+' · '+(slide+1)+'/'+pages.length;
   dialog.querySelector('section').innerHTML=image(page.image,page.alt);
   dialog.classList.remove('magnified');zoom.textContent='Zoom in';
  }
  function step(n){if(!single){changeSlide(n);paint()}}
  dialog.onclick=e=>{
   const a=e.target.dataset;
   if(a.close!==undefined||e.target===dialog)dialog.close();
   if(a.less!==undefined)step(-1);
   if(a.more!==undefined)step(1);
   if(a.zoom!==undefined||e.target.matches('img'))zoom.textContent=dialog.classList.toggle('magnified')?'Fit image':'Zoom in';
  };
  dialog.onkeydown=e=>{if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1)};
  dialog.onclose=()=>dialog.remove();paint();document.body.append(dialog);dialog.showModal();
 }
 function handle(e){
  const b=e.target.closest('button');if(!b)return;
  const a=b.dataset;
  if(a.files!==undefined){visit('gallery');return}
  if(a.expand!==undefined){expand();return}
  if(a.full!==undefined){enlarge();return}
  if(a.slide!==undefined){changeSlide(+a.slide);return}
  if(a.compare!==undefined){slide=slide===1?2:1;changeSlide(0);return}
  if(a.return!==undefined){leave();return}
  if(a.open!==undefined){launch();return}
  if(a.mode!==undefined){
   if(mode===+a.mode)return;
   mode=+a.mode;
   if(selected===1)slide=mode===1?2:0;
  }
  if(a.project!==undefined){
   if(selected===+a.project)return;
   selected=+a.project;
   if(mode===2)mode=0;
   slide=mode===1?2:0;
  }
  render();
  if(!e.detail)(a.mode!==undefined?top:body).querySelector('[aria-pressed=true]').focus({preventScroll:true});
 }
 top.onclick=body.onclick=handle;
 return {dispose,leave,show(id,live){
   if(id)selected=profiles.findIndex(p=>p.id===id);
   mode=live?2:0;slide=0;
   win.classList.add('viewer');bar.append(top);win.append(body);render();
 }};
}
