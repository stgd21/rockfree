// Drive the visual count from one deadline so missed frames cannot add
// extra beats or leave a delayed playback callback after cancellation.
export function countIn(viewport,play,now=()=>performance.now()){
 const ring=document.createElement('button');
 ring.type='button';ring.className='resume-count';ring.hidden=true;
 ring.setAttribute('aria-label','Cancel countdown and return to pause menu');
 ring.setAttribute('aria-keyshortcuts','Escape Space');
 ring.title='Cancel countdown';
 const digit=document.createElement('span');
 digit.setAttribute('role','status');
 ring.append(digit);viewport.append(ring);
 let deadline=null;
 function cancel(){
  deadline=null;ring.hidden=true;
 }
 function tick(){
  if(deadline===null)return;
  const left=deadline-now();
  if(left<=0){cancel();play();return}
  const text=String(Math.ceil(left/1000));
  if(digit.textContent!==text)digit.textContent=text;
  ring.style.setProperty('--remaining',left*.12+'deg');
 }
 function begin(){
  if(deadline!==null)return;
  deadline=now()+3000;ring.hidden=false;tick();
 }
 return {active:()=>deadline!==null,begin,cancel,tick,onCancel:fn=>ring.onclick=fn};
}
