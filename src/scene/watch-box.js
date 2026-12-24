// Single watch presentation case. Cabinet dimensions below are in millimetres.
export function makeCase(T,room){
 const root=new T.Group(),seat=new T.Group(),cabinet=new T.Group();
 root.name='Midnight blue leather presentation case';
 room.room.add(root);root.add(seat,cabinet);root.rotation.y=.428;cabinet.scale.setScalar(.001);
 const group=parent=>{const g=new T.Group();parent.add(g);return g};
 const base=group(cabinet),lid=group(cabinet);
 base.rotation.x=-Math.PI/2;
 lid.position.set(0,44,-60);
 function material(color,roughness=.52,metalness=0,other={}){
   return new T.MeshStandardMaterial({color,roughness,metalness,...other});
 }
 // Fine pebbled leather, with consistent grain size across all six panels.
 const leather=material(0x162746,.43,.08);
 leather.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 hideP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n hideP=position;');
   s.fragmentShader='varying vec3 hideP;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec3 cell=floor(hideP*2.);
     float grain=fract(sin(dot(cell,vec3(39.9,61.2,17.7)))*14329.);
     diffuseColor.rgb*=.84+.32*grain;
   `);
 };
 const rolled=material(0x263e62,.38,.12),shadow=material(0x090e18,.88);
 const gold=material(0xe9b769,.27,.79),bronze=material(0x946335,.39,.68);
 const velvet=material(0x9c8066,.98),lining=material(0xe5d1af,.93);
 const pillow=new T.MeshPhysicalMaterial({color:0xc4af93,roughness:.94,sheen:.63,sheenColor:0xe9d6bc,sheenRoughness:.9});
 // Add contact falloff on the curved roll. Coordinates follow the upholstery
 // as it pivots, so the shadow under the links stays put through the lift.
 const fabric=pillow.clone(),pressure={value:1};
 fabric.onBeforeCompile=s=>{
   s.uniforms.pressure=pressure;
   s.vertexShader='varying vec3 clothP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n clothP=position*1000.;');
   s.fragmentShader='uniform float pressure; varying vec3 clothP;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
     float band=1.-smoothstep(13.,22.,abs(clothP.x));
     float caseBack=1.-smoothstep(25.,35.,length(clothP.xy));
     float contact=max(band,caseBack);
     float seam=smoothstep(25.,31.,abs(clothP.x));
     outgoingLight*=1.-.45*contact*pressure-.13*seam;
     #include <opaque_fragment>`);
 };
 function mesh(parent,g,m,x=0,y=0,z=0){
   const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);
   o.castShadow=!m.transparent;o.receiveShadow=true;return o;
 }
 function rect(w,h,r){
   const a=w/2,b=h/2,s=new T.Shape();
   s.moveTo(a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);
   s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);return s;
 }
 // Bevels stay inside nominal dimensions. Hollow walls allow the bracelet
 // and cushion to nest beneath the rim without a solid slab between them.
 function panel(parent,m,w,h,r,z,t,lip=.45,wall=0,y=0,x=0){
   const b=Math.min(t*.38,lip),s=rect(w-2*b,h-2*b,r-b);
   if(wall)s.holes.push(rect(w-2*wall+2*b,h-2*wall+2*b,Math.max(1,r-wall+b)));
   const g=new T.ExtrudeGeometry(s,{depth:t-2*b,bevelSize:b,bevelThickness:b,curveSegments:6,bevelSegments:3});
   return mesh(parent,g,m,x,y,z+b);
 }
 function rod(parent,m,x,y,z,r,len,horizontal=true){
   const pin=mesh(parent,new T.CylinderGeometry(r,r,len,30),m,x,y,z);
   if(horizontal)pin.rotation.z=Math.PI/2;return pin;
 }
 function stitch(parent,w,h,z,y){
   const path=rect(w,h,6),pts=path.getSpacedPoints(280);
   const line=new T.LineSegments(new T.BufferGeometry().setFromPoints(pts.slice(0,-1)),new T.LineBasicMaterial({color:0xb59b71,transparent:true,opacity:.64}));
   line.position.set(0,y,z);parent.add(line);
 }
 panel(base,shadow,129,113,10,0,2.6);
 panel(base,leather,136,120,10,2,3.5,1);
 panel(base,leather,136,120,10,5,37.4,1.1,7);
 panel(base,rolled,136,120,10,41.5,2,.6,7);
 panel(base,gold,134,118,9,43.5,.5,.12,3);
 panel(base,velvet,122,106,5,5.5,1.7,.45);
 panel(base,lining,122,106,5,7,36,.9,4.5);
 // Soft side bolsters frame a deep, shadowed pocket.
 panel(base,shadow,112,96,6,7.2,.8);
 for(const sign of [-1,1]){
   panel(base,velvet,20,94,5,10,29,1.65,0,0,sign*46.5);
   panel(base,pillow,19,93,5,36,5,1.9,0,0,sign*46.5);
 }
 // Opposing hinge knuckles, escutcheon and a small spring latch.
 for(const sign of [-1,1]){
   const at=sign*44;
   for(const i of [-1,0,1])rod(cabinet,i?gold:bronze,at+i*5.1,44,-60,2.1,5);
   panel(base,gold,13,4,1,43.3,.8,.2,0,56,at);
   panel(lid,gold,13,4,1,-.6,1,.2,0,4,at);
 }
 const latch=group(cabinet);latch.position.set(0,37,60);
 panel(latch,bronze,26,12,3,0,1.4);
 panel(latch,gold,24,10,2,1.3,1.3);
 panel(latch,shadow,17,5.5,2,2.6,.6);
 panel(latch,gold,15,4,1.7,3,1.35);
 for(const x of [-10,10])mesh(latch,new T.SphereGeometry(.75,12,8),bronze,x,0,2.55);
 // Recessed ivory lid lining, turned piping and a stitched exterior panel.
 panel(lid,leather,136,120,10,-29,6,1.8,0,60);
 panel(lid,leather,136,120,10,-24,22.4,1.15,6.8,60);
 panel(lid,rolled,136,120,10,-2,2,.6,7,60);
 panel(lid,velvet,122,106,5,-23.4,21.8,.7,3.4,60);
 panel(lid,lining,115,99,6,-23.1,5.8,2.1,0,60);
 panel(lid,velvet,110,94,5,-17.35,.4,.1,.7,60);
 panel(lid,leather,126,110,8,-29.45,.9,.3,0,60);
 stitch(lid,120,104,-29.53,60);
 stitch(lid,105,89,-17.19,60);
 // Burnished leather edge and fine saddle stitching on the front.
 const front=group(cabinet);front.position.set(0,21,60.12);
 const thread=new T.LineBasicMaterial({color:0x9e8262,opacity:.65,transparent:true});
 const stitches=[];
 for(let x=-57;x<57;x+=3)stitches.push(new T.Vector3(x,-12,0),new T.Vector3(x+1.75,-12,0));
 front.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(stitches),thread));
 function emblem(inside){
   const c=document.createElement('canvas');c.width=1024;c.height=512;
   const ctx=c.getContext('2d');ctx.translate(512,inside?133:256);
   ctx.fillStyle=inside?'#92703f':'#eacc82';
   ctx.save();if(!inside)ctx.scale(1.8,1.8);
   for(let n=0;n<4;n++){
     ctx.beginPath();ctx.moveTo(-11,-10);ctx.lineTo(-37,-76);ctx.lineTo(0,-51);ctx.lineTo(37,-76);ctx.lineTo(11,-10);ctx.lineTo(0,0);ctx.fill();ctx.rotate(Math.PI/2);
   }
   ctx.restore();
   if(inside){
     ctx.textAlign='center';ctx.font='bold 61px Georgia,serif';ctx.letterSpacing='3px';
     ctx.fillText('VACHERON CONSTANTIN',0,198);
     ctx.font='40px Georgia,serif';ctx.letterSpacing='12px';ctx.fillText('GENÈVE',5,284);
   }
   const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
   const w=inside?94:70;
   const mark=mesh(lid,new T.PlaneGeometry(w,w/2),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),0,60,inside?-17.2:-29.58);
   if(!inside)mark.rotation.y=Math.PI;
 }
 emblem(true);emblem(false);
 // Rounded cushion, recessed at the back of the case. Ends taper into the
 // return of the bracelet. Thin welts follow the perimeter on both sides.
 const half=[[0,-.384],[.74,-.384],[.86,-.385],[.97,-.19],[1.065,-.16],[1.245,-.27],[1.36,-.424],[1.416,-.61],[1.399,-.79],[1.31,-.97],[1.16,-1.18],[.85,-1.32],[0,-1.37]];
 const path=half.concat(half.slice(1,-1).reverse().map(([y,z])=>[-y,z]));
 const curve=new T.CatmullRomCurve3(path.map(([y,z])=>new T.Vector3(-z*.029,y*.029,0)),true);
 const outline=new T.Shape(curve.getPoints(100).slice(0,-1).map(p=>new T.Vector2(p.x,p.y)));
 function roll(width,bevel,m,x){
   const g=new T.ExtrudeGeometry(outline,{depth:width,bevelSize:bevel,bevelThickness:bevel,bevelSegments:6});
   g.translate(0,0,-width/2);g.rotateY(Math.PI/2);mesh(seat,g,m,x,0,0);
 }
 roll(.061,.00052,fabric,0);
 for(const sign of [-1,1]){
   roll(.00083,.00037,velvet,sign*.0316);
   roll(.0019,.00028,lining,sign*.0332);
 }
 room.occlusion(root,0,.00023,0,.214,.194,.98);
 for(const x of [-.045,.045])for(const z of [-.036,.036])room.occlusion(root,x,.0003,z,.097,.101,.98);
 function setOpen(t,tilt=0){
   const ease=x=>{x=Math.max(0,Math.min(x,1));return x*x*(3-2*x)};
   const raise=ease((t-.51)/.49);
   lid.rotation.x=Math.PI/2-(Math.PI/2+.65)*ease(t/.85);
   // The dial, bracelet and cushion tilt as one unit. Retract before closing.
   const lean=tilt*ease((t-.85)/.15);
   seat.position.set(0,.0505+.0135*raise+.009*lean,.0015+.0055*raise);
   seat.rotation.x=-1.5+.4*raise+.265*lean;
   root.updateMatrixWorld(true);
 }
 setOpen(1);
 return {root,seat,lid,setOpen,pressure};
}

