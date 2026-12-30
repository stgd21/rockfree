// GRCameraBot ships OccupancyWindowTime=6 and separate lateral/depth motion.
// Forward lookahead, unit conversion, damping and margins are our reconstruction,
// not recovered native equations. See CAMERA-RESEARCH.md.
export const CAMERA_WINDOW=6;
const STEP=1/60,MIN_SPAN=10,LEFT_LIMIT=.35,HOLD=1.25;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function advance(axis,target,seconds){
 const omega=2/seconds,error=axis.value-target;
 const c=axis.velocity+omega*error,decay=Math.exp(-omega*STEP);
 axis.value=target+(error+c*STEP)*decay;
 axis.velocity=(axis.velocity-omega*c*STEP)*decay;
}
export function buildCameraPlan(song,compact=false){
 const notes=(song.notes||[]).filter(n=>Number.isFinite(n.time)).slice().sort((a,b)=>a.time-b.time);
 const anchors=(song.anchors||[]).slice().sort((a,b)=>a.time-b.time);
 let ai=0;
 const events=notes.map(n=>{
  while(ai+1<anchors.length&&anchors[ai+1].time<=n.time)ai++;
  const anchor=anchors[ai]?.time<=n.time?anchors[ai]:null;
  const fret=n.anchorFret>0?n.anchorFret:anchor?.fret||Math.max(1,n.fret||1);
  const width=Math.max(4,n.anchorWidth||anchor?.width||4);
  const fretted=[n.fret,n.slide,n.slideUnpitchTo].filter(f=>Number.isFinite(f)&&f>0);
  return {time:n.time,end:n.time+Math.max(0,n.sustain||0)+HOLD,
   left:Math.min(fret-.5,...fretted.map(f=>f-.5)),
   right:Math.max(fret-.5+width,...fretted.map(f=>f+.5))};
 });
 const duration=Math.max(0,song.duration||0,notes.at(-1)?.time||0)+1;
 // Transfer two numbers per frame from the song worker. Keep the
 // detailed rows available to the camera diagnostics.
 const frames=Math.ceil(duration/STEP)+1;
 const samples=compact?new Float32Array(frames*2):[];
 let active=[],cursor=0,last={left:.5,right:4.5};
 let rail,depth,targetLeft=LEFT_LIMIT,targetSpan=MIN_SPAN;
 for(let frame=0;frame<frames;frame++){
  const time=frame*STEP;
  while(cursor<events.length&&events[cursor].time<=time+CAMERA_WINDOW)active.push(events[cursor++]);
  active=active.filter(n=>n.end>=time);
  if(active.length){
   last={left:Infinity,right:-Infinity};
   for(const n of active){last.left=Math.min(last.left,n.left);last.right=Math.max(last.right,n.right);}
  }
  // Hold the lateral rail while occupied frets fit; broad passages share a view.
  const width=Math.max(MIN_SPAN,last.right-last.left+4);
  const feasibleLeft=Math.max(LEFT_LIMIT,last.right+2-width);
  const feasibleRight=Math.max(feasibleLeft,last.left-2);
  targetLeft=clamp(targetLeft,feasibleLeft,feasibleRight);
  const needed=Math.max(width,last.right+2-targetLeft);
  if(needed>targetSpan||targetSpan-needed>2)targetSpan=needed;
  if(!rail){rail={value:targetLeft,velocity:0};depth={value:targetSpan,velocity:0};}
  else{
   advance(rail,targetLeft,1.5);
   advance(depth,targetSpan,targetSpan>depth.value ? 1 : 2.4);
  }
  const left=Math.max(LEFT_LIMIT,rail.value),span=Math.max(MIN_SPAN,depth.value);
  if(compact){samples[frame*2]=left+span*.5;samples[frame*2+1]=span}
  else samples.push({time,left,right:left+span,center:left+span/2,span});
 }
 return samples;
}
export function cameraAt(samples,time){
 if(!samples.length)return {center:LEFT_LIMIT+MIN_SPAN/2,span:MIN_SPAN};
 const packed=samples instanceof Float32Array,last=(packed?samples.length/2:samples.length)-1;
 const position=clamp((Number.isFinite(time)?time:0)/STEP,0,last);
 const i=Math.floor(position),j=Math.min(i+1,last),u=position-i;
 if(packed){
  const a=i*2,b=j*2;
  return {center:samples[a]+(samples[b]-samples[a])*u,span:samples[a+1]+(samples[b+1]-samples[a+1])*u};
 }
 const a=samples[i],b=samples[j];
 return {center:a.center+(b.center-a.center)*u,span:a.span+(b.span-a.span)*u};
}
