// Physical desktop miniatures. x runs along pen/car, y is height, +z faces the viewer.
// Profiles adapted from the project's editable model-props.py. No image planes,
// stand-in silhouettes, extra lighting or separate rendering passes in the desk.
import {assemble,assembleInSteps,pause} from './construction.js';
import { createWatchModel,prepareWatch } from '../../watch-model.js?v=pickup3';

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
    // Continuous object-space grain for the carbon parts. Use the most
    // nearly face-on projection per triangle, including curved endplates.
    if(m.userData.twill){
      const flat=g.index?g.toNonIndexed():g,p=flat.attributes.position;
      const uv=new Float32Array(p.count*2),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
      for(let i=0;i<p.count;i+=3){
        a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);
        const normal=b.sub(a).cross(c.sub(a));
        const x=Math.abs(normal.x),y=Math.abs(normal.y),z=Math.abs(normal.z);
        for(let j=i;j<i+3;j++){
          const u=x>y&&x>z?p.getZ(j):p.getX(j);
          const v=y>x&&y>z?p.getZ(j):p.getY(j);
          uv[j*2]=(u+.38*v)*27;uv[j*2+1]=(v-.38*u)*27;
        }
      }
      flat.setAttribute('uv',new T.BufferAttribute(uv,2));
      if(flat!==g)g.dispose();
      g=flat;
    }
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
      // Allocate each finished batch once, including the unindexed carbon panels.
      let vertices=0,count=0;
      for(const g of gs){
        vertices+=g.attributes.position.count;
        count+=g.index?.count??g.attributes.position.count;
      }
      const p=new Float32Array(vertices*3),n=new Float32Array(vertices*3);
      const uv=m.map?new Float32Array(vertices*2):null;
      const ix=vertices<65536?new Uint16Array(count):new Uint32Array(count);
      let offset=0,cursor=0;
      for(const g of gs){
        p.set(g.attributes.position.array,offset*3);
        n.set(g.attributes.normal.array,offset*3);
        if(uv)uv.set(g.attributes.uv.array,offset*2);
        const size=g.index?.count??g.attributes.position.count;
        for(let i=0;i<size;i++)ix[cursor++]=offset+(g.index?g.index.array[i]:i);
        offset+=g.attributes.position.count;
        g.dispose();
      }
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.BufferAttribute(p,3));
      g.setAttribute('normal',new T.BufferAttribute(n,3));
      g.setIndex(new T.BufferAttribute(ix,1));
      if(uv)g.setAttribute('uv',new T.BufferAttribute(uv,2));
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

