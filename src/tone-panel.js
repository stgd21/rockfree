import {indexAt} from './phrase-map.js';
import {applyOverrides,matchingEvents,partId} from './tone-overrides.js';

const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
export function sectionName(song,event){
 const sections=song.sections||[];
 const name=sections[indexAt(sections,event.time)]?.name||'Intro';
 return name.replaceAll('_',' ').replace(/\b\w/g,c=>c.toUpperCase());
}

export function tonePanel($,base,choose){
 const host=$('songTones'),list=$('toneList'),edit=$('editSongTone'),status=$('toneStatus');
 const download=$('exportToneFile');
 const parts=new WeakMap();
 let file,songs=[],current,selected=-1,playing=-1,visible=false,direct=false;
 const eventsFor=song=>parts.get(song)?.events||base(song);
 function reload(){
  for(const song of songs){
   const part=partId(song,songs);
   parts.set(song,{part,events:applyOverrides(file.records,part,base(song))});
  }
 }
 function attach(items,source){
  file=source;songs=items;reload();
 }
 function render(song,events){
  const fragment=document.createDocumentFragment();
  const hasEvents=!!events.length;
  host.classList.toggle('no-tones',!hasEvents);
  $('toneCount').textContent=hasEvents?events.length+' '+(events.length===1?'section':'sections'):'Manual';
  $('followTone').disabled=!hasEvents||direct;
  if(!hasEvents){
   const empty=document.createElement('div');
   empty.className='tones-empty';
   empty.innerHTML='<span aria-hidden="true">◇</span><strong></strong><p></p>';
   empty.querySelector('strong').textContent=song.source?'No song presets':'Warm-up';
   empty.querySelector('p').textContent=song.source?'Use a manual tone for this arrangement.':'Choose a tape to see its tone changes here.';
   fragment.append(empty);
  }
  for(const [i,event] of events.entries()){
   const row=document.createElement('button');
   row.type='button';row.className='tone-row';
   row.innerHTML='<i aria-hidden="true"></i><time></time><span><strong></strong><small></small></span>';
   const section=sectionName(song,event);
   row.querySelector('time').textContent=clock(event.time);
   row.querySelector('strong').textContent=event.name;
   row.querySelector('small').textContent=[section,event.amp].filter(Boolean).join(' · ');
   row.title=[clock(event.time)+' – '+clock(events[i+1]?.time??song.duration),section,event.name,event.amp].filter(Boolean).join(' · ');
   if(event.preset){
    row.classList.add('custom');
    const tag=document.createElement('b');tag.textContent='Edited';row.append(tag);
   }
   row.onclick=()=>choose(i);
   row.onkeydown=e=>{
    const next={ArrowDown:i+1,ArrowUp:i-1,Home:0,End:events.length-1}[e.key];
    if(next==null)return;
    e.preventDefault();
    list.children[next]?.focus();
   };
   fragment.append(row);
  }
  list.replaceChildren(fragment);
  list.scrollTop=0;
  download.hidden=!parts.has(song)||(!file?.records.size&&!file?.localOnly);
  download.title='Download '+(file?.name||'tone overrides');
 }
 function reveal(explicit=false){
  const row=list.children[selected];
  if(!row||!visible)return;
  if(explicit&&matchMedia('(max-width:740px)').matches)host.scrollIntoView({block:'nearest'});
  const top=row.getBoundingClientRect().top-list.getBoundingClientRect().top;
  if(top<0||top+row.offsetHeight>list.clientHeight)list.scrollTop+=top-(list.clientHeight-row.offsetHeight)/2;
 }
 function update(song,events,index,active,external){
  const changed=current!==events||direct!==external;
  const shown=!$('deck').hidden;
  if(!changed&&selected===index&&playing===active&&visible===shown)return;
  const moved=selected!==index||changed||(!visible&&shown);
  direct=external;visible=shown;
  if(changed){current=events;render(song,events)}
  selected=index;playing=active;
  if(events.length){
   for(const [i,row] of Array.from(list.children).entries()){
    row.setAttribute('aria-pressed',String(i===selected));
    if(i===playing)row.setAttribute('aria-current','time');
    else row.removeAttribute('aria-current');
   }
   if(moved)reveal();
  }
  host.classList.toggle('external',external);
  edit.textContent=external?'External rig enabled':index<0?'Edit manual tone':'Edit tone';
  edit.disabled=external;
  if(external)status.textContent='Direct input · effects off';
  else if(!events.length||index<0)status.textContent='Manual tone';
  else if(changed&&file?.warning)status.textContent=file.warning;
  else if(changed&&file?.localOnly&&file.message)status.textContent=file.message;
  else if(index!==playing)status.textContent='Preview · '+clock(events[index].time)+' · position unchanged';
  else if(events[index]?.preset)status.textContent=file?.localOnly?'Saved in this browser':'Saved override';
  else if(events[index]?.id>=0)status.textContent='Following song';
 }
 function context(song,event){
  const data=parts.get(song);
  if(!data||!event)return;
  const matches=matchingEvents(data.events,event);
  const index=data.events.indexOf(event);
  const range=clock(event.time)+' – '+clock(data.events[index+1]?.time??song.duration);
  return {
   event,matches,range,section:sectionName(song,event),
   part:$('arrangement').selectedOptions[0]?.textContent||song.name,
   hint:file.hint,
   async save(all,preset){
    const result=await file.save(data.part,all?matches:[event],preset);
    reload();
    return result;
   }
  };
 }
 download.onclick=()=>{
  const url=URL.createObjectURL(new Blob([file.json()],{type:'application/json'}));
  const a=document.createElement('a');
  a.href=url;a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
 };
 return {attach,update,context,eventsFor,reveal};
}
