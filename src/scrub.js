// Scrub on the purple strip. Preview the clock during a drag and
// schedule a new Web Audio source only when the gesture finishes.
export function bindScrubber($,track,actions,pointAt,showTip,hideTip){
 let drag;
 function seek(time){
  if(time<+$('loopA').value||time>=+$('loopB').value)$('loop').checked=false;
  actions.seek(time);
 }
 function preview(e){
  if(drag&&drag.id!==e.pointerId)return;
  const t=pointAt(e,!drag||Math.abs(e.clientX-drag.start)<3);
  showTip(t);
  if(drag)actions.preview(t);
 }
 function finish(restore,resume=true){
  if(!drag)return;
  const {id,origin,wasPlaying}=drag;
  drag=null;
  if(track.hasPointerCapture(id))track.releasePointerCapture(id);
  hideTip();
  if(restore)actions.preview(origin);
  else seek(actions.clock());
  if(resume&&wasPlaying&&actions.clock()<actions.duration())actions.start();
 }
 track.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||drag||!actions.ready())return;
  e.preventDefault();
  track.focus({preventScroll:true});
  track.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,start:e.clientX,origin:actions.clock(),wasPlaying:actions.playing()};
  actions.pause();
  preview(e);
 };
 track.onpointermove=e=>{if(actions.ready())preview(e)};
 track.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return;
  preview(e);finish(false);
 };
 track.onpointercancel=track.onlostpointercapture=e=>{
  if(drag?.id===e.pointerId)finish(true);
 };
 track.onpointerleave=()=>{if(!drag)hideTip()};
 window.addEventListener('blur',()=>finish(true));
 window.addEventListener('keydown',e=>{
  if(!drag)return;
  if(e.key==='Escape')finish(true);
  if(['Escape',' ','Home','End','PageUp','PageDown','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();e.stopImmediatePropagation();
  }
 },true);
 return {seek,active:()=>!!drag,cancel:()=>finish(true,false)};
}
