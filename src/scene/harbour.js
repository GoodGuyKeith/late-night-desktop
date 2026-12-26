// One horizontal plane for the channel, boats and coastline. Local units
// match the reference view at the centre of the crossing.
export function harbour(T,{p,px,referenceCamera,group,mover,clock,mood,shape,b,lamp,rail,glass,wet,mass,trim,foliage,noise,mobile}){
 const pi=Math.PI,tau=2*pi,unit=px(-9,535),origin=p(836,535,-9);
 function frame(x,y,z,scale=1,yaw=0){
  const f=new T.Matrix4().makeRotationY(yaw);
  f.scale(new T.Vector3().setScalar(scale*unit));
  return f.setPosition(origin.x+x*unit,origin.y+y*unit,origin.z+z*unit);
 }
 const base=frame(0,0,0),local=new T.Group();
 base.decompose(local.position,local.quaternion,local.scale);
 group.add(local);
 const ink=0x1a2b3c,iron=0x4c5e69,ivory=0xe1d2b7,brick=0xa44b38;
 const cylinder=new T.CylinderGeometry(.5,.5,1,14);
 const stone=new T.IcosahedronGeometry(.5,0);
 const spray=new T.IcosahedronGeometry(.5,0);
 const boat=new T.Vector4(),eye=referenceCamera.position.clone().sub(origin).divideScalar(unit);
 // Cast the line of sight through each wave to the light sources beyond
 // it. The reflections stay registered when the camera pans and zooms.
 const grain=`
  float hash(vec2 p){
   vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);
   return fract((q.x+q.y)*q.z);
  }
  float n(vec2 p){
   vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
    mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
  }`;
 const ocean=new T.Mesh(new T.PlaneGeometry(6600,3100).rotateX(-pi/2).translate(0,0,161),new T.ShaderMaterial({
  uniforms:{clock,mood,boat:{value:boat},eye:{value:eye}},
  vertexShader:`varying vec2 v;void main(){v=position.xz;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:grain+`
   varying vec2 v;uniform float clock;uniform vec3 mood,eye;uniform vec4 boat;
   float gaussian(float d){return exp(-d*d);}
   void main(){
    float t=clock*.57;
    float swell=n(v*vec2(.018,.074)+vec2(t*.31,t*.52));
    float crest=n(v*vec2(.058,.39)+vec2(-t*.7,2.3*swell+t));
    float fine=n(v*vec2(.27,.78)+vec2(t,crest*2.-t*.6));
    float wave=swell*.32+crest*.47+fine*.21-.5;
    float farSea=1.-smoothstep(-600.,380.,v.y);
    vec3 c=mix(vec3(.041,.078,.128),vec3(.22,.265,.37),farSea);
    c+=vec3(.37,.126,.035)*mood.x*farSea;
    c+=wave*(.24+.1*farSea)*smoothstep(-1620.,-210.,v.y);
    vec2 ray=(v-eye.xz)/(eye.z-v.y);
    float x=v.x+ray.x*(v.y+335.)+wave*95.;
    float glint=smoothstep(.025,.325,wave);
    float island=1.-smoothstep(176.,282.,abs(x-635.));
    float d=v.y+335.+wave*49.;
    c*=1.-.64*island*exp(-abs(d)*.0038);
    c*=1.-.4*smoothstep(260.,560.,-x)*exp(-abs(v.y+385.)*.004);
    float city=pow(.5+.5*sin(x*.093+sin(x*.04)*3.),8.)*smoothstep(310.,580.,-x);
    float lights=1.5*gaussian((x-635.)/26.)+.62*gaussian((x-726.)/35.)+
      .63*gaussian((x-437.)/17.)+.8*city;
    c+=vec3(1.,.62,.28)*lights*(glint+.088)*exp(-abs(d)*.00184);
    // The ferry obscures skylight. The salon casts a broken amber band.
    vec2 delta=v-boat.xy;
    float span=abs(boat.z)*75.+18.;
    float side=delta.y+delta.x*boat.z*boat.w;
    float along=delta.x+ray.x*side+wave*20.;
    float mask=(1.-smoothstep(.78,1.16,abs(along)/span))*smoothstep(-30.,-8.,side);
    float shadow=exp(-max(0.,side)*.012)*mask;
    c*=1.-.77*shadow;
    float cabin=gaussian(along/(span*.65))*pow(.5+.5*sin(along*.27+wave*4.),3.);
    c+=vec3(1.,.57,.21)*(glint+.05)*cabin*shadow*smoothstep(12.,53.,side);
    c+=vec3(.33,.22,.13)*gaussian((x-635.)/130.)*glint*gaussian((d-340.)/215.);
    c+=vec3(.54,.18,.1)*gaussian((x+246.)/11.)*glint*exp(-abs(d)*.004);
    c+=vec3(.34,.48,.56)*smoothstep(.29,.47,wave)*smoothstep(-1480.,-100.,v.y);
    c=mix(c,vec3(.38,.45,.54),mood.y*(.34+farSea*.37));
    gl_FragColor=vec4(c*(1.-.34*mood.z),1.);
   }`
 }));
 local.add(ocean);
 // A closed circuit with two straight legs and tangent semicircles.
 // Distance is measured in the harbour plane, independent of camera zoom.
 const half=449,radius=110,speed=18;
 // Ease the rudder in over the first and last 14 percent of each turn.
 // Integrate the tangent once, then sample by distance at render time.
 const countArc=2048,bendX=[0],bendZ=[0],ramp=.14;
 const ease=u=>u<ramp?u*u/(2*ramp):u-ramp/2;
 const yaw=u=>pi*(u>.5?1-ease(1-u)/(1-ramp):ease(u)/(1-ramp));
 for(let i=0;i<countArc;i++){
  const angle=yaw((i+.5)/countArc);
  bendX.push(bendX[i]+Math.cos(angle)/countArc);
  bendZ.push(bendZ[i]+Math.sin(angle)/countArc);
 }
 const arc=2*radius/bendZ[countArc],loop=4*half+2*arc;
 function course(t,out){
  const distance=t*speed+294,laps=Math.floor(distance/loop);
  const s=distance-laps*loop;
  const leg=s<2*half+arc?0:1,sign=leg?-1:1;
  const u=s-leg*(2*half+arc),turn=Math.max(0,(u-2*half)/arc);
  const i=Math.min(countArc-1,Math.floor(turn*countArc)),fraction=turn*countArc-i;
  const along=sign*(Math.min(half,u-half)+arc*T.MathUtils.lerp(bendX[i],bendX[i+1],fraction));
  const across=sign*(radius-arc*T.MathUtils.lerp(bendZ[i],bendZ[i+1],fraction));
  const angle=.055;
  out.x=along*Math.cos(angle)+across*Math.sin(angle);
  out.z=across*Math.cos(angle)-along*Math.sin(angle);
  out.heading=laps*tau+leg*pi+yaw(turn)+angle;
  return out;
 }
 const vesselScale=.71;
 function route(t){
  const q=course(t,{});
  const pos=new T.Vector3(q.x,vesselScale*12.4,q.z).applyMatrix4(base);
  const screen=pos.clone();screen.y+=unit*19;screen.project(referenceCamera);
  return {x:(1+screen.x)*836,y:(1-screen.y)*470.5,z:pos.z,pos,heading:q.heading};
 }
 // Wake stations follow previous stern positions, so foam remains in the
 // water during a turn. The strip is updated in place with no history buffer.
 const count=42,ribbon=new T.PlaneGeometry(1,1,1,count);
 const attr=ribbon.attributes.position;
 attr.setUsage(T.DynamicDrawUsage);
 const wake=new T.Mesh(ribbon,new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{clock},
  vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:grain+`uniform float clock;varying vec2 v;
   void main(){
    float t=clock*.43,a=1.-v.y,x=abs(v.x-.5)*2.;
    float foam=n(vec2(v.x*34.,a*118.-t*9.));
    float swirl=n(vec2(v.x*9.+foam,a*17.-t*2.));
    float bow=.53*smoothstep(0.,.21,a)+.22*a;
    float edge=exp(-abs(x-bow+.16*(swirl-.5))*15.);
    float churn=(1.-smoothstep(.1,.68,x))*smoothstep(.39,.52,a);
    float alpha=(.88*edge+.44*churn)*(.07+swirl*foam*1.9)
      *smoothstep(0.,.065,a)*(1.-smoothstep(.44,1.,a));
    gl_FragColor=vec4(.72,.83,.86,alpha);
   }`
 }));
 wake.frustumCulled=false;local.add(wake);
 const history={};
 function sail(t,q){
  const now=course(t,history);
  boat.set(now.x,now.z,Math.cos(q.heading),Math.sin(q.heading));
  mover.scale.setScalar(unit*vesselScale);
  mover.position.y+=unit*(.45*Math.sin(t*1.26)+.22*Math.sin(t*2.1));
  mover.rotation.set(.009*Math.sin(t*1.07),q.heading,.005*Math.sin(t*1.34),'YXZ');
  for(let j=0;j<=count;j++){
   const a=j/count;
   const aft=97-a*374;
   const c=course(t+Math.min(0,aft+91)/speed,history);
   const dx=Math.cos(c.heading),dz=-Math.sin(c.heading);
   for(let k=0;k<2;k++){
    const w=(2*k-1)*(37+a*a*66);
    attr.setXYZ(j*2+k,c.x+dx*Math.max(-91,aft)-dz*w,.85,c.z+dz*Math.max(-91,aft)+dx*w);
   }
  }
  attr.needsUpdate=true;
 }
 // Distant headlands recede on opposite sides of the shipping lane.
 // Keep open water and a low horizon behind the ferry.
 function coast(depth,colour,profile){
  const points=[],tones=[],indices=[],tint=new T.Color();
  for(let i=0;i<=740;i++){
   const x=i*8-2960;
   const height=profile(x)+noise(x/116,depth)*13+noise(x/29,depth)*5+noise(x/9,depth)*3+noise(x/5,depth)*2;
   for(const h of [0,.12,.27,.45,.68,.8,1]){
    const z=depth+54*h;
    points.push(x+58*h,height*(1-h)-4,z);
    tint.setHex(colour).multiplyScalar(.79+.48*h+.19*noise(x/72,h)+.095*noise(x/24,h*3));
    tones.push(tint.r,tint.g,tint.b);
   }
   if(i)for(let j=0;j<6;j++){
    const k=7*i+j;
    indices.push(k-7,k-6,k,k,k-6,k+1);
   }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setAttribute('color',new T.Float32BufferAttribute(tones,3));g.setIndex(indices);
  const mat=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
  mat.onBeforeCompile=shader=>{
   shader.uniforms.mood=mood;
   shader.fragmentShader='uniform vec3 mood;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    outgoingLight=mix(outgoingLight,vec3(.22,.27,.34),mood.y*.62);
    outgoingLight*=vec3(1.+.63*mood.x,1.,1.-.23*mood.x)*(1.-.36*mood.z);
    #include <opaque_fragment>`);
  };
  local.add(new T.Mesh(g,mat));
 }
 const hill=(x,c,w)=>Math.exp(-(((x-c)/w)**2));
 coast(-1450,0x474f6c,x=>54+105*hill(x,-930,623)+67*hill(x,640,410)+32*noise(x/440,4));
 coast(-1120,0x34435c,x=>-16+110*hill(x,510,440)+118*hill(x,-690,389)+70*hill(x,-1430,720));
 coast(-814,0x223449,x=>-31+105*hill(x,-644,540)+131*hill(x,914,633));
 for(let i=0;i<138;i++){
  const x=-1430+21*i+noise(i,9)*8;
  if(noise(x/80,8)<-.18||Math.abs(x-85)<244)continue;
  const height=8+noise(i,8)*4;
  b(base,x,1,-745,33,4,23,0x263440);
  b(base,x,height*.5,-745,18,height,14,0x384053);
  shape(base,stone,x,height,-745,26,7,20,iron);
  for(let k=0;k<4;k++)b(base,x+k*5-7,height-3,-737,1.5,1.6,1,
   noise(i,k)>.18?0xfab36f:0x3a485d,glass);
  if(i%3===0)b(base,x,3,-727,3,2,3,0xffc87c,glass);
 }
 function rod(f,a,c,r,tint,material=wet){
  const start=new T.Vector3(...a),end=new T.Vector3(...c);
  const delta=end.clone().sub(start),length=delta.length();
  const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());
  const m=new T.Matrix4().compose(start.lerp(end,.5),q,new T.Vector3(r,length,r));
  shape(f.clone().multiply(m),cylinder,0,0,0,1,1,1,tint,material);
 }
 // Bent trunks and irregular fans of needles along the windward edge.
 function pine(f,x,y,z,h,seed){
  const bend=h*(.13+.14*noise(seed,1));
  const elbow=[x+bend,y+h*.42,z];
  rod(f,[x,y-5,z],elbow,h*.094,0x392f32,mass);
  rod(f,elbow,[x+bend*.6,y+h*.93,z],h*.065,0x403238,mass);
  for(let j=0;j<(seed>=0&&seed<55?5:9);j++){
   const side=j%2?1:-1,v=.49+j*.069;
   const u=x+bend+side*h*(1.13-v)*(.43+.15*noise(seed,j));
   const top=y+h*v;
   rod(f,[x+bend*.83,top-h*.11,z],[u,top,z],h*.037,0x302936,mass);
   for(let k=0;k<5;k++){
    const w=h*(.18+.105*noise(j+k,seed));
    shape(f,spray,u+w*.8*noise(k,seed+j),top+noise(seed+k,j)*h*.042,z+w*noise(k,j)*.6,
     w*1.74,w*.57,w,[0x203f38,0x34584a,0x192e32,0x48614a,0x264137][k],foliage,noise(k,j)*.26);
   }
  }
 }
 // The island has a continuous rock skirt from below the tide line to a
 // grassy saddle. Separate rings carry bedding planes around the headland.
 const island=frame(635,0,-335);
 const points=[],tones=[],indices=[],colour=new T.Color(),n=mobile?128:224;
 const rings=[[-9,1.04],[4,1.02],[9,.98],[15,.93],[22,.925],[30,.89],
  [32,.84],[46,.82],[54,.77],[60,.755],[65,.72],[71,.68],[76,.60],[79,.51],[80,.37],[80,0]];
 for(let i=0;i<=n;i++){
  const a=i*tau/n,dx=Math.cos(a),dz=Math.sin(a);
  const jag=17*noise(dx*6,dz*6)+7*noise(dx*23,dz*23);
  const ridge=21*Math.sin(3*a)+25*Math.cos(5*a)+jag;
  const flank=Math.max(0,dx)*.4+Math.max(0,-dx)*.29;
  for(let j=0;j<rings.length;j++){
   const [h,r]=rings[j],fault=noise(dx*16+j*.16,dz*16);
   const u=r*(279+ridge+fault*13)*dx+37*r*r*dx;
   const z=r*(146+ridge*.63+fault*9)*dz;
   const y=h*(1-flank*r*r)+r*(fault*5+noise(dx*4,dz*4)*8)+18*dx*r*(1-r)*h/40;
   points.push(u,y,z);
   const grass=j>=11+Math.round(fault*1.7);
   colour.setHex(grass?0x536345:j<3?0x252e3d:j%3===0?0x46505d:0x384450);
   colour.multiplyScalar(.89+.29*fault-.15*dx+.09*noise(i,j));
   tones.push(colour.r,colour.g,colour.b);
   if(i&&j){
    const k=i*rings.length+j,l=k-rings.length;
    indices.push(l-1,k-1,k,l-1,k,l);
   }
  }
  if(i%2===0&&dz>-.35){
   const x=dx*(316+ridge),z=dz*(146+ridge*.63);
   const w=14+12*noise(i,5);
   for(let k=0;k<3;k++)shape(island,stone,x+noise(i,k)*12,1+k*4,z-k*6,w*1.7,w*.71,w,
    k===0?0x293847:0x4c5360,wet,noise(i,k)*.34,a);
   for(let k=0;k<3;k++)b(island,x+noise(k,i)*14,.7,z+13+6*k,7+7*noise(i,k),.36,2.4,0x829ba6,glass);
  }
 }
 const cliff=new T.BufferGeometry();
 cliff.setAttribute('position',new T.Float32BufferAttribute(points,3));
 cliff.setAttribute('color',new T.Float32BufferAttribute(tones,3));
 cliff.setIndex(indices);cliff.computeVertexNormals();
 const rock=new T.MeshStandardMaterial({vertexColors:true,roughness:.91,flatShading:true,side:T.DoubleSide,emissive:0x0b111c});
 rock.onBeforeCompile=shader=>{
  shader.uniforms.mood=mood;
  shader.vertexShader='varying vec3 cliff;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n cliff=position;');
  shader.fragmentShader='varying vec3 cliff;uniform vec3 mood;\n'+grain+'\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 p=vec2(cliff.x+cliff.z*.41,cliff.y);
   float chip=n(p*.53),seam=n(vec2(p.x*.058,p.y*.32+p.x*.07)+chip*.48);
   outgoingLight*=.49+.51*seam+.32*chip;
   vec3 pool=vec3(0.);
   pool+=vec3(.25,.118,.034)*exp(-length(cliff-vec3(-151.,69.,86.))*.064);
   pool+=vec3(.27,.135,.049)*exp(-length(cliff-vec3(-45.,47.,121.))*.064);
   pool+=vec3(.31,.129,.047)*exp(-length(cliff-vec3(88.,90.,35.))*.054);
   outgoingLight+=pool;
   outgoingLight=mix(outgoingLight,vec3(.14,.21,.31),.085+.45*mood.y);
   #include <opaque_fragment>`);
 };
 const crag=new T.Mesh(cliff,rock);
 island.decompose(crag.position,crag.quaternion,crag.scale);group.add(crag);
 for(const [x,y,z,h] of [[-133,64,-23,48],[-109,70,-42,72],[-66,75,-53,54],[54,75,-70,57],
  [128,63,-46,76],[152,56,-25,49],[176,42,26,47],[166,50,20,32],[95,65,46,29],[-117,59,58,25]]){
  pine(island,x,y,z,h,x);
 }
 for(let j=0;j<130;j++){
  const a=j*.32,r=.58+noise(j,19)*.069;
  const x=275*r*Math.cos(a),z=143*r*Math.sin(a);
  if(x<0&&z>0)continue;
  shape(island,spray,x,69-9*Math.abs(Math.cos(a)),z,19+10*noise(j,8),9,15,0x425634,foliage);
 }
 // Keeper's quarters with a slate gable, dormer, sash windows and chimney.
 function house(f,x,y,z,w,h,tint,roof){
  b(f,x,y+h/2,z,w,h,43,tint);
  b(f,x,y-6,z,w+4,14,46,iron,wet);
  for(const s of [-1,1]){
   const slope=f.clone().multiply(new T.Matrix4().makeTranslation(x,y+h+7,z+s*12))
    .multiply(new T.Matrix4().makeRotationX(s*.57));
   b(slope,0,0,0,w+10,3,31,roof,wet);
   for(let i=0;i<6;i++)b(slope,0,1.7,i*5-12,w+10,.8,1,0x65606a,wet);
  }
  b(f,x,y+h+16,z,w+12,3,4,iron,wet);
  for(let j=0;j<7;j++)b(f,x,y+h+j*2,z,w,2.3,43-j*6,tint);
  b(f,x+w*.29,y+h+13,z-3,10,29,9,brick);
  b(f,x+w*.29,y+h+28,z-3,12,3,11,iron,wet);
  for(const s of [-1,1]){
   const u=x+s*w*.27;
   b(f,u,y+h*.56,z+22,15,18,2,ink);
   b(f,u,y+h*.56,z+23.3,12,15,1,0xffc887,glass);
   b(f,u,y+h*.56,z+24,1,16,1,iron);
   b(f,u,y+h*.6,z+24,13,1,1,iron);
   b(f,u,y+h*.56-9,z+24,17,2,4,ivory);
  }
  b(f,x,y+11,z+22,12,22,2,0x254348);
  b(f,x,y+24,z+26,21,2,11,roof,wet);
  lamp(f,x,y+21,z+25,2.6);
 }
 // Staggered ledges at the high-water mark, with dark wet rock below.
 for(let i=0;i<59;i++){
  const a=i*.36,side=i%2?1:-1;
  const u=side*(204+noise(i,9)*55),v=52+noise(i,5)*36;
  const h=26+noise(i,7)*14;
  shape(island,stone,u,h*.36,v,55+noise(i,2)*34,h,48,0x394151,wet,noise(i,1)*.39,a);
 }
 house(island,91,79,4,76,32,ivory,brick);
 lamp(island,90,102,31,4);
 for(let i=0;i<8;i++)b(island,26+i*5,83-i*.92,50,6,6,14,0x786e67,wet);
 b(island,65,76,46,107,3,13,0x958572,wet);
 rail(island,85,78,53,71,8,iron);
 // A switchback from the keeper's terrace down to the landing.
 const path=[[-12,87,44],[-108,75,80],[-151,64,88],[-45,41,123],[-153,16,145],[-198,12,126]];
 for(let j=1;j<path.length;j++){
  const [x,y,z]=path[j-1],[u,v,w]=path[j];
  const count=Math.ceil(Math.hypot(x-u,z-w)/5);
  const at=(t,h=0)=>[x+(u-x)*t,y+(v-y)*t+h,z+(w-z)*t+7];
  for(let i=0;i<=count;i++){
   const [a,h,d]=at(i/count);
   b(island,a,h-2,d-9,5.8,5,17,0x867c72,wet);
   if(i%3===0)rod(island,[a,h-2,d],[a,h+9,d],1.3,iron);
   if(i%7===0)b(island,a,h*.5-1,d-6,3,h+2,4,ink);
  }
  for(const h of [4,8])rod(island,at(0,h),at(1,h),1.1,ivory);
  const point=at(1);
  b(island,u,v-2,w,15,4,18,0x736459,wet);
  for(const dx of [-6,6])b(island,u+dx,v*.5-2,w+7,3,v+4,3,iron);
  b(island,point[0],v+9,point[2],2,20,2,ink);
  lamp(island,point[0],v+20,point[2],4);
 }
 b(island,-202,10,127,76,5,32,0x805948,wet);
 for(let i=0;i<5;i++){
  const x=-234+i*16;
  b(island,x,5,142,4,25,4,0x433639);
  b(island,x,17,142,5,2,5,ivory);
 }
 // Local grasses and patches of heath collect in the seams above the landing.
 for(let j=0;j<19;j++){
  const a=.22+j*.142,r=.55+.064*noise(j,4);
  const u=315*r*Math.cos(a),z=145*r*Math.sin(a);
  const y=75-11*Math.abs(Math.cos(a))+noise(j,1)*3;
  if(u>-156&&u<0&&z>65)continue;
  for(let i=0;i<13;i++){
   const x=u+noise(i,j)*14,w=6+4*noise(j,i);
   shape(island,spray,x,y+noise(j,i+13)*3,z+noise(i,j+8)*10,w*1.7,w,w,
    [0x385238,0x475b39,0x647046,0x324f38][i%4],foliage);
  }
 }
 const light=frame(635,62,-335,.79).multiply(new T.Matrix4().makeRotationX(-pi/12));
 // A sheltered fishing quay across the channel from the lighthouse.
 b(base,-1010,6,-442,1330,25,160,0x40495b);
 b(base,-1010,19,-362,1332,4,9,iron,wet);
 for(let j=0;j<19;j++){
  const x=-390-j*66;
  const h=31+14*noise(j,56);
  house(base,x,20,-410,52+noise(j,5)*9,h,j%2?0x8995a1:0xb1927e,j%3?ink:brick);
  if(j%3===0){
   b(base,x,45,-367,2,49,2,iron);
   lamp(base,x,70,-367,5);
  }
  for(let k=0;k<3;k++)b(base,x+22*k-16,9,-357,5,24,5,ink);
 }
 for(let j=0;j<55;j++){
  const x=-379-j*23;
  pine(base,x,10,-512,67+44*noise(x/95,3)+15*noise(j,9),j);
 }
 b(base,-295,6,-372,109,13,26,iron);
 b(base,-295,14,-372,111,3,29,ivory,wet);
 for(let j=0;j<8;j++)b(base,-245-j*15,7,-358,3,17,3,ink);
 shape(base,cylinder,-251,29,-373,12,31,12,brick);
 shape(base,cylinder,-251,45,-373,17,3,17,ink);
 lamp(base,-251,51,-373,6,0xff6546);
 return {light,sail,route,frame};
}
