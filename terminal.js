// Desk 01's deliberately fictional terminal. All paths live in this module.
const projectFiles = {
  'alveo.txt':['Alveo / iPad note-taking','A transient library sits over the paper instead of moving it.','Independent build with Codex. SwiftUI and PencilKit.','Read the case: open alveo'],
  'map.txt':['SMU Interactive Map / campus wayfinding','Join the outdoor route to the right indoor floor.','Independent build with Codex. Next.js, MapLibre and Three.js.','Read the case: open map'],
  'hangout.txt':['HangOut w Me / scheduling prototype','Free, If needed, Busy: see where a group’s answers overlap.','React and TypeScript, with Workers and D1.','Read the case: open hangout']
};
const files = new Map(Object.entries({
  '/readme.txt':['Welcome to Desk 01. This is a portfolio, not a computer login.','List the files with ls. Open a project with open alveo.'],
  '/about.txt':['Keith Goh · Information Systems at SMU','Interested in finance, software engineering and interface design.','Read the profile: open about'],
  '/.nightshift':['       .    *       .','   ___       _____     .','  |[] |  ___| []  |','__|___|_|___|_____|____','NIGHT SHIFT / 01','The city stays up even after you close the terminal.'],
  '/games/star-post.txt':['Star Post / constellation memory game','Remember the route and send the courier.','Open the arcade: open games'],
  '/games/night-parcel.txt':['Night Parcel / the last train','Time your braking at the station.','Open the arcade: open games'],
  ...Object.fromEntries(Object.entries(projectFiles).map(([name,body])=>['/projects/'+name,body]))
}));
const dirs = new Set(['/','/projects','/games']);
const routes = new Map(Object.entries({
  projects:'projects', about:'about', alveo:'alveo', map:'map', hangout:'hangout', games:'games',
  'smu map':'map', 'smu interactive map':'map', 'ipad notes':'alveo', 'hangout w me':'hangout'
}));
const commands=['about','cat','cd','clear','date','exit','help','history','ls','open','projects','pwd','skills','whoami'];
const escapeQuotes=s=>s.trim().replace(/^(['"])(.*)\1$/,'$2');
function resolvePath(raw,cwd){let src=escapeQuotes(raw);if(src==='~')src='/';else if(src.startsWith('~/'))src=src.slice(1);let path=src.startsWith('/')?[]:cwd.split('/').filter(Boolean);for(const bit of src.split('/')){if(!bit||bit==='.')continue;if(bit==='..')path.pop();else path.push(bit)}const resolved='/'+path.join('/');return resolved==='/games/last-train.txt'?'/games/night-parcel.txt':resolved}
function listDir(dir,hidden=false){const prefix=dir==='/'?'/':dir+'/';const result=[];for(const p of [...dirs,...files.keys()]){if(!p.startsWith(prefix))continue;const name=p.slice(prefix.length);if(!name||name.includes('/')||(!hidden&&name.startsWith('.')))continue;result.push(name+(dirs.has(p)?'/':''))}return result.sort((a,b)=>Number(b.endsWith('/'))-Number(a.endsWith('/'))||a.localeCompare(b))}
const css=`
:host{display:block;height:100%;width:100%;min-height:0;min-width:0;color:#e8e8e8;font:400 14px/1.48 "JetBrains Mono","JetBrainsMono Nerd Font",Menlo,"SF Mono",SFMono-Regular,Consolas,"Liberation Mono",monospace;font-kerning:none;font-variant-numeric:tabular-nums slashed-zero;font-variant-ligatures:none;-webkit-font-smoothing:antialiased;text-align:left;color-scheme:dark}
*{box-sizing:border-box}::selection{background:#e7e7e7;color:#111111}button,input{font:inherit;color:inherit}button{cursor:pointer}button:focus-visible,input:focus-visible,.screen:focus-visible{outline:2px solid #ffffff;outline-offset:-2px}.shell{height:100%;width:100%;min-width:0;min-height:0;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) auto;overflow:hidden;background:#101010;color:#e8e8e8}
.banner{background:#1a1a1a;border-bottom:1px solid #404040;display:flex;align-items:center;justify-content:space-between;padding:5px 11px;color:#c6c6c6;font-size:11px;letter-spacing:.035em;font-weight:600;gap:10px}.identity{display:inline-flex;align-items:center;gap:7px}.led{width:7px;height:7px;background:#efefef;border-radius:1px}.rev{color:#b7b7b7;font-size:10px}
.screen{min-width:0;min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#727272 #101010;padding:clamp(7px,2%,16px);background:#111111}.line{margin:0;white-space:pre-wrap;overflow-wrap:anywhere}.line+.line{margin-top:.15em}.line.cmd{margin-top:.6em;color:#ffffff}.line.cmd:first-child{margin:0}.line.info{color:#b5b5b5}.line.warn{color:#ededed;border-inline-start:2px solid #8d8d8d;padding-inline-start:7px}.line.hello{font-weight:600;letter-spacing:normal;color:#f5f5f5}
.dock{min-width:0;max-width:100%;background:#181818;border-top:1px solid #404040}.entry{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:7px;align-items:center;min-width:0;margin:0;padding:4px 7px}.prompt{color:#f5f5f5;flex:none;max-width:11ch;text-overflow:ellipsis;white-space:nowrap;overflow:hidden;font-size:1em;font-weight:500}.cli{width:100%;appearance:none;border:0;background:transparent;min-width:0;flex:1;outline:0;padding:5px 3px;caret-color:#ffffff;border-radius:0;color:#f7f7f7}.cli:focus-visible{outline-color:#bcbcbc;outline-width:1px}.cli::placeholder{color:#a7a7a7;opacity:1}.enter,.quick{background:transparent;border:1px solid #616161;border-radius:3px;color:#dedede}.enter{padding:2px 8px;min-height:31px;font-size:15px}.shortcuts{display:flex;flex-wrap:wrap;gap:5px;align-items:center;border-top:1px solid #343434;padding:4px 7px}.quick{padding:2px 6px;font-size:11px;line-height:1.5}.quick:hover,.enter:hover{background:#303030;border-color:#a0a0a0}.key{color:#adadad;font-size:10px;letter-spacing:.025em;margin-right:1px}
@container (max-width:339px){.shell{font-size:13px}.banner{font-size:10px}.quick{font-size:10.5px}}
@container (max-height:190px){.banner{padding-block:2px}.shortcuts{display:none}.screen{padding:5px 8px}}
@container (max-height:105px){.banner{display:none}.screen{padding:3px 7px}.entry{gap:4px;padding:2px 5px}}
@media(pointer:coarse){.enter{min-width:44px;min-height:44px}.quick{min-height:44px}.cli{font-size:16px}}
@media(prefers-contrast:more){.line.info,.rev,.key{color:#ededed}.quick{border-color:#dedede}}
`;
export function mount(root,{open,close}={}){
  const host=document.createElement('div');host.style.cssText='display:block;height:100%;width:100%;min-height:0;min-width:0;container-type:size';
  root.replaceChildren(host);const doc=host.attachShadow({mode:'open'});const style=document.createElement('style');style.textContent=css;doc.append(style);
  const el=(tag,cl,txt)=>{const n=document.createElement(tag);if(cl)n.className=cl;if(txt!==undefined)n.textContent=txt;return n};
  const shell=el('div','shell'),banner=el('div','banner'),identity=el('span','identity'),led=el('i','led'),rev=el('span','rev','TTY / 01');
  led.setAttribute('aria-hidden','true');identity.append(led,document.createTextNode('DESK TERMINAL'));banner.append(identity,rev);
  const screen=el('div','screen');screen.tabIndex=0;screen.setAttribute('role','log');screen.setAttribute('aria-label','Terminal output');screen.setAttribute('aria-live','polite');screen.setAttribute('aria-relevant','additions');screen.setAttribute('aria-atomic','false');
  const dock=el('div','dock'),form=el('form','entry'),prefix=el('label','prompt'),input=el('input','cli'),run=el('button','enter','↵'),shorts=el('div','shortcuts');
  input.id='desk-command';prefix.htmlFor=input.id;input.setAttribute('aria-label','Terminal command');input.type='text';input.autocomplete='off';input.autocapitalize='off';input.spellcheck=false;input.maxLength=220;input.setAttribute('autocorrect','off');input.setAttribute('enterkeyhint','go');input.placeholder='Type a command';run.type='submit';run.setAttribute('aria-label','Run command');run.title='Run command';form.append(prefix,input,run);dock.append(form,shorts);shell.append(banner,screen,dock);doc.append(shell);
  let cwd='/',hist=[],index=0,draft='',disposed=false;
  function marker(){prefix.textContent=(cwd==='/'?'~':'~'+cwd)+' $'}
  function line(s,cl=''){const n=el('div','line'+(cl?' '+cl:''),s);screen.append(n);while(screen.children.length>125)screen.firstElementChild.remove();screen.scrollTop=screen.scrollHeight}
  function error(s){line(s,'warn')}
  function visit(s){if(typeof open!=='function'){error('Not connected to the desktop.');return}line('Opening '+s+'…','info');open(s)}
  function dispatch(raw){
    const text=String(raw).trim().slice(0,220);if(!text||disposed)return;line(prefix.textContent+' '+text,'cmd');if(hist.at(-1)!==text)hist.push(text);if(hist.length>64)hist.shift();index=hist.length;draft='';
    const split=text.indexOf(' '),command=(split<0?text:text.slice(0,split)).toLowerCase(),args=(split<0?'':text.slice(split+1)).trim(),arg=escapeQuotes(args);
    switch(command){
      case 'help':line('BROWSE   ls [-a] [dir] · cd [dir] · pwd · cat <file>\nDESK     open projects | about | games\nCASES    open alveo | map | hangout\nTOOLS    whoami · skills · date · history · clear · exit');line('↑/↓ recall commands. Tab completes a unique command, file or project.','info');break;
      case 'ls':{let name=args,hidden=false;if(/^-a(?:\s|$)/.test(name)){hidden=true;name=name.slice(2).trim()}const p=resolvePath(name,cwd);if(files.has(p))line(p.split('/').at(-1));else if(dirs.has(p))line(listDir(p,hidden).join('   ')||'(empty)');else error('No such virtual path: '+name);break}
      case 'pwd':line(cwd);break;
      case 'cd':{const p=arg?resolvePath(arg,cwd):'/';if(dirs.has(p)){cwd=p;marker();line(cwd,'info')}else error(files.has(p)?'That is a file. Try cat '+arg:'No such folder: '+arg);break}
      case 'cat':{if(!arg){line('Usage: cat <file>. Try cat ~/readme.txt.','info');break}const p=resolvePath(arg,cwd);if(files.has(p))line(files.get(p).join('\n'));else error(dirs.has(p)?'That is a folder. Try ls '+arg:'No such file: '+arg);break}
      case 'open':{const key=arg.toLowerCase();if(!key){line('Open: projects · about · alveo · map · hangout · games','info');break}const p=resolvePath(key,cwd);const indirect=files.has(p)?p.split('/').at(-1).replace(/\.txt$/,''):dirs.has(p)?p.split('/').at(-1):null;const route=routes.get(key)||routes.get(indirect);if(route)visit(route);else error('No desk target named '+arg+'. Type open for choices.');break}
      case 'projects':case 'about':visit(command);break;
      case 'skills':line('Alveo           SwiftUI / PencilKit\nSMU Map         Next.js / MapLibre / Three.js\nHangOut w Me    React / TypeScript / Workers / D1');break;
      case 'whoami':line('guest · visitor to Keith’s desk');line('For the person behind it, type open about.','info');break;
      case 'date':line(new Date().toLocaleString());break;
      case 'history':line(hist.map((s,i)=>String(i+1).padStart(2,' ')+'  '+s).join('\n'));break;
      case 'clear':screen.replaceChildren();break;
      case 'exit':if(typeof close==='function')close();else line('Use the window close button.','info');break;
      case 'sudo':if(/^hire\s+keith$/i.test(arg)){line('sudo: hiring decisions require a human.','warn');line('Evidence attached: open projects','info')}else error('No administrator privileges in a desk drawer.');break;
      default:error('Command not found: '+command+'. Try help.');
    }
  }
  function submit(text){input.value='';dispatch(text)}
  form.onsubmit=e=>{e.preventDefault();submit(input.value)};
  function completion(){const v=input.value;if(!v||input.selectionStart!==v.length||input.selectionEnd!==v.length)return false;const m=v.match(/^(\S+)(\s+)([^\s]*)$/);let options=[],head='',token=v;
    if(!v.includes(' '))options=commands;else if(m){const cmd=m[1].toLowerCase();token=m[3];head=m[1]+m[2];if(cmd==='open')options=['projects','about','alveo','map','hangout','games'];else if(['ls','cd','cat'].includes(cmd)){const i=token.lastIndexOf('/'),base=i<0?'':token.slice(0,i+1),tail=i<0?token:token.slice(i+1);const p=resolvePath(base||'.',cwd);if(!dirs.has(p))return false;options=listDir(p,tail.startsWith('.')).filter(s=>cmd==='cd'?s.endsWith('/'):cmd==='cat'?!s.endsWith('/'):true).map(s=>base+s)}else return false}else return false;
    const matches=options.filter(s=>s.startsWith(token.toLowerCase()));if(!token||!matches.length)return false;let value=matches[0];for(const s of matches)while(value&&!s.startsWith(value))value=value.slice(0,-1);if(value===token||!value)return false;input.value=head+value;return true
  }
  input.onkeydown=e=>{if(e.isComposing||e.ctrlKey||e.altKey||e.metaKey)return;if(e.key==='Tab'){if(!e.shiftKey&&completion())e.preventDefault();return}if(!hist.length||!['ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();if(index===hist.length)draft=input.value;index=Math.max(0,Math.min(hist.length,index+(e.key==='ArrowUp'?-1:1)));input.value=index===hist.length?draft:hist[index];input.setSelectionRange(input.value.length,input.value.length)};
  const label=el('span','key','TRY');label.setAttribute('aria-hidden','true');shorts.append(label);
  for(const s of ['help','open projects','open about']){const b=el('button','quick',s);b.type='button';b.setAttribute('aria-label','Run '+s);b.onclick=()=>{submit(s);if(s==='help')input.focus({preventScroll:true})};shorts.append(b)}
  marker();line('Desk 01 · guest session','hello');line('A pocket-sized directory of the work on this desk.','info');line('Try ls projects, open alveo, or help.');
  return {focus(){if(!disposed)input.focus({preventScroll:true})},setActive(on){if(!on&&doc.activeElement===input)input.blur()},destroy(){disposed=true;hist.length=0;form.onsubmit=null;input.onkeydown=null;host.remove()}}
}
