// Physical desktop miniatures. x runs along pen/car, y is height, +z faces the viewer.
// Profiles adapted from the project's editable model-props.py. No image planes,
// stand-in silhouettes, extra lighting or separate rendering passes in the desk.
import { createWatchModel } from '../../watch-model.js';

const TAU = Math.PI * 2;

// Double-ended longitudinal loft. Stations are [x, height, lateral centre, half-width, half-height].
function loft(T, stations, sides) {
  const pos=[], ix=[];
  for (const [x,h,z,w,r] of stations) for(let j=0;j<sides;j++){
    const a=TAU*j/sides;pos.push(x,h+r*Math.sin(a),z+w*Math.cos(a));
  }
  for(let i=0;i<stations.length-1;i++)for(let j=0;j<sides;j++){
    const a=i*sides+j,b=i*sides+(j+1)%sides;ix.push(a,a+sides,b,b,a+sides,b+sides);
  }
  const end=(i,rev)=>{
    const o=pos.length/3,[x,h,z]=stations[i];pos.push(x,h,z);
    for(let j=0;j<sides;j++){
      const a=i*sides+j,b=i*sides+(j+1)%sides;ix.push(o,rev?b:a,rev?a:b);
    }
  };end(0,false);end(stations.length-1,true);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();return g;
}

// Bake disconnected parts of a finish to one indexed buffer. Four wheels may
// have 80 spokes, but share just one metallic draw call; keep 16-bit indices.
function builder(T, name) {
  let section="Body";
  const sections=new Map();
  const group = new T.Group();group.name=name;
  const vec=a=>new T.Vector3(...a);
  const mat=(name,color,metalness,roughness,coat=0)=>{
    const m=coat?new T.MeshPhysicalMaterial({color,metalness,roughness,clearcoat:coat,clearcoatRoughness:.18}):new T.MeshStandardMaterial({color,metalness,roughness});
    m.name=name;return m;
  };
  function add(g,m,x=0,y=0,z=0,rot=null){
    if(rot)g.applyQuaternion(rot);if(x||y||z)g.translate(x,y,z);
    if(!sections.has(section))sections.set(section,new Map());
    const parts=sections.get(section);
    if(!parts.has(m))parts.set(m,[]);parts.get(m).push(g);
  }
  function beam(a,b,r,m,n=7,r2=r) {
    const start=vec(a),end=vec(b),d=end.clone().sub(start),len=d.length();if(!len)return;
    const rot=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());
    const mid=start.lerp(end,.5);add(new T.CylinderGeometry(r2,r,len,n,1),m,mid.x,mid.y,mid.z,rot);
  }
  function finish(){
    for(const [label,parts] of sections){
      const sub=new T.Group();sub.name=label;group.add(sub);
      for(const [m,gs] of parts){
      const p=[],n=[],ix=[],uv=[];
      for(const g of gs){const k=p.length/3;p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array);
        if(m.map)uv.push(...g.attributes.uv.array);
        if(g.index){for(const id of g.index.array)ix.push(id+k);}else{for(let i=0;i<g.attributes.position.count;i++)ix.push(k+i);}
        g.dispose();
      }
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setIndex(ix);
      if(m.map)g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
      g.computeBoundingSphere();
      const o=new T.Mesh(g,m);o.name=m.name;o.castShadow=o.receiveShadow=true;sub.add(o);
      }
    }return group;
  }
  return {mat,add,beam,finish,section:name=>section=name};
}

