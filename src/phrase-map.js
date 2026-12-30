// Every location is in audio seconds, including count-ins and silent gaps.
export function indexAt(rows,time) {
 let lo=0,hi=rows.length;
 while(lo<hi){
  const mid=(lo+hi)>>>1;
  if(rows[mid].time<=time)lo=mid+1;
  else hi=mid;
 }
 return lo-1;
}

export function buildPhrases(song) {
 const duration=song.duration;
 const sections=song.sections||[];
 const authored=song.phrases?.length?song.phrases:sections;
 const segments=[];
 let noteIndex=0;
 const insert=(time,end,difficulty,rest=false)=>{
  if(end<=time)return;
  let count=0;
  // Chords count as a single attack for the timeline.
  while(noteIndex<song.notes.length&&song.notes[noteIndex].time<end){
   const i=noteIndex++;
   if(song.notes[i].time>=time&&(!i||song.notes[i].time!==song.notes[i-1].time))count++;
  }
  segments.push({time,end,count,difficulty:difficulty||0,rest:rest&&!count});
 };
 let cursor=0;
 for(let i=0;i<authored.length;i++){
  const p=authored[i],next=authored[i+1]?.time??duration;
  const time=Math.max(cursor,Math.min(duration,p.time));
  const end=Math.min(duration,p.end??next,next);
  if(!Number.isFinite(time)||!(end>time))continue;
  insert(cursor,time,0,true);
  insert(time,end,p.difficulty);
  cursor=end;
 }
 insert(cursor,duration,0,true);
 const max=segments.reduce((m,s)=>Math.max(m,s.difficulty),0);
 const rate=segments.reduce((m,s)=>Math.max(m,s.count/(s.end-s.time)),.001);
 for(const s of segments){
  const ratio=max?s.difficulty/max:s.count/(s.end-s.time)/rate;
  s.height=s.count ? .38+.62*Math.sqrt(ratio):.16;
 }
 return segments;
}
