// Night Parcel: all tiles, sprites and bitmap type are drawn locally.
const GLYPHS={
A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',E:'1f10101e10101f',F:'1f10101e101010',G:'0e11101711110f',H:'1111111f111111',I:'0e04040404040e',J:'0702020212120c',K:'11121418141211',L:'1010101010101f',M:'111b1515111111',N:'11191915131311',O:'0e11111111110e',P:'1e11111e101010',Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',U:'1111111111110e',V:'11111111110a04',W:'1111111515150a',X:'11110a040a1111',Y:'11110a04040404',Z:'1f01020408101f','0':'0e11131519110e','1':'040c040404040e','2':'0e11010204081f','3':'1e01010e01011e','4':'02060a121f0202','5':'1f10101e01011e','6':'0e10101e11110e','7':'1f010204080808','8':'0e11110e11110e','9':'0e11110f01010e','/':'01020204080810','-':'0000001f000000','+':'0004041f040400',':':'00040000000400','!':'04040404040004','.':'00000000000606'};
const STOPS=['MOTH QUAY','WICK LANE','PINE YARD','BELL HILL','EAST PIER'];
const P={ink:'#111827',deep:'#19233a',night:'#243450',dusk:'#344865',slate:'#4b657b',rain:'#839aab',teal:'#78c7ad',green:'#438981',steel:'#a2b3ae',gold:'#ffce73',cream:'#e8e3ce',rust:'#b96950',red:'#e78666',dark:'#0c1425'};
const hash=n=>{const a=Math.sin(n*127.1+311.7)*43758.5453;return a-Math.floor(a)};
export function mount(root,{isMuted=()=>true}={}){
 const doc=root.ownerDocument,w=doc.defaultView,el=doc.createElement('section');el.className='np-cab';el.tabIndex=-1;
 el.innerHTML=`<style>
.np-cab{box-sizing:border-box;width:100%;height:100%;min-width:0;min-height:0;flex:1;background:#101728;color:#e8e3ce;isolation:isolate;container-type:size;font:13px/1.35 ui-monospace,monospace;color-scheme:dark}
.np-cab *{box-sizing:border-box}
.np-cab .np-layout{width:100%;height:100%;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto;min-width:0;min-height:0}
.np-cab .np-bay{display:grid;place-items:center;min-width:0;min-height:0;container-type:size}
.np-cab canvas{display:block;width:min(100cqw,calc(100cqh * 8 / 5));aspect-ratio:8/5;height:auto;background:#101728;image-rendering:pixelated}
.np-cab .np-rack{min-width:0;display:flex;flex-direction:column;justify-content:center;border-top:3px solid #44556a;background:#1c283b;padding:7px clamp(6px,2%,14px);box-shadow:inset 0 2px #0e1829}
.np-cab .np-message{min-height:1.35em;margin:0 0 5px;color:#e8e3ce;font:inherit;overflow-wrap:anywhere}
.np-cab .np-keys{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.np-cab button{position:static;height:auto;width:auto;min-width:44px;min-height:44px;background:#30445a;color:#e8e3ce;border:0;border-bottom:3px solid #0c1625;border-radius:2px;padding:5px 9px;font:700 11px/1.15 ui-monospace,monospace;cursor:pointer;text-transform:uppercase}
.np-cab button[data-k=main]{background:#ffce73;color:#1b2536}
.np-cab button:focus-visible{outline:3px solid #78c7ad;outline-offset:-3px}
.np-cab button:disabled{opacity:.6}
.np-cab [hidden]{display:none!important}
@container (max-height:360px) and (min-width:390px){
  .np-cab .np-layout{grid-template-columns:minmax(0,1fr) clamp(164px,32%,208px);grid-template-rows:minmax(0,1fr)}
  .np-cab .np-rack{border-top:0;border-left:3px solid #44556a;padding:6px;box-shadow:inset 2px 0 #0e1829}
  .np-cab .np-message{font-size:12px}
  .np-cab .np-keys{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px}
  .np-cab button{width:100%;padding:4px;white-space:normal}
}
</style><div class="np-layout"><div class="np-bay"><canvas width="256" height="160" role="img" aria-label="Pixel art night railway. Use the distance readout and Brake control to stop at the station flag."></canvas></div><div class="np-rack"><p class="np-message" role="status"></p><div class="np-keys"><button type="button" data-k="main"></button><button type="button" data-k="step">Advance 8 m</button><button type="button" data-k="mode"></button><button type="button" data-k="restart">Restart shift</button></div></div></div>`;
 root.append(el);const cv=el.querySelector('canvas'),g=cv.getContext('2d'),msg=el.querySelector('.np-message'),b=k=>el.querySelector('[data-k='+k+']');
 let manual=!!w.matchMedia?.('(prefers-reduced-motion: reduce)').matches,active=false,dead=false,phase='title',level=0,pts=0,chain=0,x=0,t=0,f=0,last=null,origin=0,brakeT=0,result='',detail='',rank='';
 const goal=()=>320+level*33,coast=()=>36+level*4,vel=()=>48+level*6,windowSize=()=>16-level,live=()=>active&&!doc.hidden&&!dead;
 const R=(xx,y,ww,hh,c)=>{g.fillStyle=c;g.fillRect(Math.floor(xx),Math.floor(y),ww,hh)};
 function txt(str,xx,y,c=P.cream,z=1){let at=Math.floor(xx);for(const ch of str.toUpperCase()){const bits=GLYPHS[ch];if(bits)for(let row=0;row<7;row++){const v=parseInt(bits.slice(row*2,row*2+2),16);for(let col=0;col<5;col++)if(v&(16>>col))R(at+col*z,y+row*z,z,z,c)}at+=6*z}}
 function building(i,sx,base,h,width,far){R(sx,base-h,width,h,far?P.dusk:P.night);R(sx+2,base-h-3,width-5,3,far?P.dusk:P.night);if(i%3===0){R(sx+4,base-h-9,2,8,P.night);R(sx+2,base-h-6,6,1,P.night)}for(let yy=base-h+5;yy<base-2;yy+=6)for(let j=3;j<width-2;j+=5){const r=hash(i*85+yy+j);if(r>.46)R(sx+j,yy,2,3,far?'#62667a':r>.78?P.gold:'#938476')}}
 function wheel(xx,y){R(xx-4,y-2,8,4,P.dark);R(xx-2,y-4,4,8,P.dark);R(xx-2,y-2,4,4,P.slate);R(xx,y-1,1,2,P.steel)}
 function engine(nx,y,clock){const sx=Math.round(nx);R(sx-75,y-15,38,15,P.ink);R(sx-72,y-18,31,3,P.ink);R(sx-73,y-14,35,11,P.rust);for(let j=0;j<5;j++){R(sx-70+j*6,y-13,4,5,P.gold);R(sx-70+j*6,y-8,4,1,'#ed9d59')}R(sx-73,y-4,35,2,P.gold);
 R(sx-38,y-3,5,2,P.steel);R(sx-35,y-24,14,4,P.ink);R(sx-33,y-20,12,17,P.green);R(sx-31,y-19,7,7,P.gold);R(sx-29,y-19,1,7,P.rust);R(sx-22,y-14,15,10,P.teal);R(sx-22,y-13,16,2,P.green);R(sx-16,y-20,4,7,P.ink);R(sx-18,y-21,8,3,P.gold);R(sx-9,y-13,4,10,P.gold);R(sx-6,y-11,4,8,P.ink);R(sx-4,y-12,3,3,P.cream);R(sx-35,y-4,33,4,P.rust);R(sx-3,y-3,3,2,P.gold);[-67,-45,-29,-19,-9].forEach(v=>wheel(sx+v,y+1));R(sx-30,y+(Math.floor(clock*7)%2),22,1,P.cream);
 for(let i=0;i<4;i++){const age=(clock*.75+i/4)%1,px=sx-15-age*24,py=y-24-age*11;R(px,py,2+Math.floor(age*3),2,i%2?P.rain:P.slate)}}
 function station(at){if(at>295||at< -100)return;R(at-16,105,86,14,P.slate);R(at-16,105,86,2,P.cream);for(let j=-13;j<66;j+=8)R(at+j,109,5,1,P.night);R(at+8,76,2,29,P.ink);R(at+49,76,2,29,P.ink);R(at+4,72,56,3,P.green);R(at,75,66,3,P.teal);R(at+12,78,34,1,P.gold);R(at+13,86,40,10,P.ink);txt('POST',at+21,88,P.gold);R(at+18,99,15,2,P.rust);R(at+20,101,2,4,P.ink);R(at+29,101,2,4,P.ink);R(at-1,82,2,23,P.cream);R(at,80,10,6,P.teal);R(at,80,4,2,P.cream)}
 function world(cam,clock,title){
 R(0,0,256,160,P.night);for(let j=0;j<5;j++)R(0,13+j*14,256,14,['#293b57','#30425f','#394c65','#475a6d','#586977'][j]);
 for(let j=0;j<44;j++){const xx=((Math.floor(hash(j)*300)-cam*.025)%290+290)%290;R(xx,Math.floor(hash(j+73)*53)+8,1,j%9===0?2:1,j%4?P.rain:P.cream)}
 const moon=194-Math.floor(cam*.035);R(moon+3,15,13,17,P.cream);R(moon,18,19,11,P.cream);R(moon+6,13,7,21,P.cream);R(moon+3,18,5,3,'#c3c1ae');
 for(let a=0;a<2;a++){const step=a?28:22,off=cam*(a?.38:.15);for(let j=Math.floor(off/step)-1;j<Math.ceil((off+256)/step)+1;j++)building(j+50*a,j*step-off,a?98:83,12+Math.floor(hash(j+9+a)*30),step-2,!a)}
 for(let j=0;j<6;j++){const pole=(j*76-Math.floor(cam*.57)%76)-40;R(pole,59,2,47,P.deep);R(pole-4,61,10,2,P.deep);for(let k=0;k<76;k+=4)R(pole+k,61+Math.round(3*Math.sin(k*Math.PI/76)),4,1,P.deep)}
 R(0,99,256,19,P.deep);for(let j=0;j<40;j++){let xx=(j*13-Math.floor(cam*.8)%13);R(xx,101+(j%3),7,1,P.slate)}
 const nose=title?150:Math.min(105,54+x*.24),at=title?213:nose+goal()-x;station(at);
 R(0,119,256,21,P.ink);for(let j=-1;j<36;j++){const xx=j*9-Math.floor(cam)%9;R(xx,121,7,3,'#695750');R(xx-2,125,7,3,'#433f46')}R(0,118,256,2,P.steel);R(0,124,256,1,P.slate);
 engine(nose,113,clock);
 for(let j=0;j<32;j++){const xx=(hash(j+6)*300+300-(clock*28)%300)%300,yy=(hash(j+35)*128+clock*(24+j%5))%128;R(xx,yy,1,2,'#718493');if(j%4===0)R(xx-1,yy+2,1,1,'#718493')}
 R(0,132,256,28,P.dark);R(0,132,256,1,P.green);
 }
 function draw(){const title=phase==='title',cam=title?48:Math.max(0,x-Math.min(105,54+x*.24)+54);
 world(cam,t,title);
 if(title){R(9,13,160,68,P.ink);R(9,13,160,2,P.teal);R(9,81,160,2,P.gold);txt('MIDNIGHT POST / NO.05',15,20,P.teal);txt('NIGHT PARCEL',15,32,P.gold,2);txt('THE LAST TRAIN',15,52,P.cream);txt('DRIVER WANTED',15,67,P.gold);txt('05 STATIONS',9,140,P.gold);txt('ONE NIGHT SHIFT',9,150,P.rain);txt('PRESS DEPART',174,145,P.cream);return}
 R(0,0,256,14,P.dark);txt('0'+(level+1)+'/05 '+STOPS[level],4,4,P.cream);txt(String(pts).padStart(4,'0')+' PTS',201,4,P.gold);
 if(phase==='result'){R(16,24,224,41,P.ink);R(16,24,224,2,P.teal);txt(result,23,30,P.gold,2);txt(detail,23,51,P.cream);txt(level===4?'SHIFT COMPLETE':'PARCEL RUN',5,141,P.gold);txt(level===4?'GRADE '+rank:'STREAK '+chain,170,141,P.teal)}
 else {const rem=Math.round(goal()-x);txt('FLAG '+rem+' M',6,138,P.cream);txt('BRAKE '+coast()+' M',6,150,P.gold);txt(phase==='brake'?'BRAKING':phase==='ready'?'PLATFORM 0'+(level+1):manual?'STEP DRIVE':'ON THE LINE',166,138,P.teal);
 R(127,152,122,2,P.slate);const gx=240-(coast()/goal())*105;R(gx-5,149,11,7,P.green);const progress=125+Math.min(119,115*x/goal());R(progress,147,2,9,P.gold)}
 }
 function controls(){const ready=live();b('main').textContent=phase==='title'?'Depart':phase==='ready'?'Pull out':phase==='run'?'Brake':phase==='brake'?'Braking…':level===4?'New shift':'Next station';b('main').disabled=!ready||phase==='brake';b('step').hidden=!manual||phase!=='run';b('step').disabled=!ready;b('mode').textContent=manual?'Pace: step':'Pace: timed';b('mode').disabled=!ready||phase==='brake';b('restart').hidden=phase==='title';b('restart').disabled=!ready}
 function cancel(){if(f)w.cancelAnimationFrame(f);f=0;last=null}
 function say(s){if(msg.textContent!==s)msg.textContent=s}
 function finish(){const err=Math.round(x-goal()),abs=Math.abs(err),ok=abs<=windowSize(),perfect=abs<=4;chain=ok?chain+1:0;const add=ok?(perfect?150:85)+10*(chain-1):0;pts+=add;phase='result';rank=pts>=700?'S':pts>=500?'A':pts>=300?'B':'C';result=perfect?'SPECIAL DELIVERY':ok?'PARCEL DELIVERED':'MISSED PLATFORM';detail=(abs?abs+' M '+(err<0?'SHORT':'LONG'):'ON THE MARK')+' / +'+add+' PTS';say(result+'. '+detail+'. '+(level===4?'Shift complete. Grade '+rank+', '+pts+' points.':'Streak '+chain+'.'));cancel();controls();draw();if(live())b('main').focus({preventScroll:true})}
 function frame(now){f=0;if(!live()||manual)return;const dt=last===null?0:Math.min(.08,(now-last)/1000);last=now;t+=dt;
 if(phase==='run'){x+=vel()*dt;if(x>goal()+windowSize()+1){finish();return}}
 else if(phase==='brake'){brakeT=Math.min(1,brakeT+dt*vel()/(2*coast()));x=origin+coast()*(1-(1-brakeT)**2);if(brakeT===1){finish();return}}
 draw();if(phase==='run'||phase==='brake')f=w.requestAnimationFrame(frame)}
 function sync(){cancel();controls();draw();if(live()&&!manual&&(phase==='run'||phase==='brake'))f=w.requestAnimationFrame(frame)}
 function start(){phase='run';x=0;const hint='Brake about '+coast()+' m before the flag.';say((manual?'Advance the train. ':'Space or tap Brake. ')+hint);sync()}
 function restart(){level=pts=chain=x=t=0;phase='title';say('Five mail stops before dawn. Brake early: the engine coasts.');sync()}
 function act(k){if(!live())return;if(k==='restart'){restart();b('main').focus({preventScroll:true});return}
 if(k==='mode'&&phase!=='brake'){manual=!manual;if(phase==='run')say((manual?'Step drive. ':'Timed drive. ')+Math.round(goal()-x)+' m to flag. Brake at '+coast()+' m.');sync();return}
 if(k==='step'&&phase==='run'&&manual){x+=8;t+=.24;if(x>goal()+windowSize()+1)finish();else{say(Math.round(goal()-x)+' m to flag. Brake at '+coast()+' m.');draw()}return}
 if(k!=='main')return;
 if(phase==='title'||phase==='ready'){start();return}
 if(phase==='result'){if(level===4){restart();return}level++;x=0;phase='ready';say('Next: '+STOPS[level]+'. Braking distance '+coast()+' m.');sync();return}
 if(phase==='run'){origin=x;phase='brake';brakeT=0;if(manual){x+=coast();finish()}else{say('Brakes applied.');sync()}}}
 function click(e){const n=e.target.closest('button[data-k]');if(n&&el.contains(n)&&!n.disabled)act(n.dataset.k)}
 function key(e){if(!live()||e.repeat||e.isComposing||e.altKey||e.metaKey||e.ctrlKey||e.target.closest('input,textarea,select,[contenteditable=true]'))return;if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();e.stopPropagation();act('main')}}
 el.addEventListener('click',click);el.addEventListener('keydown',key);doc.addEventListener('visibilitychange',sync);restart();
 return {setActive(on){if(!dead&&active!==!!on){active=!!on;sync()}},destroy(){if(dead)return;dead=true;cancel();doc.removeEventListener('visibilitychange',sync);el.removeEventListener('click',click);el.removeEventListener('keydown',key);el.remove()}};
}
