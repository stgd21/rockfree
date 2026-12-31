import {bindLoopEdges,loopStamp,validLoop} from './loop-edges.js';
import {bindScrubber} from './scrub.js';
import {buildPhrases,indexAt} from './phrase-map.js';
import {phraseControls} from './phrase-controls.js';
const limit=(t,end)=>Math.max(0,Math.min(end,t));
const percent=x=>100*x+'%';
const label=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const title=s=>s.replaceAll('_',' ').replace(/\b\w/g,c=>c.toUpperCase());
const toneLabel=e=>e.name+(e.amp?' · '+e.amp:'');
function sectionAt(song,t){
 const sections=song.sections||[],section=sections[indexAt(sections,t)];
 return title(section?.name||'Intro');
}
function element(tag,css,parent){
 const node=document.createElement(tag);
 node.className=css; parent.append(node);
 return node;
}

export function mountPhraseStrip($,actions){
 const viewport=$('highwayView');
 const hud=element('div','song-hud',viewport);
 const timing=element('div','phrase-timing',hud);
 const clock=element('span','phrase-clock',timing);
 const range=element('span','phrase-range',timing);
 range.hidden=true;
 range.innerHTML='<span class="sr-only">Loop </span><svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 10V8a3 3 0 0 1 3-3h12m-3-3 3 3-3 3m4 2v2a3 3 0 0 1-3 3H3m3 3-3-3 3-3"/></svg>';
 const bounds=element('span','loop-bounds',range);
 const rail=element('div','phrase-rail',hud);
 const track=element('div','phrase-track',rail);
 track.id='phraseTrack';
 track.setAttribute('role','slider');
 track.tabIndex=0;
 track.setAttribute('aria-label','Song phrases and position');
 track.setAttribute('aria-valuemin','0');
 track.setAttribute('aria-describedby','phraseHelp');
 const help=element('span','sr-only',hud);
 help.id='phraseHelp';
 help.textContent='Drag the upper edge of a purple bar to adjust notes. On the edge, Up and Down change note count, Left and Right select a phrase. Drag the body to scrub. Arrow keys on the timeline seek one second. Page Up and Page Down move between phrases. Double-click or press L to loop. Drag the blue handles to resize.';
 let bars=element('div','phrase-bars',track);
 const loop=element('div','phrase-loop',track);
 let markers=element('div','tone-marks',rail);
 const cursor=element('div','phrase-needle',track);
 const tip=element('div','phrase-tip',track);
 tip.hidden=true;
 for(const node of [bars,loop,cursor,tip])node.setAttribute('aria-hidden','true');
 const row=element('div','phrase-info',hud);
 const name=element('span','phrase-title',row);
 const repeat=element('button','loop-phrase',row);
 repeat.type='button';repeat.id='loopPhrase';
 repeat.title='Loop the phrase under the playhead';
 const density=actions.chart?phraseControls(rail,row,{...actions,blocked:()=>editing()},help,showTip,()=>hideTip()):null;
 actions.speedControls?.(row);
 const tone=element('div','tone-cue',row);
 tone.id='toneCue';tone.setAttribute('role','status');
 const amp=element('span','tone-amp',tone);
 const preset=element('span','tone-preset',tone);
 let song,phrases=[],events=[],duration=0,current=-1,active,time=-1,loopKey='',flash,highlight=-1;
 const hideTip=()=>{tip.hidden=true};
 const scrub=bindScrubber($,track,{...actions,ready:()=>actions.ready()&&!edges.active()&&!density?.active()},target,preview,hideTip);
 const edges=bindLoopEdges($,rail,actions,{active:()=>scrub.active()||density?.active()},updateLoop,showTip,hideTip);
 const editing=()=>scrub.active()||edges.active()||!!density?.active();
 const prepared=new WeakMap();
 function prepare(song,events){
  const duration=song.duration,prior=prepared.get(song);
  if(prior?.duration===duration&&prior.events===events)return prior;
  const phrases=actions.chart?.(song).phrases??buildPhrases(song);
  const bars=document.createElement('div'),markers=document.createElement('div');
  bars.className='phrase-bars';markers.className='tone-marks';
  bars.setAttribute('aria-hidden','true');
  markers.setAttribute('role','group');
  markers.setAttribute('aria-label','Tone changes');
  for(const p of phrases){
   const node=element('i','phrase-segment',bars);
   p.node=node;node.style.left=percent(p.time/duration);
   node.style.width=percent((p.end-p.time)/duration);
   node.style.setProperty('--level',percent(p.height));
   if(!p.count)node.classList.add('silent');
  }
  for(const s of song.sections||[]){
   if(s.time<=0||s.time>=duration)continue;
   element('i','section-divider',bars).style.left=percent(s.time/duration);
  }
  for(const [i,e] of events.entries()){
   const marker=element('button','tone-mark',markers);
   marker.type='button';
   marker.setAttribute('aria-pressed','false');
   // Keep each timestamp clickable when two nearby changes share a
   // small screen. The diamond itself stays full-size.
   const gap=Math.min(e.time-(events[i-1]?.time??-Infinity),(events[i+1]?.time??Infinity)-e.time);
   if(Number.isFinite(gap))marker.style.maxWidth=percent(gap/duration);
   const description=[label(e.time),sectionAt(song,e.time),toneLabel(e),e.preset?'Edited':''].filter(Boolean).join(' · ');
   marker.setAttribute('aria-label','Select tone '+description);
   if(e.preset)marker.classList.add('custom');
   marker.onpointerenter=marker.onfocus=()=>showTip(e.time,description);
   marker.onpointerleave=marker.onblur=hideTip;
   marker.onclick=()=>{
    if(!actions.ready()||editing())return;
    hideTip();
    if(actions.playing?.())scrub.seek(e.time);
    else actions.selectTone?.(i);
   };
   marker.style.left=percent(e.time/duration);
  }
  const data={duration,events,phrases,bars,markers};
  prepared.set(song,data);
  return data;
 }
 function reset(next,timeline){
  // Strip the old active percentage even when we later reuse this track.
  if(phrases[current])phrases[current].node.style.removeProperty('--passed');
  markers.children[highlight]?.setAttribute('aria-pressed','false');
  time=-1;highlight=-1;flash?.cancel();tip.hidden=true;
  song=next;duration=song.duration;current=-1;active=null;loopKey='';
  const data=prepare(next,timeline);
  bars.replaceWith(data.bars);markers.replaceWith(data.markers);
  ({bars,markers,phrases,events}=data);
  if(density)density.mount(actions.chart(song));
  track.setAttribute('aria-valuemax',String(duration));
 }
 function showTone(t){
  const index=actions.selectedTone?.()??-1;
  const live=indexAt(events,t);
  const previewing=index>=0&&index!==live;
  const e=events[previewing?index:live];
  if(highlight!==index){
   markers.children[highlight]?.setAttribute('aria-pressed','false');
   markers.children[index]?.setAttribute('aria-pressed','true');
   highlight=index;
  }
  const manual=!$('followTone').checked;
  const direct=$('externalRig')?.checked;
  const selected=$('amp').selectedOptions[0]?.textContent;
  const unavailable=!direct&&!manual&&e?.id<0&&!e.preset;
  const text=direct?'External rig':manual||!e?selected:unavailable?(e.amp||'Amp')+' · unavailable':e.amp;
  const sub=direct?'Direct input':manual?'Manual tone':(previewing?'Preview · ':'')+(e?.name||'')+(e?.preset?' · Edited':'');
  if(amp.textContent===text&&preset.textContent===sub&&active===e)return;
  amp.textContent=text;preset.textContent=sub;
  tone.title=unavailable?'Keeping '+selected+' · requested '+toneLabel(e):
   manual&&e?'Song preset · '+toneLabel(e):[text,sub].filter(Boolean).join(' · ');
  flash?.cancel();
  if(active&&active!==e&&!direct&&!manual&&e&&e.id>=0&&!scrub.active()&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   flash=tone.animate([{color:'#fff',textShadow:'0 0 9px #ffce61',transform:'translateY(-3px)'},{color:'#ffd180',transform:'translateY(0)'}],{duration:950});
  }
  active=e;
 }
 function updateLoop(){
  const [a,b]=edges.range();
  const enabled=$('loop').checked&&validLoop(a,b,duration);
  const key=[a,b,enabled,current].join('/');
  if(key===loopKey)return;
  if(!enabled&&!loop.hidden)hideTip();
  loopKey=key;loop.hidden=!enabled;
  range.hidden=!enabled;
  if(enabled)bounds.textContent=loopStamp(a)+' – '+loopStamp(b);
  edges.draw(enabled,[a,b]);
  repeat.title=enabled?'Turn off looping':'Loop the phrase under the playhead';
  loop.style.left=percent(a/duration);
  loop.style.width=percent(Math.max(0,b-a)/duration);
  repeat.setAttribute('aria-pressed',String(enabled));
  repeat.textContent=enabled?'End loop':'Loop phrase';
  repeat.disabled=!enabled&&(!phrases[current]||phrases[current].end-phrases[current].time<=.25);
 }
 function draw(next,t,timeline){
  if(!(next.duration>0))return;
  if(song!==next||duration!==next.duration||timeline!==events)reset(next,timeline);
  const sample=limit(t,duration);
  if(sample===time){showTone(time);updateLoop();return}
  time=sample;
  const index=indexAt(phrases,time);
  if(index!==current){
   density?.follow(index);
   // Remove the previous inline percentage before CSS takes over for
   // past/future phrases. A jump can cross many segments in either direction.
   if(phrases[current])phrases[current].node.style.removeProperty('--passed');
   current=index;
   phrases.forEach((p,i)=>{
    p.node.classList.toggle('played',i<current);
    p.node.classList.toggle('now',i===current);
   });
  }
  const p=phrases[current];
  if(p)p.node.style.setProperty('--passed',percent(limit((time-p.time)/(p.end-p.time),1)));
  cursor.style.left=percent(time/duration);
  const section=sectionAt(song,time);
  if(name.textContent!==section)name.textContent=section;
  track.setAttribute('aria-valuenow',String(+time.toFixed(3)));
  const stamp=label(time)+' / '+label(duration);
  if(clock.textContent!==stamp)clock.textContent=stamp;
  const description=section+' '+label(time)+' of '+label(duration);
  if(track.getAttribute('aria-valuetext')!==description)track.setAttribute('aria-valuetext',description);
  showTone(time);updateLoop();
 }
 function target(e,snap){
  const rect=track.getBoundingClientRect(),ratio=limit((e.clientX-rect.left)/rect.width,1);
  let t=duration*ratio;
  if(snap&&e.clientY>=rect.bottom-10){
   const tolerance=duration*6/rect.width;
   const i=indexAt(events,t);
   const closest=events.slice(Math.max(0,i),i+2).sort((a,b)=>Math.abs(t-a.time)-Math.abs(t-b.time))[0];
   if(closest&&Math.abs(t-closest.time)<=tolerance)t=closest.time;
  }
  return t;
 }
 function preview(t){
  const item=events[indexAt(events,t)];
  showTip(t,[label(t),sectionAt(song,t),item&&toneLabel(item)].filter(Boolean).join(' · '));
 }
 function showTip(t,text){
  tip.textContent=text;
  tip.hidden=false;
  tip.style.left=percent(t/duration);
  tip.style.transform='translateX(-'+percent(t/duration)+')';
 }
 function toggleLoop(t,force=false){
  if(!actions.ready()||editing())return;
  if($('loop').checked&&!force){$('loop').checked=false;actions.loopChanged?.();updateLoop();return}
  const p=phrases[indexAt(phrases,t)];
  if(!p||p.end-p.time<=.25)return;
  $('loopA').value=p.time;$('loopB').value=p.end;
  $('loop').checked=true;actions.seek(p.time);updateLoop();
 }
 repeat.onclick=()=>toggleLoop(actions.clock());
 track.ondblclick=e=>toggleLoop(target(e,false),true);
 track.onkeydown=e=>{
  if(!song||!actions.ready()||editing())return;
  const step=e.shiftKey?5:1,position=actions.clock();
  const keys={Home:0,End:duration,ArrowLeft:position-step,ArrowRight:position+step,ArrowUp:position+step,ArrowDown:position-step,
   PageUp:phrases[current-1]?.time??0,PageDown:phrases[current+1]?.time??duration};
  if(e.key.toLowerCase()==='l'){e.preventDefault();toggleLoop(time)}
  if(Object.hasOwn(keys,e.key)){
   e.preventDefault();
   scrub.seek(limit(keys[e.key],duration));
  }
 };
 return {prepare,draw,closeControls(){density?.close()},cancel(){density?.cancel();edges.cancel();scrub.cancel()},scrubbing:editing};
}
