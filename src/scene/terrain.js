// Common weather response and projection for distant relief in both valleys.
export function terrainSheet(T,{group,p,mood,clock}){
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
 const weather=`
  vec3 air(vec3 c){
   c=mix(c,c*vec3(1.37,1.02,.89)+vec3(.053,.016,.006),mood.x);
   return mix(c,vec3(.24,.31,.39),mood.y*.68)*(1.-.36*mood.z);
  }`;
 function sheet(name,cols,rows,point,fragment){
  const xyz=[],uv=[],indices=[],faces=[];
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const [x,y,z,a,b,face=0]=point(i/cols,j/rows);
   const q=p(x,y,z);
   xyz.push(q.x,q.y,q.z);uv.push(a,b);faces.push(face);
   if(i&&j){
    const k=j*(cols+1)+i;
    indices.push(k-cols-2,k-1,k,k-cols-2,k,k-cols-1);
   }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);
  g.setAttribute('aspect',new T.Float32BufferAttribute(faces,1));
  const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{mood,clock},
   vertexShader:`attribute float aspect;varying float facing;varying vec2 v;void main(){facing=aspect;v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying float facing;varying vec2 v;uniform vec3 mood;uniform float clock;
    ${grain}${weather}
    void main(){${fragment}
     gl_FragColor=vec4(air(c),1.);
     #include <colorspace_fragment>
    }`});
  const mesh=new T.Mesh(g,m);mesh.name=name;group.add(mesh);
 }
 return sheet;
}

// Trace connected arêtes. The same ridges divide the lit and shaded faces
// below the skyline, with smaller spurs fanning out toward the valley.
export function alpineRange(T,{group,p,mood,clock,noise,mobile}){
 const sheet=terrainSheet(T,{group,p,mood,clock});
 const chains=[
  [[-820,280],[-180,92],[138,249],[350,169],[423,207],[585,136],[651,152],[763,58],[803,110],[837,91],[981,245],[1137,151],[1287,227],[1521,127],[1790,289],[2130,155],[2500,300]],
  [[-820,390],[-118,150],[47,269],[228,175],[292,215],[409,93],[442,141],[471,151],[523,232],[642,304],[725,256],[864,345],[1021,211],[1184,306],[1360,341],[1656,184],[1743,252],[1830,211],[2284,392],[2500,328]]
 ];
 chains.forEach((points,l)=>{
  let segment=1;
  sheet(l?'North face':'High divide',mobile?700:1140,19,(u,t)=>{
   const x=-765+3220*u;
   if(!u)segment=1;
   while(points[segment][0]<x)segment++;
   const [a,b]=points[segment-1],[c,d]=points[segment];
   const crest=b+(d-b)*(x-a)/(c-a)+noise(x/31,l+6)*14+noise(x/10,l+4)*6+noise(x/3,l)*3;
   const drop=t*550,stretch=t*(l?153:-115);
   const X=x+stretch+noise(x/85,t*3)*t*62+Math.min(1,t*8)*(noise(x/72,t*11)*14+noise(x/22,t*35)*4),Y=crest+drop;
   return [X,Y,-42+l*11+t*4+noise(x/57,t*4)*.64,x,Y,Math.tanh(.75*(b-d)/(c-a)+noise(x/34,t*4)*.94+noise(x/12,t*11)*.42)];
  },`
   float x=v.x,y=v.y;
   float warp=18.*n(v*.021)+4.*n(v*.093)+1.4*n(v*.29);
   vec2 q=vec2(x+warp,y+warp*.45);
   float facets=n(vec2(q.x*.016,q.y*.006))+.38*n(vec2(q.x*.066,q.y*.018));
   float seam=n(vec2((q.x+.34*y)*.18,q.y*.083))+.45*n(q*.45);
   float edge=facing*.59+.33*(seam-.74);
   float face=clamp(.52+.75*edge+(facets-.68)*.96+.22*(seam-.7),.03,1.);
   float altitude=(${l?'248.':'269.'}-y)/137.;
   float snow=smoothstep(.31,.49,altitude+.92*(facets-.59)+.55*(seam-.76)+.42*edge);
   vec3 rock=mix(vec3(.016,.028,.065),vec3(.103,.14,.203),face);
   vec3 ice=mix(vec3(.066,.108,.195),vec3(.36,.43,.57),face);
   vec3 c=mix(rock,ice,snow);
   c+=mood.x*vec3(.25,.085,.029)*snow*face*face;
   float fog=smoothstep(155.,442.,y+39.*n(vec2(x*.009,y*.041)));
   c=mix(c,vec3(.128,.157,.244),${l?'.06+.91':'.29+.71'}*fog);
  `);
 });
 for(let i=0;i<2;i++){
  sheet('Timberline '+i,mobile?770:1370,7,(u,t)=>{
   const x=u*3150-740;
   const y=359+i*57+Math.sin(x*.006+i*3)*46+noise(x/146,i)*42+noise(x/34,i)*8+noise(x/3,i)*5;
   return [x,y+390*t,-24+i*5+t,x,t];
  },`
   float x=v.x,h=v.y;
   float wood=.58*n(vec2(x*.42,h*97.))+.38*n(vec2(x*.089+h*6.,h*21.));
   vec3 c=${i?'vec3(.012,.028,.05)':'vec3(.031,.053,.097)'}*(.68+wood*.64);
   float cloud=n(vec2(x*.006+clock*.004,h*8.));
   c=mix(c,vec3(.115,.157,.219),smoothstep(.07,.62,h+.17*cloud)*.8);
  `);
 }
}
