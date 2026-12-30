// The room is built in metres. Y=0.75 is the desk; +Z is towards the visitor.
// Only the grain and paper markings are textures. All silhouettes are meshes.
export function buildRoom(T,scene,{mobile=false}={}){
const room=new T.Group();room.name='Room · walnut, graphite and brushed alloy';scene.add(room);
let seed=428169;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const mat=(color,roughness=.6,metalness=0,extra={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extra});
const mesh=(g,m,p,x,y,z,n)=>{const o=new T.Mesh(g,m);o.name=n||'';o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o};
const box=(p,x,y,z,w,h,d,m,n)=>mesh(new T.BoxGeometry(w,h,d),m,p,x,y,z,n);
function softBox(p,x,y,z,w,h,d,r,m,n){
const s=new T.Shape(),a=w/2,b=d/2;
s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);
const bevel=Math.min(.0013,h/5,r/3); const g=new T.ExtrudeGeometry(s,{depth:h-2*bevel,bevelEnabled:true,bevelSegments:2,bevelSize:bevel,bevelThickness:bevel,curveSegments:4});g.rotateX(-Math.PI/2);g.translate(0,-h/2+bevel,0);return mesh(g,m,p,x,y,z,n);
}
const cyl=(p,x,y,z,r1,r2,h,m,name,N=40)=>mesh(new T.CylinderGeometry(r1,r2,h,N),m,p,x,y,z,name);
function texture(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;return m}
const grain=texture(2048,1024,(c,w,h)=>{
c.fillStyle='#70462f';c.fillRect(0,0,w,h);
// Quarter-sawn walnut with broad tonal changes under the fine pores.
const bands=c.createLinearGradient(0,0,0,h);
for(let k=0;k<=24;k++)bands.addColorStop(k/24,['#704c32','#805739','#795337','#68452e','#825a3c'][(k*k+3*k+Math.floor(k/3))%5]);
c.fillStyle=bands;c.fillRect(0,0,w,h);
for(let i=0;i<6700;i++){const y=rand()*h,x=rand()*w-200,len=12+rand()**2*840,amp=rand()*4.2,f=2+rand()*5,phase=rand()*8;c.lineWidth=.2+rand()*.95;c.strokeStyle=rand()<.52?'rgba(43,22,16,'+(.038+rand()*.14)+')':'rgba(216,150,93,'+(.032+rand()*.13)+')';c.beginPath();for(let j=0;j<=8;j++){const xx=x+j*len/8,yy=y+amp*Math.sin(j/8*f+phase)+.70*Math.sin(xx*.008);j?c.lineTo(xx,yy):c.moveTo(xx,yy)}c.stroke()}
// Long fibres curve together across a board. Vary pore density along each run.
const fibreSeed=seed;
for(let i=0;i<1650;i++){
 const y=rand()*h,start=rand()*w-540,len=120+rand()*940;
 c.beginPath();
 for(let j=0;j<=32;j++){
   const x=start+len*j/32;
   const bend=22*Math.sin(x*.005+y*.013)+9*Math.cos(x*.009-y*.02);
   const v=y+bend+.6*Math.sin(x*.036+y);
   if(j)c.lineTo(x,v);else c.moveTo(x,v);
 }
 c.strokeStyle=i%4?'rgba(46,24,13,.115)':'rgba(237,177,111,.11)';
 c.lineWidth=.4+rand()*1.8;c.stroke();
}
seed=fibreSeed; // Keep paper and plant textures independent of the extra fibres.
for(let n=0;n<26;n++){const cx=rand()*w,cy=rand()*h,wide=90+rand()*210,amp=4+rand()*14;
for(let l=0;l<9;l++){c.beginPath();c.strokeStyle='rgba(46,24,14,'+(.07+rand()*.11)+')';c.lineWidth=.35+rand()*1.6;
for(let k=0;k<28;k++){const t=k/27,xx=cx-wide+t*wide*2,yy=cy+l*1.55-Math.sin(t*Math.PI)**2*amp*Math.exp(-l*.10)+Math.sin(t*6+l*.2)*1.1; k?c.lineTo(xx,yy):c.moveTo(xx,yy)}c.stroke()}} 
for(let i=0;i<12;i++){let x=rand()*w,y=rand()*h;for(let k=1;k<=4;k++){c.strokeStyle='rgba(59,30,17,.21)';c.lineWidth=.55;c.beginPath();c.ellipse(x,y,10+k*5.6,1.1+k*.85,.008,0,2*Math.PI);c.stroke()}}
});
grain.anisotropy=4;
const walnut=mat(0xc5b69e,.49,0,{map:grain,bumpMap:grain,bumpScale:.00037});
// Project the glow of the live display and the window into the satin finish.
// The near field uses a blurred reflection of only the objects on the wood.
const deskMirror={strength:{value:1},screen:{value:1},window:{value:1},map:{value:null},projection:{value:new T.Matrix4()}};
walnut.onBeforeCompile=shader=>{
 shader.uniforms.mirrorStrength=deskMirror.strength;
 shader.uniforms.screenSpill=deskMirror.screen;
 shader.uniforms.windowSpill=deskMirror.window;
 shader.uniforms.deskMirror=deskMirror.map;
 shader.uniforms.mirrorVP=deskMirror.projection;
 shader.vertexShader='varying vec3 deskPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 deskPoint=(modelMatrix*vec4(transformed,1.)).xyz;`);
 shader.fragmentShader='uniform float mirrorStrength,screenSpill,windowSpill; uniform sampler2D deskMirror; uniform mat4 mirrorVP; varying vec3 deskPoint;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
  vec3 eyeRay=normalize(deskPoint-cameraPosition);
  vec3 reflected=reflect(eyeRay,vec3(0.,1.,0.));
  vec3 hit=deskPoint+reflected*(deskPoint.z-.054)/max(.01,-reflected.z);
  float screen=(1.-smoothstep(.26,.53,abs(hit.x)))*smoothstep(.77,.97,hit.y);
  float grainFactor=.45+diffuseColor.r*3.;
  float sheen=pow(1.-abs(eyeRay.y),3.)*grainFactor;
  float pane=smoothstep(.31,.61,abs(hit.x));
  outgoingLight+=mirrorStrength*sheen*(screenSpill*screen*vec3(.012,.026,.047)+windowSpill*pane*vec3(.004,.008,.015));
  vec4 q=mirrorVP*vec4(deskPoint,1.);
  vec2 uvMirror=q.xy/q.w*.5+.5;
  uvMirror.y+=(grainFactor-.7)*.013;
  vec4 contact=textureLod(deskMirror,uvMirror,.7);
  vec4 blur=textureLod(deskMirror,uvMirror,3.2);
  vec4 reflectedObjects=mix(contact,blur,.62);
  float strength=mirrorStrength*clamp(.18+sheen*.75,.18,.45);
  outgoingLight=outgoingLight*(1.-strength*reflectedObjects.a)+
    reflectedObjects.rgb*strength*vec3(.48,.35,.25);
  #include <opaque_fragment>`);
};
box(room,0,.726,.625,4.0,.048,1.60,walnut,'Solid walnut desktop');
const gun=mat(0x37383c,.37,.76),edge=mat(0x726865,.28,.81),dark=mat(0x171820,.32,.45),black=mat(0x17191d,.6,.12),rubber=mat(0x131518,.85);
const brush=texture(256,128,(c,w,h)=>{c.fillStyle='#aca5a2';c.fillRect(0,0,w,h);for(let n=0;n<990;n++){c.strokeStyle=rand()<.5?'rgba(255,251,233,.14)':'rgba(59,55,53,.11)';c.lineWidth=.4;c.beginPath();const y=rand()*h,x=rand()*w;c.moveTo(x,y);c.lineTo(x+3+rand()*90,y+.12);c.stroke()}});const brushed=mat(0x999a9f,.42,.79,{map:brush,bumpMap:brush,bumpScale:.00013});
// A single optical plane drives the live HTML and the physical enclosure.
// Move the two ends of each extrusion, never stretch the bevels or corners.
const screenCenter=new T.Vector3(),monitor=new T.Group();
monitor.name='Monitor · graphite unibody';room.add(monitor);
const inclination=Math.PI/12;
monitor.rotation.x=-inclination;
// The dock shares the display plane with the monitor. Keep the milled
// corners circular when the device rotates or switches form factor.
const device=new T.Group();room.add(device);device.rotation.x=-inclination;
let shellKey='';
function fitDevice(h,kind){
 monitor.visible=!kind;
 if(!kind){device.visible=false;return}
 const key=kind+':'+h.toFixed(2);
 device.visible=true;
 if(shellKey===key)return;
 shellKey=key;
 device.children.forEach(part=>part.geometry.dispose());
 device.clear();
 const phone=kind==='phone',wide=h<.8;
 const unit=Math.min(.8,h),r=unit*(phone?.137:.043);
 const border=unit*(phone?.036:.045),depth=unit*(phone?.092:.032);
 const w=.8+2*border,b=h+2*border;
 const panel=(name,width,height,z,d,radius,material)=>{
  const part=softBox(device,0,0,z,width,d,height,radius,material,name);
  part.rotation.x=Math.PI/2;
 };
 panel('Satin titanium band',w,b,-depth*.56,depth,r+border,brushed);
 panel('Polished chamfer',w-.005,b-.005,-.006,.009,r+border-.002,edge);
 panel('Ceramic glass border',w-.012,b-.012,-.002,.004,r+border-.006,rubber);
 function rail(side,along,length,material,name){
  const x=side*(w/2+.002),y=side*(b/2+.002);
  softBox(device,wide?along*.8:x,wide?y:along*h,-depth*.5,
    wide?length:.009,wide?.009:length,depth*.42,.004,material,name);
 }
 rail(1,.16,.19*unit,edge,'Sleep and wake');
 for(const y of [.11,.21])rail(-1,y,.119*unit,edge,'Volume rocker');
 if(phone)for(const side of [-1,1])for(const y of [-.36,.36])rail(side,y,.009*unit,dark,'Antenna break');
}
const edges=[];
function panel(name,width,height,z,depth,radius,material,y=0){
 const piece=softBox(monitor,0,y,z,width,depth,height,radius,material,name);
 piece.rotation.x=Math.PI/2;
 const attr=piece.geometry.attributes.position;
 edges.push({piece,attr,original:attr.array.slice()});
 return piece;
}
const anodized=mat(0x373942,.32,.69);
panel('Tapered back housing',.809,.453,-.024,.027,.011,gun,-.002);
panel('Machined edge highlight',.814,.459,-.009,.009,.009,brushed,-.0025);
panel('Graphite fascia',.812,.457,-.004,.007,.008,anodized,-.0025);
panel('Inset black glass surround',.807,.447,.0001,.003,.006,black);
// The HTML display covers this opaque backing. Write its depth before
// lighting the room so the covered city never needs to shade these pixels.
const backing=panel('Display beneath live OS',.801,.441,.0014,.001,.006,new T.MeshBasicMaterial({color:0x101826}));
backing.renderOrder=-10;backing.layers.enable(1);
const chin=new T.Group();monitor.add(chin);
box(chin,0,-.0045,.00045,.796,.001,.0008,rubber,'Recessed lower seam');
const power=mat(0xffd59c,.28,.1,{emissive:0xff9c46,emissiveIntensity:1.2});
const indicator=softBox(chin,.379,-.0078,.0003,.011,.0017,.0026,.00075,power,'Amber power light');
const vents=new T.InstancedMesh(new T.BoxGeometry(.0045,.0016,.001),rubber,19);
const slot=new T.Matrix4();
for(let i=0;i<19;i++)vents.setMatrixAt(i,slot.makeTranslation((i-9)*.008,-.0078,.0003));
vents.name='Recessed speaker grille';chin.add(vents);
const stand=new T.Group();stand.name='Counterweighted display stand';room.add(stand);
stand.position.set(0,.75,.03);
softBox(stand,0,.003,.002,.307,.006,.149,.023,rubber,'Recessed rubber foot');
softBox(stand,0,.009,.002,.322,.009,.158,.024,gun,'Graphite undercut');
softBox(stand,0,.014,0,.319,.004,.154,.023,edge,'Diamond cut chamfer');
softBox(stand,0,.016,0,.314,.004,.15,.022,brushed,'Satin aluminium foot');
softBox(stand,0,.018,-.024,.109,.003,.058,.014,dark,'Neck socket');
softBox(stand,0,.021,-.024,.098,.005,.05,.012,brushed,'Socket collar');
const neck=softBox(stand,0,.095,-.031,.081,.15,.033,.009,anodized,'Reclined riser');
neck.rotation.x=-.1;
const insert=softBox(stand,0,.094,-.014,.065,.145,.002,.0008,brushed,'Brushed centre inlay');
insert.rotation.x=-.1;
const hinge=cyl(stand,0,.154,-.024,.026,.026,.113,gun,'Rear hinge');hinge.rotation.z=Math.PI/2;
const windowStart=room.children.length;
const winMat=mat(0x171b23,.38,.46),winLiner=mat(0x393e4b,.34,.62);
for(let x of [-.748,.811]){box(room,x,1.25,-.65,.045,2.2,.047,winMat,'Window mullion');box(room,x+.019,1.25,-.623,.003,2.2,.007,winLiner,'Gasket lip');}
box(room,0,.499,-.65,3,.057,.06,winMat,'Lower window rail');box(room,0,.530,-.625,3,.006,.015,winLiner,'Sill reflection');
box(room,0,.214,-.65,3.6,.52,.057,winMat,'Wall beneath sill');
// Window reveal, inner weather strip and a narrow reflecting sill.
box(room,0,.548,-.612,3.6,.026,.119,winMat,'Deep window sill');
box(room,0,.563,-.589,3.6,.004,.074,winLiner,'Cool sill bevel');
for(const x of [-.748,.811]){
 box(room,x-.012,1.44,-.602,.015,2.6,.041,winMat,'Sash inner return');
 box(room,x-.004,1.44,-.581,.0025,2.6,.003,edge,'Sash edge');
}
// Faint warm reflections from the desk on the inside of the glass.
const reflection=texture(512,512,(ctx,w,h)=>{
 const spot=ctx.createRadialGradient(50,365,3,50,365,294);
 spot.addColorStop(0,'#ffc38248');spot.addColorStop(.45,'#edab641a');spot.addColorStop(1,'#ea985000');
 ctx.fillStyle=spot;ctx.fillRect(0,0,w,h);
 const rim=ctx.createLinearGradient(0,440,0,512);
 rim.addColorStop(0,'#93adfd00');rim.addColorStop(1,'#9aa9ea17');
 ctx.fillStyle=rim;ctx.fillRect(0,440,w,72);
});
const pane=new T.Mesh(new T.PlaneGeometry(2.75,1.45),new T.MeshBasicMaterial({
 map:reflection,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false
}));
pane.position.set(0,1.285,-.646);pane.name='Window interior reflections';room.add(pane);
const windowParts=room.children.slice(windowStart);
const notes=new T.Group();notes.name='Bound sketchbook';room.add(notes);notes.position.set(-.435,.75,.28);notes.rotation.y=-.13;
const pageW=.276,pageD=.187;softBox(notes,0,.0025,0,pageW+.005,.005,pageD+.002,.006,mat(0x372b28,.66),'Linen notebook cover');
softBox(notes,0,.0072,0,pageW,.006,pageD,.003,mat(0xd9c6a5,.9),'Ivory page block');
for(let i=0;i<3;i++)box(notes,0,.0048+.0013*i,pageD/2+.00025,pageW-.008,.00025,.00045,mat(0xae9a80,.88),'Page edge');
const ink=texture(600,400,(c,w,h)=>{c.fillStyle='#ecddbf';c.fillRect(0,0,w,h);c.strokeStyle='#9b8268';c.lineWidth=1.4;for(let i=0;i<1700;i++){let x=rand()*w,y=rand()*h;c.fillStyle='rgba(91,66,42,.08)';c.fillRect(x,y,1,1);}
c.save();c.translate(27,36);c.rotate(-.025);for(const [x,y,W,H] of [[12,13,161,91],[211,14,137,80],[34,135,119,105],[190,143,138,75],[370,65,120,93],[385,200,112,72]]){c.strokeRect(x,y,W,H);c.beginPath();c.moveTo(x-8,y+H+8);c.lineTo(x+W+7,y+H+8);c.moveTo(x+9,y+H-3);c.lineTo(x+9,y+18);c.lineTo(x+W*.43,y+5);c.lineTo(x+W-8,y+20);c.lineTo(x+W-8,y+H-3);c.moveTo(x+W*.53,y+19);c.lineTo(x+W*.53,y+H);c.stroke();for(let xx=x+18;xx<x+W-16;xx+=16){c.strokeRect(xx,y+32,8,19)}}c.restore()});
const page=new T.Mesh(new T.PlaneGeometry(pageW-.003,pageD-.002),mat(0xffffff,.95,0,{map:ink}));page.rotation.x=-Math.PI/2;page.position.y=.011;notes.add(page);
const tablet=new T.Group();room.add(tablet);tablet.name='Sleeping graphite tablet';tablet.position.set(.575,.75,.309);tablet.rotation.y=-.15;
softBox(tablet,0,.005,0,.277,.01,.185,.013,gun,'Anodised tablet rim');softBox(tablet,0,.010,0,.271,.003,.18,.012,black,'Tablet glass');softBox(tablet,0,.012,0,.253,.0008,.163,.006,mat(0x151c29,.17,.39),'Sleeping screen');
const stylus=new T.Group();tablet.add(stylus);stylus.position.set(.003,.0139,.008);stylus.rotation.y=.23;
const stylusBody=cyl(stylus,0,.002,0,.0032,.0035,.143,mat(0xe5d9c5,.39),'Ceramic stylus',16);stylusBody.rotation.z=Math.PI/2;
const tip=cyl(stylus,-.075,.002,0,.0003,.0034,.010,mat(0xe5d9c5,.46),'Stylus tip',16);tip.rotation.z=Math.PI/2;
const keyboard=new T.Group();room.add(keyboard);keyboard.name='NUT65 · silver aluminium';keyboard.position.set(0,.75,.45);
softBox(keyboard,0,.001,0,.768,.002,.197,.017,mat(0x2b2830,.91),'Wool desk mat');
softBox(keyboard,0,.0105,0,.746,.017,.177,.013,mat(0x929aa5,.34,.66),'Graphite lower case');
softBox(keyboard,0,.019,0,.745,.0024,.176,.012,mat(0xf0ede7,.2,.8),'Polished silver seam');
softBox(keyboard,0,.0265,0,.744,.014,.175,.011,mat(0xc5c9d0,.38,.56),'Bead-blasted aluminium frame');
softBox(keyboard,0,.0315,0,.725,.005,.159,.006,mat(0x252530,.88),'Recessed switch plate');
// The rear of the aluminium case and the plate rise with the key rows.
for(const part of keyboard.children.slice(3)){
 const pos=part.geometry.attributes.position;
 for(let i=0;i<pos.count;i++){
   const rise=(.0875-pos.getZ(i))*.088;
   const weight=T.MathUtils.smoothstep(pos.getY(i)+part.position.y,.020,.030);
   pos.setY(i,pos.getY(i)+rise*weight);
 }
 part.geometry.computeVertexNormals();
}
// A milled highlight on the front chamfer and a shadow line below the frame.
box(keyboard,0,.032,.08755,.721,.0011,.0006,mat(0xe6e8ed,.23,.7),'Upper polished chamfer');
box(keyboard,0,.0028,.088,.722,.0014,.0008,mat(0x303139,.61),'Lower case undercut');
// Local amber strike, followed by a short cool falloff along the diffuser.
box(keyboard,0,.012,.0886,.709,.010,.0018,mat(0x232631,.42),'Recessed light strip');
const diffusers=[],pulses=[];
const glass=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false});
for(let j=0;j<4;j++){
 const x=(j-1.5)*.176;
 const g=new T.BoxGeometry(.172,.0055,.0007,30,1,1);
 const pos=g.attributes.position,base=new T.Color([0xb39676,0x709299,0x828da5,0xb39676][j]);
 const colors=new T.BufferAttribute(new Float32Array(pos.count*3),3).setUsage(T.DynamicDrawUsage);
 for(let i=0;i<pos.count;i++)colors.setXYZ(i,base.r,base.g,base.b);
 g.setAttribute('color',colors);
 const strip=mesh(g,glass,keyboard,x,.012,.0897,'Frosted light bar');
 strip.castShadow=strip.receiveShadow=false;
 diffusers.push({pos,colors,base,x});
}
const amber=new T.Color(0xffedc1),ice=new T.Color(0x99e8ff),led=new T.Color();
function updateBar(now,instant){
 if(!pulses.length)return false;
 const duration=instant?135:365;
 while(pulses.length&&now-pulses[0].start>=duration)pulses.shift();
 for(const {pos,colors,base,x} of diffusers){
   for(let i=0;i<pos.count;i++){
     let peak=0,wave=0;
     for(const pulse of pulses){
       const age=Math.max(0,now-pulse.start)/duration;
       const distance=Math.abs(pos.getX(i)+x-pulse.x);
       if(instant){
         if(distance<.051)peak=1;
       }else{
         const fade=1-age*age;
         peak=Math.max(peak,Math.exp(-distance*distance/.0038)*fade*fade);
         const edge=(distance-.24*age)/.052;
         wave=Math.max(wave,Math.exp(-edge*edge)*fade*.9);
       }
     }
     led.copy(base).lerp(ice,wave).lerp(amber,peak);
     colors.setXYZ(i,led.r,led.g,led.b);
   }
   colors.needsUpdate=true;
 }
 return true;
}
softBox(keyboard,.2128,.034,.062,.021,.0036,.031,.002,mat(0xb9bfc5,.41,.65),'Arrow cluster divider');
// A 16-unit compact layout. Codes follow physical positions, independently
// of the current language, modifiers and the character entered into a field.
const letters=s=>[...s].map(ch=>['Key'+ch,ch]);
const rows=[
 [['Escape','esc'],...[...'1234567890'].map(n=>['Digit'+n,n]),['Minus','−'],['Equal','='],['Backspace','delete',2],['Delete','del']],
 [['Tab','tab',1.5],...letters('QWERTYUIOP'),['BracketLeft','['],['BracketRight',']'],['Backslash','\\',1.5],['Home','home']],
 [['CapsLock','caps',1.75],...letters('ASDFGHJKL'),['Semicolon',';'],['Quote',"'"],['Enter','return',2.25],['PageUp','pg up']],
 [['ShiftLeft','shift',2.25],...letters('ZXCVBNM'),['Comma',','],['Period','.'],['Slash','/'],['ShiftRight','shift',1.75],['ArrowUp','↑'],['PageDown','pg dn']],
 [['ControlLeft','ctrl',1.25],['MetaLeft','⌘',1.25],['AltLeft','opt',1.25],['Space','',6.25],['AltRight','opt',1.25],['Fn','fn',1.25],['ArrowLeft','←'],['ArrowDown','↓'],['ArrowRight','→']]
];
const slots=[],byCode=new Map(),pitch=.0448;
rows.forEach((row,r)=>{
 let unit=-8;
 for(const [code,label,width=1] of row){
   if(r===4&&code==='ArrowLeft')unit+=.5;
   const accent=code==='Escape'||code==='Enter';
   const mod=width!==1&&code!=='Space'||code.startsWith('Arrow')||unit===7;
   const key={code,label,x:(unit+width/2)*pitch,z:(r-2)*.031,w:width*pitch-.0034,
     y:.049+[.015,.010,.006,.0025,0][r],tilt:[.23,.17,.10,.045,-.03][r],
     tint:new T.Color(accent?(code==='Escape'?0x747a83:0x797f87):mod?0xa2a7b0:0xeceeee),
     accent,travel:0,until:0,held:new Set()};
   byCode.set(code,key);slots.push(key);unit+=width;
 }
});
// Alternate host modifier positions on laptop keyboards.
byCode.set('MetaRight',byCode.get('AltRight'));
byCode.set('ControlRight',byCode.get('Fn'));
// Labels occupy individual atlas cells. Mapping them to the sculpted surface
// keeps them on the cap throughout travel, including at oblique angles.
const atlas=texture(2048,1152,(c,w,h)=>{
 c.fillStyle='white';c.fillRect(0,0,w,h);
 c.textAlign='center';c.textBaseline='middle';
 slots.forEach((k,i)=>{
   const x=(i%8+.5)*256,y=(Math.floor(i/8)+.5)*128;
   const small=k.label.length>1;
   if(k.accent){c.fillStyle='#'+k.tint.getHexString();c.fillRect(x-128,y-64,256,128)}
   c.save();c.translate(x,y);c.scale(.064/k.w,1);
   c.fillStyle=k.accent?'#ffffff':'#302e30';
   c.font='600 '+(small?31:43)+'px system-ui,sans-serif';
   c.fillText(k.label,0,-2,166*k.w/.0424);
   c.restore();
 });
});
const positions=[],keyUV=[],faces=[],tints=[],owners=[];
// Build rounded shells in metres so the spacebar has the same corner radius
// as single keys. The last three contours form the shallow fingertip dish.
const rings=[[0,-.012,.0021],[.0003,-.009,.0023],[.0033,.004,.0028],[.0036,.0069,.0033],
 [.0045,.0081,.0037],[.0055,.0084,.0039],[.0066,.0077,.0036],[.010,.0062,.0032]];