function fountainPen(T,low){
  const b=builder(T,'Platinum #3776 Century · black resin and gold'),n=low?32:80;
  const lacquer=b.mat('Polished black resin',0x07070a,.04,.23,.94);
  const gold=b.mat('Gold trim',0xe5ae55,.86,.23);
  const bright=b.mat('Polished gold bevel',0xffda88,.88,.15);
  const ebon=b.mat('Ebony finial',0x191415,.17,.25,.47);
  function turn(m,profile){
    const rings=profile.map(([x,r])=>new T.Vector2(r,x));
    b.add(new T.LatheGeometry(rings,n).rotateZ(-Math.PI/2),m,0,.184);

  }
  b.section("Barrel");
  turn(lacquer,[[-1.9,0],[-1.884,.048],[-1.853,.071],[-1.77,.098],[-1.55,.132],[-1.27,.145],[-.85,.154],[-.35,.159],[.04,.159],[.16,.151],[.16,.122],[.08,.122]]);
  turn(gold,[[-1.584,.129],[-1.571,.133],[-1.544,.135],[-1.534,.133]]);
  b.section("Grip");
  turn(lacquer,[[.06,0],[.06,.133],[.18,.136],[.28,.115],[.48,.098],[.57,.104],[.6,.108],[.61,.086],[.61,0]]);
  for(let j=0;j<7;j++)turn(ebon,[[.13+j*.014,.137],[.136+j*.014,.143],[.142+j*.014,.137]]);
  turn(gold,[[.573,.108],[.59,.11],[.6,.105]]);
  b.section('Nib and feed');
  // The comb follows the back of the nib, leaving a narrow ink channel.
  const feed=b.mat('Black feed',0x141316,.04,.36);
  b.add(loft(T,[[.55,.184,0,.059,.056],[.66,.191,0,.057,.052],
    [.83,.208,0,.044,.036],[.948,.221,0,.025,.017],[1.026,.226,0,.009,.008]],24),feed);
  for(let j=0;j<17;j++){
    const x=.615+j*.018,t=j/16,r=.071-.034*t*t,y=.177+.029*t;
    b.add(loft(T,[[x,y,0,r*.93,r*.79],[x+.002,y,0,r,r*.85],
      [x+.009,y,0,r,r*.85],[x+.011,y,0,r*.93,r*.79]],24),feed);
  }
  b.beam([.606,.119,0],[.78,.135,0],.008,ebon,10);
  b.beam([.78,.135,0],[.91,.18,0],.008,ebon,10,.004);
  const sheet=b.mat('14K engraved gold',0xffcf72,.81,.26);
  const cut=b.mat('Cut gold edges',0xc98a37,.85,.21);
  const tip=b.mat('Polished tipping alloy',0xd6cec4,.91,.16);
  // Align the stamp with the formed metal. A second map recesses the strokes
  // into the specular highlight instead of painting flat black lettering.
  if(!low&&typeof document!=='undefined'){
    const plate=document.createElement('canvas');plate.width=1024;plate.height=2048;
    const c=plate.getContext('2d');
    c.fillStyle='white';c.fillRect(0,0,1024,2048);
    c.strokeStyle=c.fillStyle='#a8784a';c.lineJoin=c.lineCap='round';c.textAlign='center';
    const line=(path,width)=>{c.lineWidth=width;c.stroke(new Path2D(path))};
    for(let i=0;i<2;i++){
      c.save();if(i){c.translate(1024,0);c.scale(-1,1)}
      line('M 160 1770 Q 140 1440 75 1085 Q 70 1060 92 1023 Q 307 695 436 321',10);
      line('M 187 1770 Q 165 1450 99 1092 Q 94 1066 115 1037 Q 301 750 420 416',4);
      line('M 138 1145 Q 285 1114 412 967 L 442 975 L 464 957 H 512',10);
      line('M 193 1146 Q 333 1089 409 1012',4);
      c.restore();
    }
    c.translate(0,100);
    c.font='bold 125px Georgia,serif';c.fillText('#3776',512,1230);
    c.font='bold italic 163px Georgia,serif';c.fillText('P',512,1400);
    line('M 410 1318 H 566 Q 643 1318 572 1360 H 471',7);
    c.font='bold 104px Georgia,serif';c.fillText('14K',512,1520);c.fillText('585',512,1636);
    sheet.map=new T.CanvasTexture(plate);sheet.map.anisotropy=8;
    sheet.map.colorSpace=T.SRGBColorSpace;
    sheet.metalnessMap=sheet.map;
    sheet.bumpMap=sheet.map;sheet.bumpScale=.00025;
  }
  // Cross sections in millimetre-independent model coordinates. The inner
  // contour doubles back at the lobes so the heart is a through-hole.
  const profile=[[.55,.069,.247],[.61,.079,.254],[.69,.094,.262],
    [.785,.113,.267],[.81,.116,.267],[.818,.115,.266],
    [.835,.104,.265],[.88,.076,.261],[.938,.048,.254],
    [1.008,.023,.244],[1.068,.01,.234],[1.094,.007,.23]];
  const rows=[];
  for(const [x] of profile)if(x<.78)rows.push([x,0]);
  // Fan the lobe out to the shoulder. Shared centreline vertices meet
  // behind the breather, where the gold is continuous.
  rows.push([.755,0,.723],[.777,0,.734],
    [.79,0,.745],[.786,.004,.752],[.784,.009,.762],[.785,.014,.772],
    [.789,.019,.783],[.795,.021,.794],[.801,.02,.801],[.807,.017,.808],
    [.814,.011,.815],[.825,.004,.825],[.831,.0015,.831]);
  for(const [x] of profile)if(x>.831)rows.push([x,.0015-(x-.831)*.003]);
  const steps=low?10:32;
  for(const side of [-1,1]){
    const front=[],back=[],uv=[],faces=[],walls=[];
    for(const [i,[root,gap,outer=root]] of rows.entries()){
      for(let j=0;j<=steps;j++){
        const t=j/steps;
        const x=root+Math.min(1,t*4)*(outer-root);
        const k=profile.findIndex(row=>row[0]>=x),[x1,w1,h1]=profile[k],[x0,w0,h0]=profile[Math.max(0,k-1)];
        const f=(x-x0)/(x1-x0||1),w=w0+(w1-w0)*f,z=side*(gap+t*(w-gap));
        const y=h0+(h1-h0)*f-.43*z*z/w;
        front.push(x,y,z);back.push(x,y-.006,z);uv.push(.5+z/.256,(x-.55)/.55);
        const v=i*(steps+1)+j;
        if(i&&j)faces.push(v-steps-2,v-1,v,v-steps-2,v,v-steps-1);
        if(i&&((j===0&&gap>0)||j===steps))walls.push([v-steps-1,v]);
        if(j&&(i===0||i===rows.length-1))walls.push([v-1,v]);
      }
    }
    const surface=(points,index,m,tex)=>{
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
      if(tex)geo.setAttribute('uv',new T.Float32BufferAttribute(tex,2));
      geo.setIndex(index);geo.computeVertexNormals();
      if(m!==cut){
        const normal=geo.attributes.normal;
        for(let j=0;j<normal.count;j++)if(points[j*3+2]===0)normal.setZ(j,0);
      }
      b.add(geo,m);
    };
    if(side>0)faces.reverse();
    surface(front,faces,sheet,uv);surface(back,faces.slice().reverse(),gold);
    const edge=[],ix=[];
    for(const [a,d] of walls){
      const v=edge.length/3;
      for(const src of [front,back])for(const p of [a,d])edge.push(...src.slice(3*p,3*p+3));
      ix.push(v,v+1,v+2,v+2,v+1,v+3);
    }
    cut.side=T.DoubleSide;surface(edge,ix,cut);
    b.add(new T.SphereGeometry(1,20,14).scale(.012,.009,.005),tip,1.092,.226,side*.0056);
  }
  b.section("Cap");
  // A continuous hollow shell, including the rolled open lip and inner wall.
  turn(lacquer,[[1.61,0],[1.59,.115],[1.43,.149],[.03,.16],[.018,.163],
    [.015,.169],[.02,.175],[.035,.178],[.37,.182],[1.08,.179],[1.43,.171],[1.55,.162],
    [1.61,.152],[1.68,.132],[1.734,.101],[1.769,.067],[1.787,.034],[1.792,0]]);
  const ring=(x,r,width)=>turn(bright,[[x,r-.006],[x+.003,r],[x+width-.003,r],[x+width,r-.006]]);
  ring(.048,.182,.014);ring(.214,.184,.017);ring(1.512,.17,.044);
  turn(gold,[[.076,.177],[.08,.183],[.088,.185],[.188,.185],[.196,.182],[.2,.178]]);
  ring(.08,.186,.012);ring(.184,.186,.012);
  // Arched spring clip with a folded heel and a rounded contact bead.
  b.add(loft(T,[[.386,.371,0,.006,.005],[.399,.374,0,.032,.013],
    [.43,.38,0,.042,.015],[.54,.389,0,.036,.012],[.88,.393,0,.032,.01],
    [1.28,.391,0,.043,.012],[1.46,.384,0,.053,.015],[1.514,.372,0,.055,.018],
    [1.536,.355,0,.053,.02],[1.54,.339,0,.048,.012]],24),bright);
  b.add(new T.SphereGeometry(.026,20,12).scale(1.4,1,1),gold,.43,.381,0);
  const model=b.finish();
  if(!low&&typeof document!=='undefined'){
    // Wrap lettering around the band so the inscription follows its reflections.
    const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=160;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#442606';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='bold 76px Georgia, serif';
    for(const x of [512,1536])ctx.fillText('PLATINUM  •  #3776  •  JAPAN',x,82,930);
    const map=new T.CanvasTexture(canvas);map.anisotropy=4;map.colorSpace=T.SRGBColorSpace;
    const band=new T.LatheGeometry([new T.Vector2(.1852,.093),new T.Vector2(.1852,.183)],n);
    const text=new T.Mesh(band.rotateZ(-Math.PI/2),new T.MeshStandardMaterial({map,alphaTest:.35,roughness:.4}));
    text.position.y=.184;model.getObjectByName('Cap').add(text);
  }
  return model;
}

