import {alpineRange} from './terrain.js?v=alps1';
import {fireworks} from './fireworks.js?v=bloom1';
import {riverside} from './riverside.js?v=alps1';
import {harbour} from './harbour.js?v=inlet1';
// A location owns its meshes and animation. Sky, weather and camera belong to the room.
export function landscape(T,id,{p,px,referenceCamera,frame,mood,mobile,mass,wet,lit,foliage,enamel,trim}){
 const group=new T.Group(),batches=new Map(),obj=new T.Object3D(),colour=new T.Color();
 const river=id==='river',port=id==='harbour',alpine=id==='mountain';
 group.name=id;
 const pi=Math.PI, tau=2*pi,clock={value:0};
 let seed=8172;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const box=new T.BoxGeometry(),ball=new T.SphereGeometry(.5,16,10);
 const cyl=new T.CylinderGeometry(.5,.5,1,20),cone=new T.ConeGeometry(.5,1,9);
 const roof=new T.CylinderGeometry(.28,.5,1,4).rotateY(pi/4),spire=new T.ConeGeometry(.5,1,4);
 // Share the neighbourhood's weathered materials, reflection probe and glass.
 // Only the active scenery owns its geometry. The material library stays alive.
 const glass=lit;
 const shared=new Set([mass,wet,lit,foliage,enamel,trim]),windows=[];
 const glow=new T.MeshBasicMaterial({fog:false,toneMapped:false});
 const halo=new T.PlaneGeometry(),bloom=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 v;void main(){float d=dot(v,v);gl_FragColor=vec4(1.,.47,.16,.23*exp(-d*21.)+.3*exp(-d*150.));}`
 });
 const hoop=new T.TorusGeometry(.42,.08,6,28);
 function shape(base,g,x,y,z,w,h,d,c,lit=false,rz=0,ry=0){
  const host=base.isGroup?base:group,material=lit===true?glass:lit||(host===group?mass:enamel);
  const key=host.id+'-'+g.id+'-'+material.id;
  if(!batches.has(key))batches.set(key,{host,g,material,parts:[]});
  obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(0,ry,rz);obj.updateMatrix();
  const m=obj.matrix.clone();if(host===group)m.premultiply(base);
  batches.get(key).parts.push([m,c]);
  if(host===group&&material===glass&&w>4&&c>=0x996644)
   windows.push({point:new T.Vector3().setFromMatrixPosition(m),level:.8});
 }
 const b=(base,...a)=>shape(base,box,...a);
 function lamp(f,x,y,z,size,c=0xffcb81){
  shape(f,ball,x,y,z,size,size,size,c,glow);
  if(size>=3)shape(f,halo,x,y,z+size*.6,size*6,size*6,1,c,bloom);
 }
 function strut(f,x1,y1,x2,y2,z,width,tint,material=wet){
  b(f,(x1+x2)/2,(y1+y2)/2,z,Math.hypot(x2-x1,y2-y1),width,width,tint,material,Math.atan2(y2-y1,x2-x1));
 }
 function railing(f,x,y,z,width,height,colour=0x596378){
  const count=Math.ceil(width/12);
  for(const h of [height*.42,height])b(f,x,y+h,z,width,1.2,1.3,colour,wet);
  for(let i=0;i<=count;i++)b(f,x-width/2+width*i/count,y+height/2,z,1.1,height,1.2,colour,wet);
 }
 function pane(f,x,y,z,w,h,k){
  const tone=[0xffc582,0x9a785c,0x44485a,0xf4cb9e,0x253346,0xe29b5c,0x475361,0xffdfaf][k%8];
  b(f,x,y,z,w+3,h+3,2,0x292c37);
  b(f,x,y,z+1.3,w,h,1,tone,true);
  b(f,x+w*.05,y,z+2.4,1,h,1.2,0x474659);
  b(f,x,y-h/2,z+2,w+4,1.5,4,0x827972,wet);
  if(k%3===0)b(f,x-w*.32,y,z+2,w*.21,h,.5,0x967359,true);
  if(k%4===1)b(f,x,y+h*.35,z+2,w,h*.27,.6,0x6e6660,true);
 }

 const ink=0x222438,slate=0x414761,wood=0x783e38,red=0xb34539,cream=0xffe2ad;
 // Rolled edges and dark window seals repeat across the transit fleet.
 const ivory=0xd7d3bf,steel=0x697787,navy=0x24394b;
 function pressed(path,bevel=1){
  return new T.ExtrudeGeometry(path,{depth:2,bevelThickness:.3,bevelSize:bevel,bevelSegments:2,curveSegments:4}).translate(0,0,-1);
 }
 const panel=new T.Shape();
 panel.moveTo(-4,-5);panel.lineTo(4,-5);panel.quadraticCurveTo(5,-5,5,-4);
 panel.lineTo(5,4);panel.quadraticCurveTo(5,5,4,5);panel.lineTo(-4,5);
 panel.quadraticCurveTo(-5,5,-5,4);panel.lineTo(-5,-4);panel.quadraticCurveTo(-5,-5,-4,-5);
 // The shared glass shader measures edge shading in a unit cube.
 const rolled=pressed(panel,.22).scale(1/10.44,1/10.44,1/2.6);
 function plate(x,y,z,w,h,d,c,m=enamel){
  shape(mover,rolled,x,y,z,w,h,d,c,m);
 }
 function glazing(x,y,z,w,h,k){
  const tint=[0xf8cc94,0xd89a65,0x485367,0xffdea3,0xab8064,0xf7bd80][k%6];
  plate(x,y,z,w+1.8,h+1.8,1.6,ink,trim);
  plate(x,y,z+.85,w,h,.6,tint,glass);
  b(mover,x,y+h*.26,z+1.3,w,.65,.5,navy,trim);
  b(mover,x-w*.36,y,z+1.24,w*.11,h*.9,.25,0x665855,trim);
 }
 // Fixed noise in landscape coordinates keeps ledges, tree lines and snow
 // boundaries registered while zooming or switching neighbourhoods.
 const hash=(x,y)=>{
  let k=Math.imul(x,1597334677)^Math.imul(y,3812015801);
  k=Math.imul(k^(k>>>16),2246822519);
  return ((k^(k>>>13))>>>0)/2147483648-1;
 };
 function noise(x,y){
  const i=Math.floor(x),j=Math.floor(y);
  let u=x-i,v=y-j;
  u*=u*(3-2*u);v*=v*(3-2*v);
  return (1-v)*((1-u)*hash(i,j)+u*hash(i+1,j))+v*((1-u)*hash(i,j+1)+u*hash(i+1,j+1));
 }
 // Evergreen boughs droop out from the stem. Snow follows the upper facets.
 function firMesh(distant,form){
  const points=[],tones=[];
  const triangle=(a,b,c,tint,shade)=>{
   points.push(...a,...b,...c);
   colour.setHex(tint).multiplyScalar(shade);
   for(let i=0;i<3;i++)tones.push(colour.r,colour.g,colour.b);
  };
  const levels=distant?8:mobile?12:15,whorl=distant?5:7;
  const green=[0x223f43,0x19343d,0x244044][form];
  // A dark, continuous crown fills the space between individual sprays.
  const core=a=>[.117*Math.cos(a),.12,.117*Math.sin(a)];
  for(let i=0;i<9;i++)triangle(core(i*tau/9),core((i+1)*tau/9),[0,1,0],green,.53);
  for(let i=0;i<levels;i++){
   const t=i/levels;
   for(let j=0;j<whorl;j++){
    const a=i*2.39+j*tau/whorl+form,dx=Math.cos(a),dz=Math.sin(a);
    const h=.19+.8*t+hash(i,j+form)*.046*(1-t);
    const r=(.186-.156*t)*(1+.26*hash(i+form,j));
    const pt=(u,w,v)=>[(dx*u+dz*w)*r,h+v*r,(dz*u-dx*w)*r];
    const light=.66-dx*.18+hash(j,i)*.2;
    const dip=.23+hash(i+5,j)*.22;
    const limb=(u,w,v)=>pt(u,w,.4-u*(.45+dip)-u*u*.16+v);
    const crown=limb(0,0,0),tip=limb(1,0,0);
    for(const side of [-1,1]){
     const wing=limb(.65,side*(distant?.55:.36),-.27);
     triangle(crown,tip,wing,green,light);
     const count=distant?1:3;
     for(let k=0;k<count;k++){
      const u=k*.224+.05,spread=(.48-.26*u)*side;
      const root=limb(u,0,.03);
      const end=limb(u+.43+.12*hash(i+k,j),spread,-.25+.17*hash(j*side,k+i));
      const fork=limb(u+.48,0,.018);
      triangle(root,end,fork,0x305055,light);
      if(hash(i+27+k,j*side+form)<-.14+form*.29){
       const snow=limb(u+.32,spread*.74,-.066);
       triangle(root,snow,limb(u+.43,0,.07),0x889eb4,light);
      }
     }
    }
   }
  }
  return colouredMesh(points,tones);
 }
 function colouredMesh(points,tones,indices){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setAttribute('color',new T.Float32BufferAttribute(tones,3));
  if(indices)g.setIndex(indices);
  return g;
 }
 const natural=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 natural.onBeforeCompile=shader=>{
  shader.uniforms.mood=mood;
  shader.fragmentShader='uniform vec3 mood;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   outgoingLight*=vec3(1.+.52*mood.x,1.,1.-.2*mood.x)*(1.-.36*mood.z);
   outgoingLight=mix(outgoingLight,vec3(.22,.27,.34),mood.y*.53);
   #include <opaque_fragment>`);
 };
 // Local coordinates let the same grain run across adjacent triangles.
 // Two scales of fractured stone sit beneath fine, wind-blown snow.
 const bedrock=natural.clone();
 bedrock.onBeforeCompile=shader=>{
  natural.onBeforeCompile(shader);
  shader.vertexShader='attribute float drift; varying float frost; varying vec2 terrain;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n terrain=uv; frost=drift;');
  shader.fragmentShader=`varying float frost; varying vec2 terrain;
   float sampleRock(vec2 p){
    vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
    q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
   }
   float grain(vec2 p){
    vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(sampleRock(i),sampleRock(i+vec2(1,0)),f.x),
     mix(sampleRock(i+vec2(0,1)),sampleRock(i+1.),f.x),f.y);
   }
  `+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 q=terrain;
   float broad=grain(q*.034);
   float detail=grain(q*.24);
   q+=vec2(broad*17.+detail*2.,broad*6.+detail);
   float flutes=grain(vec2(q.x*.079-q.y*.037,q.y*.026));
   float beds=grain(vec2(q.x*.018,q.y*.25+q.x*.072));
   float chips=grain(q*.65);
   float snow=smoothstep(.14,.23,frost+.42*(beds-.5)+.5*(flutes-.5)+.21*(detail-.5));
   float ridge=abs(flutes-.46);
   float fissure=1.-smoothstep(.01,.065,ridge);
   float light=.61+.56*flutes+.2*beds+.26*(detail-.5)+.16*(chips-.5);
   outgoingLight*=mix((light-.15*fissure)*.27,.97+.05*beds+.035*chips,snow);
   #include <opaque_fragment>`);
 };
 const firs=[];
 function pine(f,x,y,z,h){
  b(f,x,y+h*.13,z,h*.042,h*.26,h*.042,ink);
  const distant=h<=(mobile?108:80)||f.elements[14]<-13;
  const form=Math.abs(Math.floor(x*7+y))%3;
  const fir=firs[form+3*Number(distant)]??=firMesh(distant,form);
  const width=h*(.94+.17*hash(x,y)+.06*form);
  shape(f,fir,x,y,z,width,h,width,0xffffff,natural,hash(x,y)*.079,x*13);
 }
 // The crest rolls into a long snow slope. Sample the same surface for
 // the trees and ground so there are no detached ledges or floating roots.
 function hillside(f,half,crest,lip,run,fall,stands){
  const pts=[],cols=[],uv=[],indices=[],drifts=[];
  const n=Math.ceil(half/(mobile?7:4)),rows=mobile?22:32;
  const snow=new T.Color(0x8da4c2);
  const seed=f.elements[12]*11;
  function surface(x,t){
   const u=x+seed,drift=t*run;
   const channel=u+drift*.46+14*noise(u/83,drift/82);
   const broad=noise(channel/76,drift/138);
   const seam=noise(channel/25,drift/58);
   const shoulder=36*broad+13*seam+4*noise(u/10,drift/15);
   const y=crest(x)-fall*(t*.43+.57*t*t)+Math.min(1,t*6)*shoulder;
   return [y,lip+drift+13*noise(u/55,3),broad,seam];
  }
  for(let i=0;i<=n;i++){
   const x=(i/n*2-1)*half;
   for(let j=0;j<=rows;j++){
    const t=Math.max(0,j-1)/(rows-1);
    const [y,z,broad,seam]=surface(x,t);
    pts.push(x,y,j?z:-90);
    uv.push(x+seed,-y);
    const lean=(surface(x+4,t)[0]-surface(x-4,t)[0])/8;
    const grade=(y-surface(x,t+.02)[0])/(run*.02);
    const cover=Math.min(1,Math.max(0,1.69-.64*grade-.59*Math.abs(lean)+.48*seam));
    const light=Math.max(.34,.62+.19*Math.tanh(lean)+.17*broad+.05*seam);
    drifts.push(j?cover:1);
    colour.copy(snow).multiplyScalar(light*(1-.47*t));
    cols.push(colour.r,colour.g,colour.b);
    if(i&&j){
     const k=i*(rows+1)+j;
     indices.push(k-rows-2,k-1,k,k-rows-2,k,k-rows-1);
    }
   }
  }
  const g=colouredMesh(pts,cols,indices);
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setAttribute('drift',new T.Float32BufferAttribute(drifts,1));
  g.applyMatrix4(f);
  group.add(new T.Mesh(g,bedrock));
  // Bake soft contact shadows into the slope once, including its far side.
  const tones=g.attributes.color;
  for(let i=0;i<stands;i++){
   const x0=(rand()-.5)*(half*2-96),t0=.06+rand()*.63;
   if(lip>100&&t0<.19&&Math.abs(x0)<192)continue;
   for(let j=0;j<5;j++){
    const x=x0+rand()*76-38,t=t0+rand()*.13;
    const [y,z]=surface(x,t);
    const h=23+rand()*54;
    pine(f,x,y-3,z,h);
    const col=Math.round((x/half+1)*n/2),row=Math.round(t*(rows-1))+1;
    for(let u=Math.max(0,col-5);u<=Math.min(n,col+7);u++){
     for(let v=Math.max(1,row-3);v<=Math.min(rows,row+3);v++){
      const k=u*(rows+1)+v;
      const dx=(pts[3*k]-x-h*.08)/(10+h*.23),dz=(pts[3*k+2]-z)/(9+h*.16);
      const shade=1-.38*Math.exp(-dx*dx-dz*dz);
      tones.setXYZ(k,tones.getX(k)*shade,tones.getY(k)*shade,tones.getZ(k)*shade);
     }
    }
   }
  }
 }
 const festival=river?fireworks(T,{group,frame,mobile}):null;
 if(river){
  const horizon=478;
  // World-space ripples and broken columns of light along the waterfront.
  const g=new T.BufferGeometry(),vertices=[];
  for(const [x,y,z] of [[-1200,horizon,-17],[2872,horizon,-17],[-1200,1280,-3],[2872,1280,-3]]){
   const a=p(x,y,z);vertices.push(a.x,a.y,a.z);
  }
  g.setIndex([0,2,1,1,2,3]);g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,0,1,1,1],2));
  const water=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{clock,mood,burst:{value:festival.lights}},
   vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 v;uniform float clock;uniform vec3 mood;uniform vec4 burst[3];
   float hash(vec2 p){
    vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
   }
   float noise(vec2 p){
    vec2 cell=floor(p),u=fract(p);u=u*u*(3.-2.*u);
    return mix(mix(hash(cell),hash(cell+vec2(1,0)),u.x),
     mix(hash(cell+vec2(0,1)),hash(cell+1.),u.x),u.y);
   }
   void main(){
    float y=v.y,x=v.x;
    float t=clock*.68;
    vec2 q=vec2(x*121.,y*440.);
    float swell=noise(q*.22+vec2(.3*t,-.54*t));
    float chop=noise(q+vec2(-t,swell*2.+.78*t));
    float fleck=noise(q*vec2(3.4,3.8)+vec2(t,2.*chop-t));
    float ripple=(swell-.5)*.43+chop*.65+fleck*.52;
    vec3 c=mix(vec3(.19,.255,.36),vec3(.048,.078,.15),smoothstep(0.,.68,y));
    c+=vec3(.22,.09,.035)*mood.x+.2*mood.y;
    c+=(ripple-.6)*.13;
    float u=x+.016*(ripple-.56)+.002*sin(y*70.+t);
    float lights=pow(abs(sin(u*147.+cos(u*51.)*3.)),20.);
    float shine=smoothstep(.53,.95,ripple)*lights*exp(-y*2.4);
    c+=vec3(1.,.48,.18)*shine*.96;
    for(int i=0;i<3;i++){
     float d=(u*4072.-1200.-burst[i].x)/118.;
     c+=burst[i].yzw*exp(-d*d)*(.05+.75*smoothstep(.64,1.,ripple))*exp(-y*1.8);
    }
    c+=vec3(.47,.54,.64)*smoothstep(.88,1.22,ripple)*.38;
    gl_FragColor=vec4(c*(1.-.32*mood.z),1.);}`});
  group.add(new T.Mesh(g,water));
 }
 function cottage(f,x,y,w,h,tint,style){
  b(f,x,y+h/2,0,w,h,w*.55,tint);
  shape(f,roof,x,y+h+w*.095,0,w*1.69,w*.2,w*1.11,style?0x833e32:slate,wet);
  if(alpine)shape(f,roof,x,y+h+w*.095+2,0,w*1.74,w*.21,w*1.16,0xacbfd4,enamel);
  b(f,x,y+h,0,w*1.16,3,w*.78,ink,wet);
  b(f,x,y+h+w*.19,0,w*.69,2.6,4,0x59576b,wet);
  for(const side of [-1,1])b(f,x+side*w*.49,y+h/2,w*.27,3,h,4,wood);
  if(!alpine)for(let k=1;k<5;k++)b(f,x,y+h+w*.034*k,w*(.396-k*.029),w*(1.15-k*.086),1.25,2,0x45475c,wet);
  b(f,x,y+1,w*.27,w+5,4,8,0x807976,wet);
  const rows=Math.max(1,Math.floor(h/22)),cols=Math.max(2,Math.floor(w/14));
  for(let j=0;j<rows;j++)for(let k=0;k<cols;k++){
   const xx=x+w*((k+.5)/cols-.5),yy=y+(j+.5)*h/rows;
   pane(f,xx,yy,w*.28,w/cols*.61,h/rows*.58,Math.floor(rand()*64));
   if(k===0&&j>0){
    b(f,x,yy-h/rows*.44,w*.32,w+3,2,11,0x524b4a,wet);
    railing(f,x,yy-h/rows*.44,w*.32+5,w,7);
   }
  }
  if(style){
   b(f,x+w*.25,y+h+7,0,6,22,6,wood);
   b(f,x+w*.25,y+h+17,0,8,3,8,0x5a4d4a,wet);
  }
 }
 const mover=new T.Group();group.add(mover);
 let landmark,route,animate=()=>{};
 // The moving subject is expressed in the same reference coordinates as the camera.
 if(river){
  landmark={x:466,y:237,z:1.65};
  const bank=frame(836,490,-15);
  b(bank,0,-77,0,3260,200,75,0x46404d);
  for(let x=-1450;x<1460;x+=82){
   const f=frame(836+x,469,-15,rand()*.3-.15);
   cottage(f,0,0,72,34+rand()*50,rand()>.5?0x784639:0x60515a,false);
  }
  const temple=frame(466,422,-12.6);
  b(temple,0,-62,0,222,126,100,0x60505a);
  for(let row=0;row<6;row++)for(let k=-6;k<=6;k++)
   b(temple,k*17+row%2*6,-5-row*10,51,16.4,9.5,4,0x716567-row*0x040404);
  b(temple,0,0,3,229,5,112,0x9c8780,wet);
  railing(temple,0,2,58,214,13,wood);
  for(let i=0;i<5;i++){
   const y=i*48,w=185-i*19;
   b(temple,0,y+22,0,w*.63,44,70,wood);
   for(let j=-3;j<=3;j++){
    b(temple,j*w*.08,y+21,36,w*.068,22,2,[0xd48749,0xffce88,0xb37546,0xffd293][(j+i+4)%4],true);
    b(temple,j*w*.08,y+22,38,1.6,26,2,red);
    for(const v of [16,23,29])b(temple,j*w*.08,y+v,38,w*.08,1,1,wood);
   }
   for(const side of [-1,1]){
    b(temple,side*w*.31,y+21,38,6,42,6,red);
    b(temple,side*w*.46,y+42,1,w*.25,7,102,ink,false,side*.29);
    lamp(temple,side*w*.45,y+32,48,6);
   }
   b(temple,0,y+5,45,w*.81,4,15,red);
   for(let k=-7;k<=7;k++)b(temple,k*w*.055,y+9,52,1.7,10,2,wood);
   b(temple,0,y+14,52,w*.8,2,2,wood);
   b(temple,0,y+38,0,w,7,100,ink,wet);
   shape(temple,roof,0,y+50,0,w*1.4,21,133,0x393c51,wet);
   for(let k=-12;k<=12;k++){
    const xx=w*k/25;
    b(temple,xx,y+35,46,2.5,3,15,0x92432d);
    b(temple,xx,y+40,50,3,2,4,0x84808a,wet);
   }
   for(let j=-8;j<=8;j++){
    const edge=w*j*.059;
    for(let k=0;k<5;k++)b(temple,edge*(1-k*.075),y+42+k*3.2,47-k*3.3,1.6,2.4,4,steel,wet);
   }
   for(let j=0;j<6;j++)b(temple,0,y+41+j*3.2,47-j*3.3,w*(1-j*.073),1.3,3,0x716b74,wet);
  }
  shape(temple,spire,0,265,0,111,69,105,slate,false,0,pi/4);
  b(temple,0,317,0,3,72,3,0xad8146);
  for(let i=0;i<9;i++)shape(temple,cyl,0,300+i*5,0,18-i,2,18-i,0xbf8f52);
  const line=frame(836,451,-10.8);
  b(line,0,-9,0,3020,16,30,0x423841);
  b(line,0,-3,16,3020,2,3,0x9c9296,wet);
  b(line,0,37,0,3020,.8,1,ink);
  b(line,0,42,0,3020,.5,1,ink);
  for(let x=-1500;x<1500;x+=90){
   if((x+1500)%180===0){b(line,x,20,-16,2,61,2,ink);b(line,x+4,44,-8,14,1,20,slate)}
   b(line,x,-59,0,16,92,27,0x493a42);
   for(const side of [-1,1])b(line,x+side*15,-30,0,7,51,18,wood,false,-side*.73);
  }
  route=t=>({x:836+534*Math.sin(.043*t+.25),y:436,z:-10.8});
  // The leading and trailing cabs share a loft. The roof falls faster than
  // the shoulders so the windscreen flows into a long, flattened bill.
  const porcelain=0xf2f5f6,blue=0x165599;
  const sections=[
   [0,11.8,-10,10.5],[5,11.8,-10,10.5],[10,11.4,-10,10.4],
   [14,10.4,-10,10.2],[18,8.2,-10,10],[22,5.5,-10,9.8],
   [26,3.3,-10,9.5],[33,1.4,-9.8,8.9],[41,-.2,-9.1,7.3],
   [46,-1.4,-8,5.1],[49,-2.8,-6.8,3],[50,-4.5,-5,.3]
  ];
  function shell(){
   const points=[],faces=[],steps=32;
   const power=n=>Math.sign(n)*Math.abs(n)**.6;
   for(let i=0;i<sections.length;i++){
    const [x,top,bottom,r]=sections[i];
    for(let j=0;j<steps;j++){
     const a=j*tau/steps;
     points.push(x,(top+bottom)/2+(top-bottom)/2*power(Math.cos(a)),r*power(Math.sin(a)));
     if(!i)continue;
     const k=(i-1)*steps+j,l=(i-1)*steps+(j+1)%steps;
     faces.push(k,l,k+steps,l,l+steps,k+steps);
    }
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(points,3));
   g.setIndex(faces);g.computeVertexNormals();
   return g;
  }
  const nose=shell();
  const stripe=new T.Shape();
  stripe.moveTo(0,-1.9);stripe.lineTo(16,-1.9);stripe.quadraticCurveTo(23,-2,30,-5.3);
  stripe.lineTo(0,-5.3);
  const taper=pressed(stripe,.04);
  const visor=new T.Shape();
  visor.moveTo(9,5);visor.lineTo(10,9.3);visor.quadraticCurveTo(17,9.3,23,3.3);
  visor.lineTo(17,3.4);visor.lineTo(9,5);
  const windscreen=pressed(visor,.2);
  const runningLight=new T.Shape();
  runningLight.moveTo(31,-1);runningLight.lineTo(39,-2.7);runningLight.lineTo(33,-3.1);
  const headlight=pressed(runningLight,.25);
  for(let car=-1;car<=1;car++){
   const x=car*77;
   // Rounded shoulders with a flat side wall and flush gangway seals.
   b(mover,x,0,0,76,20,21,porcelain);
   plate(x,10,0,76,3.6,19,porcelain);
   plate(x,-10,0,76,3,19,steel,trim);
   for(const h of [-3.6,-6.5])b(mover,x,h,10.6,76,h===-3.6?3.4:.75,.45,blue);
   for(let k=-4;k<=4;k++)glazing(x+k*6.5,3,10.7,3.9,6.2,k+car+6);
   for(const side of [-1,1]){
    const door=x+side*33;
    plate(door,0,10.6,7,19,.4,steel);
    plate(door,0,10.9,6.3,18.4,.4,porcelain);
    glazing(door,3,11.2,2.5,6.6,2);
    b(mover,door,-3.6,11.3,6.2,3.4,.35,blue);
    b(mover,door,-6.5,11.3,6.2,.75,.35,blue);
    plate(x+side*25,-12,0,15,4,17,ink,trim);
    if(!car)b(mover,side*38.5,0,0,1.2,21,20,navy,trim);
   }
   if(!car)continue;
   const end=x+car*38,angle=car<0?pi:0;
   shape(mover,nose,end,0,0,1,1,1,porcelain,enamel,0,angle);
   shape(mover,windscreen,end,0,0,1,1,7.7,0x112738,trim,0,angle);
   shape(mover,taper,end,0,10.55,1,1,.18,blue,enamel,0,angle);
   b(mover,end+car*9,-6.5,10.55,18,.75,.5,blue);
   plate(end+car*4,4,10.6,5,5,.7,navy,trim);
   shape(mover,headlight,end,0,0,1,1,6.8,ink,trim,0,angle);
   strut(mover,end+car*33,-2,end+car*38,-2.7,9.3,1.15,cream,glow);
   lamp(mover,end+car*37,-2.5,9.4,2);
  }
  // Low fairings protect the single-arm current collector.
  for(const side of [-1,1])plate(side*23,13,0,19,4,16,porcelain);
  strut(mover,-8,12,7,17,0,1.3,steel,trim);
  strut(mover,7,17,-6,22,0,1.2,steel,trim);
  b(mover,-6,22,0,5,1,18,navy,trim);
  // A bowed footbridge on stone abutments, with lanterns over each post.
  const bridge=frame(836,580,-7.9);
  for(let i=-23;i<=23;i++){
   const x=i*62,u=Math.min(1,Math.abs(x)/500),y=70*(1-u*u),tilt=u<1?-x*.00056:0;
   b(bridge,x,y,0,64,13,53,wood,false,tilt);
   b(bridge,x,y-6,28,64,2,2,0x8d635c,wet,tilt);
   for(let k=-3;k<=3;k++)b(bridge,x+8*k,y+14+8*k*tilt,26,1.3,20,1.3,wood);
   for(const h of [12,24])b(bridge,x,y+h,27,64,3,3,red,false,tilt);
   b(bridge,x,y+16,27,5,36,5,red);
   if(i%3===0){
    b(bridge,x,y+39,27,3,37,3,ink);
    shape(bridge,ball,x,y+57,27,16,20,16,0xff8a43,true);
    shape(bridge,halo,x,y+57,37,93,93,1,cream,bloom);
    for(let i=-2;i<=2;i++)b(bridge,x,y+57+i*3,35-i*i*.36,15-i*i,.55,.6,0xac6335);
    shape(bridge,cyl,x,y-110,0,33,111,33,0x615764);
    for(const dy of [48,66])b(bridge,x,y+dy,27,10,3,10,ink);
    b(bridge,x,y-103,0,19,195,32,wood);
    for(const side of [-1,1]){
     const end=x+side*56,deck=70*(1-Math.min(1,Math.abs(end)/500)**2);
     strut(bridge,x,y-65,end,deck-3,7,9,wood,mass);
    }
   }
  }
  const gate=frame(1265,682,-6);
  for(const s of [-1,1]){
   b(gate,s*59,92,0,15,194,16,red,false,s*.035);
   b(gate,s*61,15,0,19,41,20,ink);
   b(gate,s*94,193,0,49,10,26,ink,false,s*.18);
  }
  b(gate,0,188,0,189,11,26,ink);b(gate,0,178,0,205,10,20,red);
  b(gate,0,148,0,167,9,12,red);b(gate,0,164,0,15,29,14,red);
  riverside(T,{group,p,frame,shape,noise,mood,clock,mobile});
 }else if(port){
  const bay=harbour(T,{p,px,referenceCamera,group,mover,clock,mood,shape,b,lamp,rail:railing,glass,wet,mass,trim,foliage,noise,mobile});
  const {light}=bay;
  landmark={x:1380,y:308,z:1.56};
  shape(light,cyl,0,21,0,135,62,135,0x655e5a);
  shape(light,cyl,0,50,0,143,6,143,0x918782,wet);
  // Wrap the lighthouse plinth with an iron gallery and masonry steps.
  for(const side of [-1,1]){
   railing(light,side*37,53,53,42,11,steel);
   for(let i=0;i<6;i++)b(light,side*16,57-i*3,54+i*5,2,16,2,steel,wet);
   b(light,side*16,57,66,30,2,2,steel,wet,.54,pi/2);
  }
  for(let i=0;i<9;i++)b(light,0,33-i*2,49+i*5,32,40-i*3,6,0x827a73);
  b(light,0,66,40,14,30,6,wood);
  lamp(light,0,84,44,4);
  for(let j=0;j<5;j++){
   const width=81-j*7;
   shape(light,new T.CylinderGeometry(.5-3.5/width,.5,1,32),0,64+j*39,0,width,40,width,j%2?red:0xe7ddc9);
   shape(light,cyl,0,44+j*39,0,width+2,2,width+2,0x78696a,wet);
   if(j)pane(light,0,65+j*39,width/2,9,17,j*2+1);
   for(const side of [-1,1])b(light,width*.38*side,64+j*39,width*.34,1.3,40,1.3,0x716b6e,wet);
  }
  for(const y of [244,278])shape(light,cyl,0,y,0,78,7,78,ink);
  const railRing=new T.TorusGeometry(37,.8,5,36).rotateX(pi/2);
  for(const y of [251,257])shape(light,railRing,0,y,0,1,1,1,0xa4a1a2,wet);
  shape(light,cyl,0,261,0,46,30,46,0xffdb81,true);
  shape(light,halo,0,261,27,196,196,1,cream,bloom);
  lamp(light,0,261,26,11,0xffecbc);
  for(let i=0;i<14;i++){
   const a=i*tau/14;
   b(light,Math.sin(a)*37,251,Math.cos(a)*37,2,16,2,ink);
   b(light,Math.sin(a)*24,261,Math.cos(a)*24,2,32,2,ink);
  }
  shape(light,cone,0,293,0,78,30,78,red);b(light,0,317,0,3,32,3,ink);
  const beam=new T.Mesh(new T.ConeGeometry(122,940,32,1,true),new T.ShaderMaterial({
   uniforms:{signal:{value:0}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
   vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'uniform float signal;varying vec2 v;void main(){gl_FragColor=vec4(1.,.86,.57,(.16+.25*signal)*v.y*v.y);}'
  }));
  const pivot=new T.Group();light.decompose(pivot.position,pivot.quaternion,pivot.scale);
  pivot.position.set(0,261,0).applyMatrix4(light);group.add(pivot);pivot.add(beam);
  beam.rotation.z=-pi/2;beam.position.x=-470;
  const signal=(t,age)=>{pivot.rotation.set(-.218,1.23*Math.sin(t*.43),0);
   beam.material.uniforms.signal.value=age<5?(still?1:.5+.5*Math.cos(age*7)):0};
  route=bay.route;
  animate=(t,age,q)=>{
   signal(t,age);
   bay.sail(clock.value,q);
  };
  const white=0xa7b1b7,paint=0x153944,rubber=0x111e29,brass=0xbf9456;
  // Loft the keel, topsides and sheer strake over transverse hull sections.
  // Each station gives longitudinal position, beam radius and rise of deck.
  const stations=[[-134,21,0],[-130,28,0],[-118,31,0],[-91,32,0],[15,32,0],
   [58,31,1],[84,28,3],[105,22,6],[122,14,9],[136,5,12],[143,.3,14]];
  function band(lower,upper){
   const positions=[],indices=[];
   for(let i=0;i<stations.length;i++){
    const [x,r,lift]=stations[i];
    for(const [y,width,rise,extension] of [lower,upper]){
     const end=x<0?-Math.max(0,(-x-110)/24):Math.max(0,(x-60)/83);
     for(const side of [-1,1])positions.push(x+extension*end,y+lift*rise,side*r*width);
    }
    if(!i)continue;
    const k=i*4;
    for(const [a,b] of [[1,0],[3,1],[2,3],[0,2]]){
     indices.push(k+a-4,k+b-4,k+a,k+a,k+b-4,k+b);
    }
   }
   const n=stations.length*4-4;
   indices.push(0,1,2,1,3,2,n,n+2,n+1,n+1,n+2,n+3);
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(indices);
   const flat=g.toNonIndexed();g.dispose();flat.computeVertexNormals();
   return flat;
  }
  const keel=[-18,.76,0,-16],boot=[-14,.85,0,-12],chine=[-6,.96,.23,-7];
  const rail=[3,1,.66,-3],lip=[5,1.015,.68,-2],deck=[10,1,1,0];
  const boatHull=band(keel,deck);
  for(const [bottom,top,c] of [[keel,boot,0xad4230],[boot,chine,0x122737],[chine,rail,paint],
   [rail,lip,rubber],[lip,deck,white],[deck,[11,1.01,1,.3],brass]]){
   shape(mover,band(bottom,top),0,0,0,1,1,1,c,enamel);
  }
  // Wraparound glazing on the raised passenger saloon and forward bridge.
  function cabin(x,y,length,depth,height,rake,windows){
   const profile=new T.Shape(),w=length/2;
   profile.moveTo(-w,0);profile.lineTo(w,0);profile.lineTo(w+rake,height);profile.lineTo(-w+3,height);
   shape(mover,pressed(profile,.6),x,y,0,1,1,depth/2.6,white);
   const front=x+w+rake;
   const roofX=x+(3+rake)/2;
   plate(roofX,y+height,0,length+rake+6,2.5,depth+5,paint);
   plate(roofX,y+height+1.6,0,length+rake+5,1.5,depth+4,white);
   const h=height*.56,mid=y+height*.57;
   for(const side of [-1,1]){
    const z=side*depth/2;
    const start=x-w+6,span=length-11+Math.min(0,rake);
    plate(start+span/2,mid,z,span+3,h+2,1.3,rubber);
    for(let i=0;i<windows;i++){
     const u=start+(i+.5)*span/windows;
     const tint=height>20?[0xfbd49d,0xefb97c,0x896c56,0xffdaa4,0x38495a][(i+2)%5]:0x526778;
     plate(u,mid,z+side*.8,span/windows-1.4,h,.6,tint,glass);
     b(mover,u,mid+h*.26,z+side*1.2,span/windows-1.3,.55,.35,ink,trim);
     if(height>20&&i%3!==1)b(mover,u-2,mid,z+side*1.3,1,h,.4,0x826d5c,trim);
    }
    b(mover,x,mid-h*.5-3,z+side*.6,length-10,1.4,1,paint);
   }
   const angle=-Math.atan(rake/height),face=x+w+rake*.57;
   b(mover,face+.7,mid,0,1.7,h+2,depth-1,rubber,trim,angle);
   for(let j=-2;j<=2;j++){
    const z=j*(depth-3)/5;
    b(mover,face+1.65,mid,z,.6,h,(depth-3)/5-1,0x456679,glass,angle);
   }
   for(const z of [-7,7])strut(mover,face+1,mid-h/2,front+3,mid+h/3,z,.65,ink,trim);
  }
  cabin(-4,11,162,47,23,-8,14);
  cabin(37,36,49,42,17,4,5);
  // Covered stern, exposed stairway, boarding gates and suspended tyres.
  plate(-97,33,0,47,3,50,white);
  for(const s of [-1,1]){
   const z=s*28;
   b(mover,-117,22,s*23,1.6,22,1.6,white);
   for(const x of [-109,-99])b(mover,x,14,s*12,5,7,13,wood);
   for(let i=0;i<10;i++)b(mover,-116+i*2.9,12+i*2.3,z,3.2,1,6,steel,trim);
   for(const h of [0,8])strut(mover,-117,12+h,-88,35+h,s*31,.95,white,trim);
   for(const [x,width] of [[-70,28],[26,126]])railing(mover,x,11,s*31,width,7,white);
   railing(mover,-37,36,s*25,96,7,white);
   for(const x of [-54,-39]){
    b(mover,x,21,z,2,21,2,white);
    lamp(mover,x,31,z,2);
   }
   for(const x of [-81,-30,50]){
    for(const dx of [-3,3])strut(mover,x+dx,5,x+dx*1.6,13,s*33,.8,brass,trim);
    shape(mover,hoop,x,2,s*33,11,11,17,rubber,trim);
   }
   for(let i=0;i<9;i++){
    const x=i*14-71;
    shape(mover,hoop,x,-3,s*31.7,4.5,4.5,5,steel,trim);
    shape(mover,ball,x,-3,s*31.7,3,3,1,i%3?rubber:cream,i%3?trim:glass);
   }
   for(const x of [-67,56]){
    shape(mover,hoop,x,20,z,10,10,9,0xef542a,trim);
    for(const dx of [-4,4])b(mover,x+dx,20,z+s,2,2,1,white);
   }
   // Rescue tender in a pair of davits.
   shape(mover,ball,-15,44,s*21,36,9,11,0xed6e31);
   plate(-15,46,s*21,26,3,10,ivory);
   for(const x of [-26,-4])b(mover,x,43,s*26,1.5,14,2,steel,trim);
   lamp(mover,61,54,s*22,3,s>0?0x63ecc4:0xff5b36);
   for(let i=6;i<stations.length;i++){
    const [x,r,rise]=stations[i], [u,v,prev]=stations[i-1];
    b(mover,x,14.5+rise,s*r,1,7,1,white);
    for(const h of [14,18])b(mover,(x+u)/2,h+(rise+prev)/2,s*(r+v)/2,
     Math.hypot(x-u,r-v),.95,1,white,trim,Math.atan2(rise-prev,x-u),Math.atan2(s*(v-r),x-u));
   }
  }
  // One raked exhaust casing, ventilator slats, radar, stays and masthead.
  for(const [y,w,h,c] of [[47,21,23,0xb8412a],[54,21.5,3,white],[60,22,7,navy]]){
   shape(mover,cyl,-55-(y-47)*.27,y,0,w,h,w*.87,c,enamel,.26);
  }
  for(let i=0;i<5;i++)b(mover,-57,56+i*1.3,9,10,.65,1,rubber,trim);
  for(const x of [-43,-36])shape(mover,cyl,x,41,0,4,11,5,steel,trim);
  // Foredeck winch, coiled line, bollards and pilot-house equipment.
  plate(88,15,0,18,3,22,steel,trim);
  for(const side of [-1,1]){
   const z=side*13;
   for(const x of [100,106]){
    shape(mover,cyl,x,20,z,3,6,3,navy,trim);
    shape(mover,cyl,x,23,z,4,1,4,steel,trim);
   }
   b(mover,89,18,z*.46,7,6,2,navy);
   shape(mover,hoop,88,19,z*.55,7,7,7,brass,trim);
   b(mover,45,56,side*16,26,1,2,steel,trim);
   for(const dx of [-7,0,7])b(mover,37+dx,56,side*9,4,2.8,6,steel,trim);
   for(const x of [-128,-119,-110])b(mover,x,14,side*25,1,8,1,white);
   railing(mover,-122,11,side*24,19,7,white);
   // A contrasting flange around the open boarding gate.
   b(mover,-46,31,side*25,19,1.5,4,brass,trim);
   for(let j=0;j<4;j++)b(mover,-47,11.5,side*(25+j*1.6),13,.45,1,steel);
  }
  for(let j=0;j<9;j++)b(mover,-103+j*2.3,35,0,1.2,1,40,steel,trim);
  b(mover,89,19,0,6,5,11,wood);
  b(mover,11,81,0,1.2,1.2,25,steel,trim);
  for(const x of [24,48])b(mover,x,64,-11,.65,18,.65,steel,trim);
  shape(mover,cyl,38,57,0,8,6,8,steel,trim);
  shape(mover,ball,38,62,0,10,10,10,white);
  b(mover,11,65,0,2,51,2,white,trim);
  for(const h of [70,81])b(mover,11,h,0,21,1.3,3,white,trim);
  for(const side of [-1,1])strut(mover,11,78,11+side*30,side>0?55:37,0,.56,steel,trim);
  b(mover,11,75,0,16,2,4,navy,trim);
  lamp(mover,11,91,0,3);
  const sail=new T.Shape();
  sail.moveTo(2,15);sail.lineTo(36,15);sail.quadraticCurveTo(12,53,2,101);
  const canvas=pressed(sail,.3);
  for(const [x,z,scale,angle] of [[-890,-206,.85,.2],[-344,-254,.56,-.65],[222,-363,.43,.17],[1100,-331,.61,.48]]){
   const f=bay.frame(x,3,z,scale,angle);
   shape(f,boatHull,0,0,0,.29,.43,.28,navy);
   b(f,0,54,0,1.6,110,2,ink);
   b(f,0,5,0,30,6,11,ivory);
   b(f,0,14,0,72,1,1,wood);
   for(let i=-2;i<=2;i++)b(f,i*5,5,6,3,2,1,ink);
   for(const side of [-1,1])strut(f,0,104,side*38,2,1,.65,navy,trim);
   for(const side of [-1,1]){
    shape(f,canvas,0,0,0,1,1,.5,side>0?0xb2c0cd:0x9aa4bb,mass,0,side>0?0:pi);
   }
   lamp(f,0,110,0,3);
  }
  for(const side of [-1,1]){
   const pier=bay.frame(side*1330,13,284);
   b(pier,0,0,0,1150,24,98,wood);
   b(pier,0,12,0,1154,3,102,steel,wet);
   for(let i=-6;i<=6;i++){
    if(i<6){
     strut(pier,i*90,-70,i*90+90,-9,33,8,wood);
     strut(pier,i*90,-9,i*90+90,-70,33,8,wood);
     for(let j=0;j<9;j++)b(pier,i*90+j*10,14,0,9.5,2,97,j%2?wood:0x70493c,wet);
    }
    for(const y of [-8,12])b(pier,i*90,y,39,22,4,25,steel,trim);
    b(pier,i*90,-66,32,20,215,19,0x372e31);
    b(pier,i*90,20,32,24,5,22,0xb89a74);
    if(i%3===0){
     const x=i*90;
     b(pier,x,76,32,4,114,4,ink);
     for(const [y,w,h] of [[34,10,25],[48,12,4],[126,18,4],[149,21,3]])
      shape(pier,cyl,x,y,32,w,h,w,navy,trim);
     shape(pier,cone,x,155,32,25,12,25,navy,trim);
     for(const dx of [-8,8])b(pier,x+dx,138,37,1.5,22,2,ink);
     lamp(pier,x,137,32,16);
    }
   }
  }
 }else{
  landmark={x:1306,y:297,z:2.08};
  alpineRange(T,{group,p,mood,clock,noise,mobile});
  // Irregular belts of spruce recede behind the hamlet.
  const edge=frame(836,510,-16);
  for(let i=0;i<185;i++){
   const x=16*i-1480,h=19+rand()*39;
   pine(edge,x,Math.min(25,16+32*noise(x/152,3))-33,0,h);
  }
  const village=frame(836,536,-14);
  const valley=x=>38*noise(x/165,3)+21*noise(x/70,12);
  hillside(village,1550,valley,40,324,466,43);
  for(let x=-1500;x<1500;x+=34){
   const y=valley(x);
   if(noise(x/180,2)>.16&&rand()>.37){
    b(village,x,y-17,0,33,36,22,slate);
    cottage(village,x,y,31,15+rand()*26,0x746162,true);
   }else pine(village,x,y-6,5,32+rand()*53);
  }
  const outpost=frame(1306,397,-9);
  // Overlapping spurs disappear into the valley instead of ending in a wall.
  for(const side of [-1,1]){
   const hill=frame(836+side*942,565,-10);
   const treeline=x=>99-176*(1-Math.cos(x*.0039+side*.48))+24*noise(x*.012,side);
   hillside(hill,794,treeline,80,320,535,19);
   for(let x=-730;x<730;x+=16+rand()*23){
    pine(hill,x,treeline(x)-9,45,37+rand()*83);
   }
  }
  const summit=x=>{
   const run=Math.max(0,Math.abs(x)-(x<0?127:177));
   return -4-run*(x<0?.74:.61)+Math.min(1,run/85)*(23*noise(x/75,8)+7*noise(x/24,12));
  };
  hillside(outpost,737,summit,176,307,483,31);
  for(const side of [-1,1])for(let j=0;j<28;j++){
   const x=side*((side<0?165:210)+rand()*373);
   pine(outpost,x,summit(x)-6,45+rand()*111,24+rand()*62);
  }
  // A timber drum on a stepped stone plinth with an exterior catwalk.
  const frost=0xc9d4df,cedar=0x805041,signal=0xc54732;
  const drum=new T.CylinderGeometry(.5,.5,1,64);
  const ring=(y,width,height,c,m=trim)=>shape(outpost,drum,0,y,0,width,height,width,c,m);
  ring(-14,247,49,slate,mass);
  ring(10,260,9,navy);
  ring(15,259,3,frost);
  ring(56,202,82,cedar,mass);
  ring(28,212,22,0x414e61,mass);
  for(const y of [37,75,84])ring(y,213,4,navy);
  ring(79,225,6,steel);ring(82,227,2,frost);
  for(let i=0;i<32;i++){
   const a=i*tau/32;
   const u=Math.sin(a),v=Math.cos(a);
   const panel=(r,y,w,h,d,c,m)=>b(outpost,r*u,y,r*v,w,h,d,c,m,0,a);
   panel(102,56,17,33,4,navy,trim);
   panel(104,56,14,29,1,[cream,0xb89572,0x374157,0xe7a864,0xffd697,0x746053,0x334661][i%7],glass);
   panel(105,63,15,1.5,1.5,navy,trim);
   panel(105,41,18,2,5,steel,trim);
   panel(105,42,18,1,5,frost,trim);
   panel(102,24,2,13,11,steel,trim);
   if(i%4===0)lamp(outpost,108*u,73,108*v,3);
   if(i!==0){
    panel(126,23,1.7,15,1.7,navy,trim);
    for(const y of [23,30])panel(126,y,25.2,1.4,1.5,y===30?steel:navy,trim);
   }
   if(i%2===0)panel(118,-13,6,51,15,slate,mass);
  }
  // Two spherical shutters cut along parallel planes, with a recessed slot.
  const bearing=-1.08,tilt=.84;
  const slit=outpost.clone().multiply(new T.Matrix4().makeRotationY(bearing));
  const cap=new T.SphereGeometry(103,48,24,0,pi,0,Math.acos(19/103))
   .rotateZ(-pi/2).rotateX(-pi/2);
  shape(slit,ball,0,98,0,185,185,185,ink);
  const arch=new T.TorusGeometry(101.5,2,8,48,pi).rotateY(pi/2);
  for(const side of [-1,1]){
   shape(slit,cap,0,98,0,1,1,1,0xdce2e4,enamel,0,side<0?pi:0);
   shape(slit,arch,side*19,98,0,1,1,1,steel,trim);
   for(let i=1;i<=5;i++){
    const x=19+i*15,r=Math.sqrt(103*103-x*x)/101.5;
    shape(slit,arch,side*x,98,0,.32,r,r,0x96a7b4,trim);
   }
  }
  // Open truss between the mirror cell and the baffled aperture.
  const axis=slit.clone().multiply(new T.Matrix4().makeTranslation(0,98,0))
   .multiply(new T.Matrix4().makeRotationX(tilt));
  for(const [d,w,h,c] of [[86,35,44,steel],[105,37,7,navy],[110,36,3,signal],
    [141,37,4,steel],[149,36,12,ivory],[155,39,4,navy],[157,33,1,0x101e2d],[158,25,1,0x244b62]]){
   shape(axis,drum,0,d,0,w,h,w,c,trim);
  }
  for(let i=0;i<8;i++){
   const truss=axis.clone().multiply(new T.Matrix4().makeRotationY(tau*i/8));
   strut(truss,-6,110,6,141,15,2.2,i%2?steel:ivory,trim);
   b(truss,-6,125,15,1.5,31,1.5,navy,trim);
  }
  ring(95,218,9,navy);ring(89,215,5,signal);ring(100,221,3,frost);
  // Snow-covered gallery and service wing on the same foundation.
  b(outpost,143,-7,0,102,43,96,slate);
  b(outpost,142,34,0,84,43,78,cedar);
  b(outpost,142,56,0,96,8,93,navy,trim);
  b(outpost,142,61,0,98,4,94,frost);
  b(outpost,142,52,0,94,3,91,signal,trim);
  for(let i=0;i<5;i++)pane(outpost,115+14*i,34,40,11,23,i+3);
  for(const x of [146,167]){
   b(outpost,x,68,0,9,14,12,steel,trim);
   b(outpost,x,76,0,13,3,16,navy,trim);
  }
  railing(outpost,148,15,48,87,13);
  b(outpost,0,34,109,42,39,26,cedar);
  for(const side of [-1,1]){
   pane(outpost,side*8,33,123,12,28,3);
   lamp(outpost,side*19,43,125,4);
  }
  b(outpost,0,54,114,52,5,34,navy,trim);
  b(outpost,0,57,114,53,2,35,frost);
  for(let i=0;i<9;i++)b(outpost,0,-5-i*1.5,127+i*5,43+i*2,42-i*3,6,steel);
  for(const side of [-1,1]){
   const x=side*23;
   strut(outpost,x,15,x,31,129,2,steel);
   strut(outpost,x,0,x,16,167,2,steel);
   const handrail=outpost.clone().multiply(new T.Matrix4().makeTranslation(x,23,148))
    .multiply(new T.Matrix4().makeRotationX(.375));
   b(handrail,0,0,0,2,2,42,steel,trim);
   lamp(outpost,x,31,129,3);
  }
  lamp(outpost,89,112,50,6,0xfb5946);
  const wire=frame(836,470,-6);
  const line=x=>.000051*x*x+.051*x;
  for(let i=-35;i<=35;i++){
   const x=i*44;
   for(const h of [0,10])b(wire,x,line(x)+h,0,46,2.1,2,ink,false,Math.atan(.000102*x+.051));
  }
  for(const x of [-1170,-650,695,1034]){
   const y=line(x);
   // Offset the pylon behind the running gear, with a cantilevered head.
   const tower=wire.clone().multiply(new T.Matrix4().makeTranslation(0,0,-49));
   b(tower,x,y+15,25,15,6,55,steel,trim);
   b(tower,x,y-225,0,8,482,16,slate);b(tower,x,y+15,0,44,8,21,ink);
   for(const s of [-1,1]){
    strut(tower,x,y+12,x+s*60,y-500,0,6,slate);
    for(let k=0;k<9;k++)strut(tower,x+s*(9+k*4),y-47-k*40,x-s*(13+k*4),y-87-k*40,2,2,0x75717b);
   }
   lamp(tower,x,y+21,0,6,0xff4933);
  }
  // Roll along the local tangent. The cabin swings from the centre pin,
  // independently of the changing cable slope.
  const carriage=new T.Group();
  carriage.name='Cable bogies';
  mover.name='Gondola';
  group.add(carriage);
  const unit=new T.Vector3().setFromMatrixScale(wire).x;
  const suspension=76;
  const drop=new T.Vector3();
  route=t=>{
   const x=955*Math.sin(t*.048-.45);
   const pos=new T.Vector3(x,line(x)+4,0).applyMatrix4(wire);
   return {x:x+836,y:535-line(x),z:pos.z,pos,slope:Math.atan(.000102*x+.051)};
  };
  animate=(t,age,q)=>{
   carriage.position.copy(mover.position);
   carriage.rotation.set(-.218,0,q.slope);
   carriage.scale.setScalar(unit);
   mover.scale.setScalar(unit);
   mover.rotation.set(-.218,.19,.016*Math.sin(t*1.36));
   mover.position.add(drop.set(0,-suspension*unit,0).applyQuaternion(mover.quaternion));
  };
  // Two pivoting bogies and a forked yoke. The upper pin is the origin
  // of the carriage and the lower pin travels with the hanging cabin.
  b(carriage,0,-6,0,47,4,9,navy,trim);
  for(const side of [-1,1]){
   for(const offset of [-5,5]){
    const x=side*16+offset;
    shape(carriage,hoop,x,0,2,9,9,11,steel,trim);
    shape(carriage,ball,x,0,3,5,5,5,ink,trim);
    strut(carriage,x,0,side*16,-6,5,2.5,steel,trim);
   }
   strut(carriage,side*16,-6,0,0,4,3,navy,trim);
   strut(mover,0,57,side*25,35,0,3,steel,trim);
   strut(mover,0,57,side*13,35,0,2,navy,trim);
  }
  shape(carriage,ball,0,0,5,8,8,7,signal,trim);
  b(mover,0,57,0,5,38,6,navy,trim);
  // A curved skirt and sloping shoulders wrap the panoramic glazing.
  const shell=new T.Shape();
  shell.moveTo(-33,-32);
  shell.quadraticCurveTo(-43,-32,-46,-16);
  shell.quadraticCurveTo(-50,1,-44,22);
  shell.quadraticCurveTo(-42,30,-33,30);
  shell.lineTo(33,30);
  shell.quadraticCurveTo(42,30,44,22);
  shell.quadraticCurveTo(50,1,46,-16);
  shell.quadraticCurveTo(43,-32,33,-32);
  shell.closePath();
  shape(mover,pressed(shell,1.3),0,0,0,1,1,21,signal,enamel);
  plate(0,7,0,92,42,55,navy,trim);
  plate(0,29,0,88,6,57,ivory);
  plate(0,32,0,77,3,48,frost);
  plate(0,35,0,57,4,35,steel,trim);
  plate(0,-33,0,68,5,44,navy,trim);
  plate(0,-15,27.4,90,2,1.2,ivory);
  for(const side of [-1,1]){
   glazing(side*29,7,28,24,34,side+2);
   plate(side*7.5,-2,28,15,56,2,ink,trim);
   plate(side*7.5,-2,29,13.5,54,1,signal);
   glazing(side*7.5,7,29.7,11.5,34,side+4);
   b(mover,side*7.5,-15,30,13,2,1,ivory);
   b(mover,side*3,-17,31,1,7,1,steel,trim);
   for(const z of [-11,11]){
    shape(mover,rolled,side*48,7,z,20,30,1.4,ink,trim,0,pi/2);
    shape(mover,rolled,side*48.8,7,z,17,28,1,0xc18a60,glass,0,pi/2);
   }
   for(let i=0;i<3;i++)b(mover,side*24,-21-i*2,27.6,10,.85,1,navy,trim);
   shape(mover,hoop,side*37,-21,28,6,6,6,steel,trim);
   lamp(mover,side*37,-21,29,3.7);
  }
  plate(0,-29,31,32,2,5,steel,trim);
  for(let x=-575;x<=2300;x+=23+rand()*36){
   const foot=834+44*Math.cos(x*.008);
   const f=frame(x,foot,-4);
   const clearance=foot-602+line(x-836);
   pine(f,0,-22,0,Math.min(clearance,126+rand()*169));
  }
 }
 // Short local events, with a still composition when reduced motion is on.
 const sparks=new T.Group();group.add(sparks);
 const trails=[];
 if(alpine){
  for(let i=0;i<8;i++){
   const origin=frame(480+i*105,i%2?41:96,-26);
   const vertices=[-93*.46,48*.46,0,-93,48,0];
   colour.setHex([0xffb778,0xf47dab,0x88e9fe][i%3]);
   const tints=[0,0,0,colour.r,colour.g,colour.b];
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('color',new T.Float32BufferAttribute(tints,3));
   const lines=new T.LineSegments(g,new T.LineBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}));
   origin.decompose(lines.position,lines.quaternion,lines.scale);
   sparks.add(lines);trails.push({lines,start:lines.position.clone(),unit:lines.scale.x});
  }
 }
 for(const {host,g,material,parts} of batches.values()){
  const mesh=new T.InstancedMesh(g,material,parts.length);
  parts.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,colour.setHex(c))});
  host.add(mesh);
 }
 batches.clear();
 let event=-100,still=false;
 function update(t){
  clock.value=t;
  const q=route(t);
  mover.position.copy(q.pos||p(q.x,q.y,q.z));
  if(river){
   mover.scale.setScalar(px(q.z,q.y));
   mover.rotation.set(-.218,.06,0);
  }
  const age=t-event;
  animate(t+(age<5&&!still?age*3:0),age,q);
  festival?.update(age,still);
  sparks.visible=alpine&&age>=0&&age<4.5;
  if(sparks.visible)trails.forEach(({lines,start,unit},i)=>{
   const progress=still?.52:(age-i*.28)/1.85;
   lines.visible=progress>=0&&progress<=1;
   if(!lines.visible)return;
   lines.position.copy(start);lines.scale.setScalar(unit);
   lines.position.y-=unit*progress*progress*158;
   lines.position.x+=unit*progress*305;
   lines.material.opacity=Math.sin(progress*pi);
  });
 }
 function dispose(){
  group.removeFromParent();
  const resources=new Set();
  group.traverse(o=>{
   if(o.isInstancedMesh)o.dispose();
   if(o.geometry)resources.add(o.geometry);
   if(o.material&&!shared.has(o.material))resources.add(o.material);
  });
  for(const item of resources)item.dispose();
 }
 return {group,windows,landmark,route,update,dispose,play(t,freeze,width=1050){event=t;still=freeze;festival?.play(width)}};
}