const sides=20;
slots.forEach((key,index)=>{
 const first=positions.length/3,base=faces.length;
 const cos=Math.cos(key.tilt),sin=Math.sin(key.tilt);
 function vertex(x,y,z,shade){
   // Convex spacebar, dished alphas, and shadowed skirts.
   if(key.code==='Space'&&y>.004)y+=.0036*Math.max(0,1-Math.abs(z)/.01);
   positions.push(key.x+x,key.y+y*cos-z*sin,key.z+z*cos+y*sin);
   keyUV.push((index%8+.5+x/key.w*.94)/8,1-(Math.floor(index/8)+.5+z/.029*.94)/9);
   if(key.accent)tints.push(shade,shade,shade);else tints.push(key.tint.r*shade,key.tint.g*shade,key.tint.b*shade);
 }
 rings.forEach(([inset,y,r],row)=>{
   const a=key.w/2-inset,b=.0141-inset;
   for(let i=0;i<sides;i++){
     const corner=Math.floor(i/5),angle=corner*Math.PI/2+(i%5)*Math.PI/8;
     vertex((corner===0||corner===3?1:-1)*(a-r)+r*Math.cos(angle),y,
       (corner<2?1:-1)*(b-r)+r*Math.sin(angle),[.12,.33,.59,.80,.97,1,.95,.88][row]);
     if(row){
       const u=first+(row-1)*sides+i,v=first+(row-1)*sides+(i+1)%sides;
       faces.push(u,u+sides,v,v,u+sides,v+sides);
     }
   }
 });
 const centre=positions.length/3;vertex(0,.0056,0,.87);
 for(let i=0;i<sides;i++)faces.push(centre,centre-sides+(i+1)%sides,centre-sides+i);
 for(let i=base;i<faces.length;i+=3)owners.push(key);
 key.first=first;key.end=positions.length/3;
});
const keyG=new T.BufferGeometry();
const keyPosition=new T.Float32BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage);
const keyColors=new T.Float32BufferAttribute(tints,3).setUsage(T.DynamicDrawUsage);
keyG.setAttribute('position',keyPosition);keyG.setAttribute('uv',new T.Float32BufferAttribute(keyUV,2));
keyG.setAttribute('color',keyColors);keyG.setIndex(faces);keyG.computeVertexNormals();keyG.computeBoundingSphere();keyG.boundingSphere.radius+=.01;
const caps=mesh(keyG,mat(0xffffff,.42,.01,{map:atlas,vertexColors:true}),keyboard,0,0,0,'Sculpted PBT caps');
const moving=new Set();
function switchSound(key,up){
 const size=key.code==='Space'?2:key.code==='ShiftLeft'?3:key.code==='ShiftRight'?4:key.w>.069?1:0;
 window.dispatchEvent(new CustomEvent('desk-switch',{detail:{size,up,pan:key.x*.52}}));
}
function press(code,source,now){
 const key=byCode.get(code);
 if(!key||key.held.has(source))return;
 if(!key.held.size){
   if(pulses.length===10)pulses.shift();
   pulses.push({x:key.x,start:now});
   switchSound(key,false);
 }
 key.held.add(source);key.until=now+110;moving.add(key);
}
function release(code,source){
 const key=byCode.get(code);
 if(key?.held.delete(source)&&!key.held.size)switchSound(key,true);
}
let highlighted;
function highlight(code){
 const next=byCode.get(code);
 if(highlighted===next)return;
 if(highlighted)moving.add(highlighted);
 highlighted=next;
 if(next)moving.add(next);
}
function resetKeys(){
 highlight();
 for(const key of moving){key.held.clear();key.until=0}
 updateKeys(Infinity,true);updateBar(Infinity,true);
}
function updateKeys(now,instant){
 if(!moving.size)return false;
 let changed=false;
 for(const key of moving){
   const down=key.held.size>0||now<key.until;
   if(down&&key.travel===1)continue;
   changed=true;
   const elapsed=Math.max(0,now-(key.last??now-16));key.last=now;
   const target=Number(down);
   key.travel=instant?target:target+(key.travel-target)*Math.exp(-Math.min(50,elapsed)/(down?12:31));
   if(Math.abs(target-key.travel)<.009){
     key.travel=target;
     if(!down){moving.delete(key);key.last=undefined}
   }
   for(let i=key.first*3;i<key.end*3;i+=3){
     keyPosition.array[i+1]=positions[i+1]-.0082*key.travel;
     for(let j=i;j<i+3;j++)keyColors.array[j]=tints[j]*(1-.31*key.travel)+(highlighted===key&&!down?[.02,.21,.64][j%3]:0);
   }
   for(const attr of [keyPosition,keyColors]){
     attr.addUpdateRange(3*key.first,3*(key.end-key.first));attr.needsUpdate=true;
   }
 }
 return changed;
}
keyboard.userData={press,release,highlight,resetKeys,updateKeys,updateBar,hit(ray){
 const hit=ray.intersectObject(caps,false)[0];return hit&&owners[hit.faceIndex].code;
}};
// Small hand-thrown planter. Measurements below are in metres.
const plant=new T.Group();room.add(plant);plant.name='Stoneware pot and living leaves';plant.position.set(-.491,.75,-.006);
{
const V=(x,y,z)=>new T.Vector3(x,y,z);
function thrown(profile,material,name){
 const section=profile.map(([r,y])=>new T.Vector2(r,y));
 return mesh(new T.LatheGeometry(section,mobile?44:80),material,plant,0,0,0,name);
}
const glaze=texture(768,256,(c,w,h)=>{
 const g=c.createLinearGradient(0,0,0,h);
 for(const [at,tint] of [[0,'#857765'],[.25,'#a89175'],[.42,'#e0d6c1'],[.77,'#d7ccb6'],[1,'#b8a68e']])g.addColorStop(at,tint);
 c.fillStyle=g;c.fillRect(0,0,w,h);
 for(let j=0;j<h;j++){
   c.fillStyle='rgba(115,86,56,'+(.016+.014*Math.sin(j*.39)+rand()*.018)+')';c.fillRect(0,j,w,1);
 }
 for(let i=0;i<2900;i++){
   const r=.24+rand()**5*1.38;
   c.fillStyle=rand()<.82?'rgba(74,44,27,'+(.16+rand()*.54)+')':'#fff6e4a0';
   c.beginPath();c.ellipse(rand()*w,rand()*h,r,r*(.5+rand()*.8),0,0,2*Math.PI);c.fill();
 }
});
thrown([[0,0],[.029,0],[.031,.0007],[.031,.004],[.030,.005],[0,.005]],mat(0x9e7452,.86),'Bare clay foot');
thrown([[.029,.003],[.032,.0035],[.035,.005],[.037,.0075],[.038,.011],[.039,.017],
 [.0405,.033],[.0412,.047],[.0412,.052],[.041,.054],[.0404,.055],[.0395,.0555],
 [.0382,.0556],[.0371,.0552],[.0365,.0542],[.036,.052],[.0357,.047],[.035,.039]],
 mat(0xffffff,.49,0,{map:glaze,bumpMap:glaze,bumpScale:.00006,side:T.DoubleSide}),'Ivory satin glaze');
cyl(plant,0,.045,0,.0358,.035,.004,mat(0x30221a,1),'Soil');
const grit=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),mat(0xffffff,.95),mobile?52:118);
const pebble=new T.Object3D();
for(let i=0;i<grit.count;i++){
 const angle=rand()*Math.PI*2,r=.033*Math.sqrt(rand()),size=.0009+.0018*rand();
 pebble.position.set(Math.cos(angle)*r,.047,Math.sin(angle)*r);
 pebble.rotation.set(rand(),angle,rand());pebble.scale.set(size,size*.65,size*.83);pebble.updateMatrix();
 grit.setMatrixAt(i,pebble.matrix);grit.setColorAt(i,new T.Color([0x442f20,0x271915,0x76513b,0x5a3f2c,0xab9272][i%5]));
}
grit.name='Bark and mineral grains';grit.receiveShadow=true;plant.add(grit);
// The midrib, branch veins and faint mottling follow each blade's own UVs.
const veins=texture(256,384,(c,w,h)=>{
 c.fillStyle='#ced3ca';c.fillRect(0,0,w,h);
 for(const sign of [-1,1]){
   for(let i=0;i<8;i++){
     const y=22+i*40,dy=46+rand()*25;
     c.beginPath();c.moveTo(128,y);c.bezierCurveTo(128+sign*38,y+dy*.76,128+sign*78,y+dy*.65,128+sign*132,y+dy);
     for(const [width,tint] of [[10,'#28362515'],[2,'#f7ffbf85']]){
       c.lineWidth=width;c.strokeStyle=tint;c.stroke();
     }
   }
 }
 for(let i=0;i<2400;i++){
   c.fillStyle=rand()<.5?'#ffffff18':'#2231230f';
   c.fillRect(rand()*w,rand()*h,rand()*4,rand()*2);
 }
 c.beginPath();c.moveTo(125,0);c.lineTo(128,h);c.lineTo(131,0);c.fillStyle='#fffdb9cb';c.fill();
});
const points=[],colors=[],uvs=[],indices=[];
const stalks=[],stalkIndices=[];
const rows=mobile?14:23,half=mobile?4:7;
function petiole(root,joint,dir){
 const control=root.clone().lerp(joint,.56).addScaledVector(dir,-.013);
 control.y+=.014;
 const tube=new T.TubeGeometry(new T.QuadraticBezierCurve3(root,control,joint),8,.00115,6,false);
 const offset=stalks.length/3;
 stalks.push(...tube.attributes.position.array);
 for(const i of tube.index.array)stalkIndices.push(i+offset);
 tube.dispose();
}
// Angle, node height, reach, length, half width, lift, droop and roll.
// Older leaves arch out of the pot. Young leaves gather at its centre.
const leaves=[
 [-2.45,110,29,53,21,36,30,-.32],[-1.25,123,21,54,20,39,28,.12],
 [-.48,103,36,52,21,28,42,.3],[3.07,90,42,46,20,23,40,-.1],
 [2.36,124,31,48,21,22,47,-.29],[.42,109,38,46,19,24,42,.24],
 [1.13,132,13,49,21,18,49,-.25],[2.04,103,32,44,21,16,45,.32],
 [.93,81,40,43,20,17,45,-.32],[2.69,77,40,41,17,17,40,-.2],
 [-2.19,139,16,40,14,32,18,.54],[.12,141,17,43,16,27,36,.44],
 [1.34,99,36,48,20,14,52,-.12],[2.93,136,25,38,17,19,36,-.44]
];
leaves.forEach(([angle,height,reach,len,width,rise,fall,roll],j)=>{
 const dir=V(Math.cos(angle),0,Math.sin(angle)),side=V(-dir.z,0,dir.x);
 const joint=V(0,height/1000,0).addScaledVector(dir,reach/1000);
 petiole(V(0,.046,0).addScaledVector(dir,.006+rand()*.009),joint,dir);
 const start=points.length/3,columns=half*2+1;
 const pigment=new T.Color([0x47865a,0x6fa452,0x4c934d,0x377957,0x599548,0x57955a,0x579348,0x428553,0x569347,0x316f44,0x719f4a,0x77b757,0x397949,0x599854][j]);
 for(let i=0;i<=rows;i++){
   const t=i/rows,shape=Math.max(.002,Math.sin(Math.PI*t**.72)**.71*(1.15-.41*t));
   const mid=joint.clone().addScaledVector(dir,.001*len*(t-.21*t*t));
   mid.y+=.001*(rise*t-fall*t*t);
   const normal=V(-dir.x*(rise-2*fall*t),len*(1-.42*t),-dir.z*(rise-2*fall*t)).normalize();
   for(let k=-half;k<=half;k++){
     const u=k/half,lateral=.001*u*width*shape;
     const q=mid.clone().addScaledVector(side,lateral);
     // Rounded basal lobes, a folded centre and a slight twist toward the tip.
     q.addScaledVector(dir,-.019*Math.abs(u)*shape*Math.exp(-5*t));
     q.y+=.011*shape*Math.abs(u)*Math.exp(-4*t);
     q.addScaledVector(normal,lateral*(roll+.23*t)+shape*(.0036*Math.abs(u)-.0058*u*u+.00065*Math.sin(12*t+j)*u*u));
     points.push(q.x,q.y,q.z);uvs.push(.5+.5*u,1-t);
     const tint=pigment.clone().multiplyScalar(.86+.25*t+.13*u+.11*Math.abs(u));
     colors.push(tint.r,tint.g,tint.b);
     if(i<rows&&k<half){
       const a=start+i*columns+k+half;
       indices.push(a,a+1,a+columns,a+1,a+columns+1,a+columns);
     }
   }
 }
});
function foliageGeometry(vertices,triangles){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 g.setIndex(triangles);g.computeVertexNormals();return g;
}
mesh(foliageGeometry(stalks,stalkIndices),mat(0x618042,.67),plant,0,0,0,'Curving petioles');
const blades=foliageGeometry(points,indices);
blades.setAttribute('color',new T.Float32BufferAttribute(colors,3));
blades.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
const leafMaterial=mat(0xffffff,.52,0,{vertexColors:true,map:veins,bumpMap:veins,bumpScale:.00005,side:T.DoubleSide});
// Thin tissue diffuses light from the window. Keep the surface opaque so
// overlapping blades, their depth and cast shadows remain intact.
leafMaterial.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
  vec3 windowDir=normalize(mat3(viewMatrix)*vec3(.55,.95,-1.8));
  float incidence=max(0.,dot(-normal,windowDir));
  float widthUV=abs(vMapUv.x*2.-1.);
  float margin=smoothstep(.57,1.,widthUV);
  float tip=1.-smoothstep(.0,.18,vMapUv.y);
  float tissue=.16+.84*max(margin,tip);
  float rib=.45+.55*smoothstep(.0,.048,widthUV);
  vec3 filtered=sqrt(max(diffuseColor.rgb,vec3(0.)))*vec3(.33,.54,.34);
  outgoingLight+=filtered*(.13+.87*incidence)*tissue*rib;
  #include <opaque_fragment>`);
};
const canopy=mesh(blades,leafMaterial,plant,0,0,0,'Heart-shaped leaves');
const position=blades.attributes.position,rest=position.array.slice();
position.setUsage(T.DynamicDrawUsage);
blades.computeBoundingSphere();blades.boundingSphere.radius+=.016;
const columns=2*half+1,count=(rows+1)*columns;
const springs=leaves.map((_,i)=>({
 hinge:V().fromBufferAttribute(position,i*count+half),
 centre:V().fromBufferAttribute(position,i*count+Math.floor(rows*.5)*columns+half),
 frequency:10+(i*7%9)*.52,angle:0,speed:0
}));
const localHit=V();
let lastBlade=-1,active=false;
plant.userData.brush=ray=>{
 const hit=ray?.intersectObject(canopy,false)[0];
 if(!hit){lastBlade=-1;return}
 const blade=Math.floor(hit.face.a/count);
 if(blade===lastBlade)return;
 lastBlade=blade;
 localHit.copy(hit.point);canopy.worldToLocal(localHit);
 const direction=localHit.x<springs[blade].centre.x?1:-1;
 springs.forEach((s,i)=>{
   const weight=i===blade?1:.36*Math.max(0,1-s.centre.distanceTo(localHit)/.075);
   s.speed=T.MathUtils.clamp(s.speed+direction*2.65*weight,-3,3);
 });
 active=true;
};
// The closed-form damped response stays stable even during a slow frame.
// Weighting by distance along the midrib pins each blade to its petiole.
plant.userData.flex=(dt,reset=false)=>{
 if(!active)return false;
 active=false;
 if(reset)lastBlade=-1;
 springs.forEach((s,i)=>{
   if(!s.angle&&!s.speed)return;
   const w=s.frequency,d=5.6,decay=Math.exp(-d*dt),sn=Math.sin(w*dt)/w,cs=Math.cos(w*dt);
   const a=s.angle,v=s.speed;
   s.angle=decay*(a*cs+(v+d*a)*sn);
   s.speed=decay*(v*cs-(d*v+(w*w+d*d)*a)*sn);
   if(reset||Math.abs(s.angle)+Math.abs(s.speed)/w<.0007){
     s.angle=s.speed=0;
     position.array.set(rest.subarray(i*count*3,(i+1)*count*3),i*count*3);
     return;
   }
   active=true;
   for(let row=0;row<=rows;row++){
     const bend=s.angle*row/rows,sin=Math.sin(bend),cos=Math.cos(bend);
     for(let col=0;col<columns;col++){
       const k=3*(i*count+row*columns+col);
       const x=rest[k]-s.hinge.x,y=rest[k+1]-s.hinge.y;
       position.array[k]=s.hinge.x+cos*x-sin*y;
       position.array[k+1]=s.hinge.y+sin*x+cos*y;
     }
   }
 });
 position.needsUpdate=true;blades.computeVertexNormals();
 return true;
};

}
const ao=texture(96,96,(c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,1,w/2,h/2,w/2);g.addColorStop(0,'rgba(18,9,5,.72)');g.addColorStop(.4,'rgba(23,12,9,.53)');g.addColorStop(1,'rgba(21,14,9,0)');c.fillStyle=g;c.fillRect(0,0,w,h)});
function occlusion(parent,x,y,z,w,d,opacity=.85){const m=new T.MeshBasicMaterial({map:ao,transparent:true,opacity,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});const o=new T.Mesh(new T.PlaneGeometry(w,d),m);o.rotation.x=-Math.PI/2;o.position.set(x,y,z);parent.add(o);return o}
occlusion(stand,0,.0006,.006,.398,.221,.9);occlusion(stand,0,.0184,-.016,.165,.087,.69);occlusion(plant,0,.00035,0,.097,.097,.97);occlusion(plant,.014,.00025,-.006,.152,.117,.49);occlusion(notes,.005,.00025,.006,.320,.222);occlusion(tablet,.006,.00025,.008,.322,.22);occlusion(keyboard,.007,.00025,.009,.82,.225);
occlusion(tablet,.002,.0126,.009,.167,.016,.82).rotation.z=.23;
occlusion(plant,0,.0005,0,.082,.082,1);
// Narrow contact under the front edges, including on phones without shadow maps.
occlusion(keyboard,0,.00044,.084,.95,.058,.78);
occlusion(stand,0,.00045,.066,.406,.054,.78);
occlusion(notes,.012,.00042,.089,.342,.036,.66);
occlusion(tablet,.005,.00047,.086,.343,.04,.76);
occlusion(stand,0,.0007,.007,.365,.182,.93);
return {room,device,deskMirror,stand,notes,plant,tablet,keyboard,occlusion,screenCenter,setScreen(h,kind){
const delta=(h-.44)/2;
for(const {piece,attr,original} of edges){
 for(let i=2;i<original.length;i+=3)attr.array[i]=original[i]+Math.sign(original[i])*delta;
 attr.needsUpdate=true;piece.geometry.computeBoundingSphere();
}
chin.position.y=-h/2;
screenCenter.set(0,.848+.5*h*Math.cos(inclination),.054-.5*h*Math.sin(inclination));
monitor.position.copy(screenCenter);
device.position.copy(screenCenter);
fitDevice(h,kind);
stand.visible=keyboard.visible=!kind;
if(kind)tablet.visible=false;
for(const piece of windowParts)piece.visible=!kind;
}};
}
