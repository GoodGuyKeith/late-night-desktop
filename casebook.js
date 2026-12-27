'use strict';
// Local editorial material. The embedded studies illustrate a decision, not a shipped screen.
const casebook=(()=>{
 const profiles=[
  {
   id:'notes',title:'Alveo',category:'Interface design',status:'iPad app',role:'Solo build with Codex · SwiftUI / PencilKit',
   lead:'I built Alveo so I could keep a PDF open beside my handwritten notes and zoom in on either page independently.',
   heading:'Where the pencil lands',
   story:'In the Wave Mechanics note, the library covers the start of the line about de Broglie. I left the text where it was. Shrinking the page to fit the sidebar would move every word, including the one under my pencil.',
   detail:'Hide the library and the missing words come back into view. The end of the line stays in exactly the same place.',
   follow:'When I need the folders to stay open',
   tradeoff:'Covering the margin is fine for a quick look. It gets in the way when I’m switching between notes. Pinning the library gives it a column of its own and keeps the page at the same zoom.',
   action:'Compare the two iPad screenshots'
  },
  {
   id:'map',title:'SMU Interactive Map',category:'Campus wayfinding',status:'Independent project',role:'Solo build with Codex · Next.js / MapLibre / Three.js',
   lead:'I connected eight indoor maps to the SMU campus map so you can look up a classroom before you reach the building.',
   heading:'Choosing an entrance',
   story:'The closest door can leave you at the wrong end of a long corridor. I rank entrances by the total walking time, including the stretch from the door to the classroom.',
   detail:'If you ask for a step-free route, the map rules out inaccessible entrances before it compares times.',
   follow:'Where the estimate can be wrong',
   tradeoff:'The outdoor leg uses straight-line distance. If a fence forces a detour, the walk can take longer than the estimate. Inside, the router has a floor plan to work with and can trace a path around walls and rooms.',
   action:'View the illustrative route example'
  },
  {
   id:'hang',title:'HangOut w Me',category:'Coordination tools',status:'Scheduling prototype',role:'React / TypeScript · Cloudflare Workers / D1',
   lead:'In HangOut, friends can mark a dinner time as free, busy or “if needed”. I wanted the host to see who would have to change plans.',
   heading:'Why Wednesday came first',
   story:'In this sample poll, three people were free on Tuesday. Only two were free on Wednesday, but the other two could make it if needed.',
   detail:'I gave a small bonus to times when everyone could come. The host can still see that two people would have to change plans.',
   follow:'How the poll ranks dinner times',
   tradeoff:'I count a firm yes as 2 points and “if needed” as 1.1. Tuesday gets 6 points. Wednesday gets 4 for the two yeses, 2.2 for the two maybes and 0.8 for including everyone. That makes 7. Both get the same dinner bonus.',
   action:'Change a reply in the sample poll'
  },
  {
   id:'desk',title:'Desk 01',category:'Creative development',status:'Working portfolio',role:'HTML / WebGL · Built with Codex and Astra',
   lead:'The monitor in this room is a web page. You can select text, resize a window or type in a file while the scene keeps running.',
   heading:'Fitting a web page inside a 3D monitor',
   story:'I draw the desk in WebGL and position the HTML desktop over the screen. Both use the same rectangle. When the browser changes size, I adjust the camera so the monitor frame still lines up with the page.',
   detail:'Expand the monitor with a file open. The window gets more space, and the same document stays open.',
   follow:'Why the dots moved',
   tradeoff:'The blue dots beside the filenames slipped into the next column when a name wrapped. Reserving space for them made “readme.txt” break across two lines. I moved each dot into the icon drawing so it travels with the icon and leaves the whole label free.',
   action:'Open making-of.txt'
  }
 ];
 const milestones=[
  ['Education','Aug 2026 – present','Singapore Management University','BSc in Information Systems · FinTech track','Bachelor of Science in Information Systems, with a focus on FinTech.'],
  ['Internship','Mar – Jul 2026','Intern · PetsStation','Workflow and requirements documentation','Documented workflows and requirements during the company’s transition from Unipro to Odoo.'],
  ['Teaching','Apr 2022 – Feb 2023','Primary school tutor','Boon Lay Secondary School','Tutored primary school students through Boon Lay Secondary School.'],
  ['Recognition','2022','Math Olympiad &amp; Physics','Two academic distinctions','Math Olympiad — Honourable Mention. Physics — Top in Cohort.']
 ];
 function about(plain=false){
  const entries=milestones.map(([kind,date,title,line,body],i)=>'<details class="profile-milestone"'+(plain||i===0?' open':'')+'><summary><span class="mile-caption">'+kind+' <i> / </i> '+date+'</span><strong>'+title+'</strong><span class="mile-line">'+line+'</span><span class="mile-glyph" aria-hidden="true"></span></summary><p>'+body+'</p></details>').join('');
  return '<section class="profile-record"><header class="profile-cover"><div class="profile-imprint" aria-hidden="true"><svg viewBox="0 0 64 64" fill="none"><path d="M8 53V11h5v20l16-20h7L19 32l18 21h-8L13 34v19z" fill="currentColor"/><path d="M54 17c-9-10-24-3-24 14 0 18 14 26 26 16V32H45v5h6v8c-8 5-16-2-16-14 0-11 8-18 16-11z" fill="currentColor"/></svg></div><small>PERSONAL FILE / KG</small><h2>Keith Goh</h2><p>Information Systems student at SMU, on the FinTech track. Interested in finance, software engineering and interface design.</p></header><div class="profile-index"><h3>Education &amp; experience</h3>'+(plain?'':'<button type="button" data-unfold>Expand all</button>')+'</div><div class="profile-timeline">'+entries+'</div><footer><span>PROJECT NOTES</span><p>SwiftUI and PencilKit in <button type="button" data-proof="notes">Alveo</button>. MapLibre and Three.js in <button type="button" data-proof="map">SMU Interactive Map</button>.</p><button type="button" data-browse>Browse selected work →</button></footer></section>';
 }
 const marks={
 notes:'<path fill="#ced0b7" d="M0 0h280v130H0z"/><g transform="translate(28 12) rotate(-3 112 55)"><rect x="5" y="7" width="222" height="103" rx="5" fill="#7b896f"/><rect width="222" height="103" rx="5" fill="#f9f6e7"/><path d="M65 31h142M65 49h142M65 67h142M65 85h142" stroke="#cbd1b9"/><text x="76" y="24" font-family="Georgia,serif" font-style="italic" font-size="16" fill="#405342">Wave mechanics</text><path d="M75 63q12-32 23 0t23 0t23 0t23 0t23 0" stroke="#768676" stroke-width="2" fill="none"/><g fill="#374b42"><rect x="2" y="2" width="55" height="99" rx="3"/></g><path d="M12 17h8v5h-8zm0 14h9v6h-9zm0 17h9v6h-9z" fill="#c1c9a5"/><path d="M26 20h18m-18 14h20m-20 17h15" stroke="#dae1c6" stroke-width="2"/><path d="M128 79l2 7 5-11h10m4 6h12" stroke="#68786b" fill="none"/></g>',
 map:'<path fill="#213d49" d="M0 0h280v130H0z"/><g stroke="#46616b" fill="none"><path d="M-20 100L151 0m-94 140L263 18M-1 52l168 93m-91-155l203 110M159-10l125 68"/></g><g stroke="#b4cfc2" fill="#426971"><path d="M20 63l37-19 38 17-38 20zm0 0v15l37 19V81m0 16l38-21V61"/><path d="M115 33l34-17 32 14-33 18zm0 0v18l33 16V48m0 19l33-19V30"/><path d="M183 80l42-22 36 17-43 22zm0 0v13l35 18V97m0 14l43-23V75"/></g><path d="M58 62l39 22 48-26 29 15 25-14 25 15" fill="none" stroke="#f0b775" stroke-width="4"/><circle cx="58" cy="62" r="5" fill="#ffe5ad"/><rect x="220" y="70" width="9" height="9" fill="#ffe5ad"/>',
 hang:'<path fill="#eadac2" d="M0 0h280v130H0z"/><g transform="translate(31 15) rotate(2 100 50)"><rect x="4" y="5" width="209" height="98" fill="#bfa78b"/><rect width="209" height="98" fill="#fbf1de"/><path d="M13 12h62m-62 4h36" stroke="#876c52"/><g transform="translate(18 25)">'+Array.from({length:24},(_,i)=>'<rect x="'+((i%8)*22)+'" y="'+(Math.floor(i/8)*19)+'" width="19" height="16" fill="'+(i%8===5?'#477362':['#e3c299','#aec2a3','#e0dbbf','#73957b'][(i*7+Math.floor(i/8))%4])+'"/>').join('')+'</g><path d="M123 20q14-6 29 0l-1 61q-14 8-28-1z" stroke="#a75742" stroke-width="3" fill="none"/><path d="M155 82q16 5 26-2" stroke="#a75742" fill="none"/></g>'};
 // Register only verified local demos and captures; navigation is never derived from user input.
 const captures=[
  ['PDF selection','alveo-05.png','Selecting a region of a physics PDF with the selection tool.'],
  ['Writing','project-alveo-editor.webp','Wave Mechanics with the writing tools visible.'],
  ['Library','project-alveo-library.webp','Library overlay on the left of the same page.'],
  ['Selection tools','alveo-03.png','Selection tool settings over a handwritten note workspace.'],
  ['Dark mode','alveo-06.png','Wave Mechanics in the dark workspace.'],
  ['Paper settings','alveo-01.png','Dotted paper with note and input settings open.'],
  ['Folders','alveo-04.png','Browsing a notebook folder.'],
  ['Continuous canvas','alveo-07.png','Light continuous canvas with the toolbar.']
 ].map(([label,file,alt])=>({label,image:'./desktop-assets/'+file,alt}));
 const demos=Object.freeze({
  hang:{name:'HangOut w Me',url:'./demos/hangout.html?v=pages1',image:'./desktop-assets/project-hangout-heatmap.webp',alt:'HangOut’s original heatmap showing four sample responses across four December dates.',short:'Original app capture',caption:'Dinner poll with four sample replies.',hint:'Sample poll with the original ranking rules. Choose My Times, mark Tuesday dinner Free for Maya, then compare the top three.'},
  map:{illustrative:true,name:'SMU Interactive Map',url:'./demos/map.html?v=study4',image:'./desktop-assets/project-map-campus.webp',alt:'Original SMU Interactive Map homepage showing a campus overview and building outlines.',short:'Original map homepage',caption:'Original homepage rendered locally from the project source.',attribution:true,hint:'Fictional route study. Use Find a room, then follow the route from the upstairs studio.'},
  notes:{name:'Alveo',url:'./demos/alveo.html?v=portrait1',image:captures[0].image,second:captures[1].image,alt:captures[0].alt,secondAlt:captures[1].alt,short:'Native iPad capture',caption:'Alveo on iPad. Select a view to inspect the original capture.',hint:'Browser study, not the native app. Open Library to search or create a note. On wide screens, pin it while you draw.'},
 });
 function cta(id){const d=demos[id];return d?'<a class="demo-link" data-demo="'+id+'" href="'+d.url+'" target="_blank" rel="noopener noreferrer">Open browser example <span aria-hidden="true">↗</span><span class="sr-only">: '+d.name+'</span></a>':''}
 function credit(d){return d.attribution?' · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a>':''}
 function productShot(id){
  const d=demos[id];if(!d||!d.image)return '';
  return '<figure class="product-shot" data-product="'+id+'"><a href="'+d.image+'" target="_blank" rel="noopener noreferrer" aria-label="View full-size '+d.name+' capture"><img loading="lazy" src="'+d.image+'" alt="'+d.alt+'"></a><figcaption>'+d.caption+credit(d)+'</figcaption>'+(d.second?'<div class="shot-options" role="group" aria-label="Alveo views">'+captures.map((c,i)=>'<button type="button" data-shot="'+(i===0?'first':i===1?'second':i)+'" aria-pressed="'+(!i)+'">'+c.label+'</button>').join('')+'</div>':'')+'</figure>';
 }
 const exhibitLabel={notes:'Interface study',map:'Illustrative map',hang:'Sample heatmap'};
 function exhibit(id){const d=demos[id];if(d?.image)return '<span class="gallery-art product-art"><img loading="lazy" src="'+d.image+'" alt="'+d.alt+'"><span>'+d.short+'</span></span>';return '<span class="gallery-art art-'+id+'"><svg aria-hidden="true" focusable="false" viewBox="0 0 280 130">'+marks[id]+'</svg><span>'+exhibitLabel[id]+'</span></span>'}
 function gallery(){
  return '<section class="work-gallery"><header><small>PORTFOLIO / 01–03</small><h2>Selected projects</h2></header><div class="work-spread">'+profiles.slice(0,3).map((p,i)=>'<article class="gallery-entry entry-'+p.id+'"><button class="exhibit exhibit-'+p.id+'" data-case="'+p.id+'" aria-label="Open '+p.title+' case file">'+exhibit(p.id)+'<span class="exhibit-copy"><small>0'+(i+1)+' / '+p.category+'</small><strong>'+p.title+'</strong><em>'+p.lead+'</em><span class="exhibit-credit">'+({notes:'Solo · iPad app',map:'Solo · campus map',hang:'Group scheduling prototype'})[p.id]+'</span><span class="open-case">Open case →</span></span></button><div class="gallery-actions">'+cta(p.id)+(demos[p.id]?.attribution?'<span class="gallery-credit">'+credit(demos[p.id]).slice(3)+'</span>':'')+'</div></article>').join('')+'</div><button class="desk-credit" data-case="desk">Behind this desk <span>Design &amp; development notes ↗</span></button></section>'

 }
 function sheet(p,reader){
  const shot=productShot(p.id);
  const action=reader?'<button data-examine="'+p.id+'">'+p.action+'</button>':cta(p.id);
  return `<article class="case-sheet">
   <div class="case-intro${shot?'':' text-only'}">
    <div><h2>${p.title}</h2><p class="case-lead">${p.lead}</p><p class="case-byline">${p.role}</p></div>
    ${shot}
   </div>
   <section><h3>${p.heading}</h3><p>${p.story}</p><p>${p.detail}</p></section>
   <section><h3>${p.follow}</h3><p>${p.tradeoff}</p></section>
   <div class="case-observation">${action}</div>
  </article>`;
 }
 function bind(el){
  el.querySelectorAll('[data-product=notes]').forEach(fig=>{
   const image=fig.querySelector('img'),full=fig.querySelector('a'),buttons=fig.querySelectorAll('[data-shot]');
   buttons.forEach((button,i)=>button.onclick=()=>{
    image.src=full.href=captures[i].image;image.alt=captures[i].alt;
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
   });
  });
 }
 function mount(el,initial='gallery',archive=()=>{},onDemo=()=>{},onGallery,onNext){
  el.classList.add('casebook');
  function launch(id){onDemo(id)}
  function show(id,focus=false){
   if(id==='gallery'&&onGallery){onGallery();return}
   const i=profiles.findIndex(p=>p.id===id);
   el.innerHTML=id==='gallery'?gallery():'<button class="back-gallery" data-case="gallery">← Projects</button>'+sheet(profiles[i],onNext)+'<div class="case-end"><button data-case="gallery">All projects</button> · <button data-archive>Unfinished</button></div>';
   if(onNext&&i>=0){
    const next=profiles[(i+1)%profiles.length],button=document.createElement('button');
    button.className='next-project';button.textContent='Next · '+next.title+' →';
    button.onclick=()=>onNext(next.id);
    el.querySelector('.case-end').prepend(button);
   }
   el.querySelectorAll('[data-case]').forEach(b=>b.onclick=()=>show(b.dataset.case,true));el.querySelectorAll('[data-demo]').forEach(a=>a.onclick=e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;e.preventDefault();launch(a.dataset.demo)});const arch=el.querySelector('[data-archive]');if(arch)arch.onclick=archive;bind(el);el.scrollTop=0;
   if(focus){const h=el.querySelector('h2');h.tabIndex=-1;h.focus({preventScroll:true})}
  }show(initial);show.launch=launch;return show;
 }
 function plain(el){el.classList.add('casebook');el.innerHTML=gallery()+profiles.map(p=>sheet(p,false)).join('')+about(true);el.insertAdjacentHTML('beforeend','<p><a href="'+documents.pdf+'" download>Download résumé</a> · <a href="'+documents.linkedin+'">LinkedIn</a> · <a href="'+documents.github+'">GitHub</a> · <a href="'+documents.card+'" download>Save contact</a></p>');bind(el);const jump=h=>{h.tabIndex=-1;h.focus();h.scrollIntoView({block:'start'})};el.querySelectorAll('[data-case],[data-proof]').forEach(b=>b.onclick=()=>jump(el.querySelectorAll('.case-sheet h2')[profiles.findIndex(p=>p.id===(b.dataset.case||b.dataset.proof))]));el.querySelector('[data-browse]').onclick=()=>jump(el.querySelector('.work-gallery h2'))}
 function owner(el,browse){el.classList.add('owner-paper');el.innerHTML=about();el.querySelector('[data-browse]').onclick=()=>browse('gallery');el.querySelectorAll('[data-proof]').forEach(b=>b.onclick=()=>browse(b.dataset.proof));
  const all=el.querySelector('[data-unfold]'),rows=[...el.querySelectorAll('.profile-milestone')];
  const sync=()=>all.textContent=rows.every(r=>r.open)?'Collapse all':'Expand all';
  all.onclick=()=>{const value=!rows.every(r=>r.open);rows.forEach(r=>r.open=value);sync()};rows.forEach(r=>r.addEventListener('toggle',sync));sync()}
 return {mount,plain,owner,profiles,demos,captures,productShot,bind};
})();
