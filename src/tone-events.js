const lower=x=>String(x??'').trim().toLowerCase();

// Base plays before the first event. The SNG ids 0–3 select A–D.
export function toneEvents(song,models){
 const attr=song.source?.attributes;
 if(!attr?.Tones?.length)return [];
 const resolve=(time,key)=>{
  const tone=attr.Tones.find(t=>key&&[t.Key,t.Name].some(k=>lower(k)===lower(key)));
  const amp=tone?.GearList?.Amp;
  const id=amp?.Key?models.findIndex(m=>lower(m.key)===lower(amp.Key)):-1;
  const name=String(tone?.Name||key||'Unknown tone').replace(/^\$\[\d+\]/,'').replaceAll('_',' ');
  return {time,key,tone,id,name,amp:models[id]?.name||amp?.Key||''};
 };
 const base=attr.Tone_Base||attr.Tone_A||attr.Tones[0].Key||attr.Tones[0].Name;
 const events=[resolve(0,base)];
 for(const e of [...(song.source.sng?.tone||[])].sort((a,b)=>a.time-b.time)){
  if(!Number.isFinite(e.time)||e.time<0||e.time>=song.duration)continue;
  const key=attr['Tone_'+'ABCD'[e.id]]||base;
  if(events.at(-1)?.time===e.time)events.pop();
  if(!events.length||lower(events.at(-1).key)!==lower(key))events.push(resolve(e.time,key));
 }
 return events;
}
