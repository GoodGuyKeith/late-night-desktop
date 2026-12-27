'use strict';
const documents=(()=>{
 const github='https://github.com/GoodGuyKeith';
 const linkedin='https://www.linkedin.com/in/keith-goh-profile/';
 const pdf='./output/pdf/Keith-Goh-Resume.pdf?v=2';
 const card='./desktop-assets/Keith-Goh.vcf';
 function profile(host,open){
  const links=document.createElement('nav');
  links.className='personal-files';
  links.setAttribute('aria-label','More about Keith');
  links.innerHTML=`<button data-resume>Résumé</button><button data-contact>Contact</button>
    <a href="${github}" target="_blank" rel="noopener">GitHub</a>
    <a href="${linkedin}" target="_blank" rel="noopener">LinkedIn</a>`;
  links.querySelector('[data-resume]').onclick=()=>open(9);
  links.querySelector('[data-contact]').onclick=()=>open(10);
  host.querySelector('.profile-record h2').after(links);
 }
 function contact(host,open){
  host.classList.add('contact-book');
  host.innerHTML=`<article><header><strong>KG</strong><div><h2>Keith Goh</h2>Information Systems · SMU</div></header>
   <div class="contact-line"><small>LinkedIn</small><a href="${linkedin}" target="_blank" rel="noopener noreferrer">Keith Goh ↗</a><button data-copy>Copy link</button></div>
   <div class="contact-line"><small>GitHub</small><a href="${github}" target="_blank" rel="noopener noreferrer">@GoodGuyKeith ↗</a>
   <button data-copy>Copy link</button></div>
   <div class="contact-line"><small>Portfolio</small><button data-work>Projects</button><button data-cv>Résumé.pdf</button></div>
   <a download href="${card}" class="save-card">Save contact</a></article>`;
  for(const copy of host.querySelectorAll('[data-copy]'))copy.onclick=async e=>{
   const b=e.currentTarget,url=b.previousElementSibling.href;
   try{await navigator.clipboard.writeText(url);b.textContent='Copied';setTimeout(()=>b.textContent='Copy link',1800)}
   catch{const field=document.createElement('input');field.value=url;field.readOnly=true;b.replaceWith(field);field.select()}
  };
  host.querySelector('[data-cv]').onclick=()=>open(9);
  host.querySelector('[data-work]').onclick=()=>portfolio('gallery');
 }
 function preview(host,source){
  host.classList.add('preview-app');
  const resume=!source;
  host.innerHTML=`<div class="preview-tools"><button aria-label="Zoom out">−</button><button aria-label="Fit width">Fit</button><button aria-label="Zoom in">+</button>
   <a href="${resume?pdf:source.href}" target="_blank" rel="noopener">Open ↗</a><a href="${resume?pdf:source.href}" download>Save ${resume?'PDF':'image'}</a></div>
   <div class="preview-scroll" tabindex="0"><img draggable="false"></div>`;
  const img=host.querySelector('img'),[minus,fit,plus]=host.querySelectorAll('button');
  img.alt=resume?'Keith Goh résumé, page 1. Open the PDF for selectable text.':source.querySelector('img').alt;
  img.src=resume?'./desktop-assets/resume.png?v=2':source.href;
  let scale=1;
  function zoom(n){
   scale=Math.min(3,Math.max(.5,n));
   img.style.width=scale*100+'%';minus.disabled=scale===.5;plus.disabled=scale===3;
   fit.textContent=scale*100+'%';
  }
  minus.onclick=()=>zoom(scale-.25);plus.onclick=()=>zoom(scale+.25);
  fit.onclick=()=>zoom(1);img.ondblclick=()=>zoom(scale===1?2:1);zoom(1);
 }
 return {profile,contact,preview,pdf,github,linkedin,card};
})();
