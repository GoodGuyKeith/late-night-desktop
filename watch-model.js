import {assemble,assembleInSteps} from './src/scene/construction.js';
// Overseas Dual Time visual study. Internal construction is illustrative. Dial faces +Z; noon +Y;
// crown +X. Case has unit radius. Bracelet runs vertically to Y +/-2.2.
export function createWatchModel(T, detailed = false, internal = detailed) {
 return assemble(watchSteps(T,detailed,internal));
}
// Desk and inspector use identical case geometry but different metal shaders.
const cases=new WeakMap();
export function prepareWatch(T,internal=true,source){
 return assembleInSteps(watchSteps(T,true,internal,cases.get(source)));
}
function* watchSteps(T,detailed,internal,sharedCase){
 const root=new T.Group();root.name="Dual time | steel";
 const layers = [];
 function layer(name, travel) {
   const group=new T.Group();
   group.name=name;
   root.add(group);
   layers.push({group, travel});
   return group;
 }
 const body=layer("Case and bracelet",0), bezel=layer("Bezel",3.22),
       face=layer("Dial",1.34), hands=layer("Hands",2.12),
       crystal=layer("Sapphire",4.76), movement=layer("Movement",-1.73),
       weight=layer("Winding rotor",-3.12), back=layer("Exhibition back",-4.47);
 let parent=body;
 const mat=(color,metalness,roughness,extra={})=>new T.MeshStandardMaterial({color,metalness,roughness,...extra});
 const steel=mat(0xb7bec2,.78,.29),polish=mat(0xe1e7e5,.86,.14),edge=mat(0x58646a,.76,.32),black=mat(0x222a2b,.3,.38),dial=mat(0x182727,.43,.37),ring=mat(0x273837,.62,.34),lume=mat(0xe1ddc4,.13,.32),ink=mat(0xc3c3ac,.3,.38),gold=mat(0xc4a273,.68,.31),scarlet=mat(0x994f36,.5,.39),ruby=mat(0x962951,.38,.19);
 function mesh(g,m,x=0,y=0,z=0,p=parent){let o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o}
 const box=(w,h,d,m,x,y,z,p)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z,p);
 const disk=(r,h,m,x,y,z,n=96,p=parent)=>{let g=new T.CylinderGeometry(r,r,h,n);g.rotateX(Math.PI/2);return mesh(g,m,x,y,z,p)};
 const rim=(pts,m,x=0,y=0,p=parent)=>{let g=new T.LatheGeometry(pts.map(([r,z])=>new T.Vector2(r,z)),96);g.rotateX(Math.PI/2);return mesh(g,m,x,y,0,p)};
 function bevel(w,h,d,rad,m,x,y,z,p=parent){
 let s=new T.Shape(),a=w/2,b=h/2,r=Math.min(rad,a,b);s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);let lip=Math.min(.015,d/4);
 return mesh(new T.ExtrudeGeometry(s,{depth:d-2*lip,bevelEnabled:true,steps:1,bevelSegments:2,bevelThickness:lip,bevelSize:lip,curveSegments:4}),m,x,y,z-d/2+lip,p)}
 function poly(pts,d,m,z,p=parent){let s=new T.Shape();pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return mesh(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),m,0,0,z,p)}
 const turn=(i,n=60)=>i*2*Math.PI/n;
 // Long warm/cool strip lights reflected in the machined edges. Coordinates
 // stay with each part, so brushing survives rotation and disassembly.
 function finish(material, grain, tint=0){
   if(!detailed)return;
   material.customProgramCacheKey=()=> 'steel-'+grain+'-'+tint;
   material.onBeforeCompile=shader=>{
     shader.vertexShader='varying vec3 vMetal;\n'+shader.vertexShader.replace('#include <begin_vertex>',
       '#include <begin_vertex>\n vMetal=position;');
     shader.fragmentShader='varying vec3 vMetal;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 R=reflect(-normalize(vViewPosition),normal);
       vec2 xy=vMetal.xy;
       float axis=${grain===2?'length(xy)':'xy.x+.025*xy.y'};
       // Filter subpixel hairlines at the current screen scale.
       float cell=axis*385.;
       float hair=(fract(sin(floor(cell)*41.73)*753.15)-.5)/(1.+.55*fwidth(cell));
       float rough=${grain===0?'.018':'.125'};
       float u=R.x+.31*R.y+.22*xy.x+.075*xy.y+.10*R.z+hair*rough*.21;
       float v=R.y+.18*xy.y-.16*xy.x;
       float left=1.-smoothstep(.024,.19+rough,abs(u+.71+.10*v));
       float strip=1.-smoothstep(.018,.072+rough,abs(u-.14));
       float right=1.-smoothstep(.05,.23+rough,abs(u-.79));
       float ceiling=1.-smoothstep(.04,.20+rough,abs(v-.54+.08*u));
       float floorGlow=1.-smoothstep(.02,.19+rough,abs(v+.73));
       vec3 studio=vec3(.024,.020,.019)+vec3(.13,.125,.12)*smoothstep(-.66,.52,v)
         +left*vec3(.98,.75,.57)+strip*vec3(.81,.78,.74)
         +right*vec3(.35,.44,.6)+ceiling*vec3(.67,.63,.62)+floorGlow*vec3(.34,.20,.12);
       // Mix the filtered room reflection with the local brushed highlights.
       // Dark flags break broad flat highlights on polished surfaces.
       float flag=${internal?'1.':'.52'}*(1.-smoothstep(.022,.19+rough,abs(u+.435-.2*v)));
       vec3 room=outgoingLight*(1.-.88*flag);
       studio*=1.-.62*flag;
       studio*=1.+rough*2.*hair;
       ${grain===6?`float fleck=fract(sin(dot(floor(xy*410.),vec2(4.31,9.73)))*7253.2);
       studio*=.26+.86*fleck;studio+=vec3(.26,.32,.4)*(.42+.82*fleck);room*=.45+.55*fleck;`:''}
       ${grain===3?`float groove=fract(xy.x*6.7+xy.y*2.2);
       studio*=.48+.61*groove+.21*exp(-groove*36.);`:''}
       ${grain===4?`vec2 tile=xy*16.;
       tile.x+=.5*floor(tile.y);
       vec2 local=fract(tile)-.5;
       float angle=atan(local.y,local.x);
       studio*=.132+.045*(1.-smoothstep(.24,.5,length(local)))*sin(angle*2.)+.011*cos(length(local)*41.);`:''}
       ${grain===5?`float distanceToHub=length(xy);
       studio*=.86+.12*cos(2.*atan(xy.y,xy.x))+.045*sin(420.*distanceToHub);
       studio+=vec3(.39,.45,.56)*(.82+.18*cos(4.*atan(xy.y,xy.x)));`:''}
       studio*=${tint?'vec3(1.56,.81,.273)':'vec3(1.)'};
       outgoingLight=room*${grain===4?'.055':grain===0?'.41':grain===3?'.26':'.31'}+studio*${grain===0?'.63':grain===3?'.63':'.43'};
       ${internal?'':`// Warm occlusion along the underside in the seated view.
       float clearance=smoothstep(-.38,.05,vMetal.z);
       outgoingLight+=vec3(.043,.041,.04)*clearance;
       outgoingLight*=mix(vec3(.29,.19,.13),vec3(1.),clearance);`}
       #include <opaque_fragment>`);
   };
 }
 finish(steel,1);finish(polish,0);finish(gold,2,1);
 const satin=mat(0xb5bdc6,.86,.29);
 finish(satin,2);
 const champagne=mat(0xcaa062,.91,.26);
 finish(champagne,5,1);
 const bearing=mat(0xd3cec6,.48,.29);
 const blued=mat(0x1d2b44,.73,.24);
 const garnet=mat(0x881237,.42,.13);
 const bridge=mat(0xb3b8bd,.81,.28),basePlate=mat(0x52565a,.7,.39);
 finish(bridge,3);finish(basePlate,4);
 function cut(shape,z,depth,lip,metal,p=parent){
   const geometry=new T.ExtrudeGeometry(shape,{depth:depth-2*lip,bevelThickness:lip,bevelSize:lip,
     bevelSegments:detailed?3:1,curveSegments:detailed?40:12});
   return mesh(geometry,metal,0,0,z+lip,p);
 }
 function annulus(r,inner,z,d,metal,x=0,y=0,p=parent){
   const shape=new T.Shape(),hole=new T.Path();
   shape.absarc(0,0,r,0,Math.PI*2,false);
   hole.absarc(0,0,inner,0,Math.PI*2,true);shape.holes.push(hole);
   const o=cut(shape,z,d,Math.min(d*.24,.006),metal,p);
   o.position.x=x;o.position.y=y;return o;
 }
 function facet(points,z,d,m,lip,p=parent){
   const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
   shape.closePath();return cut(shape,z,d,lip,m,p);
 }
 // Local soft occlusion patches move with the parts that receive them.
 // Depth testing masks the centre of each patch behind the raised object.
 let shadow;
 if(detailed&&typeof document!=="undefined"){
   const c=document.createElement('canvas');c.width=c.height=128;
   const k=c.getContext('2d'),gradient=k.createRadialGradient(64,64,0,64,64,64);
   for(const [at,v] of [[0,.94],[.56,.79],[.75,.43],[1,0]])gradient.addColorStop(at,'rgba(7,4,2,'+v+')');
   k.fillStyle=gradient;k.fillRect(0,0,128,128);
   shadow=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,toneMapped:false});
 }
 function contact(x,y,z,width,height,group){
   if(shadow)mesh(new T.PlaneGeometry(width,height),shadow,x,y,z,group);
 }
 const finishes={edge,satin,steel,polish,black,shadow};
 if(!sharedCase){
 // Successive turned shoulders make distinct bands of reflected light.
 annulus(.891,.813,-.158,.279,edge);
 annulus(.989,.852,.105,.024,satin);
 annulus(.976,.846,.128,.008,satin);
 rim([[.78,-.18],[.90,-.18],[.98,-.115],[1,-.065],[1,.055],[.985,.10],[.94,.133],[.84,.14]],steel);
 }
 // Six inward cuts on a raised, polished surround.
 parent=bezel;
 const outline=new T.Shape();
 for(let i=0;i<6;i++){
   const a=turn(i,6),r=.994;
   outline.absarc(0,0,r,a-.279,a+.279,false);
   for(const [angle,radius] of [[.258,.919],[.789,.919],[Math.PI/3-.279,r]]){
     if(angle===.789)outline.absarc(0,0,radius,a+.258,a+.789,false);
     else outline.lineTo(Math.cos(a+angle)*radius,Math.sin(a+angle)*radius);
   }
 }
 outline.closePath();
 const bore=new T.Path();bore.absarc(0,0,.836,0,2*Math.PI,true);outline.holes.push(bore);
 mesh(new T.ExtrudeGeometry(outline,{depth:.077,bevelSegments:3,bevelSize:.012,bevelThickness:.012,curveSegments:64}),polish,0,0,.128);
 rim([[.84,.118],[.855,.15],[.84,.214],[.808,.204],[.808,.13],[.84,.118]],steel);
 annulus(.842,.817,.195,.027,polish);
 parent=face;
 disk(.825,.032,ring,0,0,.154);
 if(typeof document!=="undefined"){
   const c=document.createElement('canvas');c.width=c.height=detailed?1536:512;
   const k=c.getContext('2d');k.scale(c.width/1024,c.height/1024);k.translate(512,512);
   const blue=k.createRadialGradient(0,0,0,0,0,512);
   blue.addColorStop(0,'#173d6b');blue.addColorStop(.87,'#0b2651');blue.addColorStop(1,'#06162e');
   k.fillStyle=blue;k.fillRect(-512,-512,1024,1024);
   function line(x,y,X,Y,color,w){
     k.beginPath();k.moveTo(x,y);k.lineTo(X,Y);k.strokeStyle=color;k.lineWidth=w;k.stroke();
   }
   function circle(x,y,r,color){
     k.beginPath();k.arc(x,y,r,0,Math.PI*2);k.fillStyle=color;k.fill();
   }
   for(let i=0;i<4300;i++){
     const a=turn(i,4300),v=.026+.024*Math.cos(4*a-.85)+.025*Math.sin(i*237);
     line(0,0,Math.sin(a)*519,Math.cos(a)*519,'rgba(175,217,255,'+v+')',1.2);
   }
   k.strokeStyle='#9aafc4';k.lineWidth=1.4;
   k.beginPath();k.arc(0,0,470,0,Math.PI*2);k.stroke();
   k.fillStyle='#f8f5e8';k.textAlign='center';k.font='21px Georgia';
   k.fillText('VACHERON CONSTANTIN',0,-161);
   k.font='16px Georgia';k.fillText('GENÈVE',0,-136);
   for(let i=0;i<4;i++){
     k.save();k.translate(0,-215);k.rotate(turn(i,4));
     k.beginPath();k.moveTo(0,0);k.lineTo(-13,-24);k.lineTo(0,-19);k.lineTo(13,-24);k.fill();k.restore();
   }
   // Sloped chapter ring and fine subdivisions.
   k.beginPath();k.arc(0,0,482,0,Math.PI*2);k.lineWidth=54;k.strokeStyle='#081934';k.stroke();
   for(let i=0;i<300;i++){
     k.save();k.rotate(turn(i,300));line(0,-507,0,i%5?-498:-483,'#eee9dd',i%5?1.05:2);
     if(i%25===0){k.font='18px Arial';k.fillStyle='#eee9dd';k.fillText(i?i/5:60,0,-461)}
     k.restore();
   }
   circle(0,289,190,'#354760');circle(0,289,186,'#071937');
   for(let i=1;i<=31;i++){
     k.save();k.translate(0,289);k.rotate(turn(i-1,31));
     k.fillStyle='#fff7e6';k.font='32px Georgia';
     if(i%2)k.fillText(i,0,-145);else circle(0,-155,3,'#fff7e6');
     k.restore();
   }
   for(let i=4;i<130;i+=3){k.beginPath();k.arc(0,289,i,0,2*Math.PI);k.strokeStyle='#162d50';k.lineWidth=1;k.stroke()}
   // The sector opens inward from the pivot at nine o'clock.
   k.save();k.translate(-289,0);
   for(const sign of [-1,1]){
     k.beginPath();k.arc(0,0,165,sign*.65,0,sign>0);
     k.arc(0,0,119,0,sign*.65,sign<0);k.closePath();
     k.fillStyle=sign<0?'#eeeade':'#737986';k.fill();
     k.save();k.rotate(sign*.324);k.translate(142,0);k.rotate(Math.PI/2);
     k.font='bold 28px Arial';k.fillStyle=sign<0?'#182138':'#fff7e6';k.fillText(sign<0?'AM':'PM',0,10);k.restore();
   }
   k.restore();
   const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
   const lacquer=mat(0xffffff,.1,.48,{map:texture});
   if(detailed){
     lacquer.onBeforeCompile=shader=>{
       shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
         vec2 radial=vMapUv-.5;
         float theta=atan(radial.y,radial.x)+normal.x*1.6-normal.y;
         float brush=.5+.5*cos(2.*theta+.18);
         float ray=pow(brush,5.)+.2*pow(1.-brush,4.);
         float mask=1.-smoothstep(.38,.64,max(diffuseColor.r,diffuseColor.g));
         outgoingLight=mix(outgoingLight,outgoingLight*vec3(.24,.32,.44)+
           vec3(.026,.064,.135)*ray*(1.-length(radial)),mask);
         #include <opaque_fragment>`);
     };
   }
   mesh(new T.CircleGeometry(.808,128),lacquer,0,0,.172);
 }
 yield;
 // Fine concentric guilloche around the chapter ring.
 for(let r of [.748,.795])rim([[r,.177],[r+.002,.179],[r+.003,.177]],edge);
 function markers(n,w,h,r,z,m,d,skip){let g=new T.BoxGeometry(w,h,d),o=new T.InstancedMesh(g,m,n),tmp=new T.Object3D(),j=0;for(let i=0;i<n;i++){if(skip&&skip(i))continue;let a=turn(i,n);tmp.position.set(Math.sin(a)*r,Math.cos(a)*r,z);tmp.rotation.z=-a;tmp.updateMatrix();o.setMatrixAt(j++,tmp.matrix)}o.count=j;parent.add(o)}
 markers(60,.007,.048,.687,.18,ink,.003,i=>i%5===0);
 for(let i=0;i<12;i++){
   if(i===6)continue;
   const baton=new T.Group();baton.name='Index '+(i||12);face.add(baton);baton.rotation.z=-turn(i,12);
   const h=(i===5||i===7)?.584:i===9?.581:i%3===0?.472:.512,w=i%3===0?.038:.024;
   contact(.006,(h+.716)/2-.009,.174,w*3.5,(.716-h)*1.55,baton);
   facet([[-w*.67,h],[w*.67,h],[w,.716],[-w,.716]],.176,.016,polish,.003,baton);
   facet([[-w*.5,h+.013],[w*.5,h+.013],[w*.67,.705],[-w*.67,.705]],.195,.004,lume,.0005,baton);
 }
 parent=hands;
 function hand(a,len,w,tail,z,m,inlay){let p=new T.Group();parent.add(p);p.rotation.z=-a;poly([[-w*.37,-tail],[-w*.51,.10],[-w/2,len*.78],[0,len],[w/2,len*.78],[w*.51,.1],[w*.37,-tail]],.012,m,z,p);if(inlay)poly([[-w*.22,.13],[-w*.19,len*.73],[0,len*.89],[w*.19,len*.73],[w*.22,.13]],.002,lume,z+.013,p);return p}
 const dateNeedle=hand(0,.228,.022,.018,.186,polish,false);dateNeedle.position.y=-.456;
 disk(.023,.016,gold,0,-.456,.198,24);
 const day=hand(0,.186,.023,.025,.185,polish,false);day.position.x=-.456;
 disk(.019,.02,polish,-.456,0,.2,24);
 poly([[-.024,.136],[0,.199],[.024,.136]],.005,lume,.199,day);
 day.name="UTC AM PM";root.userData.dayIndicator=day;
 const red=mat(0xf14526,.14,.29);
 const home=hand(0,.48,.026,.04,.204,polish,false);
 poly([[-.054,.432],[0,.574],[.054,.432]],.008,red,.204,home);
 poly([[-.024,.45],[0,.526],[.024,.45]],.004,lume,.214,home);
 const hour=hand(0,.45,.071,.075,.222,polish,true);
 const minute=hand(0,.675,.05,.085,.239,polish,true);
 // A polished needle can turn almost black against the dial. Keep a fine
 // silver highlight and compensate for subpixel coverage in the desk view.
 const needle=mat(0xe5ebf2,.52,.25,{emissive:0x989d9f,emissiveIntensity:.62});
 const seconds=hand(0,.727,.016,.164,.257,needle,false);
 seconds.name='Sweep seconds';
 root.userData.seconds=seconds;
 disk(.047,.021,polish,0,0,.269,36);disk(.022,.01,edge,0,0,.284,32);
 function tick(d){
   const sec=d.getSeconds()+d.getMilliseconds()/1000;
   const min=d.getMinutes()+sec/60;
   hour.rotation.z=-turn(d.getHours()+min/60,12);
   minute.rotation.z=-turn(min);seconds.rotation.z=-turn(sec);
   home.rotation.z=-turn(d.getUTCHours()+d.getUTCMinutes()/60,12);
   dateNeedle.rotation.z=-turn(d.getDate()-1,31);
   day.rotation.z=-Math.PI/2+(d.getUTCHours()<12?.324:-.324);
 }
 tick(new Date());
 parent=crystal;
 const glass=new T.MeshPhysicalMaterial({color:0xb5d4ff,metalness:.02,roughness:.1,transparent:true,opacity:.052,depthWrite:false,clearcoat:1});
 rim([[.001,.307],[.44,.301],[.72,.279],[.823,.239],[.845,.216]].reverse(),glass);glass.side=T.DoubleSide;
 if(detailed){
   // Fresnel edge and a soft reflection of the warm strip across the crystal.
   glass.onBeforeCompile=shader=>{
     shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 viewDir=normalize(vViewPosition);
       vec3 reflected=reflect(-viewDir,normal);
       float glint=1.-smoothstep(.004,.027,abs(reflected.x+.32*reflected.y+.79));
       float grazing=pow(1.-abs(dot(viewDir,normal)),3.);
       outgoingLight+=vec3(1.,.58,.27)*glint+.31*grazing;
       diffuseColor.a+=.135*glint+.21*grazing;
       #include <opaque_fragment>`);
   };
 }
 if(detailed){
   const edgeGlass=mat(0xc7e4ff,.57,.18,{transparent:true,opacity:.62});
   mesh(new T.TorusGeometry(.825,.009,8,128),edgeGlass,0,0,.233);
 }
 parent=body;
 if(sharedCase){
   root.userData.linkEnds=sharedCase.ends.map(point=>point.clone());
   for(const [geometry,key] of sharedCase.batches)mesh(geometry,finishes[key]);
 }else{
 root.userData.linkEnds=[];
 yield;
 // Curve the links around the fitted cushion, with the same pose in inspection.
 // Keep adjacent hinge centres one pitch apart in both desk and inspection views.
 const angles=[.44,.77,1.12,1.47,1.82,2.17],pitch=.235;
 for(const side of [-1,1]){
   const half=new T.Group();body.add(half);
   if(side<0)half.rotation.z=Math.PI;
   // Integral trapezoidal apron with swept flanks and a stepped end link.
   const apron=[[-.935,.31],[-.712,.876],[-.605,1.044],[.605,1.044],[.712,.876],[.935,.31],
     [.808,.31],[.693,.51],[.492,.708],[.24,.828],[0,.859],[-.24,.828],[-.492,.708],[-.693,.51],[-.808,.31]];
   facet(apron,-.139,.236,steel,.014,half);
   for(const sign of [-1,1]){
     const flank=[[.945,.305],[.72,.878],[.609,1.046],[.569,1.046],[.674,.859],[.918,.305]];
     facet(flank.map(([x,y])=>[sign*x,y]),.074,.025,polish,.004,half);
   }
   let y=1.152,z=-.043;
   for(let j=0;j<6;j++){
 yield;
     const a=angles[j],w=.599-.112*Math.min(1,j/5);
     const link=new T.Group();half.add(link);
     link.position.set(0,y,z);link.rotation.x=-a;
     for(const x of [-w*.78,0,w*.78]){
       const point=new T.Vector3(x,x===0?.18:.09,-.06).applyQuaternion(link.quaternion).add(link.position);
       root.userData.linkEnds.push(point.applyQuaternion(half.quaternion));
     }
     const neck=w*.292;
     // Recessed underside plates carry the satin finish through to the back.
     if(detailed){
       bevel(w*1.93,.178,.016,.006,steel,0,0,-.092,link);
       bevel(neck*1.83,.205,.012,.005,satin,0,.066,-.103,link);
     }
     // The narrow centre tongue slides between the two wings of the next link.
     const outline=[[-w,-.098],[-neck,-.098],[-neck,-.036],[neck,-.036],[neck,-.098],
       [w,-.098],[w-.016,.094],[neck+.015,.104],[neck-.006,.181],[-neck+.006,.181],[-neck-.015,.104],[-w+.016,.094]];
     facet(outline,-.082,.138,edge,.009,link);
     for(const sign of [-1,1]){
       const points=[[neck+.007,-.097],[w-.006,-.097],[w-.018,.091],[neck+.009,.106]];
       facet(points.map(([x,y])=>[sign*x,y]),-.044,.111,steel,.008,link);
       facet([[sign*(neck+.01),.096],[sign*(neck-.075),.025],[sign*(neck+.01),.017]],.061,.007,polish,.001,link);
       if(detailed){
         const rail=bevel(.018,.179,.032,.004,polish,sign*(w-.008),-.003,.044,link);
         rail.rotation.y=sign*.52;
         const pin=new T.Group();pin.position.set(sign*(w+.009),.018,-.019);
         pin.rotation.y=sign*Math.PI/2;link.add(pin);
         disk(.03,.006,black,0,0,0,24,pin);disk(.022,.007,satin,0,0,.003,24,pin);
         box(.033,.004,.003,edge,0,0,.008,pin).rotation.z=.45;
       }
     }
     for(const sign of [-1,1]){
       contact(sign*w*.66,-.1,.069,w*1.02,.064,link);
       contact(sign*neck,.004,.07,.052,.246,link);
     }
     contact(0,-.033,.074,neck*2.55,.054,link);
     const tongue=[[-neck+.009,-.028],[neck-.009,-.028],[neck-.009,.018],[neck-.071,.018],
       [neck-.009,.111],[neck-.009,.18],[-neck+.009,.18],[-neck+.009,.111],[-neck+.071,.018],[-neck+.009,.018]];
     facet(tongue,.039,.033,steel,.005,link);
     if(j===0)bevel(neck*1.9,.084,.04,.005,steel,0,-.073,.048,link);
     // Recessed hinge visible through the gap between link faces.
     bevel(1.86*w,.086,.054,.012,black,0,.112,-.007,link);
     const hinge=(a+(angles[j+1]??0))*.5;
     y+=pitch*Math.cos(hinge);z-=pitch*Math.sin(hinge);
   }
 }
 let pusher=new T.Group();body.add(pusher);pusher.rotation.z=-.52;
 const stem=new T.Group();pusher.add(stem);stem.rotation.y=Math.PI/2;stem.position.x=.955;
 disk(.082,.15,steel,0,0,.042,48,stem);disk(.099,.06,polish,0,0,.132,48,stem);
 // Signed-free fluted crown with separate packed ridges around its circumference.
 let crown=new T.Group();body.add(crown);crown.position.set(.987,0,-.006);crown.rotation.y=Math.PI/2;
 disk(.095,.14,edge,0,0,.025,48,crown);disk(.123,.127,steel,0,0,.097,48,crown);disk(.110,.018,polish,0,0,.161,48,crown);
 for(let i=0;i<4;i++){
   const cross=facet([[0,0],[-.033,.064],[0,.048],[.033,.064]],.171,.004,edge,.001,crown);
   cross.rotation.z=turn(i,4);
 }
 for(let i=0;i<28;i++){let a=turn(i,28);let b=box(.012,.016,.094,edge,.121*Math.sin(a),.121*Math.cos(a),.1,crown);b.rotation.z=-a}
 yield;
 }
 // Exhibition back: recessed movement, striped bridges, train wheels and a semicircle rotor.
 parent=movement;
 const wheels=[];
 // A schematic wheel train under the dial, with pierced wheels and jewel bearings.
 if(internal){
   disk(.795,.016,basePlate,0,0,-.111);
   annulus(.78,.738,-.103,.043,polish);
   annulus(.733,.72,-.104,.039,gold);
   for(const [x,y,r,teeth] of [[-.32,.24,.288,48],[.196,.236,.216,36],
     [.378,-.09,.146,24],[-.07,-.19,.194,32],[-.405,-.247,.132,22],
     [.199,-.435,.16,26]]){
     const wheel=new T.Group();
     const depth=-.071+wheels.length*.006;
     wheel.position.set(x,y,depth);
     annulus(r*.85,r*.78,-.105,.012,edge,x,y);
     disk(r*.75,.01,basePlate,x,y,-.101,48);
     contact(x+.012,y-.014,-.091,r*2.55,r*2.55,movement);
     wheels.push({wheel,teeth});
     const metal=r>.2?gold:polish;
     const hoop=new T.TorusGeometry(r*.89,.010,8,64);
     mesh(hoop,metal,0,0,0,wheel);
     for(let i=0;i<teeth;i++){
       const a=turn(i,teeth);
       box(.014,r*.15,.019,metal,Math.sin(a)*r*.954,Math.cos(a)*r*.954,0,wheel).rotation.z=-a;
     }
     for(let i=0;i<6;i++){
       const a=turn(i,6);
       box(.018,r*.89,.015,metal,Math.sin(a)*r*.44,Math.cos(a)*r*.44,0,wheel).rotation.z=-a;
     }
     disk(.051,.027,gold,0,0,.006,32,wheel);
     disk(.032,.021,edge,0,0,.019,24,wheel);
     disk(.017,.018,garnet,0,0,.032,24,wheel);
     disk(.007,.01,polish,0,0,.039,16,wheel);
     mesh(new T.TorusGeometry(.037,.003,6,32),polish,0,0,.022,wheel);
     for(let i=0;i<12;i++){
       const a=turn(i,12);
       box(.006,.012,.011,champagne,Math.sin(a)*.049,Math.cos(a)*.049,.015,wheel).rotation.z=-a;
     }
   }
   for(let i=0;i<12;i++){
     const a=turn(i,12),x=.692*Math.sin(a),y=.692*Math.cos(a);
     disk(.041,.041,steel,x,y,-.081,24);
     box(.054,.008,.006,black,x,y,-.059).rotation.z=-a;
   }
   for(let i=0;i<12;i++){
     const a=turn(i+.5,12),x=.759*Math.sin(a),y=.759*Math.cos(a);
     disk(.018,.004,edge,x,y,-.058,24);
     disk(.012,.005,polish,x,y,-.055,20);
     box(.02,.004,.002,black,x,y,-.052).rotation.z=a;
   }
   mesh(new T.TorusGeometry(.785,.006,8,96),polish,0,0,-.077);
 }
 disk(.81,.065,steel,0,0,-.153);parent=back;
 yield;
 const backRing=new T.Shape();
 backRing.absarc(0,0,.895,0,2*Math.PI,false);
 const hole=new T.Path();hole.absarc(0,0,.649,0,2*Math.PI,true);
 backRing.holes.push(hole);
 mesh(new T.ExtrudeGeometry(backRing,{depth:.038,bevelSize:.012,bevelThickness:.012,bevelSegments:2,curveSegments:56}),steel,0,0,-.36);
 annulus(.909,.81,-.326,.157,satin);
 annulus(.678,.647,-.379,.028,polish);
 parent=movement;
 if(internal){
   disk(.791,.009,basePlate,0,0,-.191);
   annulus(.796,.734,-.221,.032,satin);
   annulus(.734,.722,-.212,.014,polish);
   for(let i=0;i<12;i++){
     const a=turn(i,12);
     const x=.765*Math.cos(a),y=.765*Math.sin(a);
     disk(.024,.006,blued,x,y,-.224,32);box(.038,.006,.002,polish,x,y,-.228).rotation.z=a;
   }
 }
 for(let [x,y,r] of [[-.31,.22,.18],[.03,.25,.137],[.29,.09,.164],[-.17,-.12,.204],[.14,-.25,.134],[-.41,-.19,.09]]){
 if(internal){
 yield;
   const wheel=new T.Group();wheel.position.set(x,y,-.207);
   const teeth=Math.round(r*180);
   wheels.push({wheel,teeth});
   annulus(r*.939,r*.804,-.006,.012,champagne,0,0,wheel);
   for(let j=0;j<teeth;j++){
     const a=turn(j,teeth);
     box(.012,.02,.011,gold,Math.sin(a)*r*.98,Math.cos(a)*r*.98,0,wheel).rotation.z=-a;
   }
   for(let j=0;j<5;j++){
     const a=turn(j,5);
     box(.013,r*.88,.01,champagne,Math.sin(a)*r*.44,Math.cos(a)*r*.44,0,wheel).rotation.z=-a;
   }
   disk(.035,.017,polish,0,0,-.008,32,wheel);
   disk(.023,.013,blued,0,0,-.021,32,wheel);
   disk(.012,.009,garnet,0,0,-.03,20,wheel);
   continue;
 }
 disk(r,.018,gold,x,y,-.207,48);disk(r*.71,.006,edge,x,y,-.218,40);let p=new T.Group();p.position.set(x,y,0);parent.add(p);
 for(let i=0;i<5;i++){let a=turn(i,5);box(.018,r*.74,.012,gold,Math.sin(a)*r*.36,Math.cos(a)*r*.36,-.224,p).rotation.z=-a}
 disk(r*.19,.016,polish,x,y,-.225,28);disk(r*.063,.008,ruby,x,y,-.237,16)}
 yield;
 // Scalloped bridges with bevelled borders, jewel settings, screws and
 // a separate balance. Decorative geometry, not a functional escapement.
 const balance=new T.Group();
 if(internal){
   parent=movement;
   function setting(x,y,z,dir,jewel){
     const seat=new T.Group();parent.add(seat);seat.position.set(x,y,z);
     if(dir<0)seat.rotation.y=Math.PI;
     contact(.004,-.005,.003,.142,.142,seat);
     disk(.048,.008,black,0,0,0,28,seat);
     disk(.042,.011,jewel?gold:polish,0,0,.007,28,seat);
     if(jewel){
       disk(.030,.012,edge,0,0,.011,32,seat);
       const stone=mesh(new T.SphereGeometry(.026,24,12),garnet,0,0,.016,seat);
       stone.scale.z=.36;
       mesh(new T.TorusGeometry(.034,.0025,6,32),polish,0,0,.013,seat);
       disk(.007,.007,polish,0,0,.023,20,seat);
     }else{
       disk(.034,.009,blued,0,0,.011,32,seat);
       box(.059,.006,.003,black,0,0,.016,seat).rotation.z=1+x*4;
       box(.052,.0018,.003,polish,0,.002,.017,seat).rotation.z=1+x*4;
     }
   }
   function finishedBridge(shape,z,dir){
     cut(shape,z,.034,.007,polish);
     cut(shape,dir>0?z+.031:z-.004,.007,.0015,bridge);
     cut(shape,dir>0?z-.008:z+.032,.01,.008,black);
   }
   // Rear view, looking from -Z. The train is visible in the cutaways.
   const cap=new T.Shape();
   cap.absarc(0,0,.712,.62,2.56,false);
   cap.lineTo(-.445,.325);
   cap.bezierCurveTo(-.219,.361,-.222,.122,-.057,.11);
   cap.lineTo(.215,.104);cap.bezierCurveTo(.31,.108,.355,.269,.479,.284);
   cap.closePath();finishedBridge(cap,-.25,-1);
   const train=new T.Shape();
   train.absarc(0,0,.709,2.613,3.607,false);
   train.bezierCurveTo(-.45,-.055,-.396,-.247,-.219,-.117);
   train.lineTo(-.046,.038);train.lineTo(-.331,.185);
   train.bezierCurveTo(-.448,.217,-.457,.277,-.478,.294);train.closePath();
   finishedBridge(train,-.247,-1);
   const lower=new T.Shape();
   lower.absarc(0,0,.711,3.68,5.52,false);
   lower.bezierCurveTo(.293,-.325,.358,-.101,.107,-.091);
   lower.bezierCurveTo(-.161,-.15,-.356,-.199,-.51,-.292);lower.closePath();
   finishedBridge(lower,-.246,-1);
   const wing=new T.Shape();
   wing.absarc(0,0,.71,-.69,.554,false);
   wing.lineTo(.52,.28);wing.bezierCurveTo(.397,.247,.301,.029,.214,.021);
   wing.lineTo(.334,-.098);wing.lineTo(.55,-.119);wing.closePath();
   finishedBridge(wing,-.25,-1);
   for(const [x,y,j] of [[-.386,.477,0],[.002,.646,0],[.385,.47,0],[.131,.23,1],
      [-.083,.24,1],[-.387,.093,0],[-.55,-.071,1],[.574,.234,0],
      [.372,.107,1],[.566,-.285,0],[.047,-.54,0],[-.423,-.434,0],[-.215,-.312,1],[.121,-.246,1]]){
     yield;
     setting(x,y,-.254,-1,j);
   }
   if(typeof document!=="undefined"){
     const c=document.createElement('canvas');c.width=c.height=1024;
     const k=c.getContext('2d');k.translate(512,512);k.textAlign='center';
     k.fillStyle='#be9056';k.font='bold 34px Georgia';
     [...'VACHERON CONSTANTIN'].forEach((letter,i)=>{
       k.save();k.rotate((i-9)*.071);k.fillText(letter,0,-306);k.restore();
     });
     k.font='28px Georgia';k.fillText('GENÈVE',0,-262);
     k.font='bold 50px Georgia';k.fillText('✠',0,-356);
     const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
     mesh(new T.PlaneGeometry(1.44,1.44),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),0,0,-.256).rotation.y=Math.PI;
   }
   {
     const dir=1;
     const z=-.037;
     const plate=new T.Shape();
     plate.moveTo(-.695,-.22);
     plate.bezierCurveTo(-.69,-.45,-.43,-.73,-.12,-.717);
     plate.lineTo(.36,-.616);
     plate.bezierCurveTo(.46,-.54,.34,-.345,.055,-.39);
     plate.bezierCurveTo(-.28,-.44,-.29,-.035,-.44,-.08);
     plate.closePath();
     finishedBridge(plate,z,dir);
     const arch=new T.Shape();
     arch.moveTo(-.52,.45);arch.quadraticCurveTo(-.06,1.014,.55,.466);
     arch.lineTo(.467,.346);arch.bezierCurveTo(.14,.545,.01,.235,-.075,.201);
     arch.lineTo(-.152,.254);arch.quadraticCurveTo(-.18,.57,-.52,.45);
     finishedBridge(arch,z,dir);
     const top=dir>0?z+.036:z;
     // Arced bridge around the escapement, clear of the balance rim.
     const guard=new T.Shape();
     guard.absarc(.422,-.08,.298,-1.43,1.01,false);
     guard.absarc(.422,-.08,.229,1.01,-1.43,true);guard.closePath();
     cut(guard,z,.034,.005,satin);
     setting(.687,-.08,top,dir,false);
     // Tapered balance cock with a countersunk bearing and regulator index.
     const cock=new T.Shape();
     cock.moveTo(.665,-.152);cock.lineTo(.422,-.122);
     cock.bezierCurveTo(.35,-.115,.35,-.038,.422,-.034);
     cock.lineTo(.653,-.012);cock.closePath();
     const level=.043;
     cut(cock,level,.012,.002,polish);
     cut(cock,level+(dir>0?.011:-.002),.004,.0006,satin);
     setting(.422,-.08,level+.014,dir,true);
     setting(.613,-.08,level+.014,dir,false);
     for(let j=-4;j<=4;j++){
       const a=j*.104;
       box(j%2?.014:.024,.003,.003,edge,.422+.117*Math.cos(a),-.08+.117*Math.sin(a),level+.017).rotation.z=a;
     }
     for(const [x,y,j] of [[-.48,-.278,1],[-.27,-.54,0],[.19,-.51,1],[-.04,.564,0],[.388,.498,1],[-.09,.32,1]]){
       setting(x,y,top,dir,j);
     }
   }
   yield;
   // Shock setting and adjustment weights on the balance rim.
   for(let i=0;i<12;i++){
     const a=turn(i,12);
     disk(.012,.016,polish,.187*Math.cos(a),.187*Math.sin(a),.005,16,balance);
   }
   mesh(new T.TorusGeometry(.042,.006,6,32),champagne,0,0,.025,balance);
   disk(.014,.007,polish,0,0,.036,20,balance);
   // Recessed winding and reduction wheels sit above the train.
   function windingWheel(x,y,r,n,z,metal){
     const wheel=new T.Group();wheel.position.set(x,y,z);
     wheels.push({wheel,teeth:n});
     contact(x,y,z-.021,r*2.8,r*2.8,movement);
     disk(r*.91,.018,metal,0,0,0,64,wheel);
     for(let i=0;i<n;i++){
       const a=turn(i,n);
       box(.012,r*.15,.016,metal,r*.945*Math.sin(a),r*.945*Math.cos(a),0,wheel).rotation.z=-a+.16;
     }
     for(const f of [.79,.68,.39])mesh(new T.TorusGeometry(r*f,.002,5,48),edge,0,0,.01,wheel);
     for(let i=0;i<6;i++){
       const a=turn(i,6);
       disk(r*.082,.003,black,r*.535*Math.sin(a),r*.535*Math.cos(a),.01,16,wheel);
     }
     disk(r*.292,.011,polish,0,0,.016,36,wheel);
     disk(r*.219,.008,blued,0,0,.023,28,wheel);
     box(r*.34,.005,.003,polish,0,0,.028,wheel).rotation.z=.6;
   }
   yield;
   windingWheel(-.473,-.012,.166,39,.009,satin);
   windingWheel(-.214,-.041,.098,23,.007,champagne);
   yield;
   // Click spring with a hooked end against the ratchet teeth.
   const spring=new T.Shape();
   spring.moveTo(-.635,.232);spring.bezierCurveTo(-.712,.093,-.72,-.063,-.603,-.168);
   spring.lineTo(-.55,-.15);spring.lineTo(-.597,-.121);
   spring.quadraticCurveTo(-.728,-.009,-.602,.199);spring.closePath();
   cut(spring,.014,.016,.002,polish);
   setting(-.614,.19,.032,1,false);
   const finger=new T.Shape();
   finger.moveTo(.035,.53);finger.lineTo(.13,.475);
   finger.quadraticCurveTo(.158,.356,.236,.266);
   finger.bezierCurveTo(.29,.189,.151,.151,.136,.236);
   finger.quadraticCurveTo(.118,.347,.035,.402);finger.closePath();
   finishedBridge(finger,.003,1);
   setting(.196,.236,.04,1,true);
   setting(.099,.445,.04,1,false);
   // Hairspring regulator and curb pins, clear of the balance's moving spokes.
   for(const a of [1.32,1.52,1.72]){
     const x=.422+.18*Math.cos(a),y=-.08+.18*Math.sin(a);
     disk(.013,.027,champagne,x,y,.028,16);
     disk(.007,.006,blued,x,y,.044,12);
   }
   balance.position.set(.422,-.08,-.008);
   mesh(new T.TorusGeometry(.205,.014,8,64),gold,0,0,0,balance);
   for(let i=0;i<4;i++){
     const a=turn(i,4);
     box(.017,.2,.012,polish,Math.sin(a)*.1,Math.cos(a)*.1,0,balance).rotation.z=-a;
   }
   const coil=[];
   for(let i=0;i<300;i++){
     const a=i*.14,r=.014+.00048*i;
     coil.push(new T.Vector3(Math.cos(a)*r,Math.sin(a)*r,.013));
   }
   mesh(new T.TubeGeometry(new T.CatmullRomCurve3(coil),300,.003,4,false),blued,0,0,0,balance);
   disk(.036,.026,ruby,0,0,.02,24,balance);
 }
 yield;
 parent=weight;
 // Wind-rose rotor. Front and reverse relief share a solid semicircular mass.
 const fan=new T.Shape();
 fan.absarc(0,0,.637,Math.PI,2*Math.PI,false);fan.closePath();
 cut(fan,-.322,.034,.005,champagne);
 disk(.257,.041,champagne,0,0,-.305);
 if(internal){
   const frost=mat(0xb98742,.79,.44);
   finish(frost,6,1);
   for(const dir of [1,-1]){
 yield;
     const surface=dir>0?-.284:-.326;
     const side=new T.Group();weight.add(side);
     side.position.z=surface;if(dir<0)side.rotation.y=Math.PI;
     for(let i=0;i<8;i++){
       const recess=new T.Shape();
       const start=Math.PI+i*Math.PI/8+.012,end=start+Math.PI/8-.024;
       recess.absarc(0,0,.428,start,end,false);
       recess.absarc(0,0,.248,end,start,true);recess.closePath();
       cut(recess,-.006,.008,.0009,frost,side);
     }
     for(const r of [.253,.429,.619]){
       mesh(new T.TorusGeometry(r,.003,6,96,Math.PI),gold,0,0,.002,side).rotation.z=Math.PI;
     }
     for(let i=0;i<16;i++){
       const len=i%2?.246:i<4||i>12?.25:i%4?.343:.439;
       const width=i%2?.01:.036;
       const base=i%2?.199:.159;
       for(const sign of [-1,1]){
         const ray=facet([[0,base],[width*sign,base+.008],[0,len]],.002,.006,
           sign>0?gold:champagne,.0008,side);
         // Pitch the two facets in opposite directions to catch the strip lights.
         const vertices=ray.geometry.attributes.position;
         for(let j=0;j<vertices.count;j++){
           vertices.setZ(j,vertices.getZ(j)+.009*(1-Math.min(1,Math.abs(vertices.getX(j))/width)));
         }
         ray.geometry.computeVertexNormals();
         ray.rotation.z=turn(i,16);
       }
     }
     disk(.164,.009,gold,0,0,.005,64,side);
     disk(.132,.012,edge,0,0,.009,64,side);
     disk(.112,.013,bridge,0,0,.012,64,side);
     mesh(new T.TorusGeometry(.122,.004,6,64),polish,0,0,.014,side);
     disk(.024,.009,garnet,0,0,.019,32,side);
     for(let j=0;j<3;j++){
       const a=turn(j,3),x=.067*Math.sin(a),y=.067*Math.cos(a);
       disk(.026,.006,edge,x,y,.02,24,side);
       disk(.022,.006,polish,x,y,.023,24,side);
       box(.04,.005,.003,black,x,y,.027,side).rotation.z=a+.6;
     }
     if(typeof document!=="undefined"){
       const c=document.createElement('canvas');c.width=c.height=1024;
       const k=c.getContext('2d');k.translate(512,512);
       const inscription='VACHERON ✠ CONSTANTIN';
       k.textAlign='center';k.font='41px Georgia, serif';
       for(let i=0;i<inscription.length;i++){
         k.save();k.rotate((10-i)*.083);
         k.fillStyle='#794318';k.fillText(inscription[i],1,429);
         k.fillStyle='#ffe2a5';k.fillText(inscription[i],0,426);k.restore();
       }
       const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
       mesh(new T.PlaneGeometry(1.3,1.3),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),0,0,.004,side);
     }
   }
 }
 parent=back;
 if(internal){
   annulus(.885,.655,-.361,.018,satin);
   for(let i=0;i<6;i++){
     const a=turn(i,6),x=.858*Math.sin(a),y=.858*Math.cos(a);
     disk(.042,.01,black,x,y,-.165,32);
     disk(.033,.011,polish,x,y,-.158,32);
     box(.051,.007,.003,blued,x,y,-.151).rotation.z=a+.4;
   }
 }
 else disk(.876,.192,edge,0,0,-.274); // Closed underside on the desk model.
 disk(.66,.006,glass,0,0,-.374);
 for(let i=0;i<6;i++){let a=turn(i,6),x=.768*Math.sin(a),y=.768*Math.cos(a);bevel(.084,.062,.012,.011,edge,x,y,-.374).rotation.z=-a}
 if(internal&&typeof document!=="undefined"){
   // Reference markings only. No invented serial or individual case number.
   const c=document.createElement('canvas');c.width=c.height=1536;
   const k=c.getContext('2d');k.translate(768,768);
   function legend(label,angle,size){
     k.font='bold '+size+'px Arial';k.textAlign='center';k.textBaseline='middle';
     for(let i=0;i<label.length;i++){
       k.save();k.rotate(angle+(i-(label.length-1)*.5)*size*.00104);
       k.fillStyle='#fff4de';k.fillText(label[i],1,-636);
       k.fillStyle='#383433';k.fillText(label[i],0,-638);k.restore();
     }
   }
   legend('VACHERON',-.50,36);legend('CONSTANTIN',.50,36);
   legend('STAINLESS STEEL',1.57,30);legend('ANTIMAGNETIC',-1.57,29);
   legend('7920V',-2.62,36);legend('OVERSEAS',2.62,34);
   const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
   mesh(new T.PlaneGeometry(1.85,1.85),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),0,0,-.377).rotation.y=Math.PI;
 }
 yield;
 // Static parts share a handful of finish batches: keep hundreds of small
 // watch components out of the per-frame draw-call budget on mobile.
 root.updateMatrixWorld(true);
 for(const {group} of [...layers,{group:balance},...wheels.map(({wheel})=>({group:wheel}))]){
 yield;
 if(group===hands||(group===body&&sharedCase))continue;
 group.updateMatrixWorld(true);
 const inverse=group.matrixWorld.clone().invert();
 // Preserve the source indices and exact triangle order. Reuse vertices
 // only within their original mesh so UV seams and split normals survive.
 const batches=new Map();
 group.traverse(obj=>{
   if(!obj.isMesh||obj.isInstancedMesh)return;
   if(!batches.has(obj.material))batches.set(obj.material,[]);
   batches.get(obj.material).push(obj);
 });
 for(const [material,parts] of batches){
   let vertices=0,count=0;
   for(const {geometry:g} of parts){
     vertices+=g.attributes.position.count;
     count+=g.index?.count??g.attributes.position.count;
   }
   const merged=new T.BufferGeometry();
   for(const [key,size] of [['position',3],['normal',3],['uv',2]]){
     merged.setAttribute(key,new T.BufferAttribute(new Float32Array(vertices*size),size));
   }
   const indices=count===vertices&&parts.every(o=>!o.geometry.index)?null:
     (vertices<65536?new Uint16Array(count):new Uint32Array(count));
   let offset=0,cursor=0;
   for(const src of parts){
     // These temporary meshes own their geometry and are consumed below.
     const g=src.geometry.applyMatrix4(src.matrixWorld).applyMatrix4(inverse);
     for(const key of ['position','normal','uv']){
       const attr=g.attributes[key];
       merged.attributes[key].array.set(attr.array,offset*attr.itemSize);
     }
     if(indices){
       const n=g.index?.count??g.attributes.position.count;
       for(let i=0;i<n;i++)indices[cursor++]=offset+(g.index?g.index.array[i]:i);
     }
     offset+=g.attributes.position.count;
     src.removeFromParent();src.geometry.dispose();
   }
   if(indices)merged.setIndex(new T.BufferAttribute(indices,1));
   merged.computeBoundingSphere();
   mesh(merged,material,0,0,0,group);
   yield;
 }
 }
 if(internal){
   movement.add(balance);
   for(const {wheel} of wheels)movement.add(wheel);
 }
 if(detailed&&!internal){
   const batches=body.children.filter(o=>o.isMesh).map(o=>[
     o.geometry,Object.keys(finishes).find(key=>finishes[key]===o.material)
   ]);
   if(batches.every(([,key])=>key))cases.set(root,{ends:root.userData.linkEnds,batches});
 }
 root.userData.wind=seconds=>{
   balance.rotation.z=.86*Math.sin(seconds*2*Math.PI*4);
   wheels.forEach(({wheel,teeth},i)=>{
     wheel.rotation.z=(i%2?-1:1)*seconds*4/teeth;
   });
 };
 // Outside-in release. Each gap opens independently so neighbouring
 // pieces stay in mechanical order during reversal and direct scrubbing.
 const smooth=(t,a,b)=>{
   const u=Math.min(1,Math.max(0,(t-a)/(b-a)));
   return u*u*(3-2*u);
 };
 const paths=[[face,hands,bezel,crystal],[movement,weight,back]];
 const travel=new Map(layers.map(({group,travel})=>[group,travel]));
 root.userData.explode=t=>{
   body.position.z=0; // Clear temporary inspection offsets on the stationary case.
   for(const chain of paths){
     let offset=0,previous=0;
     chain.forEach((group,i)=>{
       const step=chain.length-1-i, start=.105*step+(chain.length===3?.07:0);
       offset+=(travel.get(group)-previous)*smooth(t,start,start+.685);
       group.position.z=offset;
       previous=travel.get(group);
     });
   }
 };
 root.userData.balance=balance;
 root.userData.parts=[crystal,bezel,hands,face,body,movement,weight,back];
 root.userData.tick=tick;
 root.userData.rotor=weight;
 return root;
}
