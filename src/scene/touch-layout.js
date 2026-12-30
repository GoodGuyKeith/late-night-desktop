// The exterior keeps the original view through the window. The foreground
// lens looks down at the desk with its rear edge pinned below that view.
export function overhead(T,camera,room,W,H,kind,place,device){
 const wide=W>H,phone=kind==='phone';
 const angle=phone?1.16:1.03,distance=1.32;
 const edge=wide?.135:.185;
 const height=phone?.58:.68;
 camera.aspect=W/H;
 camera.fov=T.MathUtils.radToDeg(2*Math.atan(height/(2*distance)));
 camera.position.set(0,.75+distance*Math.sin(angle),-.175+distance*Math.cos(angle));
 camera.rotation.set(-angle,0,0);camera.updateMatrixWorld();camera.updateProjectionMatrix();
 camera.projectionMatrix.elements[9]=2*edge-1;
 camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();

 const glass=room.device;
 const ratio=phone?.49:.745;
 const w=wide?1/ratio:ratio;
 room.setScreen(.8/w,kind);
 const span=wide?Math.min(.49*W,H*(phone?1.15:.84)):Math.min(W*(phone?.50:.59),H*(phone?.229:.35));
 const px=H/height;
 const scale=span/(.8*px)*.91;
 glass.scale.setScalar(scale);
 glass.rotation.set(-Math.PI/2,0,wide?.07:phone?.144:-.075);
 glass.position.y=.751+scale*.8*Math.min(1,1/w)*(phone?.098:.035);
 place(glass,wide?.51:.563,.552,glass.position.y);
 glass.updateWorldMatrix(true,false);
 if(!document.body.classList.contains('expanded'))device.project(T,camera,glass,.8,.8/w,W,H);
 const unit=Math.min(W,H)/px;
 const side=wide?.86:Math.min(.96,H/W*.51);
 // The notebook and pen share the lower-left lane. On squat displays
 // the available width, not the short edge, limits their footprint.
 const notebookScale=Math.min(unit*1.27*side,(wide ? .49*W : .58*H)/px);
 return {
  edge,scale:notebookScale,
  plant:wide?[.08,.25]:[.104,.237],
  watch:wide?[.136,.58]:[.157,.555],
  pen:wide?[.128,.826]:[.274,.89],
  car:wide?[.852,.38]:[.735,.255],
  watchScale:unit*(wide?1.08:.89),
  carScale:unit*(wide?Math.min(1,W/H*.48):Math.min(1.03,H/W*.51)),
  plantScale:unit*1.72
 };
}

// Map a CSS pixel on the glass to the same homogeneous position as its
// point on the model. Preserve perspective as well as the in-plane roll.
export function glassTransform(T,camera,glass,width,height,W,H,cssW,cssH){
 const m=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(glass.matrixWorld).elements;
 const column=(i,s)=>[W*.5*m[i]*s,-H*.5*m[i+1]*s,0,m[i+3]*s].map(x=>x/m[15]);
 return 'matrix3d('+[...column(0,width/cssW),...column(4,-height/cssH),0,0,1,0,...column(12,1)].join(',')+')';
}
