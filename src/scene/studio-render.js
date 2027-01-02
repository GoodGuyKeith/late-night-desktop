// Studio shares the desk renderer. All overrides are scoped to a single pass
// so the mirror, inspectors and regular scene always see the original meshes.
export function studioRenderer(T,{scene,camera,renderer,lights,deskLevels,room,mirror,contactMap,refreshMirror,monitor,signal}){
 const {lamp,glow,spill}=lights;
 // Keep unscaled defaults across Studio visits, including a zero-shadow preset.
 const base={color:lamp.color.clone(),glow:glow.intensity,spill:spill.intensity,
  shadow:lamp.shadow.intensity,exposure:renderer.toneMappingExposure};
 const opacityByMaterial=new WeakMap();
 const cache=new Map(),contacts=new Set();
 const surfaces=[],sources=[],clearColor=new T.Color();
 let override;
 function collect(mesh){
  if(!mesh.material||!mesh.layers.test(camera.layers))return;
  const source=mesh.material;
  surfaces.push(mesh);sources.push(source);
  if(source.transparent||mesh.isLine||mesh.isPoints)mesh.visible=false;
  else mesh.material=material(override,source);
 }
 // The tablet and props come and go. Only override currently visible surfaces
 // for this camera pass, leaving the exterior, mirror and inspectors alone.
 function renderDesk(){
  pass(room.visible&&settings?settings.mode:'Final');
 }
 let original,frame=0,output,settings;
 function material(mode,source){
  const key=mode==='Materials'?source:mode;
  if(!cache.has(key)){
   let m;
   switch(mode){
    case 'Materials':
     m=new T.MeshBasicMaterial({color:source.color??0xffffff,map:source.map??null,
       alphaTest:source.alphaTest??0,side:source.side,vertexColors:!!source.vertexColors,toneMapped:false,fog:false});break;
    case 'Depth':m=new T.MeshBasicMaterial({color:0x101b2a,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1,toneMapped:false});break;
    case 'Wireframe':m=new T.MeshBasicMaterial({color:0x88bee9,wireframe:true,toneMapped:false});break;
    case 'Normals':m=new T.MeshNormalMaterial({side:T.DoubleSide});break;
    case 'Lighting only':m=new T.MeshLambertMaterial({color:0xffffff,side:T.DoubleSide});break;
    case 'Clay':m=new T.MeshStandardMaterial({color:0xc9b6a4,roughness:.76,side:T.DoubleSide});break;
   }
   cache.set(key,m);
  }
  return cache.get(key);
 }
 function pass(mode){
  if(mode==='Final'){renderer.render(scene,camera);return}
  const clear=renderer.autoClear,alpha=renderer.getClearAlpha();
  if(mode==='Wireframe')renderer.getClearColor(clearColor);
  try{
   override=mode;
   scene.traverseVisible(collect);
   if(mode==='Wireframe'){
    // Depth first so the rear surfaces and internal triangles stay hidden.
    renderer.setClearColor(0x0e1928,1);
    scene.overrideMaterial=material('Depth');
    renderer.render(scene,camera);
    scene.overrideMaterial=null;
    renderer.autoClear=false;
   }
   renderer.render(scene,camera);
  }finally{
   if(mode==='Wireframe'){
    scene.overrideMaterial=null;
    renderer.autoClear=clear;
    renderer.setClearColor(clearColor,alpha);
   }
   for(let i=0;i<surfaces.length;i++){
    surfaces[i].material=sources[i];surfaces[i].visible=true;
   }
   surfaces.length=sources.length=0;
  }
 }
 function light(){
  const {power,warmth,screen,windowLight,ev,shadow,reflection}=settings;
  deskLevels(power/100,windowLight/100,shadow/100);
  lamp.color.copy(base.color).lerp(new T.Color(warmth<0?0x99c8ff:0xff792e),Math.abs(warmth)/100);
  glow.intensity=base.glow*screen/100;spill.intensity=base.spill*screen/100;
  renderer.toneMappingExposure=base.exposure*2**ev;
  lamp.shadow.intensity=base.shadow*shadow/100;
  for(const [m,opacity] of original.contacts)m.opacity=opacity*shadow/100;
  mirror.strength.value=reflection/100;
  mirror.screen.value=screen/100;
  mirror.window.value=windowLight/100;
  refreshMirror();
 }
 // Both sides of the reveal use exactly the same camera and depth geometry.
 function reveal(fraction){
  const {clientWidth:w,clientHeight:h}=renderer.domElement;
  if(fraction>=1){renderDesk();return}
  const edge=Math.round(w*fraction);
  if(edge>0)renderDesk();
  renderer.setScissor(edge,0,w-edge,h);renderer.setScissorTest(true);
  try{pass('Wireframe')}finally{renderer.setScissorTest(false)}
 }
 function paint(){
  frame=0;
  const {mode,compare,second,split}=settings;
  const canvas=renderer.domElement;
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  // The pre-existing shadow map is shared by both sides of the comparison.
  pass(mode);
  if(compare){
   const left=Math.round(w*split/100);
   renderer.setScissor(left,0,w-left,h);renderer.setScissorTest(true);
   try{pass(second)}finally{renderer.setScissorTest(false)}
  }
  if(!output.isConnected||!output.clientWidth)return;
  // Frame the work surface below the HTML monitor at the current desk depth.
  const depth=document.body.dataset.device?h*.81:h-monitor.getBoundingClientRect().bottom+8;
  const height=Math.min(h,Math.max(depth,w*output.clientHeight/output.clientWidth));
  const width=Math.min(canvas.width,1280),rows=Math.round(height*width/w);
  if(output.width!==width||output.height!==rows){output.width=width;output.height=rows}
  output.parentNode.style.setProperty('--aspect',width/rows);
  const ctx=output.getContext('2d');
  ctx.clearRect(0,0,width,rows);
  ctx.drawImage(canvas,0,canvas.height*(1-height/h),canvas.width,canvas.height*height/h,0,0,width,rows);
 }
 let relight=false;
 function update(next,lightsChanged=true){
  if(!original)return;
  settings=next;relight||=lightsChanged;
  if(!frame)frame=requestAnimationFrame(()=>{
   if(relight)light();
   relight=false;paint();
  });
 }
 const observer=new ResizeObserver(()=>{if(original)update(settings,false)});
 function open(canvas,state){
  output=canvas;observer.observe(canvas);
  scene.traverseVisible(mesh=>{
   if(!mesh.material||!mesh.layers.isEnabled(0))return;
   if(mesh.material.map===contactMap)contacts.add(mesh.material);
  });
  original={
   contacts:Array.from(contacts,m=>{
    if(!opacityByMaterial.has(m))opacityByMaterial.set(m,m.opacity);
    return [m,opacityByMaterial.get(m)];
   })};
  update(state);
 }
 function close(){
  if(!original)return;
  observer.disconnect();cancelAnimationFrame(frame);frame=0;relight=false;
  // Keep lighting on the desk. Flush a final slider move before retiring
  // the preview and returning to the selected desk mode.
  if(!signal.aborted)light();
  original=output=null;contacts.clear();
  if(!signal.aborted)renderDesk();
 }
 signal.addEventListener('abort',()=>{close();for(const m of cache.values())m.dispose()});
 return {open,update,close,renderDesk,reveal,resize(){if(original)update(settings)}};
}