export function controlCase(T,cradle,watch,host,camera,signal,reduced){
 const hoverQuery=matchMedia('(hover:hover)');
 const toggle=document.createElement('button');
 toggle.className='wi-desk';toggle.id='box-lid';toggle.type='button';
 Object.assign(toggle.style,{cursor:'pointer',zIndex:2});
 document.querySelector('#desk').prepend(toggle);
 const clasp=toggle.cloneNode(false);
 clasp.id='box-clasp';clasp.tabIndex=-1;clasp.setAttribute('aria-hidden','true');
 toggle.after(clasp);
 clasp.addEventListener('click',()=>toggle.click(),{signal});
 let lidChanged=false,progress=1,goal=1,last,tilt=0,previous=0,tiltAim=0;
 const target=()=>document.querySelector('[data-desk-item=watch]');
 function label(){
   toggle.setAttribute('aria-expanded',String(!!goal));
   clasp.title=toggle.title=goal?'Close watch box':'Open watch box';
   toggle.setAttribute('aria-label',toggle.title);
 }
 label();
 toggle.addEventListener('click',()=>{
   lidChanged=true;goal=1-goal;last=performance.now();label();
   if(progress===goal)align();
   else if(target())target().style.display='none';
 },{signal});
 signal.addEventListener('abort',()=>{toggle.remove();clasp.remove()},{once:true});
 const seat=()=>{cradle.seat.getWorldPosition(watch.position);cradle.seat.getWorldQuaternion(watch.quaternion)};
 const point=new T.Vector3();
 function align(){
   if(progress===goal)lidChanged=false;
   const w=host.clientWidth,h=host.clientHeight;
   const lid=cradle.lid;lid.updateWorldMatrix(true,false);
   const at=(x,y)=>{point.set(x,y,progress===1?-16:-29).applyMatrix4(lid.matrixWorld).project(camera);return [(point.x+1)*w/2,(1-point.y)*h/2]};
   const [x,y]=at(0,progress===1?80:60);
   const height=Math.max(25,Math.abs(at(0,115)[1]-at(0,progress===1?55:5)[1]));
   const width=Math.max(38,Math.abs(at(60,70)[0]-at(-60,70)[0]));
   const btn=target();
   if(btn&&progress===1&&width<60){
     const center=parseFloat(btn.style.top)+parseFloat(btn.style.height)/2;
     Object.assign(btn.style,{top:center-16+'px',height:'32px'});
   }
   const bottom=progress===1&&btn?Math.min(y+height/2,parseFloat(btn.style.top)):y+height/2;
   Object.assign(toggle.style,{left:x-width/2+'px',top:bottom-height+'px',width:width+'px',height:height+'px'});
   point.set(0,.037,.064).applyMatrix4(cradle.root.matrixWorld).project(camera);
   const latchWidth=Math.max(26,width*.35),latchHeight=Math.max(14,width*.17);
   Object.assign(clasp.style,{left:(point.x+1)*w/2-latchWidth/2+'px',top:(1-point.y)*h/2-latchHeight/2+'px',width:latchWidth+'px',height:latchHeight+'px'});
   if(btn)btn.style.display=progress===1&&goal?'':'none';
 }
 function step(ms){
   const btn=target();
   const over=btn&&(btn.matches(':focus-visible:not([data-pointer-return])')||
     (hoverQuery.matches&&btn.matches(':hover:not([data-pointer-return="quiet"])')));
   const aim=goal&&progress===1&&over&&watch.visible&&!reduced.matches?1:0;
   if(progress===goal&&tilt===aim)return false;
   const dt=aim===tiltAim?Math.max(0,ms-previous):16;
   previous=ms;tiltAim=aim;
   if(progress!==goal){
     progress=reduced.matches?goal:Math.max(0,Math.min(1,progress+(goal?1:-1)*Math.max(0,ms-last)/830));
     last=ms;
   }
   tilt=reduced.matches?0:tilt+(aim-tilt)*(1-Math.exp(-dt/105));
   if(Math.abs(aim-tilt)<.005)tilt=aim;
   cradle.setOpen(progress,tilt);seat();return true;
 }
 return {align,seat,step,get lidChanged(){return lidChanged},get settled(){return progress===goal&&(tilt===0||tilt===1)}};
}
