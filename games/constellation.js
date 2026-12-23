// STAR POST: an original 192 x 144 star sorting arcade cartridge.
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 -:/!+.';
// Five columns, seven bits per column; the cartridge paints every glyph itself.
const glyphs=['7e0909097e','7f49494936','3e41414122','7f4141221c','7f49494941','7f09090901','3e41495132','7f0808087f','00417f4100','204040403f','7f08142241','7f40404040','7f020c027f','7f0408107f','3e4141413e','7f09090906','3e4151215e','7f09192946','2649494932','01017f0101','3f4040403f','1f2040201f','7f2018207f','6314081463','0304780403','6151494543','3e4549513e','00427f4000','6249514946','2241494936','1814127f10','2745454539','3e49494930','0109710503','3649494936','064949493e','0000000000','0808080808','0036360000','2010080402','00005f0000','08083e0808','0000606000'];
const nodes=[[39,43],[94,32],[150,45],[48,92],[101,78],[154,98]];
const names=['Io','Mira','Sol','Nyx','Una','Vela'];
const ink='#111827',blue='#243450',gold='#ffce73',cream='#e8e3ce',mint='#78c7ad',warm='#e08c73';
export function mount(root,{isMuted=()=>true}={}){
const d=root.ownerDocument,w=d.defaultView,el=d.createElement('section');el.className='sp-cart';root.append(el);
el.innerHTML=`<style>
.sp-cart{box-sizing:border-box;width:100%;height:100%;min-width:0;min-height:0;flex:1;background:#111827;color:#e8e3ce;container-type:size;font:12px/1.3 monospace;color-scheme:dark}
.sp-cart *{box-sizing:border-box}
.sp-cart .sp-layout{width:100%;height:100%;min-width:0;min-height:0;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto;padding:4px;gap:4px}
.sp-cart .sp-bay{display:grid;place-items:center;min-width:0;min-height:0;container-type:size}
.sp-cart .sp-screen{position:relative;width:min(100cqw,calc(100cqh * 4 / 3),690px);aspect-ratio:4/3;background:#111827;outline:none}
.sp-cart canvas{width:100%;height:100%;display:block;image-rendering:pixelated}
.sp-cart .sp-hit{position:absolute;transform:translate(-50%,-50%);background:transparent!important;color:transparent!important;border:0!important;border-radius:0;padding:0;min-width:0;min-height:0;width:min(24%,max(44px,14%));height:min(30%,max(44px,16%));font:0/0 monospace;box-shadow:none}
.sp-cart .sp-hit:focus-visible{outline:2px dashed #e8e3ce;outline-offset:-3px}
.sp-cart .sp-hit:disabled{opacity:1}
.sp-cart .sp-controls{min-width:0;display:flex;flex-direction:column;justify-content:center;gap:4px;padding:3px}
.sp-cart .sp-row{display:flex;align-items:center;flex-wrap:wrap;gap:4px;justify-content:center}
.sp-cart .sp-row button{width:auto;height:auto;min-width:0;min-height:44px;background:#243450;color:#e8e3ce;border:0;border-bottom:2px solid #567783;border-radius:0;padding:3px 8px;box-shadow:none;font:700 12px/1.1 monospace}
.sp-cart .sp-row button:first-child{color:#111827;background:#ffce73}
.sp-cart .sp-row button:focus-visible{outline:2px solid #78c7ad;outline-offset:-3px}
.sp-cart [hidden]{display:none!important}
.sp-cart .sp-status{margin:0 auto!important;color:#e8e3ce;font:12px/1.35 monospace;max-width:62ch;text-align:center;overflow-wrap:anywhere}
@container (max-height:360px) and (min-width:390px){
  .sp-cart .sp-layout{grid-template-columns:minmax(0,1fr) clamp(164px,32%,208px);grid-template-rows:minmax(0,1fr);gap:6px}
  .sp-cart .sp-controls{background:#19243b;border-left:1px solid #465876;padding:6px}
  .sp-cart .sp-row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
  .sp-cart .sp-row button{width:100%;padding:3px 4px;white-space:normal}
}
</style><div class="sp-layout"><div class="sp-bay"><div class="sp-screen" tabindex="-1" aria-label="Star Post arcade flight deck"><canvas width="192" height="144" aria-hidden="true"></canvas>${nodes.map(([x,y],i)=>`<button class="sp-hit" type="button" data-node="${i}" style="left:${x/192*100}%;top:${y/144*100}%" aria-label="Deliver to ${i+1}: ${names[i]}"></button>`).join('')}</div></div><div class="sp-controls"><div class="sp-row"><button type="button" data-a="go"></button><button type="button" data-a="pace"></button><button type="button" data-a="sound"></button><button type="button" data-a="reset">Restart</button></div><p class="sp-status" role="status"></p></div></div>`;
const q=s=>el.querySelector(s),screen=q('.sp-screen'),c=q('canvas').getContext('2d'),hits=[...el.querySelectorAll('[data-node]')],bs=Object.fromEntries([...el.querySelectorAll('[data-a]')].map(b=>[b.dataset.a,b]));c.imageSmoothingEnabled=false;
let phase='title',active=false,dead=false,manual=!!w.matchMedia?.('(prefers-reduced-motion: reduce)').matches,sound=false,ac=null,frame=null,prev=null,elapsed=0,beat=0,round=1,lives=3,score=0,seq=[],idx=0,sel=0,ship=[96,117],from=ship,to=ship,flight=0,feedback='',wrong=-1;
const live=()=>active&&!dead&&!d.hidden;
function rect(x,y,width,height,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),width,height)}
function txt(str,x,y,color=cream,z=1){for(const char of str){let hex=glyphs[alphabet.indexOf(char)]||glyphs[36];for(let a=0;a<5;a++){let bits=parseInt(hex.slice(a*2,a*2+2),16);for(let b=0;b<7;b++)if(bits>>b&1)rect(x+a*z,y+b*z,z,z,color)}x+=6*z}}
function center(s,y,col,z=1){txt(s,Math.floor((192-(s.length*6-1)*z)/2),y,col,z)}
const sprite=['...aa.....','..aaac....','.bcccaa...','bcccccca..','..bddccaaa','..bddccaaa','bcccccca..','.bcccaa...','..aaac....','...aa.....'];function boat(x,y){sprite.forEach((s,j)=>[...s].forEach((v,i)=>{if(v!=='.')rect(x+i-5,y+j-5,1,1,({a:gold,b:warm,c:cream,d:mint})[v])}));rect(x-8,y-1,3,2,warm)}
function star(x,y,r,col){rect(x-r,y-1,r*2+1,3,col);rect(x-1,y-r,3,r*2+1,col);rect(x-2,y-2,5,5,col)}
function planet(x,y,r,base){for(let j=-r;j<=r;j++){let k=Math.floor(Math.sqrt(r*r-j*j));rect(x-k,y+j,2*k+1,1,j<-r/3?'#496579':base)}for(let j=-3;j<=3;j++)rect(x-r-5+(j+3)*3,y+j,r+12,1,'#60787e')}
function render(){rect(0,0,192,144,ink);for(let i=0;i<83;i++){let x=(i*71+9)%192,y=(i*i*13+i*9+3)%144;rect(x,y,1,i%17===0?2:1,i%5?'#465876':'#82989c')}planet(169,22,12,blue);
// Parallax-free moon surface, including a tiny distant postage relay.
for(let x=0;x<192;x+=2){let y=127+Math.floor(3*Math.sin(x*.075)+2*Math.sin(x*.19));rect(x,y,2,144-y,blue);if(x%8===0)rect(x,y+1,2,1,'#496477')}
rect(18,123,10,6,'#41576a');rect(20,119,6,4,'#41576a');rect(23,114,1,6,mint);
if(phase==='title'){planet(34,92,9,blue);for(let k=0;k<5;k++)rect(50+k*7,105-k,3,1,mint);center('AIR MAIL DIVISION',18,mint);center('STAR POST',40,gold,3);center('ORBITAL COURIER',70,cream);boat(90,98);rect(105,94,10,7,gold);rect(107,96,2,1,ink);rect(109,97,2,1,ink);rect(111,96,2,1,ink);center('PRESS START',119,mint);return}
txt('R'+round+'/5',3,3,mint);txt('PTS '+score,43,3,cream);for(let k=0;k<3;k++){let px=149+k*13,col=k<lives?gold:blue;rect(px,3,10,7,col);rect(px+2,5,2,1,ink);rect(px+4,6,2,1,ink);rect(px+6,5,2,1,ink)}
nodes.forEach(([x,y],i)=>{let lit=phase==='broadcast'&&seq[idx]===i,chosen=phase==='deliver'&&i===sel;
if(lit||chosen){let hue=lit?gold:mint;for(const dx of [-1,1])for(const dy of [-1,1]){rect(x+(dx<0?-9:7),y+dy*8,3,1,hue);rect(x+dx*9,y+(dy<0?-8:6),1,3,hue)}}
const col=lit?gold:(i===wrong&&phase==='miss'?warm:mint);if(i%3===0)star(x,y,lit?6:3,col);else if(i%3===1){for(let j=-3;j<=3;j++)rect(x-(3-Math.abs(j)),y+j,7-2*Math.abs(j),1,col)}else{rect(x-3,y-3,7,7,col);rect(x-1,y-1,3,3,ink)}if(seq.slice(0,idx).includes(i)&&['deliver','fly','win','clear'].includes(phase)){rect(x-10,y+5,6,4,gold);rect(x-8,y+6,2,1,ink)}txt(''+(i+1),x+7,y+5,cream)});
boat(ship[0],ship[1]);
if(phase==='miss'||phase==='win'||phase==='over'||phase==='clear'){rect(10,49,172,42,ink);rect(10,49,172,2,phase==='miss'||phase==='over'?warm:gold);center(({miss:'WRONG ORBIT',win:'MAIL LANDED',over:'SHIFT OVER',clear:'ATLAS COMPLETE'})[phase],57,phase==='miss'||phase==='over'?warm:gold,2);center(phase==='win'||phase==='clear'?'DELIVERY BONUS +'+round*100:'DESTINATION '+(seq[idx]+1),78,cream)}
rect(0,133,192,11,ink);center(phase==='broadcast'?'RADIO '+(idx+1)+'/'+seq.length+' : STAR '+(seq[idx]+1):phase==='deliver'?'DELIVER '+(idx+1)+'/'+seq.length+' : SELECT A STAR':phase==='fly'?'COURIER IN FLIGHT':'STAR POST / NIGHT SHIFT',135,cream)}
function hush(){if(ac){ac.close().catch(()=>{});ac=null}}
function ping(n){if(!sound||isMuted()||!live())return;try{ac??=new w.AudioContext();const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=[262,330,392,440,523,659][n];g.gain.setValueAtTime(.036,t);g.gain.exponentialRampToValueAtTime(.0001,t+.18);o.connect(g);g.connect(ac.destination);o.start();o.stop(t+.19)}catch{}}
function stop(){if(frame!==null)w.cancelAnimationFrame(frame);frame=null;prev=null}
function sync(){stop();if(!live())hush();ui();schedule()}
function schedule(){if(frame===null&&live()&&!manual&&['broadcast','fly'].includes(phase))frame=w.requestAnimationFrame(tick)}
function tick(t){frame=null;if(!live()||manual)return;let dt=prev===null?0:Math.min(t-prev,100);prev=t;elapsed+=dt;if(phase==='broadcast'&&elapsed>=1040)advance();else if(phase==='fly'){flight=Math.min(1,elapsed/310);ship=[from[0]+(to[0]-from[0])*flight,from[1]+(to[1]-from[1])*flight];if(flight===1)arrive();else render()}schedule()}
function updateSound(){const muted=isMuted();if(muted)hush();bs.sound.textContent=sound?(muted?'Sound on · desk muted':'Sound on'):'Sound off';bs.sound.setAttribute('aria-pressed',String(sound));bs.sound.title=sound&&muted?'Game sound is enabled; unmute the desktop to hear it.':'Toggle game sound'}
function ui(){const ready=live();bs.go.hidden=phase==='deliver'||phase==='fly'||phase==='broadcast'&&!manual;bs.go.textContent=({title:'Start',broadcast:idx===seq.length-1?'Fly route':'Next signal',miss:'Retry route',over:'New shift',win:'Next route',clear:'New shift'})[phase]||'Start';bs.pace.textContent=manual?'Pace: step':'Pace: auto';bs.pace.setAttribute('aria-pressed',String(manual));updateSound();bs.reset.hidden=phase==='title';Object.values(bs).forEach(b=>b.disabled=!ready);hits.forEach((b,i)=>{b.disabled=!ready||phase!=='deliver';b.tabIndex=i===sel?0:-1;b.hidden=phase==='title'});
q('.sp-status').textContent=phase==='title'?'Memorise the radio call. Deliver the mail to those stars in order.':phase==='broadcast'?'Radio '+(idx+1)+' of '+seq.length+': '+(seq[idx]+1)+' · '+names[seq[idx]]+'.':phase==='deliver'?'Tap a star or press 1–6. Arrows select; Enter delivers. Stop '+(idx+1)+' of '+seq.length+'.':phase==='fly'?'Flying to '+names[sel]+'.':feedback;render()}
function setPhase(p){phase=p;elapsed=0;prev=null;ui();schedule()}
function route(fresh=false,retry=false){if(fresh){round=1;score=0;lives=3}if(!retry){seq=[];for(let i=0;i<round+2;i++){let choices=nodes.map((_,i)=>i).filter(i=>i!==seq.at(-1));seq.push(choices[Math.floor(Math.random()*choices.length)])}}idx=0;sel=0;wrong=-1;ship=[96,117];setPhase('broadcast');ping(seq[0]);(manual?bs.go:screen).focus({preventScroll:true})}
function advance(){if(phase!=='broadcast'||!live())return;if(++idx===seq.length){idx=0;setPhase('deliver');hits[sel].focus({preventScroll:true})}else{elapsed=0;ping(seq[idx]);ui()}}
function arrive(){ship=[...to];if(sel!==seq[idx]){wrong=sel;lives--;feedback='Expected '+names[seq[idx]]+', not '+names[sel]+'. '+lives+(lives===1?' life left. Score ':' lives left. Score ')+score+'.';setPhase(lives?'miss':'over')}else if(++idx===seq.length){score+=100*round;feedback='Route '+round+' delivered! Score '+score+'.';setPhase(round===5?'clear':'win')}else{setPhase('deliver');hits[sel].focus({preventScroll:true});return}bs.go.focus({preventScroll:true})}
function deliver(n){if(!live()||phase!=='deliver')return;sel=n;from=[...ship];to=[nodes[n][0]-5,nodes[n][1]+5];ping(n);if(manual)arrive();else{setPhase('fly');screen.focus({preventScroll:true})}}
function go(){if(phase==='broadcast')advance();else if(phase==='miss')route(false,true);else if(phase==='win'){round++;route()}else if(['title','over','clear'].includes(phase))route(true)}
function click(e){let b=e.target.closest('button');if(!live()||!b||b.disabled||!el.contains(b))return;if(b.dataset.node!==undefined)return deliver(+b.dataset.node);switch(b.dataset.a){case 'go':return go();case 'reset':return route(true);case 'pace':manual=!manual;if(manual&&phase==='fly'){arrive()}sync();break;case 'sound':sound=!sound;if(sound)ping(0);else hush();ui()}}
function key(e){if(!live()||e.repeat||e.altKey||e.metaKey||e.ctrlKey||phase!=='deliver'||e.target.closest('[data-a]'))return;let k=e.key.toLowerCase(),v=({arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0],arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1]})[k];if(!v&&!/^[1-6]$/.test(k)&&k!=='enter'&&k!==' ')return;e.preventDefault();e.stopPropagation();if(v){const [x,y]=nodes[sel];let best=Infinity,n=sel;nodes.forEach(([X,Y],i)=>{let dx=X-x,dy=Y-y,dot=dx*v[0]+dy*v[1],cross=Math.abs(dx*v[1]-dy*v[0]),cost=dot+cross*3;if(dot>0&&cost<best){n=i;best=cost}});sel=n;ui();hits[sel].focus({preventScroll:true})}else deliver(/^[1-6]$/.test(k)?+k-1:sel)}
el.addEventListener('click',click);el.addEventListener('keydown',key);d.addEventListener('visibilitychange',sync);d.addEventListener('desk-sound-change',updateSound);ui();return {setActive(v){if(!dead&&active!==!!v){active=!!v;sync()}},destroy(){dead=true;stop();hush();el.removeEventListener('click',click);el.removeEventListener('keydown',key);d.removeEventListener('visibilitychange',sync);d.removeEventListener('desk-sound-change',updateSound);el.remove()}}
}
