import {toneEvents} from './tone-events.js';
import {indexAt} from './phrase-map.js';
export function songFollower($,models,select,onMode=()=>{}){
 const box=$('followTone'),status=$('toneStatus');
 const cache=new WeakMap();
 let current,last=-2,bypassed=false;
 function manual(){box.checked=false;last=-2;status.textContent='Manual tone';onMode(false)}
 box.onchange=()=>{if(!box.checked)manual();else{last=-2;onMode(true)}};
 function getEvents(song){
  let data=cache.get(song);
  if(!data||data.duration!==song.duration){
   data={duration:song.duration,events:toneEvents(song,models)};
   cache.set(song,data);
  }
  return data.events;
 }
 function follow(song,time,timeline=getEvents(song)){
  if(bypassed)return timeline;
  if(timeline!==current){current=timeline;last=-2}
  const index=indexAt(timeline,time);
  if(!box.checked||index===last)return timeline;
  last=index;
  if(index<0){status.textContent='No song presets available';return timeline}
  const {tone,key,id,amp:displayName,preset}=timeline[index];
  const gear=tone?.GearList,amp=gear?.Amp;
  const lower=x=>String(x||'').toLowerCase();
  if(id<0&&!preset){status.textContent=(displayName||key||'Tone')+' unavailable · keeping '+$('amp').selectedOptions?.[0]?.textContent;return timeline}
  const knobs=new Map(Object.entries(amp?.KnobValues||{}).map(([k,v])=>[lower(k),Number(v)]));
  const settings=(models[id]?.knobs||[]).map(([,d,min,max,,k])=>{
   const x=knobs.get(lower(k));return Number.isFinite(x)?Math.max(min,Math.min(max,x)):d;
  });
  $('drive').value=0;$('tone').value=55;$('echo').value=0;$('delay').value=280;
  $('preset').value='clean';
  $('amp').value=String(id);
  select(settings,tone,timeline[index]);
  status.textContent=preset?'Saved override':'Following song';
  return timeline;
 }
 return {follow,timeline:getEvents,manual,
  reset(){last=-2},
  bypass(on){bypassed=on;last=-2}
 };
}
