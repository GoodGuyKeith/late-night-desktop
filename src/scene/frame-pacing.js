// Keep the deadline aligned with the target cadence across fractional
// display intervals. Real elapsed time still drives the simulation.
const period=1000/60;
export function nextFrame(ms,due){
  if(ms+1<due)return null;
  return (ms-due>=period?ms:due)+period;
}