function* carSteps(T,low){
  const b=builder(T,'SF-26 inspired miniature'),ns=low?16:32,ringN=low?48:96;
  const white=b.mat('Ivory engine cover',0xedece9,.08,.32,.42);
  b.section("Chassis");
  const crimson=b.mat('Oxblood enamel',0xd5080f,.095,.31,.48);
  const cherry=b.mat('Cherry-lacquer endplates',0xb2070e,.12,.32,.42);
  const carbon=b.mat('Satin carbon twill',0x292b2e,.23,.54);
  const rubber=b.mat('Slick tire rubber',0x111114,.015,.68);
  const mg=b.mat('Forged magnesium',0x413e3e,.65,.39);
  const brake=b.mat('Brushed brake rotor',0x393737,.44,.60);
  const graphite=b.mat('Forged gunmetal',0x45454a,.74,.36);
  const cockpit=b.mat('Cockpit lining',0x17161c,.045,.72);
  carbon.envMapIntensity=.33;rubber.envMapIntensity=.24;mg.envMapIntensity=.54;
  const body=(p,m)=>b.add(loft(T,p.map(([x,h,w,r])=>[x,h,0,w,r]),ns),m);
  const qz=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),Math.PI/2);
  function wheel(x,z,width){
    const sy=Math.sign(z),h=.306,R=.306,face=z+sy*width*.5;
    b.section((x<0?'Front':'Rear')+(z>0?' left':' right')+' wheel');
    const pr=[[-.49,.65],[-.5,.71],[-.503,.803],[-.50,.876],[-.488,.927],[-.46,.967],[-.421,.989],[-.359,.998],[-.245,1],
      [.245,1],[.359,.998],[.421,.989],[.46,.967],[.488,.927],[.50,.876],[.503,.803],[.5,.71],[.49,.65]];
    b.add(new T.LatheGeometry(pr.map(([t,r])=>new T.Vector2(R*r,t*width)),ringN),rubber,x,h,z,qz);
    const tor=(r,t,off,m)=>b.add(new T.TorusGeometry(r,t,8,ringN),m,x,h,face+sy*off);
    const cyl=(r,d,off,m,n=ringN)=>b.add(new T.CylinderGeometry(r,r,d,n),m,x,h,face+sy*off,qz);
    const rim=[[-width,.187],[-width,.201],[-width+.019,.196],[-.029,.196],[-.009,.204],
      [.002,.204],[.004,.196],[.001,.19],[-.014,.181],[-.019,.177],[-.031,.182],[-width,.187]];
    b.add(new T.LatheGeometry(rim.map(([a,r])=>new T.Vector2(r,a)),ringN),graphite,x,h,face,
      new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),sy*Math.PI/2));
    for(const r of [.209,.214,.272,.279])tor(r,.0012,r>.27?-.001:.0002,rubber);
    tor(.199,.002,.003,brake);tor(.185,.003,-.014,graphite);
    cyl(.174,.015,-.074,brake);tor(.135,.004,-.063,brake);
    // Dished, forged spokes with raised shoulders and machined edges.
    for(let i=0;i<10;i++){
      const a=i*TAU/10;
      const blade=(points,off,depth,m)=>{
        const outline=new T.Shape(points.map(([r,w])=>new T.Vector2(r,w)));
        const geo=new T.ExtrudeGeometry(outline,{depth,bevelThickness:.0016,bevelSize:.0015,bevelSegments:2});
        geo.translate(0,0,-depth/2);geo.rotateZ(a);
        b.add(geo,m,x,h,face+sy*off);
      };
      blade([[.04,-.016],[.056,-.023],[.159,-.012],[.192,-.024],[.19,.024],
        [.157,.011],[.06,.022],[.04,.014]],-.022,.027,graphite);
      blade([[.059,-.007],[.154,-.004],[.181,0],[.154,.004],[.059,.007]],-.007,.003,brake);
      const pt=(r,t,d)=>[x+r*Math.cos(t),h+r*Math.sin(t),face+sy*d];
      b.beam(pt(.064,a,.001),pt(.151,a,-.006),.0024,graphite,6,.0015);
      b.add(new T.CylinderGeometry(.005,.005,.005,10),dark,...pt(.07,a+.312,-.019),qz);
    }
    cyl(.068,.05,-.032,graphite);tor(.057,.006,-.006,brake);
    cyl(.046,.032,-.003,carbon);cyl(.037,.023,.01,mg,12);
    tor(.029,.004,.021,cherry);cyl(.024,.012,.019,dark,12);cyl(.012,.007,.027,brake,8);
    if(typeof document!=='undefined'){
      if(!prints.has('tyre')){
        const c=document.createElement('canvas');c.width=c.height=1024;
        const ctx=c.getContext('2d');ctx.translate(512,512);
        ctx.fillStyle='#ff3333';ctx.textAlign='center';ctx.textBaseline='middle';
        const arc=(r,a,b,d)=>{
          ctx.beginPath();ctx.arc(0,0,r,a,b);ctx.arc(0,0,r+d,b,a,true);ctx.closePath();ctx.fill();
        };
        for(let i=0;i<2;i++){
          ctx.save();ctx.rotate(i*Math.PI);
          const word=i?'P ZERO':'PIRELLI',delta=i?.163:.13;
          ctx.font='italic 900 69px Arial';
          for(let j=0;j<word.length;j++){
            ctx.save();ctx.rotate((j-(word.length-1)/2)*delta);
            ctx.lineWidth=2.8;ctx.strokeStyle=ctx.fillStyle;ctx.strokeText(word[j],0,-401,58);ctx.fillText(word[j],0,-401,58);ctx.restore();
          }
          if(!i)arc(424,-2.015,-1.135,9);
          // Segmented sidewall flashes and the chequered-flag motif.
          for(const [r,d] of [[377,6],[421,5]])arc(r,-.99,.105,d);
          for(let k=0;k<11;k++)for(let j=0;j<3;j++)if((k+j)%2===0){
            const a=.14+k*.045+j*.012;
            arc(376+17*j,a,a+.044,16.5);
          }
          arc(376,.693,.98,7);arc(419,.691,.98,7);
          ctx.restore();
        }
        const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
        prints.set('tyre',new T.MeshStandardMaterial({map,alphaTest:.4,roughness:.71}));
      }
      // Leave the spokes open to ray picking and carry the ink on the rubber.
      for(const sign of [-1,1]){
        const ring=new T.RingGeometry(.218,.266,ringN);
        const {position,uv}=ring.attributes;
        for(let j=0;j<position.count;j++)uv.setXY(j,.5+position.getX(j)/.612,.5+position.getY(j)/.612);
        b.add(ring.rotateY(sign<0?Math.PI:0),prints.get('tyre'),x,h,z+sign*width*.505);
      }
    }
    b.section('Rear wing');
  }
  // Form a closed, cambered element from spanwise sections. Chord and
  // incidence are functions of span so the cascade can tuck around the nose.
  function foil(z0,z1,section,m,underside=null){
    const pos=[],ix=[],lower=[],ribs=low?16:36,steps=low?10:18,N=steps*2;
    for(let i=0;i<=ribs;i++){
      const z=z0+(z1-z0)*i/ribs;
      const [x,y,chord,rise,camber,thickness]=section(z);
      for(let j=0;j<N;j++){
        const theta=TAU*j/N,t=(1-Math.cos(theta))*.5;
        const dy=4*t*(1-t)*camber+thickness*Math.sin(theta)*(1-.55*t);
        pos.push(x+t*chord,y+t*rise+dy,z);
        if(i){
          const a=(i-1)*N+j,d=(i-1)*N+(j+1)%N;
          (underside&&j>=steps?lower:ix).push(a,a+N,d,d,a+N,d+N);
        }
      }
    }
    for(let j=1;j<N-1;j++){
      const k=ribs*N;ix.push(0,j,j+1,k,k+j+1,k+j);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setIndex(ix.concat(lower));g.computeVertexNormals();
    let back;
    if(underside){
      back=g.clone();
      // Paint only the central span blue. Use the same ribs at the
      // colour boundary to avoid a seam or overlapping skins.
      const centre=[],tips=[];
      for(let j=0;j<lower.length;j+=6){
        const span=(pos[3*lower[j]+2]+pos[3*lower[j+1]+2])*.5;
        (Math.abs(span)<.3?centre:tips).push(...lower.slice(j,j+6));
      }
      const ends=back.clone();ends.setIndex(tips);b.add(ends,airfoil);
      back.setIndex(centre);b.add(back,underside);
      g.setIndex(ix);
    }
    // Retain the source surface for lettering even when baking carbon UVs.
    b.add(m.userData.twill?g.clone():g,m);
    return underside?{blade:g,back}:g;
  }
  const endplate=(x,h,z,w,hh,d,r,m,angle)=>{
    const s=new T.Shape(),a=w/2,y=hh/2;
    s.moveTo(-a+r,-y);s.lineTo(a-r,-y);s.quadraticCurveTo(a,-y,a,-y+r);s.lineTo(a,y-r);s.quadraticCurveTo(a,y,a-r,y);s.lineTo(-a+r,y);s.quadraticCurveTo(-a,y,-a,y-r);s.lineTo(-a,-y+r);s.quadraticCurveTo(-a,-y,-a+r,-y);
    const g=new T.ExtrudeGeometry(s,{depth:d,steps:1,curveSegments:2,bevelEnabled:true,bevelSegments:1,bevelSize:.006,bevelThickness:.006});g.translate(0,0,-d*.5);g.rotateZ(angle);b.add(g,m,x,h,z);
  };
  // Squared cross-sections for the tub, radiator shoulders and floor.
  const shell=(stations,m,power=.56)=>{
    const geo=loft(T,stations,ns),p=geo.attributes.position;
    for(let i=0;i<stations.length;i++){
      const [,y,z,w,h]=stations[i];
      for(let j=0;j<ns;j++){
        const a=j*TAU/ns,curve=v=>Math.sign(v)*Math.pow(Math.abs(v),power);
        p.setY(i*ns+j,y+h*curve(Math.sin(a)));
        p.setZ(i*ns+j,z+w*curve(Math.cos(a)));
      }
    }
    geo.computeVertexNormals();b.add(geo,m);return geo;
  };
  // Monotone Hermite interpolation preserves local extrema and keeps
  // the waist inside the wheel envelope between the measured sections.
  const fair=rows=>{
    const out=[];
    const tangent=(i,k)=>{
      if(i===0||i===rows.length-1)return 0;
      const grad=j=>(rows[j+1][k]-rows[j][k])/(rows[j+1][0]-rows[j][0]);
      const l=grad(i-1),r=grad(i);
      return l*r>0?2*l*r/(l+r):0;
    };
    rows.slice(1).forEach((end,i)=>{
      const start=rows[i],dx=end[0]-start[0];
      out.push(start);
      for(const t of low?[.5]:[.25,.5,.75])out.push(start.map((v,k)=>k===0?v+dx*t:
        v+(end[k]-v)*t*t*(3-2*t)+dx*t*(1-t)*((1-t)*tangent(i,k)-t*tangent(i+1,k))));
    });
    return out.concat([rows.at(-1)]);
  };
  const panel=(points,z,depth,m,profile=null)=>{
    const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
    const g=new T.ExtrudeGeometry(shape,{depth,bevelThickness:.003,bevelSize:.003,bevelSegments:2});
    g.translate(0,0,z-depth/2);
    if(profile){
      const p=g.attributes.position;
      for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)+profile(p.getY(i)));
      g.computeVertexNormals();
    }
    b.add(g,m);return g;
  };
  const box=(x,y,z,w,h,d,m)=>b.add(new T.BoxGeometry(w,h,d),m,x,y,z);
  const gold=b.mat('Safety yellow',0xffc329,.16,.31);
  const alloy=b.mat('Turned alloy',0xabb2b3,.82,.26);
  const dark=b.mat('Intake recess',0x07080a,.03,.85);
  const airfoil=b.mat('Clear-coated carbon',0x303238,.33,.43,.31);
  // Bake the two-over, two-under twill into a small tile. Mipmaps average
  // the tow highlights to graphite when the car is down on the desk.
  function laminate(m){
    const n=128,pixels=new Uint8Array(n*n*4);
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const x=i/32,y=j/32,warp=((Math.floor(x)+Math.floor(y))%4)<2;
      const u=warp?x:y,v=warp?y:x;
      const crest=Math.sin(Math.PI*(u%1));
      const glint=.5+.5*Math.cos(TAU*(8*u+.14*Math.sin(v*Math.PI)));
      const shade=155+(warp?31:8)+crest*(29+15*glint);
      pixels.set([shade,shade,shade,255],4*(i+j*n));
    }
    const map=new T.DataTexture(pixels,n,n);
    map.wrapS=map.wrapT=T.RepeatWrapping;
    map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;
    map.magFilter=T.LinearFilter;map.anisotropy=4;map.needsUpdate=true;
    m.map=map;m.roughnessMap=map;m.userData.twill=true;
  }
  laminate(carbon);airfoil.map=airfoil.roughnessMap=carbon.map;airfoil.userData.twill=true;
  // A single UV-mapped print material per marking, shared across both sides.
  const prints=new Map();
  function print(text,x,y,z,w,h,side,color='#fffaf0',angle=0){
    if(typeof document==='undefined')return;
    const key=text+color;
    if(!prints.has(key)){
      const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;
      const c=canvas.getContext('2d');
      c.fillStyle=color;c.font='italic 900 104px Arial';c.textAlign='center';c.textBaseline='middle';
      c.fillText(text,256,68,500);
      const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
      prints.set(key,new T.MeshStandardMaterial({map,roughness:.38,alphaTest:.38}));
    }
    const g=new T.PlaneGeometry(w,h);
    if(side===0)g.rotateY(Math.PI/2);
    else g.rotateY(side<0?Math.PI:0).rotateZ(angle);
    b.add(g,prints.get(key),x,y,z);
  }

  // Local vector artwork. Project onto the actual triangles of each fairing
  // so the ink follows the moulding and stays attached during disassembly.
  const liveries=new Map();
  function artwork(name){
    if(liveries.has(name))return liveries.get(name);
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=low?256:512;
    const c=canvas.getContext('2d');
    c.scale(canvas.width/100,canvas.height/100);
    const disc=(x,y,r,color)=>{
      c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
    };
    const fill=(color,path)=>{c.fillStyle=color;c.fill(new Path2D(path))};
    const word=(label,font,color,x,y,w)=>{
      c.fillStyle=color;c.font=font;c.textAlign='center';c.textBaseline='middle';
      c.save();c.translate(x,y);c.scale(w/c.measureText(label).width,1);c.fillText(label,0,0);c.restore();
    };
    const paper='#fffef9',red='#e30d1b',blue='#0096d6';
    if(name==='slot'){c.fillStyle='#201c22';c.fillRect(10,4,80,92)}else if(name==='HP'){
      disc(50,50,49,paper);disc(50,50,46,blue);
      c.save();c.beginPath();c.arc(50,50,46,0,TAU);c.clip();
      c.translate(50,50);c.transform(1,0,-.34,1,0,0);
      fill(paper,'M-31 -52H-21V-18H-10Q-4 -18 -4 -12V19H-14V-10H-21V19H-31Z M3 52V-18H24Q31 -18 31 -11V12Q31 19 24 19H13V52Z');
      c.fillStyle=blue;c.fillRect(13,-10,8,21);c.restore();
    }else if(name==='Shell'){
      const outline='M5 57C-4 -9 104 -9 95 57L70 78L68 89H32L30 78Z';
      c.strokeStyle=paper;c.lineWidth=6;c.stroke(new Path2D(outline));fill(red,outline);
      fill('#ffdc00','M12 54Q12 46 15 39L34 69L18 33Q21 27 28 23L41 68L33 19Q39 16 47 16L50 67L53 16Q61 16 67 19L59 68L72 23Q79 27 82 33L66 69L85 39Q88 46 88 54L65 74L63 82H37L35 74Z');
    }else if(name==='shield'){
      const badge='M9 7H91L88 62Q81 82 50 97Q19 82 12 62Z';
      c.strokeStyle='#151418';c.lineWidth=6;c.stroke(new Path2D(badge));fill('#ffce00',badge);
      for(const [i,col] of ['#118844',paper,red].entries()){c.fillStyle=col;c.fillRect(10+i*27,8,27,8)}
      fill('#121317','M41 22L47 27L55 25L49 30Q56 37 54 45Q68 52 68 64Q77 52 72 40L80 46Q83 62 66 68L62 77L70 84H60L52 68L46 79H37L45 73L46 59L37 52L28 60L31 49L41 43L41 35L30 37L29 31L38 28Z');
    }else if(name==='CEVA'){
      word('CEVA','bold 65px Arial',paper,50,41,97);
      word('L O G I S T I C S','bold 19px Arial',paper,72,78,48);
    }else if(name==='V-Power'){
      disc(10,50,10,paper);disc(10,50,9,red);disc(10,50,7,'#ffdc00');
      word(name,'bold 21px Arial',paper,60,52,75);
    }else if(name==='PERONI'){
      word(name,'bold 48px Georgia',paper,50,38,94);
      word('N A S T R O  A Z Z U R R O','bold 16px Arial',paper,50,68,90);
      word('0.0','bold 18px Arial',paper,50,86,22);
    }else if(name==='puma'){
      fill(paper,'M2 18Q12 13 22 29L43 51L69 43L79 26L84 29L90 24L91 32L98 38L95 43L87 43L79 55L85 69L97 78L93 82L76 72L68 60L49 64L40 75L24 77L13 86L9 83L20 72L34 67L36 58L18 33Z');
    }else if(name==='Ray-Ban'){
      c.save();c.translate(50,50);c.rotate(-.095);
      word('Ray-Ban','italic bold 64px Georgia',paper,0,0,92);c.restore();
    }else if(name==='port'){
      disc(50,50,48,'#26282b');disc(50,50,39,'#101114');
      word('F','italic bold 43px Arial','#b7b9b9',50,53,44);
    }else if(name==='ZCG'){
      word('ZCG','bold 66px Arial','#17191d',50,51,96);
    }else if(name==='ZYN'||name==='ZYN-dark'){
      word('ZYN','900 96px Arial',name==='ZYN'?paper:'#131417',50,55,98);
    }else if(name==='PERONI-dark'){
      word('PERONI','bold 58px Georgia','#141417',50,46,96);
      word('0.0','bold 25px Arial','#141417',50,82,23);
    }else if(name==='IBM'||name==='IBM-dark'){
      // Slab serifs and eight horizontal bars, including the counters of B.
      const ink=name==='IBM'?paper:'#172239';
      fill(ink,'M2 18H24V30H19V70H24V82H2V70H7V30H2Z M27 18H47Q59 18 59 34Q59 45 53 49Q60 52 60 65Q60 82 47 82H27V70H30V30H27Z M62 18H76L81 42L86 18H99V30H97V70H99V82H84V70H87V46L81 80L74 46V70H77V82H62V70H65V30H62Z');
      c.clearRect(41,30,7,13);c.clearRect(41,56,7,14);
      for(let k=1;k<8;k++)c.clearRect(0,16.5+k*8,100,3);
    }else if(name==='UniCredit'){
      disc(12,50,11,paper);disc(12,50,9.6,red);
      fill(paper,'M3 51Q12 43 25 41L12 57L8 57L14 48Z');
      word(name,'bold 20px Arial',paper,61,51,73);
    }else if(name==='44'){
      const four=new Path2D('M34 12H48L36 57H43L40 68H33L28 88H16L21 68H0L3 55ZM24 57L30 35L14 57Z');
      c.save();c.translate(6,0);c.transform(1,0,-.12,1,6,0);
      for(let i=0;i<2;i++){
        c.lineWidth=2;c.strokeStyle='#34131a';c.stroke(four);
        c.fillStyle=paper;c.fill(four,'evenodd');c.translate(42,0);
      }
      c.restore();
    }else word(name,'italic 900 55px Arial',paper,50,53,94);
    // Transparent gutters prevent texture clamping from extending strokes.
    c.clearRect(0,0,100,1);c.clearRect(0,99,100,1);
    c.clearRect(0,0,1,100);c.clearRect(99,0,1,100);
    const map=new T.CanvasTexture(canvas);
    map.anisotropy=4;map.colorSpace=T.SRGBColorSpace;
    const m=new T.MeshStandardMaterial({map,alphaTest:.34,roughness:.29,metalness:.08,
      polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
    m.name=name;liveries.set(name,m);return m;
  }
  function mark(g,name,face,x,y,w,h,angle=0,frame=null){
    if(typeof document==='undefined')return;
    const pos=g.attributes.position,n=g.attributes.normal;
    const ids=g.index?.array,points=[],normals=[],uv=[],ix=[];
    const cs=Math.cos(angle),sn=Math.sin(angle);
    for(let j=0;j<(ids?.length??pos.count);j+=3){
      const tri=[];
      for(let k=j;k<j+3;k++){
        const i=ids?ids[k]:k;
        // Project across the span on the rear-facing surfaces.
        let dx=face==='rear'?x-pos.getZ(i):face?(pos.getX(i)-x)*face:pos.getZ(i)-y;
        let dy=face?pos.getY(i)-y:pos.getX(i)-x;
        if(frame){
          // Resolve horizontal and vertical distances in the local paint
          // plane. The same frame spans every triangle under one logo.
          const [centre,slope,lean]=frame;
          const dz=pos.getZ(i)-face*centre;
          const length=Math.hypot(1,slope);
          const across=(dz-slope*dx)/length;
          dx=(dx+slope*dz)/length;
          dy=(dy-lean*face*across)/Math.hypot(1,lean);
        }
        tri.push({i,u:.5+(dx*cs+dy*sn)/w,v:.5+(dy*cs-dx*sn)/h});
      }
      if(frame&&tri.every(({i})=>face*pos.getZ(i)<=0))continue;
      if(tri.every(p=>p.u<0)||tri.every(p=>p.u>1)||tri.every(p=>p.v<0)||tri.every(p=>p.v>1))continue;
      const [a,d,e]=tri;
      if((d.u-a.u)*(e.v-a.v)<=(d.v-a.v)*(e.u-a.u))continue;
      // Clip to the ink rectangle before sampling. Otherwise distant mip
      // levels repeat a colour from the edge over the entire host triangle.
      let polygon=tri.map(({i,u,v})=>[u,v,pos.getX(i),pos.getY(i),pos.getZ(i),n.getX(i),n.getY(i),n.getZ(i)]);
      for(const k of [0,1])for(const edge of [0,1]){
        const clipped=[];
        for(let l=0;l<polygon.length;l++){
          const start=polygon[l],end=polygon[(l+1)%polygon.length];
          const inside=p=>edge?p[k]<=1:p[k]>=0;
          if(inside(start))clipped.push(start);
          if(inside(start)!==inside(end)){
            const t=(edge-start[k])/(end[k]-start[k]);
            clipped.push(start.map((value,index)=>value+t*(end[index]-value)));
          }
        }
        polygon=clipped;
      }
      if(polygon.length<3)continue;
      const first=points.length/3;
      for(const [u,v,px,py,pz,nx,ny,nz] of polygon){
        uv.push(u,v);points.push(px,py,pz);normals.push(nx,ny,nz);
      }
      for(let l=2;l<polygon.length;l++)ix.push(first,first+l-1,first+l);
    }
    if(!ix.length)return;
    const mesh=new T.BufferGeometry();
    for(const [key,data,len] of [['position',points,3],['normal',normals,3],['uv',uv,2]])
      mesh.setAttribute(key,new T.Float32BufferAttribute(data,len));
    mesh.setIndex(ix);b.add(mesh,artwork(name));
  }
  yield;
  b.section('Chassis');
  const nose=shell([[-2.34,.176,0,.056,.034],[-2.315,.184,0,.071,.044],[-2.24,.203,0,.079,.055],[-1.87,.296,0,.095,.067],
    [-1.5,.392,0,.124,.089],[-1.18,.439,0,.156,.113],[-.84,.445,0,.228,.144],
    [-.65,.448,0,.269,.15],[-.53,.331,0,.257,.069],[.115,.316,0,.248,.06],[.20,.356,0,.27,.124],
    [.41,.35,0,.295,.19],[.95,.272,0,.225,.135],[1.57,.245,0,.14,.115]],crimson);
  // Exposed carbon along the lower half of the nose and survival cell.
  const keel=shell([[-2.351,.143,0,.058,.036],[-2.303,.143,0,.073,.041],
    [-1.87,.246,0,.097,.045],[-1.5,.331,0,.126,.055],[-1.18,.365,0,.164,.068],
    [-.84,.357,0,.241,.084],[-.65,.337,0,.281,.101],[-.425,.286,0,.308,.119]],carbon,.41);
  for(const s of [-1,1])mark(keel,'FIA',s,-.955,.392,.118,.072);
  shell([[-1.37,.244,0,.11,.054],[-.77,.219,0,.213,.108],[-.41,.19,0,.31,.105],
    [.55,.185,0,.33,.099],[1.58,.19,0,.14,.09]],carbon);
  // The sill is part of the survival cell. The removable liner, steering
  // wheel and protective halo each have a separate inspection origin.
  for(const s of [-1,1]){
    const sill=shell([[-.72,.482,s*.17,.087,.111],[-.53,.487,s*.198,.083,.117],
      [-.19,.479,s*.227,.063,.107],[.11,.486,s*.22,.075,.135],[.27,.5,s*.18,.105,.14]],crimson);
    mark(sill,'Ray-Ban',s,-.416,.556,.176,.065);
    const surround=shell([[-.716,.586,s*.156,.037,.012],[-.59,.601,s*.197,.062,.012],
      [-.37,.602,s*.222,.069,.014],[-.104,.601,s*.226,.079,.019],
      [.127,.625,s*.216,.081,.021],[.211,.634,s*.207,.054,.011]],white,.47);
    mark(surround,'ZYN-dark',0,-.09,s*.261,.126,.054,s*Math.PI/2);
    shell([[-.59,.568,s*.144,.025,.032],[-.42,.558,s*.164,.029,.038],
      [-.12,.549,s*.176,.029,.038],[.114,.579,s*.165,.03,.047]],airfoil);
  }
  const pad=b.mat('Anthracite padding',0x202125,.025,.87);
  const harness=b.mat('Red harness webbing',0xa50814,.04,.74);
  const wheelBlack=b.mat('Moulded grip',0x18191b,.01,.68);
  function conduit(points,r,m){
    const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    b.add(new T.TubeGeometry(path,low?16:32,r,low?7:12,false),m);
  }
  yield;
  b.section('Cockpit');
  shell([[-.544,.458,0,.105,.029],[-.375,.416,0,.132,.036],[-.182,.411,0,.155,.036],
    [-.052,.437,0,.153,.042],[.064,.537,0,.129,.078],[.119,.586,0,.101,.042]],carbon,.43);
  endplate(.042,.526,0,.065,.235,.217,.022,pad,-.49);
  endplate(.106,.613,0,.07,.129,.242,.021,pad,-.16);
  for(const s of [-1,1]){
    shell([[-.333,.466,s*.113,.019,.035],[-.163,.47,s*.136,.025,.064],
      [-.036,.523,s*.136,.026,.076],[.079,.575,s*.122,.03,.069]],pad);
    shell([[-.112,.581,s*.145,.027,.026],[-.065,.598,s*.149,.035,.043],
      [.096,.612,s*.14,.035,.055]],pad,.62);
    // A pair of flat shoulder belts wraps the seat around the buckle.
    shell([[-.197,.463,s*.018,.018,.005],[-.104,.478,s*.045,.02,.005],
      [-.041,.511,s*.064,.021,.005],[.008,.604,s*.071,.021,.007],
      [.059,.648,s*.076,.021,.006],[.089,.638,s*.077,.02,.005]],harness,.34);
    b.add(new T.BoxGeometry(.034,.009,.049).rotateZ(.89),mg,-.016,.566,s*.066);
    b.add(new T.BoxGeometry(.017,.011,.035).rotateZ(.89),harness,-.019,.57,s*.066);
    b.beam([-.216,.46,s*.119],[-.19,.469,0],.012,harness,8);
    // Padding edge binding and harness stitching.
    conduit([[-.292,.501,s*.112],[-.171,.53,s*.135],[-.08,.548,s*.136],[-.031,.592,s*.135]],.0021,brake);
    for(const edge of [-1,1])conduit([[-.19,.468,s*.021+.012*edge],
      [-.104,.484,s*.045+.014*edge],[-.046,.513,s*.064+.014*edge],
      [.003,.607,s*.071+.014*edge],[.056,.652,s*.076+.014*edge]],.0011,cherry);
  }
  b.add(new T.CylinderGeometry(.026,.026,.016,16),mg,-.196,.471,0);
  b.add(new T.CylinderGeometry(.016,.016,.019,12),cherry,-.196,.475,0);
  b.beam([-.55,.531,0],[-.434,.548,0],.025,carbon,16);
  b.beam([-.47,.544,0],[-.424,.549,0],.032,mg,20);
  yield;
  b.section('Halo');
  const rail=[];
  for(let i=0;i<=48;i++){
    const a=Math.PI*i/48,t=Math.sin(a);
    rail.push([.127-.671*t,.597+.169*Math.pow(t,.72),.221*Math.cos(a)]);
  }
  conduit(rail,.0215,airfoil);
  const brow=shell([[-.581,.761,0,.037,.014],[-.551,.766,0,.068,.022],
    [-.507,.762,0,.074,.012]],airfoil,.56);
  mark(brow,'HP',0,-.544,0,.074,.072);
  conduit(rail.map(([x,y,z])=>[x+.003,y+.021,z*1.03]),.0055,carbon);
  panel([[-.662,.578],[-.623,.582],[-.584,.655],[-.544,.71],[-.506,.762],
    [-.552,.778],[-.612,.722],[-.646,.646]],0,.022,airfoil);
  for(const s of [-1,1]){
    panel([[-.032,.635],[.049,.626],[.126,.578],[.157,.586],[.093,.657],[.007,.681]],
      s*.22,.045,carbon);
    b.add(new T.CylinderGeometry(.012,.012,.005,8),mg,.084,.627,s*.247,qz);
  }
  // Local wheel space is horizontal across the driver's view, up, then
  // toward the driver. The instrument face points along the car's +X axis.
  yield;
  b.section('Steering wheel');
  const wheelAt=(u,v,d)=>[-.397+d,.551+v,-u];
  const wheelPart=(g,m,u,v,d)=>b.add(g.rotateY(Math.PI/2),m,...wheelAt(u,v,d));
  const rect=(u,v,d,w,h,t,m)=>wheelPart(new T.BoxGeometry(w,h,t),m,u,v,d);
  const button=(u,v,d,r,t,m,n=20)=>wheelPart(new T.CylinderGeometry(r,r,t,n).rotateX(Math.PI/2),m,u,v,d);
  const led=(color)=>{const m=b.mat('Backlit control',color,.16,.38);m.emissive.setHex(color);m.emissiveIntensity=.32;return m};
  const cyan=led(0x13bbe7),green=led(0x41e699),amber=led(0xffae14),red=led(0xf41c29),blue=led(0x365cf3);
  const faceShape=new T.Shape([[-.112,.047],[-.09,.062],[-.06,.062],[-.055,.072],[.055,.072],
    [.06,.062],[.09,.062],[.112,.047],[.099,.014],[.077,-.002],[.076,-.049],
    [.049,-.069],[-.049,-.069],[-.076,-.049],[-.077,-.002],[-.099,.014]].map(v=>new T.Vector2(...v)));
  wheelPart(new T.ExtrudeGeometry(faceShape,{depth:.014,bevelThickness:.002,bevelSize:.002,bevelSegments:3}),airfoil,0,0,-.009);
  // Concentric locking collar and the recessed multipin connector.
  button(0,0,-.018,.034,.017,brake,32);
  button(0,0,-.027,.029,.009,carbon,32);
  button(0,0,-.034,.023,.008,mg,24);
  button(0,0,-.039,.018,.005,dark,32);
  wheelPart(new T.TorusGeometry(.022,.0014,8,40),alloy,0,0,-.038);
  for(let j=0;j<12;j++){
    const a=j*TAU/12;
    button(.026*Math.cos(a),.026*Math.sin(a),-.032,.0016,.003,alloy,6);
    button(.013*Math.cos(a),.013*Math.sin(a),-.042,.0012,.002,gold,8);
    if(j%2===0)button(.007*Math.cos(a),.007*Math.sin(a),-.042,.001,.002,gold,8);
  }
  for(const s of [-1,1]){
    const grip=[[.087,.049],[.111,.046],[.119,.028],[.113,.005],[.115,-.024],[.107,-.047],[.074,-.05],[.062,-.043]];
    conduit(grip.map(([u,v])=>wheelAt(u*s,v,0)),.012,wheelBlack);
    conduit([[.112,.022],[.106,.008],[.108,-.023],[.101,-.037]].map(([u,v])=>wheelAt(s*u,v,.007)),.005,pad);
    for(const v of [.026,-.029]){
      const profile=[[.037,.005],[.063,.011],[.081,.018],[.098,.017],
        [.104,.012],[.101,-.009],[.087,-.013],[.063,-.005],[.037,-.005]];
      const blade=new T.Shape(profile.map(([u,w])=>new T.Vector2(s*u,Math.sign(v)*w)));
      wheelPart(new T.ExtrudeGeometry(blade,{depth:.002,bevelSize:.0012,bevelThickness:.001,bevelSegments:2}),airfoil,0,v,-.027);
      button(.044*s,v,-.017,.009,.015,brake);
      button(.044*s,v,-.028,.006,.003,mg);
      button(.044*s,v,-.03,.003,.002,alloy,6);
      for(let j=0;j<6;j++)rect((.073+j*.0044)*s,v,-.028,.0013,.014,.001,brake);
      for(let j=0;j<3;j++)button((.054+j*.006)*s,v,-.028,.0017,.001,dark,12);
    }
    for(let j=0;j<4;j++){
      const u=s*(j===0?.089:.069),v=[.043,.043,.021,-.001][j];
      button(u,v,.009,.0089,.005,carbon);
      wheelPart(new T.TorusGeometry(.0077,.00065,6,22),mg,u,v,.012);
      button(u,v,.013,.0066,.005,(s>0?[red,white,cyan,green]:[green,amber,white,red])[j]);
    }
    for(let j=0;j<2;j++){
      const v=.024-j*.038;
      rect(.089*s,v,.008,.018,.012,.006,dark);
      for(let k=0;k<6;k++)rect((.082+k*.0027)*s,v,.012,.0017,.009,.004,j?mg:amber);
    }
    rect(.052*s,-.042,.008,.015,.031,.006,carbon);
    for(let j=0;j<9;j++)rect(.052*s,-.054+.003*j,.013,.014,.0016,.004,j===4?red:mg);
  }
  rect(0,.023,.008,.112,.069,.006,dark);
  if(typeof document!=='undefined'){
    const display=document.createElement('canvas');display.width=768;display.height=416;
    const c=display.getContext('2d');
    c.fillStyle='#070a0d';c.fillRect(0,0,768,416);
    const label=(t,x,y,size,color)=>{c.fillStyle=color;c.font='bold '+size+'px monospace';c.fillText(t,x,y)};
    label('SF-26',23,55,39,'#e5e9ef');label('44',650,55,46,'#ff3835');
    c.fillStyle='#d81522';c.fillRect(20,74,728,7);
    label('N',306,317,267,'white');label('PIT',22,164,49,'#5bd4ff');
    label('0',27,271,96,'white');label('KM/H',25,326,33,'#9aa9ba');
    label('RPM',590,165,41,'#c6d4e4');label('0',604,272,90,'#ffce44');
    for(let i=0;i<32;i++){c.fillStyle=i<2?'#46d7ad':'#333d45';c.fillRect(20+i*23,362,18,23)}
    const map=new T.CanvasTexture(display);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    wheelPart(new T.PlaneGeometry(.102,.056),new T.MeshBasicMaterial({map,toneMapped:false}),0,.023,.0112);
  }
  for(let j=0;j<15;j++)button((j-7)*.00665,.063,.009,.00245,.003,j<5?green:j<10?red:blue,10);
  for(const s of [-1,0,1]){
    const u=s*.032,v=s?-.029:-.046;
    button(u,v,.009,.015,.005,dark,32);
    wheelPart(new T.TorusGeometry(.0105,.0009,6,36),brake,u,v,.013);
    for(let j=0;j<18;j++){
      const a=j*TAU/18;
      button(u+.0094*Math.sin(a),v+.0094*Math.cos(a),.015,.00085,.004,carbon,5);
    }
    for(let j=0;j<12;j++){
      const a=TAU*j/12;
      button(u+.0138*Math.sin(a),v+.0138*Math.cos(a),.012,.00075,.001,j<4?amber:j<9?white:red,6);
    }
    button(u,v,.014,.0097,.007,s<0?cyan:s>0?green:red,16);
    wheelPart(new T.BoxGeometry(.005,.019,.005).rotateZ(.62*s),carbon,u,v,.019);
    button(u,v,.022,.002,.002,alloy,6);
  }
  // One transparent sheet of printed legends across the carbon face.
  // The switch caps, rotary scales, paddles and LEDs remain separate solids.
  if(typeof document!=='undefined'){
    const plate=document.createElement('canvas');plate.width=1536;plate.height=1024;
    const ctx=plate.getContext('2d');ctx.scale(6400,6400);ctx.translate(.12,.08);
    ctx.textAlign='center';ctx.textBaseline='middle';
    const type=(t,x,y,size,col='#e8e6dc')=>{
      ctx.save();ctx.translate(x,-y);ctx.scale(size/100,size/100);
      ctx.font='bold 100px Arial';ctx.fillStyle=col;ctx.fillText(t,0,0);ctx.restore();
    };
    for(const side of [-1,1]){
      const names=side<0?['PIT','RAD','+','−']:['N','OK','+','−'];
      for(let j=0;j<4;j++){
        const x=side*(j===0?.089:.069),y=[.043,.043,.021,-.001][j];
        type(names[j],x,y,j<2?.0054:.009,'#101012');
      }
      for(let j=0;j<2;j++)type(j?'DIFF':'BB',side*.09,j?-.024:.012,.0046);
      type(side<0?'MIG':'EB',side*.051,-.019,.005);
    }
    for(const [x,y,label] of [[-.032,-.029,'STRAT'],[0,-.046,'MODE'],[.032,-.029,'SOC']]){
      type(label,x,y+.017,.004);
      for(let j=0;j<12;j++){
        const a=j*TAU/12;
        type(String(j+1),x+.012*Math.sin(a),y+.012*Math.cos(a),.0029);
      }
    }
    const map=new T.CanvasTexture(plate);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    const paint=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false});
    wheelPart(new T.PlaneGeometry(.24,.16),paint,0,0,.01615);
  }
  for(const [u,v] of [[-.057,.056],[.057,.056],[-.061,-.027],[.061,-.027],[-.031,-.058],[.031,-.058]])
    button(u,v,.008,.0026,.004,alloy,6);
  yield;
  b.section('Chassis');
  const bib=shell([[-.849,.581,0,.126,.008],[-.777,.592,0,.153,.01],
    [-.682,.596,0,.19,.012],[-.583,.597,0,.211,.011]],white,.38);
  mark(bib,'PERONI-dark',0,-.731,0,.216,.104);
  mark(nose,'Bitdefender',0,-.927,0,.205,.062);
  mark(nose,'ZYN',0,-1.024,0,.262,.121);
  mark(nose,'44',0,-1.178,0,.277,.186);
  mark(nose,'Shell',0,-1.376,0,.223,.216);
  mark(nose,'IBM',0,-1.549,0,.184,.126);
  mark(nose,'BingX',0,-1.658,0,.174,.102);
  mark(nose,'WHOOP',0,-1.752,0,.161,.084);
  mark(nose,'GENESYS',0,-1.848,0,.156,.079);
  mark(nose,'UniCredit',0,-2.029,0,.159,.426);
  mark(nose,'shield',0,-2.261,0,.051,.061);
  for(const s of [-1,1]){
    mark(nose,'RICHARD MILLE',s,-.994,.49,.399,.076,.04*s);
    mark(nose,'shield',s,-.755,.493,.119,.152);
    mark(nose,'UniCredit',s,-1.695,.353,.29,.265,.21*s);
  }

  yield;
  b.section('Power unit');
  // A cutaway study of the architecture, not a factory parts drawing.
  const heat=b.mat('Tempered titanium',0xba8254,.84,.34);
  const sheath=b.mat('High-voltage harness',0xf06217,.15,.42);
  const hose=(path,r,m,detail=16)=>{
    const curve=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)));
    b.add(new T.TubeGeometry(curve,low?10:detail,r,low?6:10,false),m);
    return curve;
  };
  const collar=(curve,t,r,m)=>{
    const g=new T.TorusGeometry(r,.003,5,18);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),curve.getTangent(t)));
    b.add(g,m,...curve.getPoint(t).toArray());
  };
  shell([[.365,.332,0,.105,.087],[.446,.333,0,.127,.097],
    [.987,.333,0,.127,.097],[1.107,.33,0,.092,.082]],brake,.32);
  // The front accessory drive sits on a stepped timing cover. Axes run
  // longitudinally, with the belt in a single plane ahead of the pulleys.
  const iron=b.mat('Cast aluminium',0x5b5d61,.69,.39);
  const copper=b.mat('Copper connectors',0xd99854,.8,.27);
  const axial=(x,y,z,r,d,m,n=24)=>b.beam([x-d/2,y,z],[x+d/2,y,z],r,m,n);
  const hoop=(x,y,z,r,t,m)=>b.add(new T.TorusGeometry(r,t,6,32).rotateY(Math.PI/2),m,x,y,z);
  axial(.355,.339,0,.112,.053,iron,12);
  const drive=[[.313,0,.057],[.425,.105,.034],[.48,0,.035],[.425,-.105,.034]];
  for(const [h,z,r] of drive){
    axial(.352,h,z,r*1.25,.081,brake);
    axial(.305,h,z,r,.033,carbon);
    hoop(.287,h,z,r,.005,alloy);
    axial(.284,h,z,r*.43,.015,mg,8);
    axial(.275,h,z,.008,.007,alloy,6);
    for(let j=0;j<6;j++){
      const a=j*TAU/6;
      axial(.287,h+Math.sin(a)*r*.7,z+Math.cos(a)*r*.7,r*.1,.006,iron);
    }
  }
  const path=[[.272,.04],[.402,.131],[.444,.134],[.512,.014],[.512,-.014],
    [.444,-.134],[.402,-.131],[.272,-.04],[.256,0]];
  const belt=new T.CatmullRomCurve3(path.map(([y,z])=>new T.Vector3(.301,y,z)),true);
  b.add(new T.TubeGeometry(belt,64,.009,6,true),cockpit);
  // Ribbed sump, perimeter bolts, service ports and drain.
  shell([[.382,.247,0,.108,.026],[.493,.23,0,.12,.043],
    [.901,.231,0,.118,.041],[1.065,.257,0,.087,.024]],iron,.38);
  for(let j=0;j<12;j++){
    const x=.446+j*.052;
    box(x,.21,0,.011,.039,.216,brake);
    for(const s of [-1,1]){
      b.add(new T.CylinderGeometry(.008,.008,.013,6),alloy,x,.221,.114*s);
      box(x,.309,s*.126,.012,.139,.014,iron);
    }
  }
  b.add(new T.CylinderGeometry(.026,.026,.021,8),mg,.828,.183,0);
  for(const s of [-1,1]){
    for(const [x,y] of [[.461,.31],[.7,.295],[.915,.308]]){
      b.beam([x,y,s*.126],[x,y,s*.157],.029,iron,16);
      b.beam([x,y,s*.157],[x,y,s*.164],.018,alloy,6);
    }
    const oil=hose([[.436,.289,s*.131],[.445,.249,s*.173],
      [.869,.252,s*.169],[.952,.293,s*.162],[1.105,.321,s*.099]],.009,carbon);
    for(const t of [.05,.1,.39,.73,.87,.94])collar(oil,t,.011,copper);
    for(let j=0;j<3;j++){
      const x=.459+.194*j;
      box(x,.517,s*.205,.05,.033,.032,iron);
      box(x,.532,s*.207,.036,.017,.022,carbon);
      box(x+.019,.541,s*.207,.013,.009,.022,gold);
      const lead=hose([[x,.536,s*.209],[x+.032,.558,s*.212],
        [x+.082,.566,s*.191],[x+.112,.54,s*.135]],.005,carbon,12);
      collar(lead,.12,.007,mg);
    }
  }
  const plenum=shell([[.374,.542,0,.036,.033],[.425,.564,0,.092,.064],
    [.883,.547,0,.086,.059],[1.06,.477,0,.056,.04]],airfoil);
  for(const s of [-1,1]){
    mark(plenum,'FERRARI',s,.655,.577,.319,.049,-.04*s);
    b.beam([.431,.562,s*.093],[.88,.541,s*.087],.003,mg);
    for(let j=0;j<7;j++){
      const x=.45+j*.068;
      b.add(new T.CylinderGeometry(.006,.006,.011,6),alloy,x,.615-j*.0034,s*.057);
    }
  }
  for(let j=0;j<6;j++)box(.495+j*.06,.624-j*.0028,0,.009,.009,.104,iron);
  for(const s of [-1,1]){
    const block=(x,y,z,w,h,d,m)=>b.add(new T.BoxGeometry(w,h,d).rotateX(s*.67),m,x,y,s*z);
    block(.696,.405,.11,.652,.161,.122,iron);
    block(.696,.471,.165,.67,.051,.15,carbon);
    block(.696,.498,.184,.636,.012,.13,cherry);
    block(.696,.507,.19,.597,.008,.071,airfoil);
    for(let j=0;j<3;j++){
      const x=.476+j*.193;
      const runner=hose([[x,.536,s*.05],[x,.552,s*.105],[x,.485,s*.151]],.032,alloy);
      collar(runner,.45,.033,carbon);
      block(x,.501,.212,.057,.029,.048,carbon);
      hose([[x,.508,s*.218],[x+.017,.532,s*.226],[x+.055,.527,s*.171]],.005,cockpit);
      const header=hose([[x,.414,s*.171],[x+.021,.42,s*.233],[x+.108,.372,s*(.256-j*.023)],
        [.945+j*.058,.321+j*.033,s*(.22-j*.032)],[1.143,.376,s*.087]],.023,heat,24);
      for(const t of [.07,.21,.53,.87])collar(header,t,.0234,alloy);
    }
    for(let j=0;j<7;j++){
      const x=.408+j*.093;
      b.beam([x,.46,s*.241],[x,.479,s*.253],.008,alloy,6);
      box(x,.332,s*.132,.018,.117,.013,mg);
    }
    const cable=hose([[.352,.364,s*.115],[.404,.533,s*.123],[.72,.554,s*.132],
      [1.006,.496,s*.119],[1.144,.39,s*.087]],.009,s>0?sheath:cherry);
    for(const t of [.18,.42,.62,.85])collar(cable,t,.01,carbon);
    const cooling=hose([[.389,.285,s*.09],[.394,.317,s*.209],[.616,.292,s*.218],[.942,.296,s*.161]],.012,mg);
    for(const t of [.19,.28,.72])collar(cooling,t,.013,carbon);

  }
  // Compressor, turbine, band clamps and bell housing.
  for(const [x,r,m] of [[1.085,.082,mg],[1.135,.063,brake],[1.192,.085,heat]]){
    b.beam([x-.032,.386,0],[x+.032,.386,0],r,m,32);
    b.add(new T.TorusGeometry(r,.017,10,36).rotateY(Math.PI/2),m,x,.386,0);
    for(const dx of [-.023,.023])b.add(new T.TorusGeometry(r,.004,6,32).rotateY(Math.PI/2),alloy,x+dx,.386,0);
  }
  hose([[1.081,.38,-.083],[1.063,.47,-.122],[.99,.515,-.074],[.918,.543,0]],.026,mg);
  b.beam([.984,.32,0],[1.266,.32,0],.121,carbon,24,.089);
  for(let j=0;j<6;j++)b.add(new T.TorusGeometry(.115-.005*j,.006,6,24).rotateY(Math.PI/2),mg,1.02+j*.037,.32,0);
  axial(1.266,.32,0,.074,.018,iron);
  hoop(1.277,.32,0,.053,.007,mg);
  axial(1.287,.32,0,.031,.033,alloy,12);
  for(let j=0;j<12;j++)axial(1.268,.32+.076*Math.cos(j*TAU/12),.076*Math.sin(j*TAU/12),.006,.017,alloy,6);
  yield;
  b.section('Chassis');
  box(1.37,.276,0,.331,.168,.219,carbon);
  for(let j=0;j<6;j++)box(1.255+j*.047,.358,0,.017,.043,.218,mg);
  b.beam([1.217,.386,0],[1.85,.442,0],.055,heat,32,.052);
  b.add(new T.TorusGeometry(.052,.004,8,32).rotateY(Math.PI/2),mg,1.85,.442,0);
  b.beam([1.85,.442,0],[1.853,.442,0],.05,dark,32);
  // The exhaust bridge sits below the outlet between the two pylons.
  foil(-.243,.243,z=>[1.794,.373+.02*(z/.243)**2,.147,.022,-.006,.006],airfoil);
  // Rear impact structure sits below the exhaust and above the diffuser.
  shell([[1.54,.265,0,.119,.073],[1.859,.263,0,.07,.063],[2.07,.266,0,.055,.065]],carbon,.44);
  shell([[2.042,.266,0,.061,.071],[2.076,.266,0,.057,.068]],graphite,.39);
  axial(2.077,.266,0,.052,.008,dark);
  const rain=b.mat('Rear light lenses',0x8f8281,.36,.25);
  b.add(new T.TorusGeometry(.042,.008,8,24).rotateY(Math.PI/2),mg,2.081,.266,0);
  for(let j=0;j<20;j++){
    const t=j*TAU/20;
    axial(2.083,.266+.04*Math.cos(t),.03*Math.sin(t),.007,.011,rain,8);
  }
  for(const s of [-1,1]){
    // Small paired hot-air outlets flank the transmission.
    const outlet=shell(fair([[.691,.396,s*.27,.072,.049],[.806,.403,s*.259,.118,.081],
      [.937,.413,s*.23,.138,.09],[1.078,.426,s*.192,.135,.085],
      [1.228,.429,s*.16,.116,.078],[1.352,.422,s*.149,.11,.073],
      [1.512,.427,s*.144,.116,.074]]),crimson,.58);
    shell([[1.507,.424,s*.144,.106,.066],[1.517,.424,s*.144,.106,.066]],dark,.52);
    const pod=shell(fair([[-.459,.514,s*.425,.138,.038],[-.324,.492,s*.427,.172,.072],
      [-.135,.423,s*.425,.198,.144],[.086,.376,s*.42,.218,.192],
      [.292,.358,s*.413,.222,.195],[.47,.346,s*.397,.214,.181],
      [.625,.338,s*.373,.205,.158],[.765,.347,s*.33,.189,.157],
      [.891,.344,s*.278,.16,.133],[1.04,.326,s*.212,.129,.105],
      [1.183,.316,s*.181,.104,.073],[1.329,.324,s*.144,.078,.051]]),crimson,.73);
    mark(pod,'puma',s,-.232,.467,.115,.116);
    mark(pod,'Shell',s,.047,.393,.245,.244,-.055*s,[.633,.05,.09]);
    mark(pod,'CEVA',s,.48,.353,.305,.122,-.048*s,[.608,-.18,.09]);
    shell([[-.39,.341,s*.377,.15,.066],[-.12,.248,s*.378,.188,.113],
      [.23,.191,s*.396,.209,.094],[.56,.19,s*.366,.191,.09],
      [.78,.2,s*.313,.161,.083],[1.025,.229,s*.222,.124,.089],
      [1.19,.266,s*.176,.107,.105]],carbon,.68);
    // Cooling lips, inlet vanes and the lower carbon turning blade.
    for(let j=0;j<5;j++){
      const v=s*(.338+.051*j);
      b.beam([-.473,.449,v],[-.473,.529,v],.003,mg);
    }
    panel([[-.476,.279],[-.306,.221],[.068,.163],[-.167,.161],[-.435,.209]],s*.552,.013,airfoil);
    b.beam([-.427,.404,s*.311],[-.433,.413,s*.594],.008,cherry);
    shell([[-.47,.486,s*.446,.154,.047],[-.422,.486,s*.446,.16,.056]],dark,.42);
    shell([[-.489,.541,s*.426,.153,.009],[-.405,.547,s*.427,.158,.018],
      [-.244,.55,s*.433,.163,.014],[-.079,.55,s*.439,.155,.006]],crimson);
    // Use one footprint across the adjoining skins so that the cooling
    // slits cannot detach from the shoulders at grazing angles.
    for(const surface of [pod,outlet]){
      for(let i=0;i<3;i++)mark(surface,'slot',0,.824+i*.047,s*.298,.193,.031,s*.54);
    }
    b.beam([-.54,.556,s*.235],[-.537,.631,s*.483],.011,carbon);
    b.beam([-.335,.517,s*.524],[-.504,.617,s*.517],.008,carbon);
    const mirror=shell([[-.61,.626,s*.5,.056,.022],[-.586,.633,s*.5,.093,.034],[-.511,.635,s*.5,.091,.032]],crimson);
    mark(mirror,'ZYN',0,-.556,s*.5,.115,.058);
    box(-.506,.634,s*.50,.008,.042,.145,alloy);
    shell([[-.6,.609,s*.24,.047,.01],[-.562,.622,s*.365,.131,.013],
      [-.511,.627,s*.445,.058,.012]],crimson,.5);
  yield;
    // Paired wishbones converge at the upright, inside the rim bore.
    // The inboard eyelets sit on the tub and gearbox, not on the wheel axis.
    for(const x of [-1.49,1.505]){
      const front=x<0,hub=front?.563:.527;
      const pivot=(dx,y,z)=>[x+dx,y,z*s];
      const joint=(at,r,m)=>b.add(new T.SphereGeometry(r,12,8),m,...at);
      function link(a,d,w,h){
        const from=new T.Vector3(...a),to=new T.Vector3(...d);
        const axis=to.clone().sub(from),len=axis.length();axis.normalize();
        const chord=new T.Vector3(1,0,0);chord.addScaledVector(axis,-axis.x).normalize();
        const normal=chord.clone().cross(axis);
        const basis=new T.Matrix4().makeBasis(axis,normal,chord);
        const arm=loft(T,[[0,0,0,w*.47,h*.78],[len*.07,0,0,w,h],
          [len*.86,0,0,w*.78,h*.87],[len,0,0,w*.42,h*.7]],12);
        arm.applyMatrix4(basis);b.add(arm,airfoil,...a);
        joint(a,.015,carbon);joint(d,.013,mg);
      }
      const up=pivot(-.004,.403,hub),lo=pivot(.006,.212,hub);
      const mounts=front?
        [[-.03,.381,.091],[.381,.322,.163],[-.109,.252,.078],[.334,.238,.134]]:
        [[-.253,.361,.133],[.079,.374,.109],[-.285,.194,.122],[.071,.206,.106]];
      if(!front){
        // Outboard ears on the transmission casting support the rear clevises.
        for(const [dx,y,z] of mounts)b.beam(pivot(dx,y-.032,.064),pivot(dx,y,z),.024,brake,10,.017);
        // Half shafts, CV boots and machined retaining rings.
        const shaft=(u,v,r,m,r2=r)=>b.beam(pivot(0,.306,u),pivot(0,.306,v),r,m,12,r2);
        shaft(.087,hub,.014,graphite);
        for(const end of [.107,hub-.073]){
          shaft(end,end+.065,.026,cockpit,.021);
          for(let k=0;k<4;k++)shaft(end+k*.014,end+k*.014+.007,.031-k*.0015,rubber);
          shaft(end+.058,end+.064,.023,mg);
        }
        for(const [dx,y,z] of mounts){
          for(const offset of [-.019,.019])
            box(x+dx+offset,y-.008,z*s,.009,.047,.042,graphite);
          b.beam(pivot(dx-.028,y,z),pivot(dx+.028,y,z),.008,alloy,6);
        }
        // A swept brake fairing conceals the inboard face of the upright.
        panel([[x-.096,.211],[x-.082,.397],[x+.019,.447],[x+.103,.382],
          [x+.113,.239],[x+.06,.163],[x-.035,.156]],s*.518,.021,carbon);
        for(const y of [.183,.211,.399])link(pivot(.052,y,.515),pivot(.142,y+.013,.476),.02,.006);

      }
      mounts.forEach((m,i)=>link(pivot(...m),i<2?up:lo,.026,.009));
      const track=pivot(front?-.067:.069,.293,hub);
      link(front?pivot(-.052,.298,.111):pivot(.044,.263,.109),track,.017,.007);
      const rocker=front?pivot(.346,.478,.15):pivot(-.24,.452,.128);
      const heel=pivot(-.031,front?.237:.209,hub-.028);
      link(rocker,heel,.014,.011);
      b.beam(rocker,new T.Vector3(...rocker).lerp(new T.Vector3(...heel),.105).toArray(),.013,mg,10);
      b.beam(up,lo,.028,carbon,12,.032);
      b.beam(track,pivot(0,.31,hub),.016,airfoil,10);
      b.beam(heel,lo,.014,mg,8);
      b.beam(pivot(0,.306,hub-.018),pivot(0,.306,.639),.041,mg,16);
      for(const [r,depth,m] of [[.116,.02,airfoil],[.061,.028,brake],[.037,.032,mg]]){
        b.add(new T.CylinderGeometry(r,r,depth,32),m,x,.306,s*hub,qz);
      }
      // Sculpted brake duct and a small lip on the wheel-facing side.
      const inlet=front?.473:.447;
      shell([[x-.126,.324,s*inlet,.033,.051],[x-.09,.32,s*inlet,.046,.065],
        [x-.018,.31,s*(hub-.028),.031,.083]],airfoil,.58);
      shell([[x-.129,.324,s*inlet,.026,.042],[x-.125,.324,s*inlet,.027,.043]],dark,.58);
      b.add(new T.TorusGeometry(.111,.004,6,32),mg,x,.306,s*(hub-.011));
      b.section((x<0?'Front':'Rear')+(s>0?' left':' right')+' brake');
      const disc=(radius,depth,offset,m,n=48)=>b.add(new T.CylinderGeometry(radius,radius,depth,n),m,x,.306,s*(.644+offset),qz);
      disc(.151,.048,0,brake);
      disc(.085,.054,0,carbon);
      disc(.052,.069,0,mg,12);
      disc(.03,.077,0,airfoil,6);
      for(const face of [-1,1]){
        for(const r of [.088,.143])b.add(new T.TorusGeometry(r,.002,5,48),alloy,x,.306,s*(.644+face*.025));
        for(let j=0;j<24;j++){
          const a=j*TAU/24;
          for(const r of [.105,.129]){
            b.add(new T.CylinderGeometry(.006,.006,.003,6),dark,x+r*Math.cos(a+r),.306+r*Math.sin(a+r),s*(.644+face*.024),qz);
          }
          if(j%3===0)b.add(new T.CylinderGeometry(.008,.008,.007,6),alloy,x+.068*Math.cos(a),.306+.068*Math.sin(a),s*(.644+face*.03),qz);
        }
      }
      endplate(x+.122,.306,s*.644,.065,.176,.082,.026,cherry,0);
      for(let j=-1;j<2;j++)box(x+.122,.306+j*.047,s*.644,.058,.024,.093,crimson);
      for(const face of [-1,1]){
        const z=s*(.644+face*.048);
        for(const sign of [-1,1]){
          b.add(new T.CylinderGeometry(.009,.009,.006,6),mg,x+.122,.306+sign*.048,z,qz);
          b.beam([x+.107,.306+sign*.024,z],[x+.141,.306+sign*.024,z],.003,alloy);
        }
        print('SF',x+.124,.306,z+s*face*.002,.049,.02,s*face);
      }
      b.section('Chassis');
    }
    b.beam([1.521,.264,s*.079],[1.677,.334,s*.107],.023,airfoil,10);
  }
  yield;
  b.section('Engine cover');
  // Lower fairings meet the gearbox below the removable white cowling.
  shell([[.16,.459,0,.242,.115],[.367,.445,0,.308,.125],[.73,.398,0,.275,.161],
    [1.14,.363,0,.222,.16],[1.56,.31,0,.131,.079]],crimson);
  yield;
  b.section('Chassis');
  for(const s of [-1,1]){
    // Cockpit trim.
    b.beam([-.629,.593,s*.226],[-.19,.582,s*.251],.009,white);
    b.beam([-.19,.582,s*.251],[.1,.615,s*.231],.009,white);

  }
  yield;
  b.section('Engine cover');
  // The paint break curves up from the shoulder into the serrated spine.
  // A low red shoulder carries the cooling outlets. The white airbox
  // narrows independently above it, leaving a visible waist on either side.
  const cover=shell(fair([[.127,.567,0,.176,.061],[.242,.545,0,.245,.078],
    [.414,.533,0,.252,.076],[.71,.52,0,.222,.08],[.893,.514,0,.178,.093],
    [1.01,.519,0,.145,.102],[1.157,.511,0,.125,.107],
    [1.331,.484,0,.11,.103],[1.53,.442,0,.088,.08]]),crimson,.52);
  // Each station gives x, base height, base half-width, crown height and
  // crown half-width. Keep a broad foot but pull the sides into the spine.
  const sections=[[.071,.563,.243,.63,.14],[.136,.551,.271,.826,.066],
    [.23,.543,.282,.88,.063],[.361,.538,.28,.884,.052],
    [.51,.533,.268,.874,.039],[.674,.529,.252,.866,.03],
    [.792,.541,.224,.857,.023],[.864,.573,.195,.853,.018],
    [.929,.645,.146,.849,.016],[1.011,.768,.067,.845,.014],[1.068,.838,.022,.843,.013]];
  const shoulder=loft(T,sections.map(([x,y,w,top])=>[x,(y+top)/2,0,w,(top-y)/2]),ns);
  const skin=shoulder.attributes.position;
  sections.forEach(([,base,width,top,crown],i)=>{
    for(let j=0;j<ns;j++){
      const angle=j*TAU/ns,f=(1+Math.sin(angle))*.5;
      // Round off the lip at the top and tuck the bottom into the red shell.
      const t=Math.max(0,(f-.09)/.91);
      const edge=Math.sqrt(Math.min(1,f/.09,(1-f)/.035));
      const half=(crown+(width-crown)*(1-t)**1.26)*edge;
      skin.setY(i*ns+j,base+(top-base)*f);
      skin.setZ(i*ns+j,Math.sign(Math.cos(angle))*half);
    }
  });
  shoulder.computeVertexNormals();b.add(shoulder,white);
  for(const s of [-1,1]){
    mark(shoulder,'HP',s,.661,.744,.249,.253,-.033*s,[.111,-.104,.78]);
    mark(shoulder,'ZCG',s,.238,.823,.113,.057,0,[.091,-.025,.54]);
    mark(shoulder,'port',s,.239,.724,.084,.092,0,[.159,-.027,.79]);
    mark(shoulder,'IBM-dark',s,.333,.634,.178,.084,0,[.22,-.02,.85]);
    mark(cover,'UniCredit',s,1.159,.546,.405,.361,-.052*s,[.124,-.14,.10]);
    conduit([[.134,.581,s*.269],[.354,.571,s*.278],[.516,.565,s*.266],
      [.672,.56,s*.25],[.79,.571,s*.222],[.863,.597,s*.194],
      [.936,.667,s*.147],[1.015,.781,s*.067],[1.071,.841,s*.022]],.005,crimson);
  }
  // Rounded triangular snorkel with a narrow lip and a recessed throat.
  const scoop=(x,width,height,depth,m)=>{
    const g=loft(T,[[x,.787,0,width,height],[x+depth,.787,0,width*1.03,height]],ns);
    const p=g.attributes.position;
    for(let i=0;i<2*ns;i++)p.setZ(i,p.getZ(i)*(1-.41*(p.getY(i)-.787)/height));
    g.computeVertexNormals();b.add(g,m);
  };
  scoop(.104,.084,.092,.135,white);
  scoop(.101,.074,.082,.009,carbon);
  scoop(.099,.065,.074,.007,dark);
  b.beam([.094,.716,0],[.094,.857,0],.004,mg);
  const fin=panel([[.288,.83],[.33,.894],[1.068,.85],[1.482,.794],[1.59,.432],[.91,.53]],0,.019,crimson);
  const spine=[[.28,.814],[.315,.905]];
  for(let i=1;i<=9;i++){
    const x=.315+.084*i,y=.905-.006*i;
    spine.push([x,y+.006],[x,y]);
  }
  panel([...spine,[.874,.588],[.51,.584]],0,.024,white);
  for(const s of [-1,1])mark(fin,'44',s,1.277,.716,.339,.203,-.095*s);
  b.beam([.242,.879,0],[.242,.955,0],.014,carbon);
  box(.246,.951,0,.063,.036,.178,airfoil);
  const cameraTip=b.mat('Fluorescent camera ID',0xe6ff08,.03,.35);
  for(const s of [-1,1])box(.246,.951,s*.091,.051,.023,.042,cameraTip);
  yield;
  b.section('Floor and diffuser');
  for(const s of [-1,1])for(let j=0;j<3;j++){
    b.beam([-.35,.107,s*(.406+.068*j)],[.975,.107,s*(.39+.061*j)],.006,airfoil);
  }
  shell([[-1.27,.092,0,.195,.017],[-.715,.086,0,.301,.022],[-.502,.076,0,.673,.024],
    [.793,.075,0,.652,.026],[1.224,.082,0,.49,.027],[1.38,.086,0,.448,.016]],carbon,.24);
  // Two upswept tunnels. The centre rises under the crash box and the
  // shoulders drop to a narrow foot just inside each tyre.
  for(const s of [-1,1]){
    const ribs=[[0,.218,2.061],[.081,.216,2.052],[.146,.206,2.024],
      [.212,.18,1.997],[.26,.136,1.982],[.31,.089,1.975],
      [.36,.071,1.966],[.431,.073,1.925],[.448,.084,1.882]];
    const vertices=[],indices=[],steps=low?7:14;
    for(const [z,height,tail] of ribs){
      for(let j=0;j<=steps;j++){
        const t=j/steps,y=.086+(height-.086)*t*t*(2-t);
        for(const side of [-1,1])vertices.push(1.353+(tail-1.353)*t,y+side*(.012-.006*t),s*z);
      }
    }
    const stride=2*(steps+1);
    function quad(a,b,c,d){
      if(s>0)indices.push(a,b,c,a,c,d);else indices.push(a,c,b,a,d,c);
    }
    for(let i=0;i<ribs.length-1;i++){
      const start=i*stride;
      for(let j=0;j<steps;j++){
        const a=start+2*j,b=a+stride;
        quad(a,a+2,b+2,b);quad(a+1,b+1,b+3,a+3);
        if(i===ribs.length-2)quad(b,b+2,b+3,b+1);
      }
      const a=start+steps*2;
      quad(a,a+1,a+stride+1,a+stride);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(indices);
    g.computeVertexNormals();b.add(g,carbon);
    panel([[1.56,.092],[1.836,.165],[2.016,.208],[2.016,.076],
      [1.938,.052],[1.667,.052]],s*.15,.008,carbon);
    panel([[1.496,.081],[1.815,.096],[1.968,.106],[1.974,.053],[1.642,.046]],s*.313,.008,airfoil);
    // End fences meet the lower rear wing stays at the exit.
    panel([[1.739,.079],[1.829,.162],[1.939,.19],[2.025,.297],
      [2.116,.294],[2.066,.175],[2.043,.062],[1.921,.065]],s*.306,.009,carbon);
    panel([[1.587,.072],[1.784,.139],[1.889,.189],[1.953,.064],[1.772,.054]],s*.439,.008,airfoil);
    panel([[1.748,.158],[1.863,.228],[1.948,.301],[2.037,.292],
      [2.063,.214],[1.883,.166]],s*.079,.01,carbon);
    for(const x of [1.926,1.994])b.add(new T.CylinderGeometry(.006,.006,.006,8),mg,x,.24,s*.086,qz);
    foil(s<0?-.313:.078,s<0?-.078:.313,z=>{
      const t=(Math.abs(z)-.078)/.235;
      return [1.828+.042*t,.281+.02*t,.146-.041*t,.016,-.004,.004];
    },airfoil);
  }
  box(.05,.049,0,2.644,.014,.129,mg);
  for(const s of [-1,1]){
    // Floor fences and the three horizontal turning vanes ahead of the inlet.
    panel([[-.913,.054],[-.895,.36],[-.85,.389],[-.766,.38],[-.786,.062]],s*.712,.012,carbon);
    for(let j=0;j<3;j++){
      const blade=panel([[-.812,.078+j*.063],[-.793,.127+j*.063],[-.393,.157+j*.044],[-.229,.144+j*.039],[-.271,.111+j*.038]],s*.695,.036,airfoil);
      if(!j)mark(blade,'ambipar',s,-.642,.113,.255,.068);
    }
    panel([[-.552,.081],[-.505,.215],[-.357,.178],[.838,.108],[1.065,.075]],s*.652,.013,airfoil);
    // Fence the outboard edge of the floor ahead of the sidepods.
    foil(s<0?-.742:.553,s<0?-.553:.742,z=>{
      const t=(Math.abs(z)-.553)/.189;
      return [-.832-.061*t,.065,.993-.421*t,.016,-.006,.009];
    },carbon);
    for(let j=0;j<3;j++)panel([[-.731,.085],[-.551,.221],[-.451,.164],[-.458,.073]],s*(.36+j*.119),.009,carbon);
  }
  // Bound the stripe with geometry. A tall texture squeezed into a thin
  // band otherwise bleeds over adjacent lettering at distant mip levels.
  const flagGreen=b.mat('Tricolore green',0x008453,.08,.32);
  function tricolore(x,y,z,width){
    const side=Math.sign(z);
    for(const [i,m] of [flagGreen,white,crimson].entries()){
      const g=new T.PlaneGeometry(width/3,.023);
      if(side<0)g.rotateY(Math.PI);
      b.add(g,m,x+side*(i-1)*width/3,y,z);
    }
  }
  yield;
  b.section('Front wing');
  const frontSection=(layer,z)=>{
    const u=Math.abs(z)/.574,sweep=.134*u**1.65;
    const arch=.026*Math.sin(Math.PI*u*.88)**2;
    if(layer===0)return [-2.467+sweep,.061+arch,.254-.039*u,.038,.002,.009];
    if(layer===1)return [-2.253+sweep,.106+arch,.196-.017*u,.044,-.006,.007];
    return [-2.084+sweep,.159+arch,.177-.04*u,.042+.024*Math.sin(Math.PI*u)-.023*u**4,-.009,.007];
  };
  const mainplane=foil(-.574,.574,z=>frontSection(0,z),carbon);
  for(const s of [-1,1]){
    mark(mainplane,'Ray-Ban',0,-2.317,s*.327,.319,.15,-s*.265);
    for(const layer of [1,2]){
      const z=layer===1?.104:.122;
      const blade=foil(s<0?-.574:z,s<0?-z:.574,t=>frontSection(layer,t),layer===2?airfoil:carbon);
      if(layer===2)mark(blade,'HP',0,-1.964,.321*s,.123,.116,-s*.224);
      else mark(blade,'V-Power',0,-2.11,.333*s,.252,.23,-s*.242);
    }
    // Squared pylons and fixed centre section below the nose.
    panel([[-2.243,.094],[-2.234,.151],[-2.141,.162],[-2.137,.149],
      [-2.207,.134],[-2.209,.098]],s*.045,.012,carbon);
    box(-2.216,.099,s*.06,.053,.012,.053,carbon);
    const vane=panel([[-2.36,.056],[-2.354,.157],[-2.31,.206],[-2.178,.248],
      [-2.043,.277],[-1.954,.284],[-1.891,.264],[-1.847,.167],[-1.863,.072]],s*.574,.012,airfoil);
    mark(vane,'UniCredit',s,-2.102,.179,.305,.283);
    tricolore(-2.103,.102,s*.584,.407);
    // Rolled outer foot and a short, separate flick above it.
    foil(s<0?-.849:.569,s<0?-.569:.849,z=>{
      const t=(Math.abs(z)-.569)/.28;
      const curl=.035*Math.exp(-((t-.155)**2)/.012)+.024*t**8;
      return [-2.334+.107*t,.055+curl,.469-.054*t,.026+.017*t,-.01,.006];
    },airfoil);
    foil(s<0?-.788:.574,s<0?-.574:.788,z=>{
      const t=(Math.abs(z)-.574)/.214;
      return [-2.282+.11*t,.173-.029*t,.335-.145*t,.024,-.013,.006];
    },carbon);
    panel([[-2.32,.067],[-2.295,.114],[-2.183,.102],[-2.155,.067]],s*.785,.008,airfoil);
    for(const z of [.187,.431,.548]){
      const point=(layer,t)=>{
        const [x,y,w,h,c]=frontSection(layer,z);
        return [x+t*w,y+t*h+4*t*(1-t)*c,z*s];
      };
      for(let j=0;j<2;j++){
        const a=point(j,.91),d=point(j+1,.13);
        b.beam(a,d,.005,mg,8);
        b.add(new T.SphereGeometry(.004,8,6),alloy,...d);
      }
    }
    for(const [x,y] of [[-2.314,.163],[-2.103,.241],[-1.892,.189]])
      b.add(new T.CylinderGeometry(.007,.007,.004,10),mg,x,y,s*.584,qz);
  }
  b.beam([-2.15,.118,0],[-2.018,.168,0],.017,carbon,12);
  b.beam([-2.041,.162,-.128],[-2.041,.162,.128],.006,mg,10);
  for(const s of [-1,1]){
    b.beam([-2.041,.162,.124*s],[-2.047,.183,.134*s],.005,airfoil,10);
  }
  yield;
  b.section('Rear wing');
  // Blue rear faces meet along the slots. Keep the upper surfaces carbon.
  const wingBlue=b.mat('Rear wing blue',0x072d78,.14,.33,.34);
  const rearSection=(layer,z)=>{
    const u=z/.493,k=u*u*(2-u*u);
    if(layer===0)return [1.701+.021*k,.727+.037*k,.291,.035-.008*k,-.006,.007];
    if(layer===1)return [1.978+.012*k,.764+.029*k,.106,.042-.015*k,-.003,.006];
    return [2.079+.005*k,.808+.014*k,.107,.043-.014*k,-.003,.005];
  };
  for(let layer=0;layer<3;layer++){
    const {blade,back}=foil(-.493,.493,z=>rearSection(layer,z),layer===1?airfoil:carbon,wingBlue);
    // Set the lettering across the two steep flaps, clear of the
    // mainplane and the central actuator underneath the wing.
    if(layer)mark(back,'IBM','rear',0,.805,.209,.117);
    if(!layer)for(const s of [-1,1])mark(blade,'HP',0,1.797,s*.321,.117,.115);
  }
  foil(-.493,.493,z=>[2.182+.005*(z/.493)**2,.849,.012,.005,0,.002],airfoil);
  function seat(layer,z,t){
    const [x,y,w,h,c]=rearSection(layer,z);
    return [x+t*w,y+t*h+4*c*t*(1-t),z];
  }
  for(const s of [-1,1]){
    // The rear pylons wrap the exhaust and slot into the underside.
    panel([[1.653,.325],[1.694,.326],[1.762,.666],[1.811,.746],
      [1.757,.738],[1.723,.676]],s*.092,.011,airfoil);
    // The upper and lower skins meet on a horizontal seam, keeping
    // the sponsor panel planar between the shoulder and lower foot.
    const slope=y=>s*(y-.698)*.706;
    const plate=panel([[1.686,.569],[1.68,.648],[1.702,.698],[2.212,.698],
      [2.119,.418],[1.97,.418],[1.836,.467]],s*.494,.014,carbon,slope);
    panel([[1.702,.698],[1.706,.777],[1.745,.832],[1.812,.853],
      [2.21,.853],[2.212,.698],[2.022,.698],[2.083,.784],
      [2.116,.818],[1.808,.818],[1.767,.803],[1.756,.698]],s*.494,.014,carbon);
    panel([[1.97,.418],[2.119,.418],[2.192,.312],[2.16,.282],[2.01,.274]],s*.296,.012,carbon);
    tricolore(1.949,.698,s*.507,.43);
    mark(plate,'V-Power',s,1.947,.632,.334,.284,0,[.459,0,-.706]);
    mark(plate,'PERONI',s,1.975,.541,.232,.112,0,[.393,0,-.706]);
    for(const [x,y] of [[1.721,.732],[2.138,.739],[2.181,.834]]){
      b.add(new T.CylinderGeometry(.011,.011,.008,12),carbon,x,y,s*.506,qz);
      b.add(new T.CylinderGeometry(.005,.005,.009,6),mg,x,y,s*.507,qz);
    }
    box(2.212,.779,s*.494,.009,.151,.023,carbon);
    for(let j=0;j<8;j++)box(2.218,.713+j*.019,s*.494,.005,.012,.015,cherry);
    // Short actuator links terminate on the camber line of each element.
    for(const z of [.19,.442]){
      for(let j=0;j<2;j++){
        const from=seat(j,z*s,.84),to=seat(j+1,z*s,.16);
        b.beam(from,to,.0045,mg,10);
        const pin=new T.Vector3(...from).lerp(new T.Vector3(...to),.48);
        b.add(new T.CylinderGeometry(.006,.006,.015,10),alloy,...pin.toArray(),qz);
      }
    }
  yield;
    wheel(-1.49,s*.715,.249);wheel(1.505,s*.702,.298);
  }
  panel([[1.747,.731],[1.781,.735],[1.934,.773],[2.079,.812],
    [2.05,.844],[1.909,.797],[1.794,.768]],0,.012,carbon);
  yield;
  const vehicle=b.finish();
  // Apply a single linear span adjustment to skins and lettering alike.
  for(const mesh of vehicle.getObjectByName('Rear wing').children){
    mesh.geometry.scale(1,1,1.035);
    mesh.geometry.computeBoundingSphere();
  }
  const unit=vehicle.getObjectByName('Power unit');
  // Keep the header clamps, cylinder banks and cabling within the engine bay.
  for(const mesh of unit.children){
    mesh.geometry.translate(-.755,-.325,0).scale(.85,.765,.71).translate(.755,.325,0);
    mesh.geometry.computeBoundingSphere();
  }
  return vehicle;
}

