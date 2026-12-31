import {buildFocus} from './focus.js';
import {buildCameraPlan} from './camera-plan.js';
import {tuningName} from './tape-order.js';

export function songKey(a){
 const key=a.source?.attributes?.SongKey;
 return String(key||[a.artist,a.title].join('\n')).trim().toLowerCase();
}

export const arrangementRoles=['Lead','Rhythm','Bass'];

// An arrangement name describes the chart. The path flags describe
// which instrument/role it belongs to, including charts named Combo.
export function arrangementPaths(a){
 const attr=a.source?.attributes||{},p=attr.ArrangementProperties||{};
 const flags=arrangementRoles.filter(path=>Number(p['path'+path])===1);
 if(flags.length)return flags;
 const mask=Number(p.routeMask)||Number(attr.RouteMask);
 const routes=arrangementRoles.filter((_,i)=>mask&(1<<i));
 if(routes.length)return routes;
 const name=String(a.name||attr.ArrangementName||'');
 const named=arrangementRoles.filter(path=>new RegExp('\\b'+path+'\\b','i').test(name));
 if(named.length)return named;
 const type=({0:'Lead',1:'Rhythm',3:'Bass'})[attr.ArrangementType];
 return type?[type]:[];
}

function variant(a){
 const attr=a.source?.attributes||{},p=attr.ArrangementProperties||{};
 if(+p.bonusArr===1)return 'Bonus';
 const primary=p.represent??attr.Representative;
 return primary!=null&&+primary===0?'Alternate':'';
}

export function arrangementLabel(a){
 const roles=arrangementPaths(a);
 let label=a.name||a.source?.attributes?.ArrangementName||'Guitar';
 if(roles.length&&/^combo$/i.test(label))label=roles.join(' / ')+' (Combo)';
 else if(roles.length&&arrangementRoles.includes(label))label=roles.join(' / ');
 const extra=variant(a);
 return extra?label+' · '+extra:label;
}

export function arrangementTuning(a){
 // Use the same metadata as the tape index when available.
 return tuningName(a.source?.attributes?.Tuning??a.tuning,arrangementPaths(a).includes('Bass'));
}

export function defaultArrangement(arrangements,preference='Lead',entry={}){
 // A multi-song archive only has audio prepared for the selected title.
 // A tape represents one tuning. Opening a file directly has no tuning constraint.
 if(!arrangements.length)return -1;
 const key=entry.key?.trim().toLowerCase()||songKey(arrangements[0]);
 let candidates=arrangements.map((a,i)=>({a,i})).filter(({a})=>songKey(a)===key);
 if(entry.tuning&&entry.tuning!=='Unknown tuning'){
  const same=candidates.filter(({a})=>arrangementTuning(a)===entry.tuning);
  if(same.length)candidates=same;
 }
 const order=[...new Set([preference,...arrangementRoles])];
 for(const role of order){
  const matches=candidates.filter(({a})=>arrangementPaths(a).includes(role));
  for(const kind of ['','Alternate','Bonus']){
   const pick=matches.find(({a})=>variant(a)===kind);
   if(pick)return pick.i;
  }
 }
 const original=entry.asset&&candidates.find(({a})=>a.source?.attributes?.SongAsset===entry.asset);
 return original?.i??candidates[0]?.i??0;
}

export function choiceLabels(arrangements){
 const titles=new Set(arrangements.map(songKey));
 const labels=arrangements.map(a=>(titles.size>1?a.title+' · ':'')+arrangementLabel(a));
 const counts=new Map(),seen=new Map();
 for(const label of labels)counts.set(label,(counts.get(label)||0)+1);
 return labels.map(label=>{
  if(counts.get(label)===1)return label;
  const n=(seen.get(label)||0)+1;
  seen.set(label,n);
  return label+' · '+n;
 });
}

// A backing track has one clock. Slightly different chart endings should
// never cause a switch on the final beat to restart the song.
export function alignDurations(arrangements,audioDuration=Infinity){
 const lengths=new Map();
 for(const a of arrangements){
  const key=songKey(a);
  lengths.set(key,Math.max(lengths.get(key)||0,a.duration||0));
 }
 for(const a of arrangements)a.duration=Math.min(lengths.get(songKey(a)),audioDuration);
}

// Decide once in chart time. A label cannot migrate to a later note when
// its original attack leaves the visible window or gets occluded.
export function fretCues(notes,focus=[]){
 const cues=new Uint8Array(notes.length),last=new Map();
 let recent=[],position=0;
 for(let i=0;i<notes.length;){
  const time=notes[i].time,played=new Set();
  // Reset at the first attack of each new blue lane span. Interpolated
  // movement between spans never generates extra resets.
  while(position+1<focus.length&&focus[position+1].time<=time){
   position++;
   last.clear();
   recent=[];
  }
  // Judge every string in a chord against the same recent attacks.
  do{
   const n=notes[i],f=n.fret;
   if(f>0&&!n.tech?.linked){
    const age=time-(last.get(f)??-Infinity);
    const familiar=recent.some(a=>time-a.time<1.5&&a.played.has(f));
    // Reintroduce a reminder even when the same small riff runs forever.
    if(!n.chordRepeat&&age>=(familiar?5:3)){
     cues[i]=1;last.set(f,time);
    }
    played.add(f);
   }
   i++;
  }while(i<notes.length&&notes[i].time===time);
  if(played.size)recent=[{time,played},...recent].slice(0,3);
 }
 return cues;
}

export function prepareView(song){
 const focus=buildFocus(song);
 return {
  cues:fretCues(song.notes,focus),
  focus,
  plan:buildCameraPlan(song,true),
  maxSustain:song.notes.reduce((m,n)=>Math.max(m,n.sustain||0),.24)
 };
}
