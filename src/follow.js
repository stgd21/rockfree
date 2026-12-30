import {toneEvents} from './tone-events.js';
import {indexAt} from './phrase-map.js';
export function songFollower($,models,select,onMode=()=>{}){
 const box=$('followTone'),status=$('toneStatus');
 const cache=new WeakMap();
 let current,last=-2;
 function manual(){box.checked=false;last=-2;status.textContent='Manual tone';onMode(false)}
 box.onchange=()=>{if(!box.checked)manual();else{last=-2;onMode(true)}};
 for(const id of ['drive','tone','echo','delay','amp','preset','ampControls'])
  $(id).addEventListener('input',()=>{
   if(['drive','tone','echo','delay'].includes(id))$('preset').value='';
   manual();
  });
 function getEvents(song){
  let data=cache.get(song);
  if(!data||data.duration!==song.duration){
   data={duration:song.duration,events:toneEvents(song,models)};
   cache.set(song,data);
  }
  return data.events;
 }
 function follow(song,time){
  const timeline=getEvents(song);
  if(timeline!==current){current=timeline;last=-2}
  const index=indexAt(timeline,time);
  if(!box.checked||index===last)return timeline;
  last=index;
  if(index<0){status.textContent='No song presets available';return timeline}
  const {tone,key,id,amp:displayName}=timeline[index];
  const gear=tone?.GearList,amp=gear?.Amp;
  const lower=x=>String(x||'').toLowerCase();
  if(id<0){status.textContent=(displayName||key||'Tone')+' unavailable · keeping '+$('amp').selectedOptions?.[0]?.textContent;return timeline}
  const knobs=new Map(Object.entries(amp.KnobValues||{}).map(([k,v])=>[lower(k),Number(v)]));
  const settings=models[id].knobs.map(([,d,min,max,,k])=>{
   const x=knobs.get(lower(k));return Number.isFinite(x)?Math.max(min,Math.min(max,x)):d;
  });
  $('drive').value=0;$('tone').value=55;$('echo').value=0;$('delay').value=280;
  $('preset').value='clean';
  $('amp').value=String(id);$('savedTone').value='';
  select(settings,tone,timeline[index]);
  status.textContent=timeline[index].name+' · following song';
  return timeline;
 }
 return {follow,timeline:getEvents,manual};
}