function racingMiniature(T,low){
  const b=builder(T,'SF-26 inspired miniature'),ns=low?12:22,ringN=low?22:40;
  const white=b.mat('Ivory engine cover',0xf3f1e9,.16,.23,.58);
  b.section("Chassis");
  const crimson=b.mat('Oxblood enamel',0xcd101b,.34,.23,.62);
  const cherry=b.mat('Cherry-lacquer endplates',0xa10813,.28,.32,.42);
  const carbon=b.mat('Satin graphite',0x191a1c,.095,.56);
  const rubber=b.mat('Slick tire rubber',0x19191a,.012,.76);
  const mg=b.mat('Forged magnesium',0x766d61,.65,.39);
  const brake=b.mat('Brushed brake rotor',0x393737,.44,.60);
  const ochre=b.mat('Warm compound stripe',0xb7884b,.1,.54);
  const cockpit=b.mat('Cockpit lining',0x17161c,.045,.72);
  carbon.envMapIntensity=.33;rubber.envMapIntensity=.24;mg.envMapIntensity=.54;
  const body=(p,m)=>b.add(loft(T,p.map(([x,h,w,r])=>[x,h,0,w,r]),ns),m);
  const qz=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),Math.PI/2);
  function wheel(x,z,width){
    b.section(z<0?"Far wheels":"Near wheels");
    const sy=Math.sign(z),h=.352,R=.352,face=z+sy*width*.495;
    const pr=[[-.50,.68],[-.50,.81],[-.492,.90],[-.46,.965],[-.38,.992],[-.28,1],[.28,1],[.38,.992],[.46,.965],[.492,.90],[.50,.81],[.50,.68]];
    b.add(new T.LatheGeometry(pr.map(([t,r])=>new T.Vector2(R*r,t*width)),ringN),rubber,x,h,z,qz);
    const tor=(major,minor,zloc,m)=>b.add(new T.TorusGeometry(major,minor,low?4:6,ringN),m,x,h,zloc);
    const cyl=(rad,depth,off,m,segments=ringN)=>b.add(new T.CylinderGeometry(rad,rad,depth,segments),m,x,h,face+sy*off,qz);
    cyl(.236,.055,-.06,brake);tor(.230,.012,face-sy*.009,mg);tor(.293,.005,face+sy*.002,ochre);
    for(let i=0;i<(low?8:11);i++){const a=i*TAU/(low?8:11);
      for(const spread of [-.095,.095])b.beam([x+.061*Math.cos(a),h+.061*Math.sin(a),face-sy*.005],[x+.219*Math.cos(a+spread),h+.219*Math.sin(a+spread),face-sy*.025],.012,mg,low?4:6,.009);
    }
    cyl(.078,.043,.0,carbon);cyl(.046,.02,.025,mg,6);
    tor(.26,.004,face+sy*.003,ochre);
    cyl(.025,.012,.041,cherry,8);
    // The rear of each rim is visible when the wheels separate.
    const inner=z-sy*width*.48;
    tor(.226,.015,inner,mg);tor(.174,.011,inner,brake);
    cyl(.183,.04,-width*.91,brake);
    cyl(.064,.065,-width*.97,mg,10);
    for(let j=0;j<12;j++){
      const a=j*Math.PI/6;
      b.add(new T.CylinderGeometry(.012,.01,.012,6),carbon,x+.143*Math.cos(a),h+.143*Math.sin(a),inner-sy*.007,qz);
    }
    b.section("Chassis");
  }
  function wing(x,y,span,chord,m,angle,dihedral){
    // Swept airfoil, six contour samples per rib; fully sealed end faces.
    const v=[],ix=[],steps=low?8:14;
    for(let i=0;i<=steps;i++){const u=2*i/steps-1;
      for(const [a,h] of [[-.5,0],[-.38,.029],[-.14,.043],[.5,0],[.34,-.015],[-.34,-.016]])
        v.push(x+a*chord+.1*u*u,y+dihedral*u*u+h+(a+.5)*angle,u*span*.5);
    }
    for(let i=0;i<steps;i++)for(let j=0;j<6;j++){const a=6*i+j,c=6*i+(j+1)%6;ix.push(a,a+6,c,c,a+6,c+6);}
    for(let i=1;i<5;i++){ix.push(0,i,i+1,steps*6,steps*6+i+1,steps*6+i);}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();b.add(g,m);
  }
  const endplate=(x,h,z,w,hh,d,r,m,angle)=>{
    const s=new T.Shape(),a=w/2,y=hh/2;
    s.moveTo(-a+r,-y);s.lineTo(a-r,-y);s.quadraticCurveTo(a,-y,a,-y+r);s.lineTo(a,y-r);s.quadraticCurveTo(a,y,a-r,y);s.lineTo(-a+r,y);s.quadraticCurveTo(-a,y,-a,y-r);s.lineTo(-a,-y+r);s.quadraticCurveTo(-a,-y,-a+r,-y);
    const g=new T.ExtrudeGeometry(s,{depth:d,steps:1,curveSegments:2,bevelEnabled:true,bevelSegments:1,bevelSize:.006,bevelThickness:.006});g.translate(0,0,-d*.5);g.rotateZ(angle);b.add(g,m,x,h,z);
  };
  body([[-1.77,.13,.11,.013],[-1.10,.14,.33,.021],[-.73,.14,.56,.030],[-.44,.14,.73,.032],[.74,.15,.72,.040],[1.55,.18,.48,.043],[1.88,.26,.34,.042]],carbon);
  // One broad keel joins the nose, cockpit shoulders and sidepods all the
  // way down to the floor. Real undercuts are recesses, not daylight gaps.
  body([[-1.82,.233,.081,.057],[-1.47,.285,.16,.099],[-1.12,.315,.226,.133],[-.84,.354,.32,.171],[-.57,.370,.417,.205],[-.30,.377,.52,.216],[.13,.37,.59,.215],[.48,.345,.57,.19],[.87,.307,.44,.155],[1.20,.286,.30,.125],[1.53,.29,.17,.092]],cherry);
  body([[-2.23,.229,.067,.050],[-2.01,.254,.127,.074],[-1.60,.331,.162,.102],[-1.25,.425,.211,.143],[-.97,.493,.279,.16],[-.68,.514,.345,.166],[-.47,.513,.347,.140],[-.18,.496,.343,.135],[.24,.488,.325,.149],[.48,.522,.355,.167],[.91,.469,.288,.164],[1.51,.34,.174,.104]],crimson);
  body([[.23,.535,.266,.104],[.4,.66,.275,.18],[.49,.70,.273,.197],[.64,.67,.254,.179],[.94,.59,.23,.156],[1.28,.48,.203,.126],[1.53,.4,.12,.07]],white);
  body([[.30,.8,.13,.11],[.36,.82,.15,.15],[.48,.83,.132,.14],[.79,.755,.1,.08],[1.20,.6,.057,.05],[1.52,.46,.018,.014]],white);
  body([[.28,.82,.117,.088],[.295,.82,.12,.094]],cockpit);
  body([[-.64,.63,.14,.025],[-.54,.635,.25,.04],[-.3,.625,.29,.042],[.06,.635,.255,.039],[.20,.657,.132,.027]],cherry);
  body([[-.58,.667,.1,.01],[-.46,.67,.228,.014],[-.17,.665,.24,.017],[.06,.673,.18,.012],[.11,.68,.076,.009]],cockpit);
  for(const s of [-1,1]){
    // A swept outer shoulder turns in toward the gearbox. Broad, blended
    // inner stations give an uninterrupted painted flank instead of twin pods.
    b.add(loft(T,[[-.67,.451,.282,.156,.097],[-.56,.456,.318,.224,.145],[-.47,.463,.355,.294,.167],[-.28,.449,.357,.322,.192],[.02,.420,.342,.334,.198],[.32,.392,.320,.312,.182],[.62,.363,.284,.265,.151],[.94,.338,.223,.197,.111],[1.24,.312,.166,.141,.079],[1.42,.305,.128,.082,.052]].map(([x,y,z,w,h])=>[x,y,s*z,w,h]),ns),crimson);
    b.add(loft(T,[[-.659,.468,s*.292,.105,.047],[-.65,.47,s*.295,.124,.050]],ns),cockpit);
    for(const x of [-1.34,1.31])for(const [dx,h] of [[-.43,.24],[.42,.25],[.26,.49],[-.25,.48]])
      b.beam([x+dx,h,s*.205],[x+.01,h<.4?.342:.425,s*.814],.022,carbon);
    for(let j=0;j<3;j++)b.beam([1.28,.126,s*(.22+j*.12)],[1.78,.30,s*(.23+j*.13)],.023,carbon);
    b.beam([-.35,.607,s*.24],[-.43,.7,s*.47],.017,carbon);
    b.add(loft(T,[[-.57,.722,s*.49,.05,.037],[-.54,.729,s*.49,.078,.047],[-.42,.728,s*.49,.082,.045],[-.38,.726,s*.49,.071,.036]],12),cherry);
    b.beam([-2.09,.22,s*.045],[-2.07,.105,s*.07],.022,cherry);
    b.beam([1.51,.32,s*.12],[1.6,.69,s*.13],.027,carbon);b.beam([1.6,.69,s*.13],[1.69,.784,s*.13],.027,carbon);
    for(let i=0;i<7;i++)b.beam([.23+.071*i,.603-i*.016,s*.295],[.18+.071*i,.578-i*.015,s*.413],.011,carbon);
    b.beam([-.925,.656,s*.119],[-.57,.649,s*.246],.016,white);
    b.section("Front wing");
    endplate(-1.88,.195,s*.968,.51,.19,.027,.039,carbon,.09);
    b.section("Rear wing");
    endplate(1.72,.749,s*.55,.44,.32,.037,.036,cherry,.19);
    wheel(-1.34,s*.864,.315);wheel(1.31,s*.88,.380);
  }
  const halo=[];for(let i=0;i<=16;i++){const a=Math.PI*i/16;halo.push(new T.Vector3(.12-.77*Math.sin(a),.70+.15*Math.sin(a),.229*Math.cos(a)));}
  b.add(new T.TubeGeometry(new T.CatmullRomCurve3(halo),low?16:28,.031,6,false),carbon);
  b.beam([-.64,.636,0],[-.65,.845,0],.025,carbon);
  for(const sign of [-1,1]){
    b.beam([.46,.925,sign*.064],[1.46,.49,sign*.025],.026,crimson,10,.012);
    b.beam([-.34,.528,sign*.59],[.45,.451,sign*.607],.012,white);
  }
  b.beam([1.41,.386,0],[1.805,.386,0],.073,mg,16);
  b.beam([1.797,.386,0],[1.817,.386,0],.058,carbon,16);
  b.section("Front wing");
  for(let j=0;j<3;j++)wing(-2.025+j*.10,.10+j*.049,1.97-.065*j,.34-.04*j,carbon,.017+j*.008,.035);
  b.section("Rear wing");
  wing(1.7,.72,1.14,.42,carbon,.074,-.025);wing(1.82,.84,1.12,.21,cherry,.056,-.018);
  return b.finish();
}