/** Map each model's lowest transformed vertex onto a desk support; provide live
 * Object3D anchor for DOM accessibility hit projection. Does not create a renderer. */
export async function prepareDeskProps(T,scene,mobile){
  const watch=await prepareWatch(T,false);
  await pause();
  const pen=fountainPen(T,mobile);
  await pause();
  const car=await assembleInSteps(carSteps(T,mobile));
  return buildProps(T,scene,{mobile},{watch,pen,car});
}
export function buildProps(T,scene,context={},prepared){
  const group=new T.Group();group.name='Desktop | three physical miniatures';scene.add(group);
  const low=Boolean(context.lowPower||context.mobile);
  // Keep the inspection dial, sapphire, bracelet and metal shaders at rest.
  // Only the concealed movement uses the inexpensive version on the desk.
  const {watch,pen,car}=prepared??{
    watch:createWatchModel(T,true,false),pen:fountainPen(T,low),car:assemble(carSteps(T,low))
  };
  function place(object,defaults,actual,rotation){
    const o={...defaults,...(actual||{})};object.scale.setScalar(o.scale);
    object.rotation.set(rotation[0],o.yaw,rotation[1],'YXZ');group.add(object);
    object.position.set(o.x,0,o.z);group.updateWorldMatrix(true,true);
    const bb=new T.Box3().setFromObject(object,true);object.position.y=o.y-bb.min.y;
    object.traverse(n=>{if(n.isMesh){n.castShadow=!n.material.transparent;n.receiveShadow=!n.material.transparent;}});
    object.updateWorldMatrix(true,true);
  }
  // The scene positions the watch from the cushion after camera calibration.
  place(watch,{x:-.32,y:.75,z:.135,scale:.033,yaw:-.36},context.watch,[-Math.PI/2,-Math.PI/2]);
  place(pen,{x:-.44,y:.761,z:.28,scale:.050,yaw:.48},context.pen,[0,0]);
  place(car,{x:.415,y:.75,z:.08,scale:.061,yaw:.30},context.car,[0,0]);
  const watchAnchor=new T.Object3D();watchAnchor.name='Watch dial hit point';watchAnchor.position.z=.24;watch.add(watchAnchor);
  return {group,watch,pen,car,watchAnchor};
}

