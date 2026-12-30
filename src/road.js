import {focusAt,handLift} from './focus.js';
import {indexAt} from './phrase-map.js';
import {clamp,gradient,line,path} from './paint.js';

// Each side of a fret is projected separately. A change of hand position
// lights different frets, while the fret grid stays aligned down the neck.
export function road(c,view,song,focus){
 const {project:P,time,speed,horizon,trackY,width}=view;
 const front=focusAt(focus,time);
 const point=(x,t)=>P(x,trackY,-(t-time)*speed);
 const far=time+horizon;
 const end=point(front.left,far),near=point(front.left,time);
 const y=end.y,h=near.y-y;
 c.save();
 for(let f=.5;f<=24.5;f++){
  const a=point(f,time),b=point(f,far);
  if(Math.max(a.x,b.x)<0||Math.min(a.x,b.x)>width)continue;
  line(c,a,b,gradient(c,a.x,a.y,b.x,b.y,'#419eac33','#58c5d144','#669dab08'),clamp(width*.001,1,2.5));
 }
 // Include transition endpoints and sample each shift individually so
 // a fast position change cannot cut across the center of an attack.
 const sections=[[{t:time,...front}]];
 const times=[far],cuts=new Map();
 for(let i=Math.max(indexAt(focus,time),0);i<focus.length&&focus[i].time<far;i++){
  const f=focus[i],next=focus[i+1];
  if(f.time>time)times.push(f.time);
  if(f.lastTime>time&&f.lastTime<far)times.push(f.lastTime);
  if(!next)break;
  const lift=handLift(f,next);
  if(lift!==null){
   if(lift>time&&lift<far){times.push(lift);cuts.set(lift,[f,next])}
  }else{
   const span=Math.min(.75,(next.time-f.lastTime)*.9);
   for(let j=0;j<12;j++){
    const t=next.time-span*(1-j/12);
    if(t>time&&t<far)times.push(t);
   }
  }
 }
 times.sort((a,b)=>a-b);
 for(const t of times){
  if(cuts.has(t)){
   const [a,b]=cuts.get(t);
   sections.at(-1).push({t,left:a.left,right:a.right});
   sections.push([{t,left:b.left,right:b.right}]);
  }else sections.at(-1).push({t,...focusAt(focus,t)});
 }
 const vp=point(0,time+1e7);
 const angle=p=>Math.atan2(p.y-vp.y,p.x-vp.x);
 const pools=new Map();
 function pool(f,a,b){
  if(pools.has(f))return pools.get(f);
  // A gradient centered on the road's vanishing point follows the same
  // physical lane from the horizon all the way to the play line.
  let color='#104269';
  if(c.createConicGradient){
   const start=angle(b),range=angle(a)-start;
   color=c.createConicGradient(start-range*.1,vp.x,vp.y);
   for(const [position,tint] of [[0,'#0a233e'],[.16,'#0d3457'],[.5,'#185584'],[.84,'#0d3457'],[1,'#0a233e']])
    color.addColorStop((position+.1)*range/(2*Math.PI),tint);
  }
  pools.set(f,color);
  return color;
 }
 for(const samples of sections){
  const lane=(a,b,fill)=>{
   const sideA=samples.map(f=>point(a(f),f.t));
   const sideB=samples.map(f=>point(b(f),f.t)).reverse();
   path(c,sideA.concat(sideB),fill);
  };
  // Faint shoulders, with several rails beyond the lit four-fret position.
  for(const side of [-1,1]){
   const offset=f=>side<0?f.left:f.right;
   for(let j=0;j<3;j++){
    const edge=f=>clamp(offset(f)+side*(j+1),.5,24.5);
    lane(f=>clamp(offset(f)+side*j,.5,24.5),edge,['#03233776','#0922355e','#09192942'][j]);
    path(c,samples.map(f=>point(edge(f),f.t)),null,['#419eac77','#3f919c55','#337e8933'][j],clamp(width*.00098,.65,1.8));
   }
  }
  // The light pools in the middle of each physical fret. Clip each pool
  // to the hand-position ribbon, including wider-than-four authored spans.
  const left=samples.map(f=>point(f.left,f.t)),right=samples.map(f=>point(f.right,f.t));
  c.save();
  path(c,left.concat([...right].reverse()),gradient(c,0,y,0,y+h,'#0c1c3299','#04152df5','#050d1d'));
  c.clip();
  const lo=Math.max(.5,Math.floor(Math.min(...samples.map(s=>s.left))-.5)+.5);
  const hi=Math.min(24.5,Math.ceil(Math.max(...samples.map(s=>s.right))-.5)+.5);
  for(let f=lo;f<hi;f++){
   const a=point(f,time),b=point(f+1,time),u=point(f,far),v=point(f+1,far);
   path(c,[a,b,v,u],pool(f,a,b));
   const bright=gradient(c,a.x,a.y,u.x,u.y,'#0586af4a','#20d5ffc9','#35e1ffbe','#25cbe444');
   line(c,a,u,'#14acce22',clamp(width*.005,2,8));line(c,a,u,bright,clamp(width*.0014,1,2.3));
  }
  c.fillStyle=gradient(c,0,y,0,y+h,'#06102085','#1438540b','#080d1b42');
  c.fillRect(0,0,width,view.height);
  c.restore();
  for(const edge of [left,right]){
   path(c,edge,null,'#00d4ff2e',clamp(width*.0045,2,8));
   path(c,edge,null,gradient(c,0,y,0,y+h,'#76eaf73b','#39edffed','#0be6fff8','#07647f77'),clamp(width*.0018,1.1,3));
  }
  // Terminate the guide at each lift instead of drawing through it.
  for(const j of [0,samples.length-1]){
   if(samples[j].t!==time&&samples[j].t!==far)
    line(c,left[j],right[j],'#69deee79',clamp(width*.0013,1,2.2));
  }
 }
 for(let i=Math.max(0,indexAt(song.beats,time));i<song.beats.length;i++){
  const b=song.beats[i];if(b.time<time)continue;if(b.time>far)break;
  const f=focusAt(focus,b.time),a=point(f.left,b.time),d=point(f.right,b.time);
  const weight=clamp((d.x-a.x)*.007,.75,5);
  line(c,a,d,b.beat===0?'#96e1f450':'#6ab3cb38',weight*(b.beat===0?1.25:.6));
 }
 c.restore();
 return front;
}
