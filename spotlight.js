'use strict';

// Only expose actions and documents in the portfolio, never host files.
function systemSearch(desktop,launch,visit){
 const root=document.createElement('section');
 root.className='spotlight';root.hidden=true;
 root.innerHTML=`<div class="search-panel" role="dialog" aria-label="Spotlight">
  <header>${nightFiles.icon('search')}<input aria-label="Search this desktop" role="combobox" aria-autocomplete="list" aria-expanded="true" aria-controls="search-matches" autocomplete="off" spellcheck="false" placeholder="Spotlight Search"><button aria-label="Dismiss search">esc</button></header>
  <div class="search-body"><div role="listbox" aria-label="Results" id="search-matches"></div><div class="search-summary"></div></div>
  <footer><span role="status"></span><span>↑ ↓ Choose　 ↵ Open</span></footer>
 </div>`;
 desktop.append(root);
 const input=root.querySelector('input'),list=root.querySelector('[role=listbox]'),summary=root.querySelector('.search-summary'),count=root.querySelector('[role=status]');
 const fold=text=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const entries=[];
 function artwork(entry){
  if(entry.image)return '<img alt="" src="'+entry.image+'">';
  const id=entry.art==='doc'?items.findIndex(item=>item[0]===entry.name):
   ({folder:0,person:1,draft:2,games:5,shell:8,tasks:13,preferences:12})[entry.art];
  return id>=0?nightFiles.desktopIcon(id):nightFiles.icon(entry.art);
 }
 function add(name,kind,art,action,detail,terms='',image=''){
  entries.push({name,kind,art,action,detail,image,title:fold(name),words:fold([name,kind,terms,detail].join(' '))});
 }
 add('Calendar','Reminders','tasks',deskCalendar.open,'View notifications and schedule a reminder.','date month time alerts');
 add('Projects','Finder','folder',()=>visit('showcase'),'Browse Selected Work.','portfolio gallery');
 add('About Keith','Profile','person',()=>launch(1),'Education, experience and selected work.','smu finance fintech');
 add('Résumé.pdf','Preview','doc',()=>launch(9),'One page · Open or save the PDF.','keith goh cv experience');
 add('Keith Goh.vcf','Contacts','person',()=>launch(10),'LinkedIn, GitHub and a downloadable contact card.','email social');
 for(const p of casebook.profiles){
  const demo=casebook.demos[p.id];
  add(p.title,'Case study',p.id,()=>visit(p.id+'/doc'),p.lead,p.role+' '+p.category+' '+p.status,demo?.image);
  add(p.title+' folder','Finder','folder',()=>visit(p.id),p.status);
  if(demo){
   add(p.title+'.app','Demo',p.id,()=>visit(p.id+'/play'),demo.hint,'open run application',demo.image);
   add(p.title+' screenshots','Images','photo',()=>visit(p.id+'/photo'),demo.caption,'capture preview',demo.image);
  }
 }
 for(const [index,art,kind,detail] of [
  [4,'doc','TextEdit','Open the editable welcome note.'],[3,'doc','TextEdit','Read how the desk was made.'],
  [2,'draft','Folder','Experiments and arcade notes.'],[5,'games','Folder','Play Star Post or Night Parcel.'],
  [6,'games','Game','Replay a sequence of stars.'],[7,'games','Game','Drive the night train.'],
  [8,'shell','Application','Explore the desk from a command line.']
 ])add(items[index][0],kind,art,()=>launch(index),detail);
 add('Explore','Application','tasks',()=>launch(13),'Track discoveries and take the desk tour.','tasks checklist hints guide');
 add('System Settings','Application','preferences',()=>launch(12),'Customise the desktop, weather and sound.','preferences personalization personalisation');
 add('Wallpaper','Settings','photo',()=>openSettings('wallpaper'),'Choose a background and adjust its brightness.');
 add('Appearance','Settings','preferences',()=>openSettings('appearance'),'Choose a theme, accent colour and transparency.');
 add('Project folders','Finder','folder',()=>visit('gallery'),'Browse the four folders and their files.','work files');
 add('Recents','Finder','recent',()=>visit('recent'),'Return to recently opened project files.');
 add('Search files','Finder','search',()=>visit('search'),'Find files within Finder.');
 for(const [name,id,art,detail] of [
  ['Weather','weather','desk','Choose a sky and rain preset.'],['Outside','outside','home','Look out over the city.'],
  ['Toggle sound','sound','notes','Mute or unmute the desk.'],['Toggle desktop size','expand','zoom','Expand the monitor or return to the desk.']
 ])add(name,'Control',art,()=>document.getElementById(id).click(),detail);
 let matches=[],index=0,prior;
 function highlight(next){
  if(!matches.length)return;
  index=(next+matches.length)%matches.length;
  const entry=matches[index],option=list.children[index];
  for(const row of list.children)row.setAttribute('aria-selected',String(row===option));
  input.setAttribute('aria-activedescendant',option.id);
  if(option.offsetTop<list.scrollTop)list.scrollTop=option.offsetTop;
  else if(option.offsetTop+option.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=option.offsetTop+option.offsetHeight-list.clientHeight;
  summary.innerHTML=artwork(entry)+'<strong></strong><p></p>';
  summary.querySelector('strong').textContent=entry.name;
  summary.querySelector('p').textContent=entry.detail;
 }
 function render(){
  const q=fold(input.value).trim(),tokens=q.split(/\s+/);
  const score=e=>e.title===q?0:e.title.startsWith(q)?1:e.title.includes(q)?2:3;
  matches=entries.filter(e=>tokens.every(t=>e.words.includes(t))).sort((a,b)=>score(a)-score(b));
  list.replaceChildren();summary.replaceChildren();input.removeAttribute('aria-activedescendant');
  count.textContent=matches.length+' result'+(matches.length===1?'':'s');
  if(!matches.length){list.textContent='No matches. Try a project, app or file.';return}
  matches.forEach((e,i)=>{
   const row=document.createElement('div');row.setAttribute('role','option');row.id='match-'+i;
   row.innerHTML=nightFiles.icon(e.art)+'<span></span><small></small>';
   row.querySelector('span').textContent=e.name;row.querySelector('small').textContent=e.kind;
   row.onclick=()=>choose(i);list.append(row);
  });
  list.scrollTop=0;highlight(0);
 }
 function close(restore=true){
  root.hidden=true;
  if(restore&&prior?.isConnected)prior.focus({preventScroll:true});
 }
 function choose(i){
  if(!matches[i])return;
  const action=matches[i].action;close(false);action();
 }
 input.oninput=render;
 root.onkeydown=e=>{
  if(e.isComposing)return;
  if(e.key==='Escape')close();
  else if(e.key==='ArrowDown'||e.key==='ArrowUp')highlight(index+(e.key==='ArrowDown'?1:-1));
  else if(e.key==='Enter'&&e.target===input)choose(index);
  else if(e.key==='Tab'){(e.target===input?root.querySelector('button'):input).focus()}
  else return;
  e.preventDefault();e.stopPropagation();
 };
 root.querySelector('button').onclick=()=>close();
 root.onpointerdown=e=>{if(e.target===root){e.preventDefault();close()}};
 return ()=>{
  if(!root.hidden){close();return}
  prior=document.activeElement;root.hidden=false;input.value='';render();input.focus({preventScroll:true});
 };
}