// Same meshes and finishes as the desk. Keep offsets in model space for picking.
export async function prepareProp(T,id,source){
  if(source||id!=='car')return inspectProp(T,id,source);
  return configureProp(T,id,await assembleInSteps(carSteps(T,false)));
}
export function inspectProp(T,id,source){
  const car=id==='car';
  // Desktop geometry is identical. Clone transforms, including part groups,
  // but share immutable buffers and textures. Mobile still builds full detail.
  const model=source?source.clone():car?assemble(carSteps(T,false)):fountainPen(T,false);
  if(source){
    model.position.set(0,0,0);model.quaternion.identity();model.scale.setScalar(1);
    model.traverse(o=>{
      o.visible=true;o.layers.set(0);o.castShadow=o.receiveShadow=false;
    });
    model.updateMatrixWorld(true);
  }
  return configureProp(T,id,model);
}
function configureProp(T,id,model){
  const car=id==='car';
  const parts=model.children.slice(),start=parts.map(g=>new T.Vector3(0,car?-.44:-.184,0));
  const spread=car?{'Chassis':[0,0,0],'Cockpit':[.06,.61,-.206],'Halo':[.38,1.735,-1.19],
    'Steering wheel':[-.825,.927,-.091],'Front wing':[-1.04,.03,0],'Rear wing':[1.14,.23,0],
    'Floor and diffuser':[-.24,-1.13,.56],'Engine cover':[-1.235,1.39,-.841],
    'Power unit':[.057,.91,-.686],
    'Front left wheel':[-.63,.08,1.46],'Front right wheel':[-.63,.08,-1.46],
    'Rear left wheel':[.63,.08,1.46],'Rear right wheel':[.63,.08,-1.46],
    'Front left brake':[-.31,.08,.66],'Front right brake':[-.31,.08,-.66],
    'Rear left brake':[.31,.08,.66],'Rear right brake':[.31,.08,-.66]}:
    {'Barrel':[-.86,0,0],'Grip':[-.32,0,0],'Nib and feed':[.12,0,0],'Cap':[1.52,0,0]};
  const centers=parts.map(g=>new T.Box3().setFromObject(g).getCenter(new T.Vector3()));
  const turn=new T.Quaternion().setFromEuler(new T.Euler(-.92,-1.45,0,'XYZ'));
  const rotated=new T.Vector3();
  model.userData={parts,centers,explode(t,focus=0){
    parts.forEach((g,i)=>{const [x,y,z]=spread[g.name];
      const wait=!car?0:g.name.endsWith('wheel')?0:g.name.includes('wing')?.1:g.name==='Power unit'?.39:.2;
      const u=Math.min(1,Math.max(0,(t-wait)/(1-wait)));
      const amount=car?u*u*(3-2*u):t;
      g.position.copy(start[i]);g.position.x+=x*amount;g.position.y+=y*amount;g.position.z+=z*amount;
      if(g.name==='Steering wheel'){
        // Turn the wheel toward the viewer around its own hub as it releases.
        g.quaternion.identity().slerp(turn,amount*(1-focus));
        g.position.add(centers[i]).sub(rotated.copy(centers[i]).applyQuaternion(g.quaternion));
      }
    });
  }};
  return model;
}
