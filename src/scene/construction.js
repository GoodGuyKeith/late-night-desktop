// Finish synchronously for geometry tools, or let the browser handle input
// and paint between subassemblies when building a live scene.
export function assemble(steps){
  let result;
  do{result=steps.next()}while(!result.done);
  return result.value;
}
export const pause=()=>globalThis.scheduler?.yield?.()??new Promise(resolve=>setTimeout(resolve,0));
export async function assembleInSteps(steps){
  let start=performance.now();
  for(;;){
    const result=steps.next();
    if(result.done)return result.value;
    if(performance.now()-start>=6){await pause();start=performance.now()}
  }
}
