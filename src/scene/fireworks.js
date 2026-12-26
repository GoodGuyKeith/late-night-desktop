// A single point batch per show. Every trail sample evaluates the same
// trajectory at an earlier time, independent of frame rate.
export function fireworks(T,{group,frame,mobile}){
 const age={value:0},scale={value:1};
 const lights=Array.from({length:3},()=>new T.Vector4());
 const geometry=new T.BufferGeometry();
 const material=new T.ShaderMaterial({
  transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,
  uniforms:{age,scale},
  vertexShader:`
   uniform float age,scale;
   attribute vec3 motion,tint;
   attribute vec4 timing,kind;
   varying vec3 light;
   varying float type;
   void main(){
    float elapsed=age-timing.x,life=timing.y,lag=timing.z,trail=timing.w;
    float t=elapsed-lag,seed=kind.y;
    type=kind.x;
    if(t<0.||t>life){
     gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;light=vec3(0.);return;
    }
    vec3 q=position;
    float k=t/life;
    float size=kind.z;
    if(type<-.5){
     // The comet slows as it reaches the break, leaving gold grit behind.
     q+=motion*(1.52*k-.52*k*k);
     q.x+=sin(k*9.+seed)*.85;
     q.y-=lag*lag*60.;
     light=tint*(1.-.62*k)*(1.-trail)*1.6;
     size*=1.-.7*trail;
    }else if(type>1.5){
     // The flash decays quickly. A wider cloud continues to drift.
     q.x+=t*12.;q.y+=t*5.;
     size*=.4+sqrt(k);
     light=tint*(.34*exp(-t*11.)+.043*(1.-k));
    }else{
     float drag=kind.w;
     float travel=(1.-exp(-drag*t))/drag;
     q+=motion*travel;
     q.y-=30.*(t-travel)/drag;
     q.x+=3.3*t*t;
     float cooling=smoothstep(.16,.96,k);
     vec3 hot=mix(tint,vec3(1.,.83,.58),.55*exp(-t*9.));
     vec3 ember=mix(hot,vec3(1.,.28,.045),cooling*.8);
     float flicker=.72+.28*sin(seed*53.+t*27.);
     if(type>.5)flicker*=.32+.68*pow(.5+.5*sin(t*37.+seed*109.),3.);
     float fade=(1.-smoothstep(.44,1.,k))*(1.-smoothstep(.67,1.13,elapsed/life));
     light=ember*fade*flicker*(lag==0.?3.3:1.42*pow(1.-trail,1.4));
     size*=(1.-.48*k)*(1.-.59*trail);
    }
    gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
    gl_PointSize=clamp(size*scale,1.,238.);
   }`,
  fragmentShader:`
   varying vec3 light;
   varying float type;
   void main(){
    vec2 uv=gl_PointCoord-.5;
    float r=dot(uv,uv);
    float falloff=exp(-r*29.)*.39+exp(-r*135.)+.08*exp(-r*14.);
    if(type>1.5)falloff=exp(-r*16.)*(.85+.15*cos(uv.x*34.+3.*sin(uv.y*23.)));
    gl_FragColor=vec4(light*falloff,1.);
   }`
 });
 const stars=new T.Points(geometry,material);
 stars.name='River festival';stars.frustumCulled=false;stars.visible=false;
 frame(836,0,-21).decompose(stars.position,stars.quaternion,stars.scale);
 group.add(stars);
 const palettes=[
  [0xffbe56,0xff5978,0x79edff],[0xff8261,0xbba1ff,0xffdb86],
  [0x76f2ca,0xffc677,0xff779d],[0xffab47,0xffdfb4,0x8bb6ff]
 ];
 let show=0,bursts=[],seed=25173;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const jitter=()=>rand()-.5;
 const colour=new T.Color();
 const capacity=mobile?15000:28000;
 const attrs={position:3,motion:3,tint:3,timing:4,kind:4};
 for(const [name,count] of Object.entries(attrs)){
  geometry.setAttribute(name,new T.BufferAttribute(new Float32Array(capacity*count),count).setUsage(T.DynamicDrawUsage));
 }
 const data=geometry.attributes;
 let cursor=0;
 function dot(x,y,z,vx,vy,vz,t,life,lag,tail,kind,seed,size,drag){
  data.position.setXYZ(cursor,x,y,z);
  data.motion.setXYZ(cursor,vx,vy,vz);
  data.tint.setXYZ(cursor,colour.r,colour.g,colour.b);
  data.timing.setXYZW(cursor,t,life,lag,tail);
  data.kind.setXYZW(cursor,kind,seed,size,drag);
  cursor++;
 }
 function play(width){
  cursor=0;bursts=[];
  const palette=palettes[show%palettes.length];
  const spread=Math.min(1,width/940),radius=.66+.34*spread;
  const spacing=spread*(.8+.2*spread);
  scale.value=mobile?1.12:1.53;
  function shell(at,x,y,r,pattern,c1,c2){
   x=(x+jitter()*55)*spacing;y+=jitter()*36;r*=radius*(.94+rand()*.14);
   const z=jitter()*72,flight=.83+rand()*.28,start=at-flight;
   const dx=jitter()*93*spread;
   colour.setHex(0xffb351);
   for(let i=0;i<65;i++){
    const f=i/65;
    dot(x-dx+jitter()*f*5,-412,z,dx,412+y,0,start,flight,.28*f,f,-1,dx,i?3:9,0);
   }
   colour.setHex(c1);
   dot(x,y,z,0,0,0,at,2.6,0,0,2,0,r*2.55,0);
   bursts.push({at,x:x+836,tint:colour.clone()});
   const willow=pattern==='willow',palm=pattern==='palm',ring=pattern==='ring';
   const count=Math.floor((mobile?.68:1)*(palm?84:ring?106:willow?145:181));
   const rotation=rand()*6.28,tilt=.52+rand()*.41;
   for(let i=0;i<count;i++){
    const inner=i<count*.21;
    const angle=rotation+(palm?i%11*Math.PI*2/11+jitter()*.079:i*2.39996+jitter()*.12);
    const latitude=ring&&!inner?jitter()*.035:palm?jitter()*.64:rand()*2-1;
    const radial=Math.sqrt(1-latitude*latitude);
    const xDir=Math.cos(angle)*radial,yDir=Math.sin(angle)*radial;
    const drag=willow?.78:palm?1.07:1.47;
    const power=r*(inner?.66:1)*(willow?.95:1.67)*(1+jitter()*(ring?.045:palm?.4:.19));
    const vx=power*xDir,vy=power*(ring&&!inner?yDir*tilt:yDir)+(willow?26:12);
    const vz=power*(ring&&!inner?yDir*Math.sqrt(1-tilt*tilt):latitude);
    const life=(willow?2.78:palm?2.13:1.58)*(.78+rand()*.41);
    const tail=willow?1.08:palm?.54:ring?.17:.27;
    const length=Math.floor((mobile?.7:1)*(willow?33:palm?28:ring?9:14));
    const spark=rand(),size=4.6+rand()*3.1;
    colour.setHex(inner||palm&&i%4===0?c2:c1);
    for(let j=0;j<length;j++){
     const f=j?(j+rand()*.6)/length:0;
     dot(x,y,z,vx,vy,vz,at,life,tail*f,f,willow&&i%3===0?1:0,spark,j?size*.69:size,drag);
    }
   }
  }
  const [a,b,c]=palette,side=show%2?-1:1;
  const cycle=['peony','willow','ring','palm'];
  shell(1.12,-134*side,-47,110,cycle[show%4],a,c);
  shell(1.85,158*side,-60,88,cycle[(show+2)%4],b,a);
  shell(3.1,-241*side,-85,82,show%2?'ring':'palm',c,a);
  shell(3.38,83*side,8,143,show%2?'peony':'willow',show%2?a:0xffc35b,b);
  shell(5.39,224*side,-72,77,'ring',b,c);
  shell(5.72,-198*side,-70,106,'peony',c,b);
  shell(6.16,6,18,142,show%2?'palm':'willow',a,0xffcc66);
  show++;
  for(const attr of Object.values(data)){
   attr.clearUpdateRanges();attr.addUpdateRange(0,cursor*attr.itemSize);attr.needsUpdate=true;
  }
  geometry.setDrawRange(0,cursor);
 }
 function update(t,still){
  stars.visible=t>=0&&t<9.7;
  age.value=still?4.26:t;
  for(const l of lights)l.set(0,0,0,0);
  if(!stars.visible)return;
  let index=0;
  for(const {at,x,tint} of bursts){
   const elapsed=age.value-at;
   if(elapsed<0||elapsed>2.6)continue;
   const f=.88*Math.exp(-elapsed*1.55)+.18*(1-elapsed/2.6);
   lights[index++%3].set(x,tint.r*f,tint.g*f,tint.b*f);
  }
 }
 return {play,update,lights};
}
