export const validLoop=(a,b,duration)=>a>=0&&b<=duration&&b>a+.25;
export function activeLoop($,duration){
 if(!$('loop').checked)return null;
 const a=+$('loopA').value,b=+$('loopB').value;
 return validLoop(a,b,duration)?{a,b}:null;
}

// Mirror the audio source's half-open loop interval, including frames
// skipped while the app is in the background.
export function loopTime(t,range){
 if(!range)return t;
 const {a,b}=range;
 if(t<a)return a;
 return t<b?t:a+(t-b)%(b-a);
}

export const loopStamp=t=>{
 const cs=Math.round(t*100);
 return Math.floor(cs/6000)+':'+(cs%6000/100).toFixed(2).padStart(5,'0');
};
// The loop is edited independently of the playhead. Preview only the
// outline during a drag, so playback never chases a moving boundary.
export function bindLoopEdges($,rail,actions,scrub,paint,tooltip,hide){
 let drag=null;
 const read=()=>[+$('loopA').value,+$('loopB').value];
 // Existing playback accepts loops strictly longer than 250 ms.
 const limits=(i,[a,b])=>i?[Math.min(b,a+.251),actions.duration()]:[0,Math.max(a,b-.251)];
 const ready=()=>actions.ready()&&!scrub.active()&&$('loop').checked;
 function constrain(i,pair,t){
  const [lo,hi]=limits(i,pair);
  const next=pair.slice();
  next[i]=Math.max(lo,Math.min(hi,t));
  return next;
 }
 function describe(i,[a,b]){
  tooltip((i?b:a),'Loop '+loopStamp(a)+' – '+loopStamp(b)+'  ·  '+(b-a).toFixed(2)+' s');
 }
 function commit(pair){
  const [a,b]=pair,[oldA,oldB]=read();
  if(a===oldA&&b===oldB)return;
  $('loopA').value=a;$('loopB').value=b;
  const t=actions.clock();
  if(t<a||t>=b)actions.seek(a);
  else actions.loopChanged?.();
  paint();
 }
 function move(e){
  if(drag?.id!==e.pointerId)return;
  const {i,original,x,width}=drag;
  const t=original[i]+(e.clientX-x)*actions.duration()/Math.max(1,width);
  drag.pair=constrain(i,original,t);
  paint();describe(i,drag.pair);
 }
 function finish(save){
  if(!drag)return;
  const {el,id,pair}=drag;
  drag=null;
  el.classList.remove('adjusting');
  if(el.hasPointerCapture(id))el.releasePointerCapture(id);
  if(save&&ready())commit(pair);
  paint();hide();
 }
 const handles=['start','end'].map((name,i)=>{
  const el=document.createElement('div');
  el.className='loop-edge loop-'+name;
  el.tabIndex=0;el.hidden=true;
  el.setAttribute('role','slider');
  el.setAttribute('aria-label','Loop '+name);
  el.setAttribute('aria-describedby','phraseHelp');
  rail.append(el);
  el.onpointerdown=e=>{
   if(!ready()||drag||e.button!==0||!e.isPrimary)return;
   e.preventDefault();
   const original=read();
   drag={el,i,id:e.pointerId,original,pair:original,x:e.clientX,width:rail.getBoundingClientRect().width};
   el.focus({preventScroll:true});el.setPointerCapture(e.pointerId);
   el.classList.add('adjusting');describe(i,original);
  };
  el.onpointermove=e=>{
   if(drag)move(e);
   else if(ready())describe(i,read());
  };
  el.onpointerup=e=>{if(drag?.id===e.pointerId){move(e);finish(true)}};
  el.onpointercancel=el.onlostpointercapture=e=>{if(drag?.id===e.pointerId)finish(false)};
  el.onpointerenter=()=>{if(!drag&&ready())describe(i,read())};
  el.onpointerleave=el.onblur=()=>{if(!drag)hide()};
  el.onkeydown=e=>{
   if(drag||!ready())return;
   const pair=read(),step=e.shiftKey?1:.1,t=pair[i];
   const keys={ArrowLeft:t-step,ArrowDown:t-step,ArrowRight:t+step,ArrowUp:t+step,Home:0,End:actions.duration()};
   if(!Object.hasOwn(keys,e.key))return;
   e.preventDefault();
   const next=constrain(i,pair,keys[e.key]);
   commit(next);describe(i,next);
  };
  el.onkeyup=()=>{if(!drag)hide()};
  return el;
 });
 window.addEventListener('blur',()=>finish(false));
 window.addEventListener('keydown',e=>{
  if(!drag||e.key!=='Escape')return;
  e.preventDefault();e.stopImmediatePropagation();finish(false);
 },true);
 function draw(enabled,pair){
  handles.forEach((el,i)=>{
   el.hidden=!enabled;
   if(!enabled)return;
   const [lo,hi]=limits(i,pair);
   el.style.left=100*pair[i]/actions.duration()+'%';
   el.setAttribute('aria-valuemin',String(lo));
   el.setAttribute('aria-valuemax',String(hi));
   el.setAttribute('aria-valuenow',String(pair[i]));
   el.setAttribute('aria-valuetext',loopStamp(pair[i]));
  });
 }
 return {active:()=>!!drag,cancel:()=>finish(false),range:()=>drag?.pair??read(),draw};
}
