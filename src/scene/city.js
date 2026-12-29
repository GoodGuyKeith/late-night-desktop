import {landscape} from './landscape.js?v=ridge1';
// After Hours / exterior. Coordinates in the building sketches below are measured
// against the two supplied compositions, then back-projected ONCE onto real
// depth planes. All subsequent motion, shading, and parallax are in world space.
import {assemble,assembleInSteps} from './construction.js';

export function buildCity(T,scene,options){
  return assemble(citySteps(T,scene,options));
}
export function prepareCity(T,scene,options){
  return assembleInSteps(citySteps(T,scene,options));
}
function* citySteps(T, scene, {camera, referenceCamera = camera, glassZ = -.65, mobile = false, reducedMotion = false} = {}) {
  const group = new T.Group(); group.name = 'Rainy neighbourhood'; scene.add(group);
  referenceCamera.updateMatrixWorld(true);
  const W=1672, H=941, v=new T.Vector3(), eye=new T.Vector3(); referenceCamera.getWorldPosition(eye);
  const p=(x,y,z)=>{v.set(2*x/W-1,1-2*y/H,.12).unproject(referenceCamera);
    const t=(z-eye.z)/(v.z-eye.z); return new T.Vector3(eye.x+(v.x-eye.x)*t,eye.y+(v.y-eye.y)*t,z);};
  const px=(z,y=350)=>p(837,y,z).x-p(836,y,z).x;
  let seed=0x28a6b9; const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const pick=a=>a[Math.floor(rnd()*a.length)];
  const geometries=new Set(), materials=new Set(), geo=g=>(geometries.add(g),g), mat=m=>(materials.add(m),m);
  const box=geo(new T.BoxGeometry()), cyl=geo(new T.CylinderGeometry(.5,.5,1,12)), leaf=geo(new T.IcosahedronGeometry(.5,1)), 
    lowLeaf=geo(new T.IcosahedronGeometry(.5,0)), cone=geo(new T.ConeGeometry(.5,1,12));
  // x = sunset, y = fog, z = thunderstorm. Zero selects the rainy evening.
  const mood={value:new T.Vector3()},wetness={value:1};
  const white=0xffffff;
  const mass=mat(new T.MeshStandardMaterial({color:white,roughness:.83,metalness:.08,emissive:0x070911})),
        wet=mat(new T.MeshStandardMaterial({color:white,roughness:.29,metalness:.26,emissive:0x070b12})),
        foliage=mat(new T.MeshStandardMaterial({color:white,roughness:.97,flatShading:true,emissive:0x06090b})),
        lit=mat(new T.MeshBasicMaterial({color:white,toneMapped:false}));
  // Rain-dark mineral surfaces reflect the blue sky, not the desk's tungsten.
  // Keep real PBR lighting and normals; slight streaking, edge damp and layered
  // stone colour interrupt the perfectly smooth look of bare box primitives.
  function weather(m,mode){
    m.onBeforeCompile=sh=>{
      sh.uniforms.mood=mood;
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 cityP; varying vec3 cityL;')
        .replace('#include <project_vertex>',`cityL=position;
          #ifdef USE_INSTANCING
          cityP=(modelMatrix*instanceMatrix*vec4(transformed,1.0)).xyz;
          #else
          cityP=(modelMatrix*vec4(transformed,1.0)).xyz;
          #endif
          #include <project_vertex>`);
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
        uniform vec3 mood;varying vec3 cityP;varying vec3 cityL;
        float ch(vec2 p){return fract(sin(dot(p,vec2(127.13,311.71)))*4375.13);}
        float cn(vec2 p){vec2 q=floor(p),f=fract(p);f=f*f*(3.-2.*f);
          return mix(mix(ch(q),ch(q+vec2(1,0)),f.x),mix(ch(q+vec2(0,1)),ch(q+1.),f.x),f.y);}`);
      const shader=mode==='glass'?`
          float warm=smoothstep(.015,.18,diffuseColor.r-diffuseColor.b);
          float edge=1.-smoothstep(.35,.50,max(abs(cityL.y),abs(cityL.x)));
          float drape=.85+.15*sin(cityL.x*15.+cityP.z*32.);
          float shade=(.41+.56*edge)*(.80+.28*cityL.y)*drape;
          outgoingLight*=mix(vec3(.43,.53,.65),vec3(shade*1.28,shade*1.18,shade*1.13),warm);
        `:mode==='leaf'?`
          float leafvar=cn(cityP.xy*54.)*.25+cn(cityP.yz*133.)*.19;
          outgoingLight=(outgoingLight*(.64+leafvar))*vec3(.56,.8,.83);
        `:`
          vec2 facade=vec2(cityP.x+cityP.z*.73,cityP.y);
          float run=cn(facade*vec2(76.,5.)),mottle=cn(facade*22.);
          float drip=smoothstep(.63,.88,cn(facade*vec2(154.,2.8)));
          float weather=.80+.16*(run-.5)+.19*(mottle-.5)-.12*drip;
          float grey=dot(outgoingLight,vec3(.26,.55,.19));
          outgoingLight=mix(outgoingLight,vec3(grey),.38)*weather*vec3(.41,.52,.66);
        `;
      sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',shader+`
        // Airlight increases with distance and pools between the lower floors.
        float rangeFog=smoothstep(4.,26.,length(cameraPosition-cityP));
        float mist=.055+.28*rangeFog+.10*smoothstep(2.,10.,-cityP.y);
        vec3 air=mix(vec3(.053,.084,.15),vec3(.41,.18,.104),mood.x);
        air=mix(air,vec3(.205,.266,.33),mood.y);
        float veil=clamp(mist+(.08+.55*rangeFog)*mood.y,.0,.86);
        outgoingLight=mix(outgoingLight,air*(1.-.53*mood.z),veil);
        #include <opaque_fragment>`);
    };m.customProgramCacheKey=()=>mode;
  }
  weather(mass,'stone');weather(wet,'metal');weather(lit,'glass');weather(foliage,'leaf');
  const pass=new Map(), obj=new T.Object3D(), local=new T.Matrix4(), color=new T.Color(), identity=new T.Matrix4();
  function add(g,m,x,y,z,w,h,d,col,parent=identity,rx=0,ry=0,rz=0){
    const tag=g.uuid+m.uuid; if(!pass.has(tag))pass.set(tag,{g,m,list:[]}); const b=pass.get(tag);
    obj.position.set(x,y,z); obj.scale.set(w,h,d); obj.rotation.set(rx,ry,rz); obj.updateMatrix();
    const idx=b.list.length; b.list.push([new T.Matrix4().multiplyMatrices(parent,obj.matrix),col]);return [b,idx];
  }
  // Compensate for most of the seated camera pitch, as with a shift lens.
  // Preserve a little roof visibility and keep each roof on its reference ray.
  function frame(x,y,z,rot=0){const a=p(x,y,z); obj.position.copy(a); obj.rotation.set(-.218,rot,0); obj.scale.setScalar(px(z,y));obj.updateMatrix();return obj.matrix.clone();}
  function tree(x,y,z,height,parent){
    const radius=height*(.24+.14*rnd());
    add(cyl,mass,x,y+height*.29,z,height*.07,height*.6,height*.07,0x303039,parent,0,0,(rnd()-.5)*.19);
    for(let i=0;i<(mobile?5:10);i++){
      const a=2.4*i,rr=radius*(.38+.73*rnd()),s=radius*(.9+.74*rnd());
      add(mobile||i%4!==0?lowLeaf:leaf,foliage,x+rr*Math.cos(a),y+height*(.58+.3*rnd()),z+rr*Math.sin(a),s,s*(.70+rnd()*.57),s,pick([0x172931,0x20343a,0x213737,0x293c3c,0x1f3036]),parent,0,rnd()*6,.2);
    }
  }
  // Continuous procedural atmosphere, not a photograph or a flattened city illustration.
  const skyZ=-61, skyG=geo(new T.PlaneGeometry(1,1)), fogTime={value:0};
  // Only the cloud bank receives the distant lightning. No scene exposure change.
  const sheetLight={value:0},stormSide={value:.74};
  const skyStretch={value:1};
  const skyM=mat(new T.ShaderMaterial({depthWrite:false,toneMapped:false,uniforms:{clock:fogTime,sheetLight,stormSide,mood,skyStretch},vertexShader:
    'varying vec2 u; varying vec4 clip; uniform float skyStretch; void main(){u=uv;u.y=(uv.y-.5)*skyStretch+.5;clip=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=clip;}',
    fragmentShader:`
    varying vec2 u;varying vec4 clip;uniform float clock,sheetLight,stormSide; uniform vec3 mood;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.13,311.71)))*4375.13);}
    float noise(vec2 p){vec2 b=floor(p),t=fract(p); t=t*t*(3.-2.*t);
      return mix(mix(h(b),h(b+vec2(1.,0.)),t.x),mix(h(b+vec2(0.,1.)),h(b+1.),t.x),t.y);}
    float cloud(vec2 p){return .53*noise(p)+.27*noise(p*2.07+7.2)+.13*noise(p*4.3+6.4)+.07*noise(p*8.4);}
    void main(){float y=clamp((u.y-.24)*1.85,0.,1.);
      vec3 tint=mix(vec3(.36,.42,.54),vec3(.059,.098,.194),y);
      vec2 cs=vec2(u.x*6.,u.y*27.-u.x*4.)+vec2(clock*.003,0.);
      float mass=cloud(cs+vec2(1.2,cloud(cs*.4)*2.));
      tint+=vec3(.18,.115,.145)*smoothstep(.48,.84,mass)*(.35+.55*y);
      tint-=vec3(.067,.054,.039)*smoothstep(.49,.82,cloud(cs*1.7+11.));
      tint+=vec3(.126,.056,.027)*exp(-pow(abs(u.y-.58)*11.,2.));
      float horizon=exp(-pow(abs(u.y-.537)*9.,2.));
      vec3 sunset=mix(vec3(.18,.21,.39),vec3(1.,.565,.322),horizon);
      sunset+=vec3(.23,.087,.044)*(mass-.55)+vec3(.12,.085,.065)*exp(-pow(abs(u.x-.33)*6.,2.));
      tint=mix(tint,sunset,mood.x);
      tint=mix(tint,vec3(.395,.482,.57)+.13*horizon+.05*(mass-.5),mood.y);
      tint=mix(tint,vec3(.045,.073,.135)+vec3(.15,.17,.22)*mass*mass,mood.z);
      vec2 offset=(clip.xy/clip.w-vec2(stormSide,.84))*vec2(2.9,3.9);
      float scatter=exp(-dot(offset,offset))*(.26+.74*smoothstep(.26,.7,mass));
      tint+=vec3(.105,.123,.16)*scatter*sheetLight;
      tint+=(h(gl_FragCoord.xy)-.5)*.009;
      gl_FragColor=vec4(tint,1.);}`}));
  const sky=new T.Mesh(skyG,skyM); sky.name='Rainfront sky'; const mid=p(W*.5,H*.5,skyZ), top=p(W*.5,-800,skyZ), bottom=p(W*.5,H+600,skyZ);
  sky.position.copy(mid); sky.scale.set((p(W+650,350,skyZ).x-p(-650,350,skyZ).x),Math.max(top.y-mid.y,mid.y-bottom.y)*2,1);
  const skyHeight=sky.scale.y;
  // Opaque buildings and the desk fill depth first. Shade clouds only in
  // visible sky pixels, before the transparent rain and glass pass.
  sky.renderOrder=20; group.add(sky);
  const district=new T.Group();group.add(district);
  let alternate=null;
  function setPlace(id){
    alternate?.dispose();alternate=null;
    district.visible=id==='city';
    if(!district.visible){
      alternate=landscape(T,id,{p,px,referenceCamera,frame,mood,mobile,mass,wet,lit,foliage,enamel,trim});
      alternate.group.traverse(o=>o.layers.mask=group.layers.mask);
      group.add(alternate.group);
    }
    rebuildLight();
    return alternate;
  }
  // Solid low ridgelines with real depth slopes. Distant low-rise silhouettes
  // interrupt an otherwise calm horizon; nearer houses have pitched roof pairs.
  function ridge(z,base,amplitude,c1,c2){
    const verts=[],cols=[],idx=[]; const n=mobile?60:126,start=-600,end=2272; let walk=.1;
    for(let i=0;i<=n;i++){
      walk=walk*.79+(rnd()-.5)*.25;const x=start+(end-start)*i/n;
      const height=base+amplitude*(.44*Math.sin(i/n*13+.8)+.23*Math.sin(i/n*26.5)+.42*walk);
      for(const [y,zz,col] of [[height,z,c1],[height+44,z+1.1,c2],[1200,z+1.6,c2]]){
        const a=p(x,y,zz); verts.push(a.x,a.y,a.z); const c=new T.Color(col);cols.push(c.r,c.g,c.b);}
      if(i<n)for(let j=0;j<2;j++){let a=i*3+j,b=a+3;idx.push(a,a+1,b,b,a+1,b+1);}
    }
    const g=geo(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    g.setAttribute('color',new T.Float32BufferAttribute(cols,3));g.setIndex(idx);
    district.add(new T.Mesh(g,mat(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))));
  }
  ridge(-43,385,106,0x64738b,0x47576b);ridge(-34,450,95,0x4a5a70,0x38495d);
  for(let i=0;i<(mobile?44:72);i++){
    const x=-230+i*(mobile?48:30)+rnd()*23,y=405+70*Math.sin(i*.93)+rnd()*48,z=-23-rnd()*3,par=frame(x,y,z,rnd()*.4-.2);
    const ww=13+rnd()*34,hh=45+rnd()*90,dd=17+rnd()*20;
    add(box,mass,0,-(hh+650)/2,0,ww,hh+650,dd,pick([0x354556,0x46566e,0x4a5768]),par);
    add(box,wet,0,1,0,ww+2,3,dd+2,0x556078,par);
    for(let k=0;k<6;k++)if(rnd()<.67)add(box,lit,(rnd()-.5)*ww*.7,-5-rnd()*(hh-10),dd/2+1,1.3+rnd()*2,1+rnd()*2,.36,pick([0x978a78,0xc3a887,0x9d9f99]),par);
  }
  // Several streets behind the rooftops recede into rain haze. Keep this
  // random stream independent of the apartment lighting and train timing.
  const streetSeed=seed;
  for(let i=0;i<54;i++){
    const x=-810+i*62, z=-17-rnd()*12, top=154+rnd()*172+46*Math.sin(i*.77);
    const par=frame(x,top,z,-.105), w=44+rnd()*38;
    add(box,mass,0,-460,-22,w,920,44,0x414c62,par);
    add(box,wet,-w*.17,5,-24,w*.45,10,20,0x454f62,par);
    for(let floor=0;floor<18;floor++)for(let col=-2;col<=2;col++){
      if(rnd()<.72)continue;
      add(box,lit,col*w*.166,-9-floor*13,.5,4.8,4,1,pick([0x9baaba,0xf4bb88,0x8293a7,0xc59a79]),par);
    }
  }
  seed=streetSeed;
  const apartmentWindows=[], palettes=[
    [0x596071,0x727783,0x343d4c],[0x665e66,0x79727b,0x42404b],[0x494f60,0x626a78,0x363e4a],
    [0x686b75,0x7c7e86,0x414751],[0x625f6d,0x767480,0x383c4c]];
  const warm=[0xd69561,0xf9c789,0xffda9d,0xefab69,0xbb8865,0xf4d1a9,0xac8d78,0xffc181], dark=[0x293849,0x424a55,0x263442,0x3a404a,0x504d53];
  // Local (x,y,z) is in facade "pixels"; facade pivot is the top of the roof.
  function building(cx,roof,z,width,stories,floor,depth,rot,style,winterGarden=false){
    const par=frame(cx,roof,z,rot<0?-.105:.075), pal=palettes[style%palettes.length],total=stories*floor;
    const loft=style===1||style===4&&z>-6;
    const modern=style===2||style===3&&z<-8;
    const b=(x,y,zz,w,h,d,c,m=mass)=>add(box,m,x,y,zz,w,h,d,c,par);
    b(0,-total/2-220,-depth/2,width,total+440,depth,loft?0x956456:modern?0x3d5369:pal[0]); b(0,1,-depth/2,width+4,4,depth+3,pal[1],wet);
    b(0,4,-depth+1,width,7,2,pal[2]); b(-width/2+2,4,-depth/2,3,7,depth,pal[1]); b(width/2-2,4,-depth/2,3,7,depth,pal[1]);
    const cols=Math.max(2,Math.round(width/(floor*.85))), bay=width/cols, ww=Math.min(24,bay*.65),hh=floor*.51;
    if(modern){
      // Thin fins between double-height bays, paired with a stepped glass crown.
      for(let j=0;j<=cols;j++)b(j*bay-width/2,-total*.5,4,2.5,total,9,0x858d96,wet);
      for(let k=0;k<2;k++){
        const w=width*(.85-.3*k),y=15+k*25,x=width*(.04-.1*k);
        b(x,y,-depth*.45,w,25,depth*.72,0x304058);
        b(x,y+12,-depth*.45,w+5,2.8,depth*.75,0x91949a,wet);
        for(let j=0;j<8;j++){
          b(x+w*((j+.5)/8-.5),y,-depth*.09,w/8-2,17,1,(j+style+k)%5?0x40546b:0xeab887,lit);
        }
      }
      b(-width*.18,67,-depth*.4,1.4,36,1.4,0x65707c,wet);
    }else if(loft){
      // Slate mansard, copper flashing, dormer lights and paired chimney pots.
      b(0,16,-depth*.48,width,30,depth*.72,0x313443);
      for(const sign of [-1,1])add(box,wet,0,18,-depth*.5+sign*depth*.42,width+5,36,3,0x494b5a,par,-sign*.46);
      b(0,34,-depth*.5,width+2,3,depth*.7,0x74747b,wet);
      for(let j=0;j<cols;j++){
        const x=bay*(j+.5)-width/2;
        b(x,14,-4,18,20,13,0x73625a);
        b(x,14,3,13,14,1,j%3===1?0x364054:0xe7ad71,lit);
        b(x,14,4,1.4,14,1,0x473e41);b(x,25,-4,22,3,17,0x535260,wet);
      }
      for(const x of [-.36*width,.28*width]){
        b(x,38,-depth*.4,14,25,12,0x825948);
        b(x,51,-depth*.4,17,3,14,0x898284,wet);
        for(const dx of [-4,4])b(x+dx,56,-depth*.4,4,8,4,0x7e5547);
      }
    }
    const balconyChance=style===3?.75:style===1?.57:.39;
    const div=Math.round(cols*(.25+rnd()*.49)), skipBay=Math.floor(rnd()*cols);
    b(-width*.5+bay*div,-total/2,1.5,3.3,total,3.3,pal[2]);
    const wing=(style%2?1:-1)*width*.45; b(wing,-total/2,.9,9,total,1,pal[2]);
    const occupied=Array.from({length:cols},()=>.30+rnd()*.47);
    for(let s=0;s<stories;s++){
      const top=-s*floor,cy=top-floor*.55; b(0,top-1,-depth/2,width+2.5,2.4,depth+3,pal[1],wet);
      for(let j=0;j<cols;j++){
        let xx=-width/2+bay*(j+.5),zz=2,spaced=(j+style)%3===0;
        if(j===skipBay&&(s+style)%4<=1){b(xx,cy,.9,bay*.69,floor*.78,.7,pal[0]);if(!mobile&&s%2){b(xx,cy,1.8,6,5,1.4,0x555e69);for(let k=0;k<3;k++)b(xx,cy+k-1,2.7,4.8,.36,.35,0x2c3540);}continue;}
        const ww=loft?bay*.50:modern?bay*.81:Math.min(29,bay*(spaced?.81:(j+style)%2?.59:.71));
        const hh=floor*(loft?.62:modern?.69:spaced?.60:.46);
        if(loft){
          b(xx,cy+hh*.56,3,ww+6,3.2,5,0xab9382);
          b(xx,cy+hh*.24,4,ww,1.4,1,0x514347);
        }
        const isLit=rnd()<(occupied[j]+(s%3)*.027),tint=pick(isLit?warm:dark),off=pick(dark);
        b(xx,cy-.75,zz,ww+4.1,hh+4,1.6,pal[2]);
        const slot=b(xx,cy,zz+1,ww,hh,.45,tint,lit);
        // Keep all parts of one room on the same switch, including shades.
        const cycle=rnd()<.29;
        const on=cycle?pick(warm):tint, phase=cycle?1.7+rnd()*66:Infinity;
        const room={parts:[],level:Number(isLit),isLit,next:phase,
          point:new T.Vector3(xx,cy,zz+1).applyMatrix4(par)};
        const pane=(ref,light,dark)=>room.parts.push({ref,light:new T.Color(light),dark:new T.Color(dark)});
        pane(slot,isLit?tint:on,isLit?off:tint);
        apartmentWindows.push(room);
        b(xx+ww*(spaced?-.11:.15),cy,zz+1.9,1.5,hh+1,1.1,0x514d52);
        if(!mobile&&isLit){
          // Semi-open curtains, glowing shades, silhouetted furniture and sills.
          if(rnd()<.64){const fabric=pick([0xaa806a,0xb19a87,0xce9d78]);pane(b(xx-ww*.35,cy,zz+1.6,ww*(.11+rnd()*.22),hh,.55,fabric,lit),fabric,0x293342);}
          if(rnd()<.43){const fabric=pick([0xcba988,0x94877c]);pane(b(xx,cy+hh*.39,zz+1.7,ww,hh*.22,.6,fabric,lit),fabric,0x293342);}
          if(rnd()<.35){const fabric=0x786657;pane(b(xx+ww*.1,cy-hh*.39,zz+1.8,ww*.33,hh*.21,.4,fabric,lit),fabric,0x293342);}
        }
        b(xx,cy-hh*.54,zz+1,ww+4,1.8,3.2,pal[1],wet);
        if((s+j+style)%5===0 || (spaced&&rnd()<balconyChance)){
          const bw=bay*.89,bz=9.8,by=top-floor+3;
          b(xx,by,4,bw,3,bz+1,pal[1],wet); b(xx,by+7.8,bz,bw,.9,1.1,0x58636c,wet);
          b(xx,by+3.2,bz,bw,1,1,0x37444e);
          if(style===2||style===4)b(xx,by+3.1,bz-.5,bw,4.8,1.2,pal[0]);
          for(let k=0;k<(mobile?3:6);k++)b(xx-bw*.45+k*bw*.9/(mobile?2:5),by+4.5,bz,.7,7.8,.7,0x43505b);
          if(rnd()<.75){const tx=xx+bw*(rnd()-.5)*.62;b(tx,by+3.4,6,7.2,3.4,4,0x5a514e);add(lowLeaf,foliage,tx,by+7.2,6,10,9,8,0x30483e,par);
            if(!mobile&&rnd()<.53)for(let k=0;k<4;k++)add(lowLeaf,foliage,tx+Math.sin(k)*2.7,by+6-k*2.7,9+k*.43,5-k*.4,4.6,4.7,0x2d443b,par);}
        }else if(!mobile&&rnd()<.2){
          b(xx+bay*.34,cy-hh*.37,4,6,4.6,3.5,0x73757c);b(xx+bay*.34,cy-hh*.37,6,3.7,3,.3,0x48505a);
        }
      }
      // The building side is not a blank slab at oblique angles.
      if(!mobile){const side=Math.sign(rot)||1;for(let j=0;j<Math.floor(depth/17);j++)
        b(-side*(width/2+.2),cy,-j*17-9,.9,hh*.8,7,pick(rnd()<.36?warm:dark),lit);}
    }
    b(-width*.44,-total/2,1.8,1.5,total,1.7,0x747682,wet);
    // Shared recessed loggias, pergolas and occupied rooftop terraces break
    // up the facade grid into wings; changes of depth are real geometry.
    for(let s=2+style%2;s<stories;s+=3){
      const x=(style%2?1:-1)*width*.19, y=-s*floor+2,wide=width*(.46+rnd()*.18);
      b(x,y,6,wide,3.5,14,pal[1],wet);b(x,y+7.9,12,wide,1,1.1,0x79858c,wet);
      for(let j=0;j<Math.ceil(wide/9);j++)b(x-wide/2+j*9,y+4.8,12,.85,7.2,.8,0x464c54);
      if(!mobile&&s%2===0)for(let j=0;j<5;j++){
        const xx=x-wide*.35+j*wide*.16+3*rnd();b(xx,y+3.7,8,9,3.5,4.7,0x4a4d46);
        tree(xx,y+5.2,7,7+rnd()*10,par);}
    }
    if(loft||modern)return;
    if(winterGarden){
      // A rooftop winter garden above the railway, with a pitched glass roof.
      const x=width*.09,steel=0x32434a;
      b(x,3,-26,94,6,52,0x716966);
      b(x,21,-26,82,32,42,steel);
      for(let i=-3;i<=3;i++){
        const u=x+i*11;
        b(u,21,-4,9.8,28,1,[0xac7651,0x765b49,0xd49157,0xffce80,0xd5a275,0xffca80,0xb98259][i+3],lit);
        b(u,13,-3,10,1,1,steel);
        b(u,38+(3-Math.abs(i))*2.5,-4,9.8,4+(3-Math.abs(i))*5,1,0x9c744f,lit);
        add(leaf,foliage,u,9+(i%2)*2,-2,9,9+Math.abs(i)*2,5,0x39503a,par);
      }
      for(const dir of [-1,1]){
        add(box,wet,x+dir*21,46,-26,50,3,50,0x526472,par,0,0,-dir*.445);
        add(box,mass,x+dir*21,46,-1,50,2,2,steel,par,0,0,-dir*.445);
      }
      b(x,56,-26,3,3,52,steel);
      b(x,36,-3,91,2,3,steel);
      b(-width*.33,26,-42,2,55,2,steel);
      for(const y of [45,51])b(-width*.33,y,-42,14,1,1,steel);
      return;
    }
    const ax=(style%2?1:-1)*width*.18;
    b(ax,7,-depth*.17,width*.51,3.2,depth*.37,0x595f67,wet);
    for(let i=0;i<3;i++)b(ax-width*.2+i*width*.20,12,-depth*.17,1.4,13,1.4,0x555663);
    if(style%3===0)b(ax,19,-depth*.17,width*.48,2,depth*.32,0x3d4651,wet);
    const pentW=width*(.29+rnd()*.14);b(-width*.16,8,-depth*.6,pentW,16,depth*.41,pal[2]);
    b(-width*.16,17,-depth*.6,pentW+1.3,2,depth*.42,0x5a6574,wet);
    for(let j=0;j<(mobile?4:8);j++)tree((rnd()-.5)*width*.92,3,-depth*(.11+rnd()*.63),12+rnd()*(j%3===0?40:25),par);

  }
  // Irregular stepped left/right terraces reserve a clear channel for the
  // railway through the right-hand pane. Nearby lower buildings cross its piers.
  const blocks=[
    [-66,267,-12.8,172,8,41,81,-.14,1],[148,258,-12.2,162,9,37,78,-.23,2],[330,321,-14.7,133,8,35,70,.16,4],
    [1305,304,-14,161,8,38,73,.25,3],[1438,237,-14.2,141,9,40,82,.25,4,true],[1587,271,-13.1,132,9,42,59,.24,1],
    [1730,199,-14.4,154,8,42,78,.19,0],[636,355,-13.6,191,6,34,77,-.19,2],[1005,333,-14.8,201,8,37,69,.19,4],
    [-21,169,-5.6,228,10,47,99,-.29,1],[202,235,-6.6,158,9,43,86,-.22,2],[307,305,-7.0,110,7,38,65,-.14,0],
    [192,448,-4.6,148,7,43,76,-.22,4],[51,505,-4.3,149,6,48,89,-.31,3],
    [1402,559,-4.4,194,5,49,83,.17,3],[1565,526,-4.9,161,6,48,75,.20,2],[1722,496,-4.1,163,7,45,67,.24,1],
    [460,474,-8.7,175,7,42,61,-.18,4],[1126,536,-7.9,172,6,38,80,.2,0]
  ];
  for(const args of blocks){yield;building(...args)}
  const outerSeed=seed;
  for(const [x,y] of [[-260,328],[-462,242],[-646,412],[1900,340],[2080,250],[2265,385]]){
    yield;
    building(x,y,-11,174,12,36,75,-.105,2);
  }
  // Close the gap beneath the railway with a recessed row of buildings.
  // Restore the random sequence so the existing train and traffic stay in phase.
  for(const args of [[517,568,-11.4,209,6,38,70,-.12,3],[796,519,-10.8,231,8,36,75,.13,1],
    [963,594,-11.7,151,7,35,71,-.1,2],[1276,574,-10.7,153,7,39,64,.11,3]])building(...args);
  // Overlap the old street, station and foreground roofs at different depths.
  // Keep the rail sightline between the two rows.
  for(const args of [[435,367,-12,153,6,32,69,.1,1],[813,313,-12.4,190,7,33,66,-.1,0],
    [1172,383,-10.4,138,6,33,68,-.1,1],[664,584,-6.1,224,5,40,76,.1,1],
    [915,636,-5.7,160,5,40,74,-.1,4]]){
    yield;building(...args);
  }
  const tower=frame(779,313,-12.3,-.065);
  const stone=0x745955,band=0xa29583,slate=0x293446;
  const trimTower=(y,w,h,c)=>add(box,mass,0,y,-28,w,h,58,c,tower);
  add(box,mass,0,48,-28,62,101,55,stone,tower);
  for(const y of [4,38,44,97,102])trimTower(y,70,4,band);
  for(const x of [-27,27])add(box,mass,x,51,2,5,94,5,band,tower);
  for(let i=-2;i<=2;i++)add(box,lit,i*9,22,2,5,23,2,i%2?0x654637:0xffbe76,tower);
  add(geo(new T.ConeGeometry(.5,1,4)),wet,0,123,-28,100,42,100,slate,tower,0,Math.PI/4);
  for(let rib=-3;rib<=3;rib++){
    const dx=rib*11.7;
    add(cyl,wet,dx/2,123,-10,1,Math.hypot(dx,42,35),1,0x60575c,tower,-.695,0,Math.atan2(dx,55));
  }
  add(leaf,wet,0,145,-28,6,6,6,band,tower);
  add(cyl,wet,0,150,-28,2,25,2,band,tower);
  const dial=geo(new T.CylinderGeometry(.5,.5,1,48));
  add(dial,wet,0,70,3,48,3,48,slate,tower,Math.PI/2);
  add(dial,lit,0,70,5,42,2,42,0xffd18a,tower,Math.PI/2);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    add(box,mass,18*Math.sin(a),70+18*Math.cos(a),6.5,1.6,i%3?3:5,1,slate,tower,0,0,-a);
  }
  const hands=[12,16].map((length,i)=>{
    const pivot=new T.Group(),hand=new T.Mesh(box,mat(new T.MeshBasicMaterial({color:0x272334})));
    tower.decompose(pivot.position,pivot.quaternion,pivot.scale);
    pivot.position.set(0,70,7+i).applyMatrix4(tower);
    hand.scale.set(i?1.6:2.6,length+3,1);hand.position.y=(length-3)/2;
    pivot.add(hand);district.add(pivot);return pivot;
  });
  let minute=-1;
  function setClock(){
    const now=Date.now(),tick=Math.floor(now/60000);
    if(tick===minute)return;
    minute=tick;
    const date=new Date(now),m=date.getMinutes();
    hands[0].rotation.z=-(date.getHours()+m/60)*Math.PI/6;
    hands[1].rotation.z=-m*Math.PI/30;
  }
  setClock();
  add(box,wet,0,102,7,74,4,16,band,tower);
  const stars=new T.Group();stars.visible=false;stars.name='Station stars';district.add(stars);
  const outlineStars=[[-62,26],[-40,28],[-19,16],[1,12],[51,21],[41,-11],[8,-14],[1,12]];
  const skyPoint=([x,y])=>p(835+x,-62-y,-46);
  const thread=geo(new T.BufferGeometry().setFromPoints(outlineStars.map(skyPoint)));
  stars.add(new T.Line(thread,mat(new T.LineBasicMaterial({color:0xffdfae,transparent:true,opacity:.65,fog:false}))));
  const starMat=mat(new T.MeshBasicMaterial({color:0xffefcb,fog:false,toneMapped:false}));
  for(const pt of outlineStars.slice(0,-1)){
    const star=new T.Mesh(leaf,starMat);star.position.copy(skyPoint(pt));star.scale.setScalar(px(-46,-62)*4);stars.add(star);
  }
  seed=outerSeed;
  yield;
  const railZ=-8.25, railOrigin=p(W/2,469,railZ);
  const rail=new T.Group();rail.name='Elevated suburban line';rail.position.copy(railOrigin);rail.scale.setScalar(px(railZ,469));
  rail.rotation.set(-.218,.055,0);rail.updateMatrix();const rp=rail.matrix.clone();
  const rr=(x,y,z,w,h,d,col,m=mass)=>add(box,m,x,y,z,w,h,d,col,rp);
  rr(0,-5,0,2680,10,22,0x555c68,wet);rr(0,-9,11,2680,5.5,4,0x414751,wet);
  rr(0,-1.8,11.5,2680,3.1,3.5,0x7a8290,wet);rr(0,1,2,2680,1.2,1.8,0xa2a3a5,wet);
  rr(0,-12,-2,2680,9,12,0x343e4c);
  for(let i=-10;i<=10;i++){
    const x=i*132-23;rr(x,-195,0,14,365,15.5,0x5b626b);rr(x+1,-37,0,18,35,17,0x525a66);
    rr(x,-22,0,31,10,20,0x606773,wet); rr(x+8,-187,7.8,1.4,337,1,0x707981);
    for(let k=0;k<6;k++){const xx=x+k*22;rr(xx,2.2,-8,1.1,7,1,0x697381);}
    if(i%2===0){rr(x,-1.5,-10,1.3,86,1.4,0x4c5868);rr(x+4,38,-10,9,1.1,1.1,0x576576);}
  }
  rr(0,4.5,-8,2680,.9,1,0x84909b,wet);rr(0,34,-10,2680,.58,.55,0x4d5b6b);rr(0,39,-10,2680,.55,.55,0x566575);
  // The lower carriageway passes behind the viaduct supports and foreground roofs.
  rr(0,-48,-45,2670,6,44,0x343e50,wet);
  rr(0,-44,-23,2670,2,2,0x657087,wet);
  // Masonry springers meet the piers below the roadway. The lamps and
  // recessed retaining wall keep the carriageway legible between the arches.
  const arch=new T.Shape();
  arch.moveTo(-66,-14);arch.lineTo(66,-14);arch.lineTo(66,-78);
  arch.lineTo(54,-78);arch.bezierCurveTo(54,-12,-54,-12,-54,-78);
  arch.lineTo(-66,-78);arch.closePath();
  const vault=geo(new T.ExtrudeGeometry(arch,{depth:22,curveSegments:18,bevelEnabled:false}));
  rr(0,-231,-46,2680,365,45,0x3c414c);
  rr(0,-48,-70,2680,70,5,0x292f3f);
  for(let i=-10;i<10;i++){
    const x=i*132-23;
    add(vault,mass,x+66,0,-10,1,1,1,i%2?0x665465:0x705961,rp);
    rr(x,-192,0,25,277,24,0x554b54);
    rr(x,-78,0,29,7,29,0x83727a);
    rr(x,-27,13,16,5,3,0x99848a);
    rr(x+66,-34,-66,28,2,1,0xffbd77,lit);
    for(const side of [-1,1])rr(x+side*9,-55,12.5,2,36,1,0x90767a);
  }
  const traffic=new T.Group();traffic.name='Late traffic';rail.add(traffic);
  const carPaint=mat(new T.MeshBasicMaterial({color:0x242d40}));
  const headlamp=mat(new T.MeshBasicMaterial({color:0xffdda7,toneMapped:false}));
  const tailLamp=mat(new T.MeshBasicMaterial({color:0xc95b40,toneMapped:false}));
  const haze=mat(new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`varying vec2 t;void main(){t=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 t;void main(){
      vec2 p=t-.5;float lobe=exp(-dot(p,p)*23.);
      gl_FragColor=vec4(1.,.72,.42,.36*lobe);
    }`}));
  for(const direction of [-1,1]){
    const car=new T.Group();traffic.add(car);
    car.rotation.y=direction===1?-.19:Math.PI-.19;
    car.position.set(0,-44,direction===1?-34:-53);
    const part=(material,x,y,z,w,h,d)=>{
      const o=new T.Mesh(box,material);o.position.set(x,y,z);o.scale.set(w,h,d);car.add(o);
    };
    part(carPaint,0,3,0,23,5,9);part(carPaint,-1,6,0,13,4,8);
    for(const z of [-3.4,3.4]){
      part(headlamp,11.6,3.8,z,1.5,1.6,2);
      part(tailLamp,-11.6,4,z,1.2,1.5,2);
    }
    // Keep the halo facing the viewer even for traffic in the opposite lane.
    const glow=new T.Mesh(skyG,haze);
    glow.position.set(12,3.5,direction*5);glow.rotation.y=-car.rotation.y;
    glow.scale.set(18,10,1);car.add(glow);
    const pool=new T.Mesh(skyG,haze);
    pool.position.set(20,.6,direction*5);pool.scale.set(34,3,1);
    pool.rotation.y=-car.rotation.y;car.add(pool);
    car.visible=false;
  }
  // Traversable physical carriages; the driving cab has a sloping, glazed nose.
  const train=new T.Group();train.name='Three-car commuter train';rail.add(train);district.add(rail);
  // A pale blue enamel exterior and faded red waistline distinguish the
  // moving train from warm windows in the stationary buildings behind it.
  const enamel=mat(new T.MeshStandardMaterial({color:white,roughness:.44,metalness:.17,emissive:0x171b23}));
  const trim=mat(new T.MeshStandardMaterial({color:white,roughness:.25,metalness:.27,emissive:0x101721}));
  const trainParts=new Map();const tb=(g,m,x,y,z,w,h,d,c,rx=0,ry=0,rz=0)=>{
    if(m===mass)m=enamel;if(m===wet)m=trim;const key=g.uuid+m.uuid;if(!trainParts.has(key))trainParts.set(key,{g,m,list:[]});
    obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(rx,ry,rz);obj.updateMatrix();trainParts.get(key).list.push([obj.matrix.clone(),c]);
  };
  for(let i=0;i<3;i++){
    const ox=(i-1)*75.5,len=i===2?63:71;
    tb(box,mass,ox,12.5,0,len,17,14.2,0xb6b4ba);
    tb(box,wet,ox,21.3,0,len-.8,2.2,13.7,0xb5b8c0);
    tb(box,wet,ox,7.4,7.35,len,2.9,.9,0xb86050);tb(box,mass,ox,4.7,0,len*.91,4,10,0x36414a);
    tb(box,wet,ox,15.4,7.23,len-.6,9.7,.9,0x414c5a);
    for(let k=0;k<9;k++){const x=ox-len*.46+k*(len*.91/8);
      tb(box,lit,x,15.3,7.85,4.7,7.8,.45,pick([0xf6c58e,0xfbc785,0xdfab80,0xf3d5a7,0xd89e68]));
      if(k%4===1)tb(box,lit,x-.6,13.2,8.14,1.6,3.4,.25,0x7b7168);
      if(k%3===1)tb(box,wet,x+3.2,11.5,8.2,.6,14,.4,0x6f7079);}
    for(const zz of [-1,1]){tb(box,wet,ox+zz*len*.29,3.5,4.8,10.5,4.6,4,0x303540);}
    if(i<2)tb(box,mass,ox+37.7,12,0,4,12,10,0x323d45);
  }
  const cabx=105;
  // Side profile extruded along z; real rake, bumper and curved crown.
  const outline=new T.Shape();outline.moveTo(-2,4);outline.lineTo(10,4);outline.quadraticCurveTo(15,5,14.2,10);
  outline.lineTo(11.8,16.5);outline.quadraticCurveTo(9.6,22,3,22);outline.lineTo(-2,22);outline.closePath();
  const cabGeo=geo(new T.ExtrudeGeometry(outline,{depth:13.7,bevelEnabled:false,curveSegments:4}));
  tb(cabGeo,mass,cabx,0,-6.85,1,1,1,0xb0a4a1);
  tb(box,wet,cabx+8.8,16.8,6.9,6.4,5.3,.8,0x4f616d,0,0,.09);tb(box,wet,cabx+13,13.4,0,1.5,6.7,11,0x5f737c,0,0,.32);
  tb(box,lit,cabx+12.9,9,6.8,2.3,1.6,.75,0xffdbac);tb(box,lit,cabx+14,9,-3,1.3,1.6,1.1,0xffdbac);
  // Broken glints across the wet concrete fascia travel WITH each carriage.
  for(let i=0;i<(mobile?12:26);i++){
    const x=-107+rnd()*217;
    tb(box,lit,x,-1.2-rnd()*2.2,13.5,1.1+rnd()*5.4,.28+rnd()*.43,.45,pick([0x766961,0x897366,0x756d6b]));
  }
  function bake(batches,host){
    for(const b of batches.values()){
      const mesh=new T.InstancedMesh(b.g,b.m,b.list.length);mesh.name=b.m===lit?'Window glass and lighting':'Architectural instances';
      b.list.forEach(([mt,col],i)=>{mesh.setMatrixAt(i,mt);mesh.setColorAt(i,color.setHex(col));}); mesh.instanceMatrix.needsUpdate=true;
      mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere();host.add(mesh);b.mesh=mesh;b.list=null;
    }
  }
  bake(trainParts,train);train.position.x=572;
  // Offset the second service by half a circuit so there is always a
  // train on the open span east of the foreground apartments.
  const nextTrain=train.clone();nextTrain.name='Second commuter service';
  nextTrain.position.x=-768;rail.add(nextTrain);
  const plane=new T.Group();plane.name='Distant airliner';const loc=p(301,60,-26);plane.position.copy(loc);plane.scale.setScalar(px(-26,60));district.add(plane);
  const airGrey=mat(new T.MeshStandardMaterial({color:0x8796a4,roughness:.61,metalness:.21}));
  const body=new T.Mesh(geo(new T.SphereGeometry(1,12,7)),airGrey);body.scale.set(13,1.3,1.45);plane.add(body);
  const wing=new T.Shape();wing.moveTo(-7,-10);wing.lineTo(-4,-10);wing.lineTo(4,0);wing.lineTo(-4,10);wing.lineTo(-7,10);wing.lineTo(-1,0);wing.closePath();
  const wings=new T.Mesh(geo(new T.ExtrudeGeometry(wing,{depth:.38,bevelEnabled:false})),airGrey);wings.rotation.x=-1.16;plane.add(wings);
  const fin=new T.Mesh(box,airGrey);fin.position.set(-9,1.9,0);fin.scale.set(2.1,4.2,.66);fin.rotation.z=.50;plane.add(fin);
  const nav=[];for(let i=0;i<2;i++){const bulb=new T.Mesh(leaf,mat(new T.MeshBasicMaterial({color:i?0xd9857d:0x82bea9,toneMapped:false})));
    bulb.position.set(-5,i?2.7:-2.7,i?-8:8);bulb.scale.setScalar(1.9);plane.add(bulb);nav.push(bulb);}
  // Road, trees, physical shop canopies and small rain-polished streaks below.
  const street=frame(836,730,-5.3);add(box,wet,0,-7,-110,2340,9,245,0x34404c,street);
  for(let i=0;i<(mobile?32:74);i++){
    const x=rnd()*2130-1065,z=rnd()*159-122;add(box,wet,x,-2.2,z,2+rnd()*7,.4,7+rnd()*19,pick([0x62656b,0x847b72,0x4b5666]),street);}
  for(const [cx,yy,zz] of [[216,574,-4.6],[-24,516,-4.3],[1498,619,-4.45],[1622,570,-4.0]]){
    const pf=frame(cx,yy,zz,cx<500?-.22:.19);
    for(let j=0;j<8;j++)add(box,wet,(j-3.5)*6,0,0,6,1.3,17,j%2?0x778c90:0x496d77,pf,.23);
    for(let j=0;j<3;j++)tree((j-1)*28,-59,-20-rnd()*8,29+rnd()*16,pf);
  }
  yield;
  bake(pass,district);
  yield;
  // A small projected light field lets rain and glass pick up nearby amber
  // light without allocating hundreds of point lights or sampling the screen.
  const fieldW=96,fieldH=64,field=new Uint8Array(fieldW*fieldH);
  const lightMap=new T.DataTexture(field,fieldW,fieldH,T.RedFormat);
  lightMap.minFilter=lightMap.magFilter=T.LinearFilter;
  const switches=apartmentWindows.filter(a=>Number.isFinite(a.next));
  const glassBatch=pass.get(box.uuid+lit.uuid).mesh;
  glassBatch.name='Apartment panes and shades';
  glassBatch.instanceColor.setUsage(T.DynamicDrawUsage);
  // A soft shadow projected onto the inside of a single pane. The real mullions,
  // curtain strips and balcony rails stay in front and occlude the crossing.
  const stride={value:0},travel={value:1};
  const shade=new T.Mesh(skyG,mat(new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{stride,travel},
    vertexShader:`varying vec2 t;void main(){t=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 t;uniform float stride,travel;
      float oval(vec2 p,vec2 r){return 1.-smoothstep(.72,1.24,length(p/r));}
      void main(){
        float x=(t.x-.5)*travel-(stride-.5)*1.51;
        float y=t.y-.014*sin(31.4*stride);
        float head=oval(vec2(x-.025,y-.625),vec2(.076,.099));
        float shoulders=oval(vec2(x,y-.442),vec2(.15,.126));
        float coat=oval(vec2(x+.012,y-.219),vec2(.139,.307));
        float arm=oval(vec2(x-.105*sin(stride*15.7),y-.272),vec2(.061,.204));
        float gauze=.48+.065*sin(t.x*28.);
        gl_FragColor=vec4(.105,.091,.123,gauze*max(max(coat,head),max(arm,shoulders)));
      }`
  })));
  shade.name='Curtain silhouette';shade.visible=false;shade.matrixAutoUpdate=false;district.add(shade);
  let crossing=-1,roomInUse=null;
  function evening(time){
    // One diffuse pulse per storm interval, with a slower fall than rise.
    const storm=Math.floor(time/96);
    const age=time%96-16-7*Math.sin(storm*4.2);
    stormSide.value=storm%2?-.76:.76;
    sheetLight.value=T.MathUtils.smoothstep(age,0,.38)*(1-T.MathUtils.smoothstep(age,.38,1.88));
    if(alternate)return;
    traffic.children.forEach((car,i)=>{
      const period=i?27:21,pass=Math.floor(time/period);
      const t=time%period-(i?10:2)-2*Math.sin(pass*2.4);
      car.visible=t>=0&&t<8;
      car.position.x=i?320+t*106:1160-t*106;
    });
    const id=Math.floor(time/17),progress=(time%17-3-1.6*Math.sin(id*7))/3.4;
    shade.visible=false;
    if(progress<0||progress>1)return;
    if(crossing!==id){
      crossing=id;roomInUse=null;
      const side=id%2?1:-1;
      // Use the projected half-width of the display, including the bezel.
      const edge=Math.min(.935,.408*camera.projectionMatrix.elements[0]/1.8);
      const target=side*(edge+(.975-edge)*.47);
      let best=Infinity;
      for(const a of apartmentWindows){
        if(a.level<.99||a.next<time+3.4)continue;
        v.copy(a.point).project(camera);
        if(Math.abs(v.x)<edge||Math.abs(v.x)>.981||v.y<-.33||v.y>.53)continue;
        const score=Math.abs(v.x-target)+Math.abs(v.y-.28*Math.cos(id*2.7))*.48+
          a.point.distanceTo(camera.position)*.022+(a.parts.length>1?0:.09);
        if(score<best){best=score;roomInUse=a}
      }
      if(roomInUse){
        const [batch,index]=roomInUse.parts[0].ref;
        batch.mesh.getMatrixAt(index,shade.matrix);
        shade.matrix.multiply(new T.Matrix4().makeTranslation(0,0,.65));
        shade.matrixWorldNeedsUpdate=true;
      }
    }
    stride.value=progress;travel.value=id%2?-1:1;
    shade.visible=!!roomInUse&&roomInUse.level>.95;
  }
  // Distribute first changes across a minute. Later changes have longer,
  // individual intervals so the street never flashes on a shared timer.
  switches.sort((a,b)=>a.next-b.next);
  switches.forEach((a,i)=>{a.next=1.4+66*(i+.25*Math.sin(i*71))/switches.length});
  function rebuildLight(){
    field.fill(0);
    for(const a of alternate?.windows||apartmentWindows){
      if(!a.level)continue;
      v.copy(a.point).project(camera);
      const x=(v.x+1)*fieldW*.5-.5,y=(v.y+1)*fieldH*.5-.5;
      if(x<-3||x>fieldW+3||y<-3||y>fieldH+3)continue;
      for(let j=Math.max(0,Math.floor(y)-2);j<=Math.min(fieldH-1,y+2);j++){
        for(let i=Math.max(0,Math.floor(x)-2);i<=Math.min(fieldW-1,x+2);i++){
          const k=i+j*fieldW;
          field[k]=Math.min(255,field[k]+a.level*174*Math.exp(-((i-x)**2+(j-y)**2)*.83));
        }
      }
    }
    lightMap.needsUpdate=true;
  }
  function windowsAt(time){
    let dirty=false;
    for(const a of switches){
      if(time<a.next)continue;
      const f=Math.min(1,(time-a.next)/.92);
      const fade=f*f*(3-2*f);
      a.level=a.isLit?1-fade:fade;
      for(const {ref,light,dark} of a.parts){
        const [batch,index]=ref;
        batch.mesh.setColorAt(index,color.lerpColors(dark,light,a.level));
        batch.mesh.instanceColor.addUpdateRange(index*3,3);
      }
      dirty=true;
      if(f===1){
        a.isLit=!a.isLit;
        a.next=time+55+Math.abs(Math.sin(a.point.x*41+time))*130;
      }
    }
    if(dirty){glassBatch.instanceColor.needsUpdate=true;rebuildLight()}
  }
  rebuildLight();
  // A shaped 3D water bead has a narrow pointed crown, shaded underside, and
  // a small specular crescent facing the city. It is not a painted rain plate.
  const dropGeo=geo(new T.SphereGeometry(1,mobile?7:9,mobile?5:6)),arr=dropGeo.attributes.position;
  for(let i=0;i<arr.count;i++){let y=arr.getY(i),t=Math.max(y,0),taper=1-.72*t;
    arr.setXYZ(i,arr.getX(i)*taper,y+t*t*.39,arr.getZ(i)*taper*.52);}
  arr.needsUpdate=true;dropGeo.computeVertexNormals();
  const dropM=mat(new T.ShaderMaterial({uniforms:{rooms:{value:lightMap},wetness},transparent:true,depthWrite:false,toneMapped:false,vertexShader:`
    varying vec2 glassUV; varying vec3 norm; varying float top;
    void main(){norm=normal;top=position.y;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);glassUV=gl_Position.xy/gl_Position.w*.5+.5;}
    `,fragmentShader:`
    varying vec2 glassUV; varying vec3 norm;varying float top;
    uniform sampler2D rooms; uniform float wetness;
    void main(){vec3 n=normalize(norm);float rim=pow(1.-abs(n.z),1.9);
      float sky=pow(max(0.,dot(n,normalize(vec3(-.35,-.77,.64)))),8.);
      float pin=pow(max(0.,dot(n,normalize(vec3(.39,.47,.78)))),18.);sky=pow(sky,.66);
      vec3 col=mix(vec3(.074,.106,.139),vec3(.82,.87,.95),min(1.,sky*1.12+pin*.99+rim*.33));
      float lit=texture2D(rooms,glassUV).r;
      col=mix(col,vec3(1.,.76,.48),lit*(sky+pin+.23*rim));
      gl_FragColor=vec4(col,wetness*clamp(.09+.53*sky+.44*pin+.21*rim-.03*max(top,0.),.07,.77));}`}));
  const nDrops=mobile?410:1180,drops=new T.InstancedMesh(dropGeo,dropM,nDrops);drops.name='Merging beads on window glass';
  drops.renderOrder=2;drops.frustumCulled=false;drops.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(drops);
  const glassPx=px(glassZ,320);let l=p(-490,0,glassZ).x, r=p(2162,0,glassZ).x, hi=p(W/2,-560,glassZ).y, lo=p(W/2,746,glassZ).y;
  const ds=[];
  function fresh(i,initial){
    const rad=mobile?(.78+rnd()**2*2.02):(.61+rnd()**2*2.37);
    return {x:l+(r-l)*rnd(),y:initial?lo+(hi-lo)*rnd():hi+2*glassPx,v:0,r:rad,m:rad*rad,
      phase:rnd()*12, still:rnd()*(initial?8:11),speed:.20+rnd()*.70,slide:0,wiggle:.34+rnd()*.66};}
  for(let i=0;i<nDrops;i++)ds.push(fresh(i,true));
  // Seed pairs on the same drainage path. The larger top bead overtakes and
  // absorbs its neighbour; rain forms new beads on these channels in time.
  for(let i=2;i<nDrops;i+=7){ds[i].x=ds[i-1].x+(rnd()-.5)*1.3*glassPx;ds[i].y=ds[i-1].y+(6+rnd()*27)*glassPx;
    ds[i-1].still=10;ds[i].still=0;ds[i].slide=3;ds[i].r=1.8;ds[i].m=3.24;}
  // Clinging beads under the upper sash pick up the pale sky even while
  // the monitor hides much of the lower glass. A few begin already running.
  for(let i=3;i<nDrops;i+=11){
    const a=ds[i],pos=p(-50+rnd()*(W+100),-13+rnd()*133,glassZ);
    a.x=pos.x;a.y=pos.y;a.r=1.24+rnd()*1.71;a.m=a.r*a.r;a.v=rnd()<.43?9+rnd()*25:0;
    if(a.v){a.slide=1+rnd();a.still=0;}else a.still=1.5+rnd()*8;
  }
  const tracePositions=new Float32Array(nDrops*6),tg=geo(new T.BufferGeometry());tg.setAttribute('position',new T.BufferAttribute(tracePositions,3).setUsage(T.DynamicDrawUsage));
  const trace=new T.LineSegments(tg,mat(new T.LineBasicMaterial({color:0xabbccd,transparent:true,opacity:.095,depthWrite:false})));
  trace.frustumCulled=false;trace.renderOrder=1;trace.name='Transient rivulets';group.add(trace);
  // A fixed chain per occupied cell avoids allocating up to 1180 arrays
  // on every frame. Preserve insertion order when multiple beads meet.
  const cell=5.8*glassPx,slots=mobile?1024:4096;
  const heads=new Int32Array(slots),tails=new Int32Array(slots);
  const keys=new Int32Array(slots),next=new Int32Array(nDrops);
  function slot(key){
    let i=Math.imul(key,0x9e3779b1) >>> (mobile?22:20);
    while(heads[i]!==-1&&keys[i]!==key)i=(i+1)&(slots-1);
    return i;
  }
  function beadUpdate(dt,t){
    heads.fill(-1);
    for(let i=0;i<nDrops;i++){
      let a=ds[i];a.still-=dt;
      if(a.still<=0&&a.slide<=0){a.slide=(.3+rnd()*2.6)*a.speed;a.still=2.2+rnd()*8;}
      a.slide=Math.max(0,a.slide-dt);
      const target=a.slide>0?(6+10*a.m)*a.speed:.07;
      a.v+=(target-a.v)*(1-Math.exp(-dt*(a.slide>0?3.9:5.4)));a.y-=a.v*glassPx*dt;
      a.x+=Math.sin(t*1.6*a.speed+a.phase+a.y*17)*Math.min(a.v,24)*.04*glassPx*dt*a.wiggle;
      if(a.y<lo){a=ds[i]=fresh(i,false);}
      const ix=Math.floor((a.x-l)/cell),iy=Math.floor((a.y-lo)/cell);
      // Spatial hashing keeps true near-neighbour merging linear on average.
      let absorbed=false;
      for(let ox=-1;ox<2&&!absorbed;ox++)for(let oy=-1;oy<2&&!absorbed;oy++){
        const start=heads[slot((ix+ox)*8192+iy+oy)];
        for(let idx=start;idx!==-1;idx=next[idx]){const b=ds[idx],dx=b.x-a.x,dy=b.y-a.y,rad=(b.r+a.r)*.79*glassPx;
          if((b.v>2||a.v>2)&&dx*dx+dy*dy<rad*rad){
            b.x=(a.x*a.m+b.x*b.m)/(a.m+b.m);b.m=Math.min(a.m+b.m,9.5);b.r=Math.sqrt(b.m);b.slide=Math.max(b.slide,.8);
            b.v=Math.min(93,Math.max(b.v,a.v)*1.12);a=ds[i]=fresh(i,false);absorbed=true;break;
          }
        }
      }
      if(!absorbed){
        const key=ix*8192+iy,bucket=slot(key);
        if(heads[bucket]===-1){keys[bucket]=key;heads[bucket]=i}
        else next[tails[bucket]]=i;
        tails[bucket]=i;next[i]=-1;
      }
      const size=glassPx*a.r,elong=(1+Math.min(1.6,a.v*.029))*(.89+.16*a.speed);
      obj.position.set(a.x,a.y,glassZ+.002);obj.rotation.set(0,0,.036*Math.sin(a.phase+t*.5));
      obj.scale.set(size,size*elong,size);obj.updateMatrix();drops.setMatrixAt(i,obj.matrix);
      const j=i*6,trail=Math.min(43,Math.max(0,(a.v-4)*.55))*glassPx;
      tracePositions[j]=a.x;tracePositions[j+1]=a.y+size;tracePositions[j+2]=glassZ+.0017;
      tracePositions[j+3]=a.x+trail*.018*Math.sin(a.phase);tracePositions[j+4]=a.y+size+trail;tracePositions[j+5]=glassZ+.0017;
    }
    drops.instanceMatrix.needsUpdate=true;tg.attributes.position.needsUpdate=true;
  }
  // Rain in the air is physically behind the glass: layered lines have their
  // own depth and speed and disappear behind intervening geometry.
  const nRain=mobile?185:490,rainLines=new Float32Array(nRain*12),rainData=[];
  for(let i=0;i<nRain;i++){
    const z=-1.6-rnd()*14,from=p(-540+rnd()*2752,-540+rnd()*1300,z),scale=px(z);
    rainData.push({u:-.13+1.32*rnd(),x:from.x,y:from.y,z,sz:scale,lo:p(836,760,z).y,hi:p(836,-545,z).y,vel:115+rnd()*116,len:5+rnd()*13});}
  const rainG=geo(new T.BufferGeometry());rainG.setAttribute('position',new T.BufferAttribute(rainLines,3).setUsage(T.DynamicDrawUsage));
  // Two triangles per streak with a feathered cross section and tapered tail.
  const rainUV=[],indices=[];
  for(let i=0;i<nRain;i++){
    const j=i*4;
    rainUV.push(-1,0,1,0,-1,1,1,1);indices.push(j,j+1,j+2,j+2,j+1,j+3);
  }
  rainG.setAttribute('uv',new T.Float32BufferAttribute(rainUV,2));rainG.setIndex(indices);
  const rain=new T.Mesh(rainG,mat(new T.ShaderMaterial({
    uniforms:{rooms:{value:lightMap},wetness},transparent:true,depthWrite:false,toneMapped:false,
    vertexShader:`
      varying vec2 streak;varying vec2 screenUV;varying float nearDrop;
      void main(){
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        streak=uv;screenUV=.5+.5*gl_Position.xy/gl_Position.w;
        nearDrop=1.-smoothstep(2.,15.,-position.z);
      }`,
    fragmentShader:`
      uniform sampler2D rooms; uniform float wetness;
      varying vec2 streak;varying vec2 screenUV;varying float nearDrop;
      void main(){
        float glow=texture2D(rooms,screenUV).r;
        float taper=smoothstep(0.,.16,streak.y)*(1.-smoothstep(.14,1.,streak.y));
        float opacity=exp(-3.6*streak.x*streak.x)*taper*(.16+.24*nearDrop+.32*glow);
        gl_FragColor=vec4(mix(vec3(.69,.81,.99),vec3(1.,.78,.54),glow),opacity*wetness);
      }`
  })));
  rain.name='Rain across courtyard';rain.frustumCulled=false;group.add(rain);
  function airRain(dt){rainData.forEach((d,i)=>{d.y-=dt*d.vel*d.sz;if(d.y<d.lo)d.y+=d.hi-d.lo;
    const dr=d.len*d.sz, x=d.x-(d.hi-d.y)*.065, radius=d.sz*(1.55+d.len*.045);
    for(let k=0;k<4;k++){
      const j=i*12+k*3,tail=k>=2?dr:0;
      rainLines[j]=x+(.065+.235*mood.value.z)*tail+(k%2?radius:-radius);rainLines[j+1]=d.y+tail;rainLines[j+2]=d.z;
    }
  });rainG.attributes.position.needsUpdate=true;}
  // The monitor controls the projection, so reference pixels alone cannot
  // describe the top of the glass after a resize. Extend each depth layer
  // to the actual camera frustum and retain the phase of every falling drop.
  const viewRay=new T.Vector3();
  function atView(u,v,z){
    viewRay.set(u*2-1,1-v*2,.12).unproject(camera).sub(camera.position);
    return viewRay.multiplyScalar((z-camera.position.z)/viewRay.z).add(camera.position);
  }
  function fitWeather(lookingOut=false){
    outside=lookingOut;
    // Extend the cloud field to the top ray on tall phones. Compensate
    // the shader coordinates so the horizon and cloud scale stay fixed.
    const ceiling=atView(.5,-.02,skyZ).y;
    sky.scale.y=Math.max(skyHeight,2*(ceiling-mid.y));
    skyStretch.value=sky.scale.y/skyHeight;
    rebuildLight();
    // Outside, distribute precipitation over the entire sweep just once.
    // Refitting during a pan would make the drops travel with the lens.
    const top=outside?p(836,-300,glassZ).y:atView(.5,-.07,glassZ).y;
    const left=outside?p(-650,-300,glassZ).x:atView(-.12,-.07,glassZ).x;
    const right=outside?p(2322,-300,glassZ).x:atView(1.12,-.07,glassZ).x;
    for(const a of ds){
      a.y=lo+(a.y-lo)*(top-lo)/(hi-lo);
      a.x=left+(a.x-l)*(right-left)/(r-l);
    }
    l=left;r=right;hi=top;
    for(const d of rainData){
      const high=outside?p(836,-300,d.z).y:atView(.5,-.09,d.z).y;
      const low=outside?p(836,760,d.z).y:atView(.5,.96,d.z).y;
      const phase=(d.y-d.lo)/(d.hi-d.lo);
      d.y=low+phase*(high-low);d.hi=high;d.lo=low;
      d.x=outside?p(-300+d.u*2260,-300,d.z).x:atView(d.u,-.1,d.z).x;
    }
  }
  // A short taper beyond the skyline, seen through the rain.
  const tail=geo(new T.BufferGeometry());
  tail.setAttribute('position',new T.Float32BufferAttribute([0,0,0,-158,0,0,-8,2,0,-8,-2,0],3));
  tail.setAttribute('color',new T.Float32BufferAttribute([1,1,1,.025,.045,.09,.7,.8,1,.7,.8,1],3));
  tail.setIndex([0,2,3,2,1,3]);
  const meteor=new T.Mesh(tail,mat(new T.MeshBasicMaterial({vertexColors:true,transparent:true,
    side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false,fog:false})));
  meteor.rotation.z=-.25;meteor.visible=false;meteor.name='Shooting star';group.add(meteor);
  function setWeather(dusk,mist,storm){
    mood.value.set(dusk,mist,storm);
    wetness.value=Math.max(0,1-dusk-mist);
    trace.material.opacity=.095*wetness.value;
    rain.visible=drops.visible=trace.visible=wetness.value>.001;
    rainG.setDrawRange(0,Math.floor(nRain*(.68+.32*storm))*6);
    if(!rain.visible)sheetLight.value=0;
  }
  function update(dt=0,elapsed=0){
    setClock();
    if(reducedMotion)return;
    dt=Math.max(0,Math.min(.15,dt));fogTime.value=elapsed;if(dt>0){if(!alternate)windowsAt(elapsed);evening(elapsed)}
    alternate?.update(elapsed);
    sheetLight.value*=wetness.value;
    if(rain.visible){beadUpdate(dt,elapsed);airRain(dt*(1+.73*mood.value.z))}

    train.position.x=trainX(elapsed);
    nextTrain.position.x=trainX(elapsed,1340);
    const pass=Math.floor(elapsed/39),flight=elapsed%39;
    const [depth,duration,alt]=[[-26,32,57],[-10,17,32],[-37,35,86],[-16,24,48]][pass%4];
    const direction=pass%2?-1:1;
    plane.visible=flight<duration&&mood.value.y<.85;
    if(plane.visible){
      const x=direction>0?-110+flight*1920/duration:1782-flight*1920/duration;
      plane.position.copy(outside?p(x,alt-19*flight/duration,depth):atView(x/W,(alt-19*flight/duration)/H,depth));
      plane.scale.setScalar(px(-26,60));plane.rotation.y=direction<0?Math.PI:0;
      const pulse=.72+.68*Math.exp(-Math.pow((flight%2.7)-.3,2)/.014);
      nav.forEach(n=>n.scale.setScalar(1.9*pulse));
    }
    const t=(elapsed+25)%33;
    meteor.visible=t<1.18&&mood.value.z+mood.value.y<.35;
    if(meteor.visible){
      const x=310+((Math.floor((elapsed+25)/33)*431)%770)+t*321;
      meteor.position.copy(outside?p(x,-15+t*80,-39):atView(x/W,(-15+t*80)/H,-39));
      meteor.scale.setScalar(px(-39,30));meteor.material.opacity=.83*Math.sin(Math.PI*t/1.18);
    }
  }
  beadUpdate(0,0);airRain(0);group.updateMatrixWorld(true);
  let outside=false;
  const trainX=(time,offset=0)=>((572+time*13.5+1340+offset)%2680)-1340;
  function trainFocus(time,service){
    if(service===undefined){
      const first=trainX(time);
      service=first>=-360&&first<980?0:1340;
    }
    const x=trainX(time,service);
    v.set(x,14,0).applyMatrix4(rp).project(referenceCamera);
    return {x:(1+v.x)*W/2,y:(1-v.y)*H/2,service};
  }
  return {group,update,fitWeather,setWeather,setPlace,trainFocus,stars,rebuildLight,dispose(){alternate?.dispose();lightMap.dispose();scene.remove(group);group.traverse(o=>{if(o.isInstancedMesh)o.dispose();});
    for(const g of geometries)g.dispose();for(const m of materials)m.dispose();}};
}
