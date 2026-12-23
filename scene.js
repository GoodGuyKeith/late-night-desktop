// After Hours. The clean environmental plate is original: no monitor, UI or watch
// is baked into it. A lit physical monitor pedestal is rendered in WebGL. The screen
// remains HTML; the inspectable watch is an independent, accessible interaction.
const host=document.getElementById('study-scene');
const phone=matchMedia('(max-width:700px)'), reduced=matchMedia('(prefers-reduced-motion:reduce)');
let dispose,initialising=false,THREE,seed=12870;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const dims={w:1672,h:941};
// Real carriage spacing and a changing mix of occupied and dark seats prevent
// the lit windows reading as a single, flat ribbon.
function carriage(i,x){let panes='';const hs=['#fbe4b9','#e5a666','#ffce87','#dca76b','#82766c','#eebc85','#f3c38c','#d69158','#ffdf9c','#f8c086'];
 for(let j=0;j<10;j++){const px=5+j*7.55;panes+=`<rect x="${px}" y="7.9" width="5.6" height="8.9" rx=".9" fill="${hs[(j+i*3)%10]}"/><path d="M${px-.35} 8.3v8.7" stroke="#383e4a" stroke-width=".85"/>`;
 if((j+i)%3===1) panes+=`<path d="M${px+.7} 16.6q.2-2.5 1.3-2.8l-.25-1.3q0-1.4 1-1.5 1.2.2 1.1 1.4l-.2 1.5q1.1.2 1.2 2.7z" fill="#4a484b" opacity=".82"/>`}
 return `<g transform="translate(${x} 0)"><path d="M1 25V7Q1 2 9 1.8L76 .9Q84 1.2 88 8l4 12-1.1 4.4-4.9 2H4z" fill="url(#st-car)" stroke="#373542" stroke-width="1.2"/><path d="M3 6.4h76.5l2 11.8H3z" fill="#394454"/>${panes}<path d="M2 19h84" stroke="#a6614e" stroke-width="2.6"/><path d="M6 18h76" stroke="#ffa777" opacity=".35"/><path d="M6 25.8h78" stroke="#25252c" stroke-width="2"/><path d="M6 3.8h69" stroke="#b6b4b7" opacity=".75"/><g stroke="#574c4b" stroke-width=".65" opacity=".8"><path d="M20 7v16m3-16v16m30-16v16m3-16v16"/></g>${i?'<path d="M80 6.5q5 .5 8.6 10.2l-7.3-.5z" fill="#303f50"/><path d="M83 8q2 1 4.2 6.3l-2.6-.4z" fill="#8a9da9"/><ellipse cx="87.7" cy="20.1" rx="1.65" ry="1.05" fill="#ffdda4"/>':''}</g>`}
const cars=[carriage(0,0),carriage(1,91)].join('');
const streaks=Array.from({length:32},()=>{const x=Math.round(rand()*1672),y=Math.round(rand()*645);return `<path d="M${x} ${y}q.5 4 -.5 9" stroke="#d8e2ea" stroke-width=".65" opacity="${(.1+rand()*.18).toFixed(2)}"/>`}).join('');
// Independent glass and light passes. Everything below the sill uses the
// unmodified photographic grain: screen and soft-light blends tint the real
// material instead of laying opaque, uniformly coloured polygons over it.
const drops=Array.from({length:100},()=>{let x=Math.round(rand()*1672),y=Math.round(rand()*690);const r=.48+rand()*1.43,len=1.1+rand()**3*4.5;
 return `<g transform="translate(${x} ${y}) scale(${r.toFixed(2)})"><path d="M0 ${-len}C.1 -1.9 1.44 -.3 1.36 .8Q1.19 2.6 -.32 2.45Q-2 2.17 -1.45 .49Z" fill="url(#st-drop)"/><path d="M-.76 1.46q.32 1 1.5 .39" stroke="#e1eaf8" stroke-opacity=".74" fill="none" stroke-width=".58" stroke-linecap="round"/></g>`}).join('');
