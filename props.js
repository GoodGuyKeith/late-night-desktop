// Independently modelled, pass-rendered desk miniatures. No WebGL dependency:
// fixed camera and warm/cool light direction match the visible study in both modes.
const desk=document.querySelector('#desk');
if(desk&&!desk.querySelector('.desk-miniatures')){
  const link=document.createElement('link');
  link.rel='stylesheet';link.href=new URL('./props.css?v=desk-audit1',import.meta.url).href;document.head.append(link);
  const layer=document.createElement('div');
  layer.className='desk-miniatures';layer.setAttribute('aria-hidden','true');
  for(const [name,kind] of [['fountain-pen','pen'],['open-wheel','car']]){
    const obj=document.createElement('img');obj.alt='';obj.draggable=false;obj.className='desk-miniature '+kind;
    obj.src=new URL('./prop-assets/'+name+'.webp',import.meta.url).href;
    layer.append(obj);
  }
  desk.prepend(layer);
}