/** Map each model's lowest transformed vertex onto a desk support; provide live
 * Object3D anchor for DOM accessibility hit projection. Does not create a renderer. */
export function buildProps(T,scene,context={}){
  const group=new T.Group();group.name='Desktop | three physical miniatures';scene.add(group);
  const low=Boolean(context.lowPower||context.mobile);
  const watch=createWatchModel(T), pen=fountainPen(T,low), car=racingMiniature(T,low);
  // The desk's steel picks up warm wood without exaggerating its broad grey
  // highlights. The exact same case and bracelet geometry serves inspection.
  const finishes=new Set();watch.traverse(o=>{if(o.isMesh)finishes.add(o.material);});
  for(const m of finishes){
    if(m.color.getHex()===0xb7bec2){m.color.set(0x8c8880);m.roughness=.37;m.envMapIntensity=.64;}
    if(m.color.getHex()===0xe1e7e5){m.color.set(0xbab3a8);m.roughness=.22;m.envMapIntensity=.73;}
  }
  function place(object,defaults,actual,rotation){
    const o={...defaults,...(actual||{})};object.scale.setScalar(o.scale);
    object.rotation.set(rotation[0],o.yaw,rotation[1],'YXZ');group.add(object);
    object.position.set(o.x,0,o.z);group.updateWorldMatrix(true,true);
    const bb=new T.Box3().setFromObject(object,true);object.position.y=o.y-bb.min.y;
    object.traverse(n=>{if(n.isMesh){n.castShadow=!n.material.transparent;n.receiveShadow=!n.material.transparent;}});
    object.updateWorldMatrix(true,true);
  }
  place(watch,{x:-.32,y:.75,z:.135,scale:.033,yaw:-.36},context.watch,[-.27,-Math.PI/2+.09]);
  place(pen,{x:-.44,y:.761,z:.28,scale:.050,yaw:.48},context.pen,[0,0]);
  place(car,{x:.415,y:.75,z:.08,scale:.061,yaw:.30},context.car,[0,0]);
  const watchAnchor=new T.Object3D();watchAnchor.name='Watch dial hit point';watchAnchor.position.z=.24;watch.add(watchAnchor);
  return {group,watch,pen,car,watchAnchor};
}

// Same meshes and finishes as the desk. Keep offsets in model space for picking.
export function inspectProp(T,id){
  const car=id==='car',model=car?racingMiniature(T,false):fountainPen(T,false);
  const parts=model.children.slice(),start=parts.map(g=>new T.Vector3(0,car?-.44:-.184,0));
  const spread=car?{'Chassis':[0,0,0],'Front wing':[-.97,.12,0],'Rear wing':[.94,.4,0],
    'Far wheels':[0,.18,-1.04],'Near wheels':[0,-.18,1.04]}:
    {'Barrel':[-.86,0,0],'Grip':[-.32,0,0],'Nib and feed':[.12,0,0],'Cap':[1.52,0,0]};
  const centers=parts.map(g=>new T.Box3().setFromObject(g).getCenter(new T.Vector3()));
  model.userData={parts,centers,explode(t){
    parts.forEach((g,i)=>{const [x,y,z]=spread[g.name];g.position.copy(start[i]);g.position.x+=x*t;g.position.y+=y*t;g.position.z+=z*t});
  }};
  return model;
}