const dropletDefs=`
<clipPath id="st-panes"><path d="M0 0h100v698H0zM171 0h1409v696H246l-4-34-29-54-42-35zM1641 0h31v698h-31z"/></clipPath>
<linearGradient id="st-drop" x2=".45" y2="1"><stop stop-color="#8598ad" stop-opacity=".12"/><stop offset=".28" stop-color="#111d2b" stop-opacity=".56"/><stop offset=".66" stop-color="#1a2230" stop-opacity=".67"/><stop offset=".88" stop-color="#acbed6" stop-opacity=".84"/><stop offset="1" stop-color="#d9c7ae" stop-opacity=".84"/></linearGradient>
<radialGradient id="st-warmwash" gradientUnits="userSpaceOnUse" cx="48" cy="801" r="1290" gradientTransform="translate(0 801) scale(1 .46) translate(0 -801)"><stop stop-color="#ffd0a1" stop-opacity=".52"/><stop offset=".34" stop-color="#eda76d" stop-opacity=".42"/><stop offset=".72" stop-color="#b87855" stop-opacity=".09"/><stop offset="1" stop-color="#5b7086" stop-opacity=".13"/></radialGradient>
<linearGradient id="st-deskfall"><stop offset="0" stop-color="#291e22" stop-opacity="0"/><stop offset=".45" stop-color="#291e22" stop-opacity="0"/><stop offset=".76" stop-color="#252733" stop-opacity=".13"/><stop offset="1" stop-color="#172231" stop-opacity=".39"/></linearGradient>
<linearGradient id="st-reflected" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#89aabd" stop-opacity=".06"/><stop offset=".29" stop-color="#769cb9" stop-opacity="0"/><stop offset=".45" stop-color="#749dba" stop-opacity=".17"/><stop offset=".48" stop-color="#d6e4f1" stop-opacity=".1"/><stop offset=".55" stop-color="#749dba" stop-opacity="0"/><stop offset=".79" stop-color="#91a9c5" stop-opacity=".07"/><stop offset="1" stop-color="#91a9c5" stop-opacity="0"/></linearGradient>
<radialGradient id="st-shadow"><stop stop-color="#170d0a" stop-opacity=".75"/><stop offset=".54" stop-color="#1a1110" stop-opacity=".46"/><stop offset="1" stop-color="#120d10" stop-opacity="0"/></radialGradient>
<linearGradient id="st-rim" x1="0" x2="1"><stop stop-color="#4f4c4e"/><stop offset=".06" stop-color="#ffcfaa"/><stop offset=".19" stop-color="#e3b79a"/><stop offset=".43" stop-color="#b08c7a"/><stop offset=".51" stop-color="#d8bc9e"/><stop offset=".83" stop-color="#696974"/><stop offset="1" stop-color="#333642"/></linearGradient>
<pattern id="st-grain" patternUnits="userSpaceOnUse" width="80" height="5.6"><path d="M0 .3h20m8 0h38m-58 2h52m-13 2h33" stroke="#f2ddd7" stroke-width=".48" opacity=".2"/><path d="M0 1.5h56m-46 2h38" stroke="#252025" stroke-width=".4" opacity=".34"/></pattern>`;
const studioLight=`<g id="st-city-glass" clip-path="url(#st-panes)"><rect width="1672" height="700" fill="url(#st-reflected)" style="mix-blend-mode:screen"/>${drops}</g>
<rect y="735" width="1672" height="206" fill="url(#st-warmwash)" style="mix-blend-mode:soft-light"/><rect y="735" width="1672" height="206" fill="url(#st-deskfall)" style="mix-blend-mode:multiply"/>
<g style="mix-blend-mode:multiply"><ellipse cx="232" cy="783.5" rx="77" ry="9.2" fill="url(#st-shadow)" opacity=".69"/><ellipse cx="875" cy="818.5" rx="277" ry="14" fill="url(#st-shadow)"/><ellipse cx="842" cy="819.5" rx="238" ry="5.7" fill="#201519" opacity=".38" filter="url(#st-blur)"/></g>`;
// Restage the original desk material at portrait aspect rather than squeezing
// the entire keyboard into narrow vertical bars. Screen and props stay live.
const phoneSurface=`<svg class="st-phone-surface" viewBox="0 0 390 186" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><defs>
<image id="st-phone-source" href="./scene-assets/rainy-hillside-small.webp" width="1672" height="941" preserveAspectRatio="none"/>
<clipPath id="st-phone-paper"><path d="M0 805Q113 786 231 797Q242 797 249 807L336 884Q345 895 333 904L86 941H0Z"/></clipPath>
<clipPath id="st-phone-keys"><path d="M299 941l28-57q2-6 9-7l981-1q12 0 18 10l33 55z"/></clipPath>
<clipPath id="st-phone-pad"><path d="M1369 838q7-5 16-3l287 1v105h-225l-77-89q-6-8-1-14z"/></clipPath></defs>
<svg x="0" y="0" width="390" height="186" viewBox="553 737 701 130" preserveAspectRatio="none"><use href="#st-phone-source"/></svg>
<g transform="translate(-69 102) scale(.58) translate(0 -795)"><use href="#st-phone-source" clip-path="url(#st-phone-paper)"/></g>
<g transform="translate(341 119) scale(.48) translate(-1365 -835)"><use href="#st-phone-source" clip-path="url(#st-phone-pad)"/></g>
<g transform="translate(59 141) scale(.68) translate(-299 -874)"><use href="#st-phone-source" clip-path="url(#st-phone-keys)"/></g></svg>`;
const foot=`<g id="st-foot"><path fill="#242020" d="M618 743h427q9 1 14 11l27 50q3 17-11 19H601q-15-1-14-14l25-58z"/><path d="M623 741h419q9 0 13 8l27 53q6 11-9 13H602q-13 0-12-10l25-57q2-6 8-7z" fill="url(#st-silver)"/><path d="M623 741h419q9 0 13 8l27 53q6 11-9 13H602q-13 0-12-10l25-57q2-6 8-7z" fill="url(#st-grain)"/><path d="M590 805q0 8 11 8h470q10 0 12-5" fill="none" stroke="url(#st-rim)" stroke-width="2.8"/><path d="M791 610h90v153q-44 15-90 0z" fill="url(#st-neck)"/><path d="M791 762q42 14 90 0" fill="none" stroke="#463c38" stroke-width="2"/></g>`;
if(host){
host.setAttribute('aria-hidden','true');
host.innerHTML=`<style>
#study-scene{position:fixed;inset:0;background:#201a1c;overflow:hidden;pointer-events:none}
#study-scene .st-plate,#study-scene .st-overlay,#study-scene>canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#study-scene .st-plate img{display:block;width:100%;height:100%;object-fit:fill}
#study-scene .st-outside{position:absolute;inset:0;width:100%;height:100%;display:none}
/* The outside camera crops the actual city, not the stretched desk plate.
   Keep the plate and effects in a single coordinate system at every aspect. */
body.looking-out:not(.physical-room-on) #study-scene{transform:none}
body.looking-out #study-scene :is(.st-plate,.st-overlay,.st-phone-surface,canvas){display:none}
body.looking-out #study-scene .st-outside{display:block}
#study-scene .st-phone-surface{display:none;position:absolute;inset:auto 0 0;width:100%;height:22%}@media(max-width:700px){#study-scene .st-phone-surface{display:block}}
.st-train{animation:night-rail 72s linear infinite;transform-origin:0 0}
@keyframes night-rail{0%{transform:translate(1371px,400px) rotate(-6.1deg)}10%,68%{transform:translate(1620px,373px) rotate(-6.1deg)}68.01%{transform:translate(1120px,427px) rotate(-6.1deg)}100%{transform:translate(1371px,400px) rotate(-6.1deg)}}
.st-air{animation:night-air 137s linear infinite;opacity:.85}@keyframes night-air{0%{transform:translate(245px,64px)}49%,86%{transform:translate(1700px,99px)}86.1%{transform:translate(-80px,56px)}100%{transform:translate(245px,64px)}}
.st-streak{animation:night-glass 6.2s ease-in infinite}@keyframes night-glass{0%{opacity:0;transform:translateY(-6px)}30%{opacity:.85}100%{opacity:0;transform:translateY(16px)}}
@media(prefers-reduced-motion:reduce),(max-width:700px){#study-scene *{animation:none!important}.st-train{transform:translate(1371px,400px) rotate(-6.1deg)}.st-air{transform:translate(245px,64px)}.st-streak{display:none}}
</style>
<picture class="st-plate"><source media="(max-width:700px)" srcset="./scene-assets/rainy-hillside-small.webp"><img src="./scene-assets/rainy-hillside.webp" alt="" fetchpriority="high"></picture>
${phoneSurface}<svg class="st-overlay" viewBox="0 0 1672 941" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><defs>${dropletDefs}
<linearGradient id="st-car" x2="0" y2="1"><stop stop-color="#9a9ba3"/><stop offset=".19" stop-color="#c0b9ad"/><stop offset=".32" stop-color="#74737b"/><stop offset=".72" stop-color="#8d8280"/><stop offset=".88" stop-color="#535864"/><stop offset="1" stop-color="#383e48"/></linearGradient>
<linearGradient id="st-silver" x1="0" x2="1" y2=".05"><stop stop-color="#71666a"/><stop offset=".13" stop-color="#978277"/><stop offset=".32" stop-color="#726b71"/><stop offset=".43" stop-color="#8c7b77"/><stop offset=".475" stop-color="#cbac92"/><stop offset=".518" stop-color="#928682"/><stop offset=".61" stop-color="#747078"/><stop offset=".756" stop-color="#7f7e8d"/><stop offset="1" stop-color="#4d4b55"/></linearGradient>
<linearGradient id="st-neck"><stop stop-color="#3c3331"/><stop offset=".13" stop-color="#9f7558"/><stop offset=".27" stop-color="#edb27c"/><stop offset=".35" stop-color="#bf8f6a"/><stop offset=".56" stop-color="#796258"/><stop offset=".85" stop-color="#5d5350"/><stop offset="1" stop-color="#3d383a"/></linearGradient>
<filter id="st-blur"><feGaussianBlur stdDeviation="5"/></filter><clipPath id="st-rail"><path d="M1180 362H1579v83h-399z"/></clipPath></defs>
${studioLight}<g id="st-city-weather"><g clip-path="url(#st-rail)"><g class="st-train">${cars}</g></g><g class="st-streak">${streaks}</g>
<g class="st-air"><path d="M-13 -2l11 2 9-1 6 1 -4 2-13 .2-8-2.4z" fill="#9b9c9c"/><path d="M-1 .2l-6-5 2-.1 10 5.3 -2 1z" fill="#b7b1aa"/><circle cx="-9" cy="-2" r="1" fill="#85e7c3"/><circle cx="9" r="1.1" fill="#ea8e85"/></g></g>
<ellipse cx="844" cy="817" rx="251" ry="7" fill="#130e0d" opacity=".68" filter="url(#st-blur)"/>${foot}</svg>
<svg class="st-outside" viewBox="270 0 1305 695" preserveAspectRatio="xMaxYMid slice" xmlns="http://www.w3.org/2000/svg">
 <image href="./scene-assets/rainy-hillside.webp" width="1672" height="941"/>
 <use href="#st-city-glass"/><use href="#st-city-weather"/>
</svg>`;}
async function start(){if(!host||phone.matches||initialising||dispose)return;initialising=true;
try{const T=THREE??=await import('./vendor/three.module.min.js');if(phone.matches)return;const canvas=document.createElement('canvas');
const gl=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power',canvas});gl.setClearColor(0,0);gl.setPixelRatio(Math.min(1.65,devicePixelRatio||1));gl.outputColorSpace=T.SRGBColorSpace;
const scene=new T.Scene(),cam=new T.OrthographicCamera(0,dims.w,dims.h,0,.1,3000);cam.position.z=1400;
const textures=[],geos=[],mats=[];function canvasTex(w,h,fn){let c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;textures.push(tex);return tex}
function material(opts){const m=new T.MeshStandardMaterial(opts);mats.push(m);return m}
function add(g,mat,parent,x,y,z){let mesh=new T.Mesh(g,mat);mesh.position.set(x,y,z);geos.push(g);parent.add(mesh);return mesh}
const env=canvasTex(768,384,(c,w,h)=>{const grad=c.createLinearGradient(0,0,0,h);for(let [a,b] of [[0,'#373744'],[.35,'#81808c'],[.57,'#9a8f8b'],[.61,'#504039'],[1,'#3a2824']])grad.addColorStop(a,b);c.fillStyle=grad;c.fillRect(0,0,w,h);for(const [x,y,ww,hh,col] of [[0,86,20,172,'#6a5952'],[24,90,35,170,'#ffb980'],[62,96,36,141,'#e6ab80'],[105,104,9,133,'#c29b85'],[160,112,81,107,'#393437'],[316,77,95,135,'#a7abbf'],[419,76,10,134,'#41404c'],[433,76,47,133,'#717789'],[534,97,37,103,'#beae9f'],[678,113,54,100,'#514342']]){c.fillStyle=col;c.fillRect(x,y,ww,hh)}});env.mapping=T.EquirectangularReflectionMapping;scene.environment=env;scene.environmentIntensity=.9;
scene.add(new T.HemisphereLight(0xcdd1df,0x68402d,1.05));let light=new T.DirectionalLight(0xffcf9d,2.08);light.position.set(-800,720,640);scene.add(light);let cool=new T.DirectionalLight(0xb7c5ea,.55);cool.position.set(400,460,-200);scene.add(cool);
// Brushed-aluminium surface baked as a local lighting texture. The upright's warm
// reflection and the rain window's cool reflection run in different directions.
const metalMap=canvasTex(768,256,(c,w,h)=>{const pixel=c.createImageData(w,h),a=pixel.data;for(let y=0;y<h;y++){const t=y/(h-1),band=rand()*2.7-1.35;for(let x=0;x<w;x++){
 const u=x/(w-1),wind=Math.exp(-((u-.67)**2)/.052)*(1-t),left=Math.exp(-((u-.14)**2)/.033)*(.15+t*.95),
 refl=Math.exp(-((u-(.462+.019*t))**2)/(.00072+.0006*t))*(.42+t*.68),ao=Math.exp(-((u-.5)**2)/.013-((t-.19)**2)/.085),
 roll=Math.exp(-((u-.42)**2)/.075)*t*.24,noise=rand()*4.3-2.15+band*1.55+Math.sin(x*.06+y*1.1)*1.1,idx=4*(y*w+x);
 a[idx]=69+44*wind+77*left+148*refl-32*ao+20*roll+noise;
 a[idx+1]=65+41*wind+45*left+104*refl-30*ao+12*roll+noise;
 a[idx+2]=70+55*wind+27*left+69*refl-27*ao+5*roll+noise;a[idx+3]=255}}c.putImageData(pixel,0,0)});
const metal=material({color:0xaca39e,metalness:.82,roughness:.3}),brushed=new T.MeshBasicMaterial({map:metalMap}),dark=material({color:0x292324,roughness:.57,metalness:.35});
mats.push(brushed);const base=new T.Group();scene.add(base);base.position.set(836,941-783,0);base.rotation.x=-.98;
const shape=new T.Shape();shape.moveTo(-210,74);shape.lineTo(210,74);shape.quadraticCurveTo(217,74,220,66);shape.lineTo(246,-56);shape.quadraticCurveTo(252,-71,235,-71);shape.lineTo(-235,-71);shape.quadraticCurveTo(-252,-71,-246,-56);shape.lineTo(-220,66);shape.quadraticCurveTo(-218,74,-210,74);
function slab(depth,bevel){return new T.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:4,curveSegments:10,steps:1})}
add(slab(4,1.6),dark,base,0,0,-5.6);add(slab(6,2.5),metal,base,0,0,1);
// Planar brushed top receives the same lighting and environment as its bevel.
const topGeo=new T.ShapeGeometry(shape,16),uv=topGeo.getAttribute('uv'),pos=topGeo.getAttribute('position');for(let i=0;i<uv.count;i++)uv.setXY(i,(pos.getX(i)+250)/500,(pos.getY(i)+75)/150);add(topGeo,brushed,base,0,0,9.82);
// A narrow polished radius catches the off-camera light along the front lip.
const edgeCurve=new T.CatmullRomCurve3([[-248,-53],[-245,-66],[-235,-72],[-200,-72],[0,-72],[200,-72],[235,-72],[244,-68],[248,-55]].map(([x,y])=>new T.Vector3(x,y,6.7)));
const lip=new T.TubeGeometry(edgeCurve,96,1.12,6,false),lp=lip.getAttribute('position'),colors=[];
for(let i=0;i<lp.count;i++){const u=(lp.getX(i)+250)/500,h=.24+.72*Math.exp(-((u-.05)**2)/.013)+.36*Math.exp(-((u-.5)**2)/.029);colors.push(h*.98,h*.72,h*.54)}
lip.setAttribute('color',new T.Float32BufferAttribute(colors,3));const edgeLight=new T.MeshBasicMaterial({vertexColors:true});mats.push(edgeLight);add(lip,edgeLight,base,0,0,0);
const cylTex=canvasTex(1024,256,(c,w,h)=>{const pixels=c.createImageData(w,h),a=pixels.data;for(let y=0;y<h;y++){const grain=(rand()-.5)*6.2;for(let x=0;x<w;x++){
 const n=Math.sin(x/w*Math.PI*2),v=y/(h-1),edge=(1-Math.abs(n))**.5,hot=Math.exp(-((n+.46)**2)/.024),amber=Math.exp(-((n+.46)**2)/.26),cool=Math.exp(-((n-.65)**2)/.12),contact=Math.exp(-((v-.985)**2)/.00026),
 noise=grain+(rand()-.5)*3.7,idx=4*(y*w+x);a[idx]=59+edge*31+hot*98+amber*63+cool*12-contact*12+noise;
 a[idx+1]=50+edge*27+hot*69+amber*38+cool*16-contact*11+noise;a[idx+2]=48+edge*26+hot*39+amber*16+cool*22-contact*9+noise;a[idx+3]=255}}c.putImageData(pixels,0,0)});
const collar=new T.MeshBasicMaterial({map:cylTex});mats.push(collar);
const stem=add(new T.CylinderGeometry(43.6,44.2,171,100),collar,scene,836,941-680,55);stem.rotation.x=.07;
const ring=add(new T.CylinderGeometry(44.5,44.8,2.1,100),dark,scene,836,941-764,55);ring.rotation.x=.07;
host.append(canvas);const fallback=host.querySelector('#st-foot');function paint(){if(!host.clientWidth||!host.clientHeight)return;gl.setSize(host.clientWidth,host.clientHeight,false);gl.render(scene,cam);fallback.style.display='none'}paint();const ob=new ResizeObserver(paint);ob.observe(host);
canvas.addEventListener('webglcontextlost',()=>{fallback.style.display='';canvas.style.display='none'});dispose=()=>{ob.disconnect();canvas.remove();fallback.style.display='';geos.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());gl.dispose();dispose=null}
}catch(e){console.info('Static monitor pedestal active.')}finally{initialising=false}}
phone.addEventListener('change',()=>phone.matches?dispose?.():start());start();
