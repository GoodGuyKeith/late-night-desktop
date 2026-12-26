import {terrainSheet} from './terrain.js?v=alps1';
// Riverside scenery is built in the same reference rays as the railway.
export function riverside(T,{group,p,frame,shape,noise,mood,clock,mobile}){
 const pi=Math.PI,tau=2*pi;
 let seed=45821;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const jitter=()=>random()-.5;
 const sheet=terrainSheet(T,{group,p,mood,clock});
 // A truncated volcanic cone. Drainage channels fan out from the rim.
 sheet('Summit',mobile?200:360,36,(u,t)=>{
  const a=(u-.5)*pi,r=27+306*t+326*t*t;
  const fold=noise(a*11,t*3)*.66+noise(a*32,t*6)*.27+noise(a*64,t*8)*.13;
  const x=1020+Math.sin(a)*(r+fold*18*t)-t*27;
  const y=87+313*t+3.4*Math.sin(a*3.7)+fold*(3+15*t)+noise(a*17,8)*2.4*(1-t);
  return [x,y,-46+Math.cos(a)*(.53+6*t),a,t];
 },`
  float a=v.x,t=v.y;
  vec2 q=vec2(a*22.,t*7.);
  float g=n(q*.49)+.38*n(q*1.3);
  q.x+=g*1.25;
  float gullies=n(q)+.47*n(q*2.3)+.23*n(q*5.1)+.09*n(q*11.);
  float face=clamp(.58-.38*sin(a)+.74*(gullies-.88),.07,1.);
  float snow=1.-smoothstep(.25,.31,t+.29*(.92-gullies)+.055*sin(11.*a)+.047*n(q*8.));
  vec3 basalt=mix(vec3(.034,.054,.105),vec3(.135,.164,.249),face);
  vec3 ice=mix(vec3(.124,.17,.272),vec3(.36,.4,.51),face);
  ice+=mood.x*vec3(.19,.055,.012)*face;
  vec3 c=mix(basalt,ice,snow*(.64+.32*face));
  float mist=smoothstep(.13,.95,t);
  float drift=n(vec2(a*2.+clock*.009,t*32.))+.32*n(vec2(a*8.,t*72.));
  mist+=.45*smoothstep(.54,1.16,drift)*smoothstep(.34,.62,t);
  c=mix(c,vec3(.137,.169,.256),min(1.,mist));
 `);
 // The valley floor is partly obscured by three overlapping forest spurs.
 for(let layer=0;layer<3;layer++){
  const profiles=[
   x=>211+93*Math.exp(-(((x-920)/390)**2))+49*noise(x/210,18),
   x=>310+47*Math.sin(x*.006+2.1)+29*noise(x/136,8),
   x=>357+39*Math.sin(x*.008-1.8)+26*noise(x/124,16)
  ];
  sheet('Forest ridge '+layer,mobile?660:1190,5,(u,t)=>{
   const x=-610+2892*u;
   const crest=profiles[layer](x)+noise(x/48,layer)*11+noise(x/16,layer)*4+noise(x/3,layer)*3;
   return [x,crest+t*346,-35+layer*6+t,x,t];
  },`
   float x=v.x,h=v.y;
   float trees=n(vec2(x*.39,h*114.))*.7+.3*n(vec2(x*.13+h*4.,h*63.));
   float slope=n(vec2(x*.009+h*1.8,h*3.))+.27*n(vec2(x*.04,h*7.));
   vec3 c=${['vec3(.067,.099,.168)','vec3(.031,.062,.106)','vec3(.014,.037,.062)'][layer]};
   c*=.72+.32*slope+.2*trees;
   float cloud=n(vec2(x*.005+clock*.006,h*8.))+.34*n(vec2(x*.013,h*18.));
   c+=vec3(.047,.057,.081)*smoothstep(.3,1.2,cloud)*smoothstep(.0,.22,h);
   c+=vec3(.018,.018,.03)*smoothstep(.02,.28,h);
  `);
 }
 // Branches are tapered tubes. Each tree has its own trunk and scaffold
 // limbs; the smaller forks grow relative to the tangent at their tips.
 const bark=new T.MeshStandardMaterial({color:0x422e36,roughness:.94,emissive:0x100b14});
 const bloomMat=new T.ShaderMaterial({uniforms:{mood},side:T.DoubleSide,
  vertexShader:`varying vec2 v;varying vec3 tint;attribute float shade;
   void main(){
    v=uv;tint=instanceColor*shade;
    gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
   }`,
  fragmentShader:`varying vec2 v;varying vec3 tint;uniform vec3 mood;
   void main(){
    float d=length(v),a=atan(v.y,v.x);
    float petal=.81+.19*cos(5.*a)-.09*pow(.5+.5*cos(5.*a),14.);
    if(d>petal)discard;
    vec3 c=tint*(.64+.46*d);
    c=mix(c,vec3(.66,.32,.11),.62*(1.-smoothstep(.035,.17,d)));
    c*=vec3(1.+mood.x*.55,1.,1.-mood.x*.13)*(1.-.52*mood.z);
    gl_FragColor=vec4(mix(c,vec3(.24,.29,.36),mood.y*.32),1.);
    #include <colorspace_fragment>
   }`});
 function sprayMesh(){
  const verts=[],tex=[],shade=[],faces=[];
  const count=mobile?32:53;
  for(let j=0;j<count;j++){
   const a=j*2.4,r=Math.sqrt(random())*.48;
   const x=Math.cos(a)*r,y=Math.sin(a)*r*.78;
   const z=.3-r*.49+jitter()*.3;
   const size=(.069+.093*random())*(mobile?1.22:1);
   const rotation=random()*tau,cs=Math.cos(rotation),sn=Math.sin(rotation);
   const light=(.78+y*.55+jitter()*.63);
   for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
    verts.push(x+size*(u*cs-v*sn),y+size*(v*cs+u*sn),z+size*(u*.23+v*.3));
    tex.push(u,v);shade.push(light);
   }
   const k=4*j;faces.push(k,k+1,k+2,k,k+2,k+3);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(tex,2));
  g.setAttribute('shade',new T.Float32BufferAttribute(shade,1));g.setIndex(faces);
  return g;
 }
 const sprays=[sprayMesh(),sprayMesh(),sprayMesh()];
 function tree(name,x,y,depth,scale,stem,limbs,palette,drape=0){
  const f=frame(x,y,depth);
  const root=new T.Group();root.name=name;
  f.decompose(root.position,root.quaternion,root.scale);root.scale.multiplyScalar(scale);
  group.add(root);
  const xyz=[],tri=[],sides=mobile?5:7;
  function branch(path,width,tip){
   const curve=new T.CatmullRomCurve3(path.map(q=>new T.Vector3(...q)));
   const rings=path.length*(width<3?1:3);
   const axes=curve.computeFrenetFrames(rings,false);
   for(let i=0;i<=rings;i++){
    const t=i/rings,c=curve.getPointAt(t),r=tip+(width-tip)*(1-t)**1.43;
    const start=xyz.length/3;
    for(let j=0;j<sides;j++){
     const a=tau*j/sides;
     const q=c.clone().addScaledVector(axes.normals[i],r*Math.cos(a))
      .addScaledVector(axes.binormals[i],r*Math.sin(a));
     xyz.push(q.x,q.y,q.z);
     if(i){
      const k=start+j,l=start+(j+1)%sides;
      tri.push(k-sides,l-sides,k,l-sides,l,k);
     }
    }
   }
   return curve;
  }
  function cluster(u,h,z,w,lum){
   const col=new T.Color(palette[Math.floor(random()*palette.length)]);
   col.multiplyScalar(lum*(.75+random()*.39));
   shape(root,sprays[Math.floor(random()*3)],u,h,z,w,w*(.77+random()*.49),w,col.getHex(),bloomMat,jitter()*2.8,jitter()*.8);
  }
  branch(stem,18,5);
  for(const [index,dx,dy,bend] of limbs){
   const [x0,y0,z0]=stem[index],z=jitter()*68;
   const path=[[x0,y0,z0],[x0+dx*.29,y0+dy*.27+bend,z*.25],
    [x0+dx*.62,y0+dy*.68+bend*.54,z*.78],[x0+dx,y0+dy,z]];
   const limb=branch(path,8.2,1.35);
   for(let j=0;j<6;j++){
    const t=.44+j*.112;
    const q=limb.getPoint(t);
    const side=j%2?1:-1;
    const tx=q.x+dx*.18+side*(16+random()*32),ty=q.y+random()*37+12,tz=q.z+jitter()*44;
    const m=[q.x*.45+tx*.55,q.y*.46+ty*.54+9,tz*.6+q.z*.4];
    branch([q.toArray(),m,[tx,ty,tz]],2.8,.46);
    const w=(28+random()*24)*(drape>100?.72:1);
    for(let k=0;k<7;k++){
     const offset=k<3?-1:1;
     const sy=ty+offset*random()*w*.54;
     cluster(tx+jitter()*w*1.3,sy,tz+jitter()*32,w*(.69+random()*.52),
      (.29+.21*offset+.13*(tz+50)/90)*(.8+.38*ty/510));
    }
    if(drape&&random()<.79){
     const drop=drape*(.29+random()*.78),curl=side*(7+random()*17);
     branch([[tx,ty,tz],[tx+curl,ty-drop*.37,tz+5],[tx+curl*.63,ty-drop,tz+14]],1.25,.18);
     for(let k=0;k<drop;k+=10){
      const v=k/drop;
      cluster(tx+curl*Math.sin(v*2.5)+jitter()*9,ty-k,tz+v*14,22-11*v,.28+random()*.29);
     }
    }
   }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(tri);g.computeVertexNormals();
  root.add(new T.Mesh(g,bark));
 }
 const blush=[0xffb3c8,0xffdbe0,0xe696b6,0xfba5bd],rose=[0xdd7498,0xf19ab5,0xc65d87,0xf9b7cb];
 const pearl=[0xffe7e7,0xffcad2,0xf0bad1,0xffe4d4];
 tree('Spreading cherry',158,736,-4.4,1,
  [[0,0,0],[16,96,5],[3,165,3],[33,237,9],[14,289,4],[37,337,-5]],
  [[2,-126,153,28],[2,133,112,7],[3,102,99,-19],[3,-94,131,19],[4,47,109,13],[5,-38,72,-5],[4,-139,39,11]],blush);
 tree('Weeping cherry',1458,734,-4.8,1,
  [[0,0,0],[-31,132,2],[-12,214,-3],[-46,294,8],[-58,363,2],[-96,428,1]],
  [[2,109,106,39],[3,-107,65,32],[3,73,115,23],[4,-112,75,12],[4,92,109,16],[5,-24,65,26]],rose,154);
 tree('Old leaning cherry',-263,716,-5.1,.88,
  [[0,0,0],[19,93,9],[62,157,0],[85,197,4],[141,238,2],[173,273,11]],
  [[1,-82,157,24],[2,1,166,21],[3,94,103,34],[3,132,15,5],[4,50,78,5]],rose);
 tree('Upright cherry',1900,715,-5.5,1.06,
  [[0,0,0],[-8,130,0],[11,178,2],[0,229,4],[-9,281,0],[0,350,-7]],
  [[2,-85,111,-13],[2,91,90,25],[3,-50,135,8],[3,47,144,4],[5,4,64,8]],pearl,42);
}
