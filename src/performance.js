import {indexAt} from './phrase-map.js';
import {instrument,inputTracker,matches,PICK_WINDOW} from './recognition.js';
import {masteryRecord} from './mastery.js';

// Seconds of real playing time, independent of practice speed. Leave
// one meter report for audio messages in transit before declaring a miss.
const EARLY=.115,ON_TIME=.155,LATE=.280,REPORT=.020;
const HIT_MS=185,LABEL_MS=520;
const inside=(pick,g)=>pick.time>=g.time-EARLY*pick.rate&&pick.time<=g.time+LATE*pick.rate;
export function assess(chart,key,store=globalThis){
 const {song,phrases,groups}=chart,midi=instrument(song);
 const totals=phrases.map(()=>0),tracker=inputTracker();
 for(const g of groups){
  g.targets=g.indices.flatMap(i=>{
   const n=song.notes[i];
   return n.tech?.ignore||n.tech?.linked?[]:[{n,i,midi:midi(n)}];
  });
  if(g.targets.length)totals[g.part]++;
 }
 const record=masteryRecord(key,totals,store);
 const feedback={resolved:new Set(),held:new Set(),effects:[],serial:0};
 let cursor=0,from=0,until=Infinity,last=-Infinity,pick,pass=new Map(),tries=0,hits=0,late=0;
 const latest=Array(6).fill(-Infinity);
 const keep=g=>g.rank<phrases[g.part].kept;
 // Once a later fret on a string was played, another pick cannot go
 // backwards and claim a skipped note on that string during its grace.
 const pending=t=>t.n.time>=latest[t.n.string]&&!feedback.resolved.has(t.i);
 function reset(time,end=Infinity,{wrap=false}={}){
  tries=hits=late=0;
  from=Math.max(0,time-.001);until=end;last=time;
  cursor=Math.max(0,indexAt(groups,from));
  while(cursor<groups.length&&groups[cursor].time<from)cursor++;
  pass=new Map();pick=null;latest.fill(-Infinity);
  feedback.resolved.clear();feedback.held.clear();
  if(!wrap)feedback.effects.length=0;
  feedback.serial++;
  tracker.reset();
 }
 function resolve(g,target,result,rate,now,animate=true){
  const {i,n}=target;
  if(feedback.resolved.has(i))return;
  feedback.resolved.add(i);feedback.serial++;tries++;
  // A previous note can time out after the next one was already played.
  // Never let that older verdict cover the player's most recent feedback.
  if(animate&&g.time>=latest[n.string]){
   latest[n.string]=g.time;
   const effects=feedback.effects;
   const prior=effects.findIndex(e=>e.result!=='hit'&&e.n.string===n.string);
   if(prior>=0)effects.splice(prior,1);
   effects.push({n,result,at:now,duration:result==='hit'?HIT_MS:LABEL_MS});
  }
  if(result==='miss')return;
  if(result==='late')late++;
  if(n.sustain)feedback.held.add(i);
  hits++;
  const credit=(pass.get(g.part)||0)+Math.min(1,rate)/g.targets.length;
  pass.set(g.part,credit);
  record.improve(g.part,credit);
 }
 function advance(time,rate,now,final=false){
  last=time;
  while(cursor<groups.length){
   const g=groups[cursor];
   if(g.time>=until||g.time>time)break;
   if(!final){
    if(time<g.time+(LATE+REPORT)*rate)break;
    // If a timely pick is still being identified, wait for its pitch.
    // Silence gets no extra analysis delay. Loop ends always finalize.
    if(pick&&(!pick.group||pick.group===g)&&inside(pick,g)&&
       now-pick.at<(PICK_WINDOW+REPORT)*1000&&g.targets.some(pending))break;
   }
   cursor++;
   if(!keep(g))continue;
   // Allow a delayed frame to show the miss. Skip old history after
   // returning from a long background suspension.
   const recent=time-g.time<rate*(LATE+LABEL_MS/1000);
   for(const t of g.targets)resolve(g,t,'miss',rate,now,recent);
  }
 }
 function hear(frame,time,rate,now){
  const signal=tracker.listen(frame,now/1000);
  if(!signal)return;
  // Judge the onset once. The fundamental and upper strings of a strum
  // can become recognizable on different analysis frames.
  if(pick?.id!==signal.sequence){
   pick={id:signal.sequence,time:time-signal.age*rate,at:now-signal.age*1000,rate};
  }
  if(!pick.group){
   // One pluck can only hit one attack, even at 200% or on a repeated
   // fret. A strum can resolve several strings over successive frames.
   let best=Infinity;
   for(let i=cursor;i<groups.length;i++){
    const g=groups[i];
    if(pick.time<g.time-EARLY*pick.rate||g.time>=until)break;
    if(!keep(g)||g.time<from||!inside(pick,g)||!g.targets.length)continue;
    const dt=Math.abs(pick.time-g.time);
    if(dt>=best)continue;
    if(!g.targets.some(t=>pending(t)&&matches(t,frame,signal,time-g.time,g.targets.length>1)))continue;
    best=dt;pick.group=g;
   }
  }
  const group=pick.group;
  if(!group||!keep(group)||group.time<from||group.time>=until)return;
  const result=pick.time>group.time+ON_TIME*pick.rate?'late':'hit';
  for(const t of group.targets){
   if(pending(t)&&matches(t,frame,signal,time-group.time,group.targets.length>1))
    resolve(group,t,result,pick.rate,now);
  }
 }
 function reindex(time,end=Infinity){
  // Re-evaluate only future attacks on an edit, and retain completed hits.
  until=end;last=time;
  feedback.effects=feedback.effects.filter(f=>f.n.time<time);
  feedback.serial++;
 }
 function sample(now,rate=1){
  const effects=feedback.effects;
  for(let i=effects.length-1;i>=0;i--){
   if(now-effects[i].at>=effects[i].duration)effects.splice(i,1);
  }
  feedback.now=now;
  // The extra grace must not leave past targets lingering over new notes.
  feedback.late=ON_TIME*rate;
  return feedback;
 }
 reset(0);
 return {
  reset,advance,hear,reindex,sample,record,
  get last(){return last},
  stats:()=>({hits,late,misses:tries-hits,mastery:record.percent(),available:record.available}),
  flush:record.flush
 };
}
