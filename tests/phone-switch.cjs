// Serve the repo locally, then run with Node and Playwright installed:
// node tests/phone-switch.cjs http://127.0.0.1:8200/
// UI_ONLY=1 skips shader compilation while using the real phone controller.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'no-preference'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  if(process.env.UI_ONLY)await page.route('**/src/scene/main.js*',async route=>{
   const response=await route.fetch();
   const source=(await response.text()).split("if(boot.mode==='loading')start()")[0];
   await route.fulfill({response,body:source+`
    document.body.classList.add('physical-room-on');
    setupDevice(monitorFrame,reduce,new AbortController().signal,()=>{},()=>{},()=>{});
    boot.ready();`});
  });
  await page.goto(process.argv[2]||'http://127.0.0.1:8200/');
  await page.tap('#lift-device');
  await page.waitForSelector('body.expanded:not(.device-moving)',{state:'attached'});
  await page.evaluate(()=>{
   const screen=document.querySelector('.desktop-screen');
   const targets={0:1,1:4,2:5,3:8,4:0,7:12,work:0};
   let key;
   window.report={frames:0,errors:[]};
   document.addEventListener('click',e=>{
    const tile=e.target.closest('[data-launch]');
    if(tile)key=tile.dataset.launch;
   },true);
   function sample(){
    if(document.body.classList.contains('touch-app')){
     const visible=[...screen.querySelectorAll('.file-window')].filter(w=>
      w.getClientRects().length&&getComputedStyle(w).visibility==='visible');
     const layers=screen.getAnimations().length;
     const ids=visible.map(w=>w.state.index);
     if(ids.length!==1||ids[0]!==targets[key]||layers>1||
        (key==='4'&&visible[0].querySelector('.project-content')))
      report.errors.push({key,ids,layers});
     report.frames++;
    }
    requestAnimationFrame(sample);
   }
   sample();
  });
  const settled=()=>page.waitForFunction(()=>!document.querySelector('#touch-shell.in-flight'));
  for(const key of ['0','1','0','work','4','7','2','3']){
   await page.tap('[data-launch="'+key+'"]');
   await settled();
   if(key==='work')await page.tap('.work-index [data-project="1"]');
   await page.tap('[data-home-button]');
   await settled();
  }
  // Deliver two activations in the same task, before either animation paints.
  await page.evaluate(()=>{
   for(const key of [0,1])document.querySelector('[data-launch="'+key+'"]').click();
  });
  await settled();
  assert.equal(await page.locator('.front:visible').getAttribute('aria-labelledby'),'title-4');
  const report=await page.evaluate(()=>window.report);
  assert.ok(report.frames>0);
  assert.deepEqual(errors,[]);
  assert.deepEqual(report.errors.slice(0,3),[]);
  console.log('Single app surface verified across',report.frames,'frames');
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
