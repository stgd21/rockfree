import {buildPhrases,indexAt} from './phrase-map.js';
import {markChordRepeats} from './chord-display.js';
import {fretCues} from './arrangements.js';

const clamp=(v,max)=>Math.max(0,Math.min(max,Math.round(v)));
export const percentage=p=>p.count?Math.round(100*p.kept/p.count):0;

// Simultaneous strings form one attack. A linked continuation belongs to
// the attack on its string, even if the sustain crosses a phrase boundary.
function collect(song,phrases){
 const groups=[],prior=[],map=new Array(song.notes.length);
 for(let start=0;start<song.notes.length;){
  const time=song.notes[start].time;
  let end=start+1;
  while(end<song.notes.length&&song.notes[end].time===time)end++;
  const part=indexAt(phrases,time),p=phrases[part];
  let group;
  for(let i=start;i<end;i++){
   const n=song.notes[i];
   if(n.tech?.linked&&prior[n.string]){
    map[i]=prior[n.string];continue;
   }
   if(!p||time>=p.end)continue;
   if(!group){
    group={time,part,id:groups.length,indices:[],level:Infinity,accent:false};
    groups.push(group);p.attacks.push(group);
   }
   group.accent||=!!n.tech?.accent;
   group.indices.push(i);
   map[i]=prior[n.string]=group;
  }
  start=end;
 }
 return {groups,map};
}

// Prefer attacks that appear on the earliest authored levels. Keep the
// full chart's fingering, chord, techniques and timing for each attack.
// For ties (or songs without lower levels), spread the selections over
// the phrase and favor the beat. Each lower density is a subset.
function rank(song,groups,phrases){
 const byTime=new Map(groups.map(g=>[g.time,g]));
 const levels=song.source?.sng?.levels||[];
 for(const level of levels){
  for(const n of level.notes||[]){
   const g=byTime.get(n.time);
   if(g&&level.difficulty<g.level)g.level=level.difficulty;
  }
 }
 const beats=song.beats||[];
 for(const p of phrases){
  const attacks=p.attacks;
  p.count=p.kept=attacks.length;
  p.height=p.count?1:0;
  const weights=attacks.map(g=>{
   const i=indexAt(beats,g.time+.035),beat=beats[i];
   const aligned=beat&&Math.abs(g.time-beat.time)<.036;
   return (aligned?(beat.beat===0?2.25:1.65):1)*(g.accent?1.35:1);
  });
  // Bound the cost on unphrased custom tracks with thousands of notes.
  if(attacks.length>512){
   const spread=i=>{
    let k=0;
    for(let v=i+512;v%2===0;v/=2)k++;
    return k+weights[i];
   };
   const ids=attacks.map((_,i)=>i).sort((a,b)=>attacks[a].level-attacks[b].level||spread(b)-spread(a));
   ids.forEach((id,i)=>attacks[id].rank=i);
   continue;
  }
  const distances=attacks.map((g,i)=>i===0?Infinity:1);
  for(let order=0;order<attacks.length;order++){
   let best=-1;
   for(let i=0;i<attacks.length;i++){
    if(distances[i]===0)continue;
    if(best<0||attacks[i].level<attacks[best].level||
       (attacks[i].level===attacks[best].level&&distances[i]*weights[i]>distances[best]*weights[best]))best=i;
   }
   const pick=attacks[best];
   pick.rank=order;
   for(let i=0;i<attacks.length;i++){
    const dt=Math.abs(attacks[i].time-pick.time);
    distances[i]=order===0?dt:Math.min(distances[i],dt);
   }
  }
 }
}

export function practiceChart(song,remembered=[]){
 const phrases=buildPhrases(song);
 for(const p of phrases)p.attacks=[];
 const {groups,map}=collect(song,phrases);
 rank(song,groups,phrases);
 const state={song,phrases,groups,map,view:song,visible:groups,revision:0};
 const keep=g=>!g||g.rank<phrases[g.part].kept;
 function refresh(){
  const changed=phrases.some(p=>p.kept!==p.count);
  state.visible=changed?groups.filter(keep):groups;
  if(!changed){state.view=song;state.revision++;return}
  const notes=[];
  for(let i=0;i<song.notes.length;i++){
   if(keep(map[i]))notes.push({...song.notes[i],originalIndex:i});
  }
  markChordRepeats(notes);
  const handShapes=(song.handShapes||[]).filter(shape=>{
   let i=Math.max(0,indexAt(notes,shape.time-.001));
   for(;i<notes.length&&notes[i].time<shape.end;i++){
    const n=notes[i];
    if(n.time>=shape.time-.0001&&(shape.arpeggio||n.chordId===shape.chordId))return true;
   }
   return false;
  });
  state.view={...song,notes,handShapes,originalChart:song};
  state.revision++;
 }
 function change(p,count){
  const kept=clamp(count,p.count);
  if(!p.count||kept===p.kept||!Number.isFinite(kept))return false;
  p.kept=kept;p.height=kept/p.count;
  return true;
 }
 for(const [i,p] of phrases.entries())if(Number.isFinite(remembered[i]))change(p,remembered[i]);
 if(remembered.length)refresh();
 state.edit=(index,count)=>{
  if(index===-1){
   if(!phrases.some(p=>p.kept!==p.count))return false;
   for(const p of phrases)change(p,p.count);
  }else if(!phrases[index]||!change(phrases[index],count))return false;
  refresh();
  return true;
 };
 return state;
}

// Keep the original camera path and hand positions while reducing the
// attack list. Recompute reminders so a removed note can't suppress a cue.
export function practiceView(song,base){
 return {...base,cues:fretCues(song.notes,base.focus)};
}
