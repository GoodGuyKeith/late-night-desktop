import {overhead} from './touch-layout.js?v=audit2';
import {setupDevice} from './device.js?v=side1';
import {studioRenderer} from './studio-render.js?v=live1';
import {setupTablet} from './tablet.js?v=folds2';
import {outsideView} from './outside.js?v=stack2';
import {pause} from './construction.js';
import {nextFrame} from './frame-pacing.js';
import {makeCase,controlCase} from './watch-box.js?v=pickup1';
// One perspective camera owns the exterior, glass, furniture and miniatures.
// The HTML operating system remains live and independently keyboard accessible.
const host=document.getElementById('study-scene'),monitorFrame=document.querySelector('.monitor-frame');
const hoverQuery=matchMedia('(hover:hover)');
const phone=matchMedia('(max-width:700px), (pointer:coarse) and (max-height:500px)'),reduce=matchMedia('(prefers-reduced-motion:reduce)');
const css=document.createElement('style');css.textContent=`
#study-scene .physical-room,#study-scene .city-view{position:absolute;inset:0;width:100%;height:100%;display:block}
body.physical-room-on:not(.expanded) .monitor-frame{
 --display-width:min(89vw,114dvh,calc(46vw + 36dvh));
 --display-height:min(62dvh,max(calc(var(--display-width)*.55),calc(68dvh - 10vw)),calc(var(--display-width)*1.76));
 width:var(--display-width);height:var(--display-height);
 --desk-depth:min(32dvh,max(144px,27vw));
 top:calc(100dvh - var(--desk-depth) - var(--display-height)*.5);padding:0;border:0;
 background:transparent;box-shadow:none;border-radius:1px
}
/* The same aperture drives the camera, monitor mesh and pointer targets. */
@media (max-aspect-ratio:1/1){
 body.physical-room-on:not(.expanded) .monitor-frame{
  --display-width:min(94vw,calc(84vw + 5dvh));
  --desk-depth:min(27dvh,max(128px,18dvh,28vw,calc(52dvh - 78vw)));
  --display-height:min(69dvh,calc(88dvh - var(--desk-depth)),calc(var(--display-width)*2.04));
 }
}
@media (pointer:coarse) and (orientation:landscape) and (max-height:500px){
 body.physical-room-on:not(.expanded) .monitor-frame{
  --display-width:min(84vw,146dvh);
  --display-height:60dvh;
  --desk-depth:clamp(32dvh,105px,35dvh);
 }
}
body.physical-room-on:not(.expanded) .desktop-screen{width:100%;height:100%;aspect-ratio:auto;border-radius:inherit}
body.physical-room-on:not(.expanded) .monitor-frame::before{
 content:"";position:absolute;inset:0;z-index:10001;pointer-events:none;border-radius:inherit;
 background:linear-gradient(116deg,#ffdab311,transparent 27%,transparent 78%,#a7ceff09);
 box-shadow:inset 0 1px 2px #02060b85,inset 0 0 12px #05081724
}
body.physical-room-on .monitor-frame::after{display:none}
body.physical-room-on .wi-desk img,body.physical-room-on .wi-desk svg{visibility:hidden}
body.physical-room-on .wi-desk{background:none!important;transform:none!important;border:none;min-width:0;min-height:0;box-shadow:none}
body.physical-room-on .wi-desk[aria-busy=true]{cursor:progress}
body.expanded #study-scene,body.plain-mode #study-scene{visibility:hidden}
`;document.head.append(css);
const boot=window.deskSceneBoot;
let renderer,canvas,stop=()=>{},starting=true;
function disposeRenderer(){
 renderer?.dispose();renderer=undefined;
}
function clearPhysical(){
 stop();document.body.classList.remove('physical-room-on');canvas?.remove();
 // Three's compileAsync polls the renderer's program cache after yielding.
 // Reveal the fallback immediately, but keep that cache alive until startup settles.
 if(!starting)disposeRenderer();
 for(const b of document.querySelectorAll('[data-desk-item]')){
  if(b.deskPose)b.removeAttribute('style');
  delete b.beginLift;delete b.endLift;delete b.inspectionSource;delete b.deskPose;delete b.carry;delete b.land;
 }
}
window.addEventListener('desk-scene-fallback',clearPhysical,{once:true});
function fallback(e){boot.fallback(e)}
async function start(){
 const T=await import('../../vendor/three.module.min.js');
 if(boot.mode!=='loading')return;
 boot.progress();
 canvas=document.createElement('canvas');canvas.className='physical-room';canvas.setAttribute('aria-hidden','true');
 const mobile=phone.matches,gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:mobile?'low-power':'high-performance',preserveDrawingBuffer:true});
 if(!gl)throw new Error('WebGL 2 unavailable');
 renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:true});renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04;
 renderer.shadowMap.enabled=!mobile;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const [{buildRoom},{prepareDeskProps},{prepareCity}]=await Promise.all([import('./room.js?v=touch2'),import('./props.js?v=pickup3'),import('./city.js?v=sky2')]);
 if(boot.mode!=='loading')return;
 boot.progress();
 const backdrop=new T.WebGLRenderer({antialias:true,alpha:false});
 backdrop.domElement.className='city-view';
 backdrop.domElement.setAttribute('aria-hidden','true');
 backdrop.toneMapping=renderer.toneMapping;backdrop.toneMappingExposure=renderer.toneMappingExposure;
 backdrop.setClearColor(0x1a2941);
 const scene=new T.Scene();scene.fog=new T.FogExp2(0x445575,.036);
 const eyeNormal=new T.Vector3(0,Math.sin(Math.PI/12),Math.cos(Math.PI/12)),D=1.8;
 const camera=new T.PerspectiveCamera(24,1,.015,150),refCamera=new T.PerspectiveCamera(24,1672/941,.015,150);
 function calibrate(cam,W,H,rect,center){
  const visibleW=.800*W/rect.width,visibleH=visibleW*H/W;
  cam.aspect=W/H;cam.fov=T.MathUtils.radToDeg(2*Math.atan(visibleH/(2*D)));
  cam.position.copy(center).addScaledVector(eyeNormal,D);cam.lookAt(center);cam.updateMatrixWorld();cam.updateProjectionMatrix();
  cam.projectionMatrix.elements[8]=1-2*(rect.left+rect.width/2)/W;
  cam.projectionMatrix.elements[9]=2*(rect.top+rect.height/2)/H-1;
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
 }
 // Reference framing remains stable even when the monitor becomes portrait.
 calibrate(refCamera,1672,941,{left:324,top:111,width:1024,height:540},new T.Vector3(0,1.074,0));
 // A low-resolution studio environment gives curved metal a warm strip and a
 // cool glass/window reflection without attaching a fake halo to each object.
 const envW=256,envH=128,data=new Float32Array(envW*envH*4);
 for(let j=0;j<envH;j++)for(let i=0;i<envW;i++){const u=i/envW,v=j/envH;const band=(x,y,wx,wy)=>Math.exp(-(((u-x)/wx)**2)-(((v-y)/wy)**2));
 // The rear window faces -Z. Break its cool reflection at the mullions.
 const panes=band(.25,.56,.143,.14)*(1-.86*Math.max(band(.172,.56,.005,.24),band(.327,.56,.005,.24)));
 const warm=band(.87,.68,.049,.13)*4.2+band(.98,.53,.016,.14)*1.4,soft=band(.65,.74,.16,.09)*.97,cool=panes*1.72+band(.47,.60,.02,.13)*1.2,base=.035+.10*Math.max(0,v-.16);
 let k=4*(j*envW+i);data[k]=base+warm+soft*.8+cool*.27;data[k+1]=base+warm*.61+soft*.78+cool*.45;data[k+2]=base+.012+warm*.30+soft*.86+cool;data[k+3]=1;}
 const hdr=new T.DataTexture(data,envW,envH,T.RGBAFormat,T.FloatType);hdr.mapping=T.EquirectangularReflectionMapping;hdr.needsUpdate=true;
 const pm=new T.PMREMGenerator(renderer);const env=pm.fromEquirectangular(hdr);pm.dispose();
 const cityPM=new T.PMREMGenerator(backdrop),cityEnv=cityPM.fromEquirectangular(hdr);cityPM.dispose();hdr.dispose();scene.environment=env.texture;scene.environmentIntensity=.78;
 const ambient=new T.HemisphereLight(0xa2b6e0,0x795136,.46);scene.add(ambient);
 const key=new T.DirectionalLight(0xb7c6e6,.24);key.position.set(-1.25,1.96,.83);key.target.position.set(0,.75,0);scene.add(key,key.target);key.castShadow=false;
 key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-.79,right:.79,top:.70,bottom:-.58,near:.1,far:4});key.shadow.bias=-.00023;key.shadow.normalBias=.0009;
 const lamp=new T.SpotLight(0xffc489,4.1,2.60,Math.PI*.248,.92,2);lamp.name='Off-screen reading light';lamp.position.set(-.68,1.45,.48);lamp.target.position.set(-.38,.76,.19);scene.add(lamp,lamp.target);lamp.castShadow=!mobile;lamp.shadow.mapSize.set(1024,1024);lamp.shadow.camera.near=.20;lamp.shadow.camera.far=2.6;lamp.shadow.radius=3;lamp.shadow.bias=-.00021;lamp.shadow.normalBias=.0008;
 const fill=new T.DirectionalLight(0x93b7ed,.82);fill.position.set(.55,1.7,-1.8);scene.add(fill);
 const glow=new T.PointLight(0xc4ddff,.117,.87,2);glow.position.set(0,1.04,.16);scene.add(glow);
 // Soft screen spill along the front of the desk.
 const spill=new T.PointLight(0xa8caff,.034,.53,2);
 spill.position.set(.08,.945,.208);scene.add(spill);
 await pause();
 const room=buildRoom(T,scene,{mobile});
 await pause();
 const props=await prepareDeskProps(T,scene,mobile);
 if(boot.mode!=='loading'){backdrop.dispose();return}
 boot.progress();
 // The closed engine cover fully encloses this assembly. Keep it for inspection only.
 props.car.getObjectByName('Power unit').visible=false;
 const cradle=makeCase(T,room);
 props.watch.quaternion.copy(cradle.root.quaternion).multiply(cradle.seat.quaternion);
 const rests=new Map();for(const g of [room.notes,room.plant,room.tablet,room.keyboard,props.watch,props.car,props.pen])rests.set(g,g.position.clone());
 const propScales=new Map([props.watch,props.pen,props.car].map(g=>[g,g.scale.clone()]));
 const aoWatch=room.occlusion(cradle.seat,0,0,-.0109,.070,.062,.97),aoCar=room.occlusion(scene,0,.7505,0,.329,.105,.92),aoPen=room.occlusion(scene,0,.7613,0,.202,.013,.56);
 // Contact patches share the parent opacity so they travel out with the pickup.
 function contact(parent,x,z,width,depth){
   const patch=new T.Mesh(new T.PlaneGeometry(width,depth),parent.material);
   patch.position.set(x,-z,.00006);parent.add(patch);
 }
 for(const x of [-.091,.092])for(const z of [-.043,.043])contact(aoCar,x,z,.045,.037);
 aoWatch.rotation.set(0,0,0);
 contact(aoPen,0,0,.196,.009);
 await pause();
 const city=await prepareCity(T,scene,{mobile,reducedMotion:false,camera,referenceCamera:refCamera,glassZ:-.65});
 if(boot.mode!=='loading'){backdrop.dispose();return}
 boot.progress();
 let elapsed=0,raf=0,prev=-1,layoutPending=true,dirty=true,wasHidden=false;
 const weather=new T.Vector3(),target=new T.Vector3();
 const eveningBlue=new T.Color(0x93b7ed),amber=new T.Color(0xffb675),fog=new T.Color(0xb5cad5);
 function chooseWeather(){
   const name=document.documentElement.dataset.weather;
   target.set(+(name==='dusk'),+(name==='mist'),+(name==='storm'));
   canvas.dataset.weather=name;dirty=true;
 }
 // Always mix Studio against the current weather, never the previous preset.
 let powerScale=1,windowScale=1,contactScale=1;
 function deskLevels(power=powerScale,windowLight=windowScale,shadow=contactScale){
   powerScale=power;windowScale=windowLight;contactScale=shadow;
   const {x:dusk,y:mist,z:storm}=weather;
   fill.intensity=(.67+.60*dusk+.15*mist-.28*storm)*windowScale;
   ambient.intensity=(.33+.19*dusk+.10*mist-.12*storm)*windowScale;
   lamp.intensity=(3.85-.72*dusk+.24*storm)*powerScale;
 }
 function illuminate(){
   const {x:dusk,y:mist,z:storm}=weather;
   city.setWeather(dusk,mist,storm);
   scene.fog.density=.036+.048*mist+.011*storm-.016*dusk;
   scene.fog.color.setHex(0x445575).lerp(amber,dusk*.53).lerp(fog,mist);
   fill.color.copy(eveningBlue).lerp(amber,dusk).lerp(fog,mist);
   deskLevels();
   scene.environmentIntensity=.53+.17*dusk-.15*storm;
 }
 chooseWeather();weather.copy(target);illuminate();
 const listeners=new AbortController();
 window.addEventListener('desk-weather',chooseWeather,{signal:listeners.signal});
 // Queue shader linking while the railway loader is still visible.
 await pause();
 scene.environment=cityEnv.texture;
 const exterior=backdrop.compileAsync(city.group,camera,scene);
 scene.environment=env.texture;
 await pause();
 const furniture=renderer.compileAsync(room.room,camera,scene);
 await pause();
 const miniatures=renderer.compileAsync(props.group,camera,scene);
 await Promise.all([exterior,furniture,miniatures]);
 if(boot.mode!=='loading'){backdrop.dispose();return}
 boot.progress();
 // The walnut reflection uses linear output and no shadow map. Link those
 // variants before layout so the first reflection doesn't block the loader.
 const mirrorCamera=new T.PerspectiveCamera(), mirror=new T.WebGLRenderTarget(1,1,{
   generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter
 });
 const shadows=renderer.shadowMap.enabled;
 try{
   renderer.shadowMap.enabled=false;
   renderer.setRenderTarget(mirror);
   const reflectedProps=renderer.compileAsync(props.group,camera,scene);
   await pause();
   await Promise.all([reflectedProps,renderer.compileAsync(room.room,camera,scene)]);
 }finally{
   renderer.setRenderTarget(null);renderer.shadowMap.enabled=shadows;
 }
 if(boot.mode!=='loading'){mirror.dispose();backdrop.dispose();return}
 host.append(backdrop.domElement,canvas);document.body.classList.add('physical-room-on');host.dataset.mode='unified-3d';
 canvas.dataset.mode='unified-3d';canvas.dataset.quality=mobile?'mobile':'desktop';let meshes=0;scene.traverse(o=>{if(o.isMesh)meshes++});canvas.dataset.meshes=meshes;
 function deskRatio(w,h){
   return Math.min(2,Math.max(1.45,devicePixelRatio||1),Math.sqrt(6_000_000/(w*h)));
 }
 const boxControl=controlCase(T,cradle,props.watch,host,camera,listeners.signal,reduce);
 const items=['watch','pen','car'].map((id,i)=>({
   id,g:props[id],ao:[aoWatch,aoPen,aoCar][i],hover:0,rotation:props[id].quaternion.clone()
 }));
 // Reflect the camera across the walnut surface, excluding the city and desk
 // itself. Cache this pass between layout changes and object interactions.
 room.deskMirror.map.value=mirror.texture;
 mirrorCamera.layers.set(2);
 for(const root of [props.group,cradle.root,room.plant,room.stand,room.keyboard,room.notes,room.tablet]){
   root.traverse(o=>{if(o.isMesh&&!o.material.transparent)o.layers.enable(2)});
 }
 // Layer 0 is the complete desk, 1 the exterior, 2 the mirror and 3–5
 // the active model regions. All passes share the same physical lights.
 city.group.traverse(o=>o.layers.set(1));
 scene.traverse(o=>{if(o.isLight)o.layers.enableAll()});
 function refreshMirror(){
   const size=mobile?320:640;
   mirror.setSize(Math.round(size*Math.min(1,camera.aspect)),Math.round(size/Math.max(1,camera.aspect)));
   mirrorCamera.copy(camera);mirrorCamera.layers.set(2);
   mirrorCamera.position.y=1.5-camera.position.y;
   mirrorCamera.rotation.x=-camera.rotation.x;
   mirrorCamera.projectionMatrix.elements[9]*=-1;
   mirrorCamera.updateMatrixWorld();
   room.deskMirror.projection.value.multiplyMatrices(mirrorCamera.projectionMatrix,mirrorCamera.matrixWorldInverse);
   const bg=scene.background,alpha=renderer.getClearAlpha(),shadows=renderer.shadowMap.enabled;
   try{
     scene.background=null;renderer.shadowMap.enabled=false;
     renderer.setRenderTarget(mirror);renderer.setClearAlpha(0);
     renderer.render(scene,mirrorCamera);
   }finally{
     renderer.setRenderTarget(null);renderer.setClearAlpha(alpha);
     scene.background=bg;renderer.shadowMap.enabled=shadows;
   }
 }
 const ray=new T.Raycaster(),p=new T.Vector3(),box=new T.Box3(),bmin=new T.Vector2(),bmax=new T.Vector2();
 // The scene canvas sits behind the HTML desktop. Listen passively, then
 // raycast only the leaf mesh so gaps between leaves never trigger motion.
 const cursor=new T.Vector2();
 const clearBrush=()=>room.plant.userData.brush(null);
 const brushPlant=e=>{
   if(reduce.matches||e.pointerType==='touch'||e.buttons||document.querySelector('dialog[open]')||
      document.body.matches('.expanded,.plain-mode'))return clearBrush();
   if(e.clientX>innerWidth*.21||e.clientY<innerHeight*.55){clearBrush();return}
   const rect=canvas.getBoundingClientRect();
   cursor.set(2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height);
   ray.setFromCamera(cursor,camera);
   room.plant.userData.brush(ray);
 };
 window.addEventListener('pointermove',brushPlant,{passive:true});
 document.addEventListener('pointerleave',clearBrush);
 window.addEventListener('blur',clearBrush);
 // Keep keyboard feedback decorative. Never intercept typing, synthesize text,
 // or retain characters. Pointer and physical holds can share the same cap.
 const keys=room.keyboard.userData,pointers=new Map();
 const listen=(target,type,fn)=>target.addEventListener(type,fn,{capture:true,passive:true,signal:listeners.signal});
 const deskActive=()=>!document.body.dataset.device&&!document.hidden&&!document.body.matches('.expanded,.plain-mode')&&!document.querySelector('dialog[open]');
 function resetKeyboard(){pointers.clear();keys.resetKeys();dirty=true;renderer.shadowMap.needsUpdate=true}
 listen(window,'keydown',e=>{
   if(!e.repeat&&deskActive())keys.press(e.code,e.code,performance.now());
 });
 listen(window,'keyup',e=>keys.release(e.code,e.code));
 listen(window,'pointerdown',e=>{
   if(e.button!==0||!deskActive()||e.target.closest?.('button,a,input,textarea,select,.desktop-screen'))return;
   const r=canvas.getBoundingClientRect();
   cursor.set(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height);
   ray.setFromCamera(cursor,camera);
   const code=keys.hit(ray);
   if(code){pointers.set(e.pointerId,code);keys.press(code,e.pointerId,performance.now())}
 });
 listen(window,'desk-demo-key',()=>{
   keys.press('Space','guide',performance.now());
   setTimeout(()=>keys.release('Space','guide'),130);
 });
 let hotKey;
 function hoverKey(code){
   if(hotKey===code)return;
   keys.highlight(code);
   if(!!hotKey!==!!code)window.dispatchEvent(new CustomEvent('desk-key-hover',{detail:!!code}));
   hotKey=code;dirty=true;
 }
 listen(window,'pointermove',e=>{
   if(e.pointerType==='touch'||!deskActive()||e.clientY<innerHeight*.72||
      e.target.closest('button,.desktop-screen')||Math.abs(e.clientX/innerWidth-.5)>.3)return hoverKey();
   const r=canvas.getBoundingClientRect();
   cursor.set(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height);
   ray.setFromCamera(cursor,camera);
   hoverKey(keys.hit(ray));
 });
 listen(window,'blur',()=>hoverKey());
 document.addEventListener('pointerleave',()=>hoverKey(),{signal:listeners.signal});
 function endPointer(e){
   keys.release(pointers.get(e.pointerId),e.pointerId);pointers.delete(e.pointerId);
 }
 for(const type of ['pointerup','pointercancel'])listen(window,type,endPointer);
 window.addEventListener('blur',resetKeyboard,{signal:listeners.signal});listen(document,'visibilitychange',resetKeyboard);
 document.addEventListener('pointerleave',endPointer,{signal:listeners.signal});
 function floorXY(u,v,y){ray.setFromCamera(new T.Vector2(u*2-1,1-v*2),camera);return ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-y),new T.Vector3())}
 function place(g,u,v,cy){const q=floorXY(u,v,cy);if(q){g.position.x=q.x;g.position.z=q.z}}
 // During a cold tap the existing mesh can begin lifting while its
 // inspection counterpart is being prepared. Keep the resting pose intact.
 let lifting=null,liftStart=0,lift=0;
 const offset=new T.Vector3(),savedPosition=new T.Vector3(),savedRotation=new T.Quaternion();
 function updateHit(W,H){
  for(const item of items){
  const {id,g,ao}=item,btn=document.querySelector('[data-desk-item="'+id+'"]');if(!btn)continue;
  item.btn=btn;
  if(!mobile||id==='watch')btn.inspectionSource=g;
  btn.beginLift=()=>{
    if(!reduce.matches&&room.room.visible){lifting=item;offset.set(0,0,0);liftStart=performance.now();lift=0;dirty=true}
  };
  btn.endLift=()=>{lifting=null;lift=0;dirty=true;renderer.shadowMap.needsUpdate=true};
  btn.deskPose=()=>{
    g.updateWorldMatrix(true,false);
    const center=new T.Vector3(0,id==='car'?.44:id==='pen'?.184:0,0).applyMatrix4(g.matrixWorld);
    if(lifting===item)center.add(offset);
    const distance=-center.clone().applyMatrix4(camera.matrixWorldInverse).z;
    center.project(camera);
    return {distance,focal:H*camera.projectionMatrix.elements[5]/2,
      cx:camera.projectionMatrix.elements[8],cy:camera.projectionMatrix.elements[9],
      x:(center.x+1)*W/2,y:(1-center.y)*H/2,
      scale:H*camera.projectionMatrix.elements[5]*g.scale.x/(2*distance),
      contact:(1-item.hover*.55)*(lifting===item?1-lift*.8:1),q:camera.quaternion.clone().invert().multiply(g.quaternion)};
  };
  const contact=id==='pen'?.56:id==='car'?.92:.97;
  // Keep layout coordinates authoritative, even if the viewport changes
  // with an object in hand. Render a temporary pose on the live desk.
  btn.carry=(pose,x,y,pixels,q,mix)=>{
    if(mix===1&&!g.visible)return;
    const position=savedPosition.copy(g.position),rotation=savedRotation.copy(g.quaternion),scale=g.scale.x;
    g.visible=ao.visible=mix<1;
    if(id==='watch')cradle.pressure.value=1-mix;
    if(g.visible){
      if(id==='watch')g.userData.tick(new Date());
      const d=pose.distance;
      g.scale.setScalar(pixels*d/pose.focal);
      g.quaternion.copy(camera.quaternion).multiply(q);
      g.position.set((x-W*(1-pose.cx)/2)*d/pose.focal,
        (H*(1+pose.cy)/2-y)*d/pose.focal,-d).applyMatrix4(camera.matrixWorld);
      const offset=id==='car'?.44:id==='pen'?.184:0;
      g.translateY(-offset*g.scale.x);
      ao.material.opacity=contactScale*contact*pose.contact*(1-mix);
    }
    renderer.shadowMap.needsUpdate=true;
    if(mix===0||mix===1)refreshMirror();
    studio.renderDesk();
    g.position.copy(position);g.quaternion.copy(rotation);g.scale.setScalar(scale);
    if(!g.visible){
      item.hover=0;g.position.y=item.base;g.quaternion.copy(item.rotation);
    }
  };
  btn.land=()=>{
    item.hover=0;item.settled=true;
    g.visible=ao.visible=true;
    if(id==='watch')cradle.pressure.value=1;
    ao.material.opacity=contactScale*contact;
    g.position.y=item.base;g.quaternion.copy(item.rotation);
    renderer.shadowMap.needsUpdate=true;dirty=true;
  };
  box.setFromObject(g,true);bmin.set(Infinity,Infinity);bmax.set(-Infinity,-Infinity);
  for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z]){p.set(x,y,z).project(camera);const X=(p.x+1)*W*.5,Y=(1-p.y)*H*.5;bmin.x=Math.min(bmin.x,X);bmin.y=Math.min(bmin.y,Y);bmax.x=Math.max(bmax.x,X);bmax.y=Math.max(bmax.y,Y)}
  const w=Math.max(44,bmax.x-bmin.x+5),h=Math.max(44,bmax.y-bmin.y+5);Object.assign(btn.style,{left:(bmin.x+bmax.x-w)/2+'px',top:(bmin.y+bmax.y-h)/2+'px',width:w+'px',height:h+'px'});
  }
 }
 const eyeTarget=new T.Vector3();
 const look=outsideView(document.querySelector('#city-view'),city,(w,h,x,y,scale)=>{
   // A small lateral lean supplies parallax between foreground and skyline.
   eyeTarget.set((x-836)*.000115,1.074+(300-y)*.00012,0);
   calibrate(camera,w,h,{left:w/2+(324-x)*scale,top:h/2+(111-y)*scale,width:1024*scale,height:540*scale},eyeTarget);
   city.rebuildLight();
 },reduce,listeners.signal);
 const studio=studioRenderer(T,{scene,camera,renderer,lights:{lamp,glow,spill},deskLevels,room:room.room,
   mirror:room.deskMirror,contactMap:aoPen.material.map,refreshMirror,monitor:monitorFrame,signal:listeners.signal});
 const pad=setupTablet(T,room.tablet,camera,reduce,listeners.signal,visible=>{
   room.tablet.visible=visible&&!document.body.dataset.device;
   renderer.shadowMap.needsUpdate=true;
   refreshMirror();studio.renderDesk();
 },()=>{dirty=true},studio);
 const cityLens=camera.clone();
 const device=setupDevice(monitorFrame,reduce,listeners.signal,visible=>{
   room.device.visible=visible;
   // On return the layout pass already refreshed the mirror and shadows.
   if(!visible&&document.body.matches('[data-device=phone].device-moving')&&wasHidden){
    renderAll();return;
   }
   renderer.shadowMap.needsUpdate=true;
   refreshMirror();studio.renderDesk();
 },()=>{
   // Outside owns the camera until we restore the tabletop. Do this before
   // Studio snapshots visible meshes, including after a held rotation.
   layout();renderAll();pad.openStudio();
 },layout);
 function layout(){
  const outside=document.body.classList.contains('looking-out');
  room.room.visible=props.group.visible=!outside;
  backdrop.setPixelRatio(outside?Math.min(devicePixelRatio||1,mobile?1.2:1.5):1);
  backdrop.setSize(host.clientWidth,host.clientHeight,false);
  for(const {ao,g} of items)ao.visible=!outside&&g.visible;
  backdrop.setScissorTest(false);
  if(outside){
    const w=host.clientWidth,h=host.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,mobile?1.2:1.5));renderer.setSize(w,h,false);
    look.resize(w,h);look.step(performance.now(),elapsed);
    city.fitWeather(true);resetKeyboard();dirty=true;return;
  }
  look.leave();
  if((document.body.classList.contains('expanded')&&!device.kind())||document.body.classList.contains('plain-mode'))return;
  // The desktop scales during Back to desk. Only its stationary frame defines the camera.
  const W=host.clientWidth,H=host.clientHeight,R=monitorFrame.getBoundingClientRect();if(R.width<1||R.height<1)return;
  // All desk meshes share this antialiased framebuffer. Supersample at 1x
  // while bounding the extra pixels on large or high-density displays.
  const ratio=deskRatio(W,H);
  if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio);
  renderer.setSize(W,H,false);
  const kind=device.kind();
  let touch;
  if(kind){
   // Keep city lights and rain in the strip above the tabletop.
   const width=Math.max(.94*W,.74*H);
   calibrate(camera,W,H,{width,height:0,left:(W-width)/2,top:H*.095},new T.Vector3(0,1.074,0));
   city.fitWeather();cityLens.copy(camera);cityLens.layers.set(1);
   touch=overhead(T,camera,room,W,H,kind,place,device);
   room.device.visible=!document.body.matches('.expanded,.device-moving');
  }else{
   const h=.80*R.height/R.width;room.setScreen(h);
   if(!document.querySelector("#ipad[open]"))room.tablet.visible=true;
   calibrate(camera,W,H,R,room.screenCenter);city.fitWeather();
  }
  // The solid desktop occludes the city below its rear edge.
  const rear=p.set(0,.75,-.175).project(camera);
  const bottom=Math.max(0,Math.floor((1+rear.y)*H/2)-2);
  backdrop.setScissor(0,bottom,W,H-bottom);backdrop.setScissorTest(true);
  const portrait=1-T.MathUtils.smoothstep(W/H,.64,1.38);
  // Fit the physical models to their projected lanes as the camera changes.
  const scale=touch?.scale??T.MathUtils.clamp(Math.min(.59*W/R.width,1.04*H/R.width),.43,1.21);
  room.stand.scale.x=Math.min(1,.715*W/R.width);
  room.stand.scale.z=Math.min(1,.84*H/R.width);
  for(const [g,rest] of rests){g.position.copy(rest);g.scale.setScalar(scale)}
  // Keep every row at the same fraction of the visible tabletop. Use the
  // actual aperture so CSS rounding and browser chrome cannot shift the hits.
  const edge=R.bottom/H;
  const row=depth=>edge+(1-edge)*depth;
  // Short desks need separate lanes for the watch and pen, and clearance
  // between the top of the car's touch area and the display.
  const tight=1-T.MathUtils.smoothstep(H-R.bottom,115,155);
  const carRow=.309375+.045*portrait+.07*(1-portrait)*(1-T.MathUtils.smoothstep(H-R.bottom,150,190));
  for(const item of items){
    const {g,id,ao}=item;
    const k=touch?(id==='watch'?touch.watchScale:id==='car'?touch.carScale:scale):id==='watch'?Math.min(scale*(.61+.14*portrait),.565*H/R.width):scale*(id==='car'?1.012:1);
    const y=id==='pen'?.761:.75;
    g.scale.copy(propScales.get(g)).multiplyScalar(k);
    if(id==='watch'){
      cradle.root.scale.setScalar(k);
      if(touch)place(cradle.root,...touch.watch,.75);
      else place(cradle.root,.229,row(.5-.055*tight),.75);
      g.scale.setScalar(.029*k);
      cradle.root.position.y=.75;
      boxControl.seat();
      const radius=g.scale.x*H*camera.projectionMatrix.elements[5]*renderer.getPixelRatio()/
        (-2*p.copy(g.position).applyMatrix4(camera.matrixWorldInverse).z);
      g.userData.seconds.scale.x=T.MathUtils.clamp(1.55/(radius*.016),1,4);
      item.base=g.position.y;item.hover=0;item.shadowPose=0;
      item.rotation.copy(g.quaternion);
      continue;
    }
    g.position.y=.75+(y-.75)*scale+(rests.get(g).y-y)*k;
    g.quaternion.copy(item.rotation);
    if(touch)place(g,...touch[id],g.position.y);
    else place(g,id==='pen'?.119:.822,row(id==='pen'?.78125:carRow),g.position.y);
    item.base=g.position.y;item.hover=0;item.shadowPose=0;
    ao.position.set(g.position.x,.7505+(y-.75)*scale,g.position.z);ao.scale.setScalar(k);
    ao.rotation.z=id==='pen'?.48:.30;
    ao.material.opacity=contactScale*(id==='pen'?.56:id==='car'?.92:.97);
  }
  room.notes.scale.x=scale*(touch?1.16:.88);
  room.notes.position.x=props.pen.position.x+.006*scale;room.notes.position.z=props.pen.position.z+.004*scale;
  clearBrush();room.plant.userData.flex(0,true);
  if(touch){room.plant.scale.setScalar(touch.plantScale);place(room.plant,...touch.plant,.753)}
  else place(room.plant,.078,row(.38125),.753);
  place(room.tablet,.887,row(.83125),.75);
  // Pin the front lip inside the viewport. Limit the rear row to the clear
  // strip below the trinkets, especially on short landscape screens.
  const front=floorXY(.5,row(.98125),.75);
  const kb=room.keyboard;
  const projected=p.copy(front).add(new T.Vector3(.384,0,0)).project(camera);
  // Fit the complete chassis as a rigid object. The rise, switch travel and
  // key height must keep the same proportions at every viewport size.
  let lo=0,hi=Math.min(scale,.535/Math.abs(projected.x));
  const limit=row(.509375);
  for(let i=0;i<12;i++){
    const k=(lo+hi)/2;
    const top=p.set(0,.75+.075*k,front.z-.175*k).project(camera);
    if((1-top.y)*.5<limit)hi=k;else lo=k;
  }
  kb.scale.setScalar(lo);kb.position.z=front.z-.0985*lo;
  scene.updateMatrixWorld(true);fitModelRegions(W,H);updateHit(W,H);pad.align(W,H);boxControl.align();
  const watchTarget=document.querySelector('[data-desk-item=watch]');
  const lid=document.querySelector('#box-lid');
  if(watchTarget&&lid)watchTarget.style.setProperty('--pin-top',(parseFloat(lid.style.top)-parseFloat(watchTarget.style.top)-14)+'px');
  const keyAnchor=p.set(0,.056,-.17).applyMatrix4(kb.matrixWorld).project(camera);
  window.dispatchEvent(new CustomEvent('desk-guide-layout',{detail:{
   x:(1+keyAnchor.x)*W/2,y:(1-keyAnchor.y)*H/2,edge:H-bottom
  }}));
  refreshMirror();dirty=true;renderer.shadowMap.needsUpdate=true;
 }
 // The city and the desk share camera, lighting and time. Keep the window
 // at CSS resolution while the foreground retains full supersampling.
 function renderCity(){
   camera.layers.set(1);scene.environment=cityEnv.texture;
   backdrop.render(scene,device.kind()&&room.room.visible?cityLens:camera);
   camera.layers.set(0);scene.environment=env.texture;
 }
 function renderAll(){
   if(opening)openingPass(opening.last);
   else{renderCity();studio.renderDesk()}
   studio.resize();
 }
 function fitModelRegions(W,H){
   // The pen and watch share a region. Expand for hover travel,
   // contact patches and cast shadows before projecting into the viewport.
   const vp=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
   const roots=[...room.room.children,props.watch,props.car,props.pen,aoPen,aoCar];
   const projected=roots.map(root=>new T.Box3().setFromObject(root).applyMatrix4(vp));
   const watch=new T.Box3().setFromObject(cradle.root).expandByObject(props.watch)
     .expandByScalar(.012*cradle.root.scale.x).applyMatrix4(vp);
   items.forEach((item,index)=>{
     const bounds=watch.clone();
     if(index){
       const moving=new T.Box3().setFromObject(item.g).expandByObject(item.ao);
       moving.expandByScalar(.025).applyMatrix4(vp);
       if(item.id==='car')bounds.copy(moving);
       else bounds.union(moving);
     }
     const {min,max}=bounds;
     item.rect=new T.Vector4((1+min.x)*W/2,(1+min.y)*H/2,(max.x-min.x)*W/2,(max.y-min.y)*H/2);
     item.layer=3+index;
     roots.forEach((root,i)=>{
       const other=projected[i];
       const overlaps=other.min.x<=max.x&&other.max.x>=min.x&&other.min.y<=max.y&&other.max.y>=min.y;
       root.traverse(o=>overlaps?o.layers.enable(item.layer):o.layers.disable(item.layer));
     });
   });
 }
 function redrawRegion(item){
   renderer.setScissor(item.rect);renderer.setScissorTest(true);
   // The shadow pass needs all casters, even beyond the scissor.
   if(!renderer.shadowMap.enabled||!renderer.shadowMap.needsUpdate)camera.layers.set(item.layer);
   studio.renderDesk();
   camera.layers.set(0);renderer.setScissorTest(false);
 }
 const change=()=>{layoutPending=true;dirty=true};
 window.addEventListener('desk-location',change,{signal:listeners.signal});
 // ResizeObserver runs before paint. Commit the physical and DOM projections
 // in this same frame instead of displaying a stretched canvas for one frame.
 const observer=new ResizeObserver(()=>{
   change();
   if(document.body.matches('[data-device=phone].device-moving'))return;
   if(!document.hidden&&!document.body.matches('.expanded:not(.looking-out),.plain-mode,.asleep')){
     layoutPending=false;layout();renderAll();markRendered();
   }
 });observer.observe(monitorFrame);observer.observe(host);const bodyObserver=new MutationObserver(change);bodyObserver.observe(document.body,{attributes:true,attributeFilter:['class']});
 let watchSecond=-1;
 const mq=()=>{canvas.dataset.motion=reduce.matches?'reduced':'ambient';change();};reduce.addEventListener('change',mq);mq();let visible=!document.hidden;
 const vis=()=>{visible=!document.hidden;prev=-1;dirty=true};document.addEventListener('visibilitychange',vis);
 // Studio Reveal runs on the live room, after layout and shader preparation.
 // The final camera pose is the actual desk pose, including after a resize.
 const root=document.documentElement,loader=document.querySelector('#scene-loading');
 const deskElement=document.getElementById('desk');
 const startPosition=new T.Vector3();
 let opening=null;
 function skipOpening(){
  if(opening)opening.elapsed=1550;
 }
 loader.addEventListener('pointerdown',skipOpening,{signal:listeners.signal});
 window.addEventListener('keydown',skipOpening,{signal:listeners.signal});
 function finishOpening(){
  opening=null;
  root.classList.remove('scene-opening');
  loader.style.removeProperty('--edge');
  loader.style.removeProperty('--veil');
  loader.style.removeProperty('--glint');
  deskElement.style.removeProperty('--screen');
 }
 function openingPass(now){
  const state=opening;
  // Don't let shader compilation or a background tab skip the sweep.
  state.elapsed+=Math.min(80,Math.max(0,now-state.last));
  state.last=now;
  const t=state.elapsed/1550;
  if(t>=1||reduce.matches||deskSettings.prefs.motion||!room.room.visible){
   finishOpening();renderCity();studio.renderDesk();return;
  }
  const ramp=(a,b)=>T.MathUtils.smoothstep(t,a,b);
  const edge=ramp(.18,.83),dolly=1-ramp(0,.77),warm=ramp(.24,.89);
  const light=lamp.intensity,exposure=renderer.toneMappingExposure;
  startPosition.copy(camera.position);
  try{
   const touch=!!device.kind();
   camera.translateZ(-(touch ? .16 : .32)*dolly);
   camera.translateX((touch ? .032 : .118)*dolly);
   camera.translateY(-(touch ? .025 : .075)*dolly);
   camera.updateMatrixWorld();
   lamp.intensity=light*(.2+.8*warm);
   renderer.toneMappingExposure=exposure*(.75+.25*warm);
   // The near edge of the table moves during the dolly.
   backdrop.setScissorTest(false);
   if(edge>0)renderCity();
   studio.reveal(edge);
  }finally{
   backdrop.setScissorTest(true);
   camera.position.copy(startPosition);camera.updateMatrixWorld();
   lamp.intensity=light;renderer.toneMappingExposure=exposure;
  }
  loader.style.setProperty('--edge',edge*100+'%');
  loader.style.setProperty('--veil',1-ramp(0,.19));
  loader.style.setProperty('--glint',ramp(.18,.26)*(1-ramp(.73,.83)));
  deskElement.style.setProperty('--screen',ramp(.77,.99));
 }
 function markRendered(){
  if(canvas.dataset.drawCalls===undefined){
   if(!reduce.matches&&!deskSettings.prefs.motion&&boot.mode==='loading'){
    root.classList.add('scene-opening');
    opening={last:0,elapsed:0};
    openingPass(0);
    opening.last=performance.now();
   }
   boot.ready();
   window.dispatchEvent(new Event('desk-visible'));
  }
  const desk=renderer.info.render,view=backdrop.info.render;
  canvas.dataset.drawCalls=view.calls+(room.room.visible?desk.calls:0);
  canvas.dataset.triangles=view.triangles+(room.room.visible?desk.triangles:0);
  canvas.dataset.elapsed=elapsed.toFixed(2);
 }
 let due=0,lastCaseShadow=-Infinity,lastStudio=0;
 function draw(ms){raf=requestAnimationFrame(draw);if(!visible)return;
  // The desk has already been drawn without the moving phone. Leave the
  // framebuffer alone while the compositor moves the glass over it.
  if(document.body.matches('[data-device=phone].device-moving')){prev=-1;return}
  const hidden=document.body.classList.contains('asleep')||document.body.matches('.expanded:not(.looking-out)')||document.body.classList.contains('plain-mode')||document.querySelector('dialog.wi-inspect[open],#ipad[open]');
  if(hidden){
    if(opening)finishOpening();
    if(!wasHidden)resetKeyboard();
    if(layoutPending&&document.querySelector('dialog.wi-inspect[open],#ipad[open]')){
      layoutPending=false;layout();renderAll();markRendered();
    }
    // Only animate the exterior while Live Control reveals the window.
    // Studio owns the foreground pass until its temporary overrides are gone.
    if(!reduce.matches&&document.querySelector('#ipad.studio-live')&&ms-lastStudio>=32){
      const delta=ms-lastStudio<150?(ms-lastStudio)/1000:0;
      lastStudio=ms;elapsed+=delta;city.update?.(delta,elapsed);renderCity();
    }
    wasHidden=true;prev=-1;return
  }if(wasHidden){wasHidden=false;layoutPending=true;dirty=true}
  if(layoutPending){layoutPending=false;layout()}
  if(opening)dirty=true;
  const deadline=nextFrame(ms,prev<0||dirty?ms:due);
  if(deadline===null)return;
  due=deadline;
  // The first RAF timestamp can precede the synchronous startup draw.
  const frameDelta=prev<0?0:Math.max(0,Math.min(.125,(ms-prev)/1000));
  if(!room.room.visible&&look.step(ms,elapsed,reduce.matches?0:frameDelta))dirty=true;
  const caseMotion=room.room.visible&&boxControl.step(ms);
  if(caseMotion){
    if(boxControl.settled||boxControl.lidChanged)dirty=true;
    // Keep hinge travel, hover and ambient motion on the same frame budget.
    if(boxControl.settled||ms-lastCaseShadow>=95){
      renderer.shadowMap.needsUpdate=true;lastCaseShadow=ms;
    }
    // Keep a pickup mid-tilt continuous without moving the hover target.
    const item=items.find(o=>o.id==='watch');
    item.base=item.g.position.y;item.rotation.copy(item.g.quaternion);
    if(boxControl.settled&&boxControl.lidChanged){
      updateHit(host.clientWidth,host.clientHeight);boxControl.align();refreshMirror();
    }
  }
  const keyMotion=keys.updateKeys(ms,reduce.matches);
  const lightMotion=keys.updateBar(ms,reduce.matches);
  if(keyMotion)renderer.shadowMap.needsUpdate=true;
  if(reduce.matches){
    const second=Math.floor(Date.now()/1000);
    dirty=dirty||keyMotion||lightMotion||(room.room.visible&&watchSecond!==second);
    if(!dirty)return;
    watchSecond=second;
  }

  const dt=frameDelta;prev=ms;if(!reduce.matches)elapsed+=dt;
  if(!weather.equals(target)){
    dirty=true;weather.lerp(target,reduce.matches?1:1-Math.exp(-dt*6));
    if(weather.distanceToSquared(target)<.00005)weather.copy(target);
    illuminate();
    if(weather.equals(target)&&room.room.visible)refreshMirror();
  }
  if(items.some(i=>!i.btn)){updateHit(host.clientWidth,host.clientHeight);boxControl.align()}
  if(room.room.visible)props.watch.userData.tick(new Date());
  let region=items[0];
  if(!reduce.matches){
    for(const item of items){
      const {g,btn,ao,id}=item;
      // The case controller moves the watch together with its cushion.
      if(id==='watch')continue;
      const over=(btn?.matches(':focus-visible:not([data-pointer-return])')||
        hoverQuery.matches&&btn?.matches(':hover:not([data-pointer-return="quiet"])'))&&g.visible;
      if(!over)item.settled=false;
      const aim=over&&!item.settled?1:0;
      if(Math.abs(aim-item.hover)<.001)continue;
      // Switching directly between props can move both in the same frame.
      if(region!==items[0])dirty=true;
      region=item;
      item.hover+=(aim-item.hover)*(1-Math.exp(-dt*14));
      const t=item.hover;
      g.position.y=item.base+t*.009*ao.scale.x;g.quaternion.copy(item.rotation);
      if(id==='pen')g.rotateX(-.35*t);
      else if(id==='car'){g.rotateY(-.075*t);g.position.y=item.base+t*.002}
      ao.material.opacity=contactScale*(id==='pen'?.56:id==='car'?.92:.97)*(1-t*.55);
      // The contact patch moves every frame. Refresh the cast shadow
      // after a visible change in pose and at the exact resting pose.
      if(Math.abs(aim-t)<.001||Math.abs(t-(item.shadowPose||0))>.38){
        renderer.shadowMap.needsUpdate=true;item.shadowPose=t;
      }
    }
  }
  if(room.plant.userData.flex(dt,reduce.matches))dirty=renderer.shadowMap.needsUpdate=true;
  city.update?.(reduce.matches?0:dt,elapsed);
  if(!opening)renderCity();
  let opacity;
  if(lifting){
    const {g,ao}=lifting;
    lift=reduce.matches?0:1-Math.exp(-Math.max(12,ms-liftStart)/180);
    offset.set(0,.028*lift*Math.min(1,room.plant.scale.x),0).applyQuaternion(camera.quaternion);
    savedPosition.copy(g.position);g.position.add(offset);
    opacity=ao.material.opacity;ao.material.opacity*=1-lift*.8;
    if(region!==items[0]&&region!==lifting)dirty=true;
    region=lifting;renderer.shadowMap.needsUpdate=true;
  }
  if(opening)openingPass(ms);
  else if(dirty||keyMotion||lightMotion)studio.renderDesk();
  else if(room.room.visible){
    redrawRegion(region);
    // The car and watch sit on opposite ends of the desk. Skip the
    // intervening keyboard, pedestal and walnut when both are moving.
    if(region.id==='car'){
      renderer.info.autoReset=false;
      redrawRegion(items[0]);
      renderer.info.autoReset=true;
    }
  }
  if(lifting){
    lifting.g.position.copy(savedPosition);
    lifting.ao.material.opacity=opacity;
  }
  renderer.shadowMap.autoUpdate=false;
  markRendered();dirty=false;
 }
 stop=()=>{
   if(opening)finishOpening();
   env.dispose();cityEnv.dispose();city.dispose();backdrop.dispose();backdrop.domElement.remove();listeners.abort();
   window.removeEventListener('pointermove',brushPlant);
   document.removeEventListener('pointerleave',clearBrush);
   window.removeEventListener('blur',clearBrush);
   mirror.dispose();cancelAnimationFrame(raf);observer.disconnect();bodyObserver.disconnect();reduce.removeEventListener('change',mq);document.removeEventListener('visibilitychange',vis)};
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback(new Error('Graphics context lost'))},{once:true});
 backdrop.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback(new Error('Exterior context lost'))},{once:true});
 draw(performance.now());
}
if(boot.mode==='loading')start().catch(fallback).finally(()=>{
 starting=false;
 if(boot.mode==='illustrated')disposeRenderer();
});
