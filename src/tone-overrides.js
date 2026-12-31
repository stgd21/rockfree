import {songKey} from './arrangements.js';
import {restoreRig,gearFor,slots} from './rig.js';
import {storageKey} from './assets.js';

const format='rockfree-song-tones';
const maxSize=8*1024*1024;
const lower=s=>String(s??'').trim().toLowerCase();
const object=x=>x&&typeof x==='object'&&!Array.isArray(x);
const eventId=e=>JSON.stringify([e.part,e.tone,e.time]);
export const toneKey=e=>lower(e.tone?.Key||e.key||e.tone?.Name);
export const sidecarName=file=>file.name+'.rockfree.json';
export const defaultFx=['0','55','0','280'];

export function partId(song,arrangements){
 const identity=a=>{
  const attr=a.source?.attributes||{};
  return JSON.stringify([songKey(a),lower(attr.PersistentID),lower(attr.SongAsset),lower(a.name)]);
 };
 const key=identity(song);
 const ordinal=arrangements.filter(a=>identity(a)===key).indexOf(song);
 return key+'#'+Math.max(0,ordinal);
}
const location=(part,event)=>({part,tone:toneKey(event),time:event.time});
export function matchingEvents(events,event){
 return events.filter(other=>toneKey(other)===toneKey(event));
}
export function applyOverrides(records,part,events){
 return events.map(e=>{
  const preset=records.get(eventId(location(part,e)));
  if(!preset)return e;
  const amp=preset.rig.gear.Amp;
  return {...e,preset,amp:amp?(gearFor(amp.key)?.name||amp.key)+(amp.bypass?' · off':''):'No amp'};
 });
}

function validate(row){
 if(!object(row)||typeof row.part!=='string'||!row.part||typeof row.tone!=='string'||
    !Number.isFinite(row.time)||row.time<0||!Array.isArray(row.fx)||row.fx.length!==4||
    !row.fx.every((v,i)=>['string','number'].includes(typeof v)&&String(v).trim()!==''&&
      Number.isFinite(+v)&&+v>=(i===3?80:0)&&+v<=[100,100,60,700][i])||
    !object(row.rig?.gear)||!Number.isFinite(row.rig.volume)||row.rig.volume>0||row.rig.volume< -60)
  throw Error('Invalid preset');
 for(const [slot,device] of Object.entries(row.rig.gear)){
  if(!slots.includes(slot)||typeof device?.key!=='string'||!object(device.values)||
    !Object.values(device.values).every(v=>typeof v==='number'&&Number.isFinite(v)||typeof v==='string'))throw Error('Invalid device');
  const model=gearFor(device.key);
  if(model&&!(slot==='Cabinet'?model.kind==='Cabinet':model.category===(slot==='Amp'?'Amp':slot.startsWith('Rack')?'Rack':'Pedal')))
   throw Error('Invalid slot');
 }
 const name=String(row.rig.name||row.tone);
 return {part:row.part,tone:row.tone,time:row.time,rig:restoreRig({rig:row.rig,name}),fx:row.fx.map(String)};
}
export function decodeOverrides(text,archive){
 if(typeof text!=='string'||text.length>maxSize)throw Error('Invalid size');
 const data=JSON.parse(text);
 if(![format,'fretlab-song-tones'].includes(data?.format)||data.version!==1||data.archive!==archive||!Array.isArray(data.overrides))
  throw Error('Unrecognized tone file');
 const rows=new Map();
 for(const item of data.overrides){
  const row=validate(item),id=eventId(row);
  if(rows.has(id))throw Error('Duplicate tone change');
  rows.set(id,row);
 }
 return rows;
}
function encode(records,archive){
 const text=JSON.stringify({format,version:1,archive,overrides:[...records.values()]},null,2)+'\n';
 if(new Blob([text]).size>maxSize)throw Error('Tone file too large.');
 return text;
}

// A per-archive backup keeps standalone and read-only imports usable. Only
// unsynced rows take precedence over a file that was edited on another PC.
export function toneCache(factory){
 function request(archive,value){
  return new Promise((resolve,reject)=>{
   const db=(factory||globalThis.indexedDB).open(storageKey('tone-overrides'),1);
   db.onupgradeneeded=()=>db.result.createObjectStore('files');
   db.onerror=db.onblocked=()=>reject(Error('Tone storage unavailable'));
   db.onsuccess=()=>{
    try{
     const tx=db.result.transaction('files',value?'readwrite':'readonly'),store=tx.objectStore('files');
     const op=value?store.put(value,archive):store.get(archive);
     tx.oncomplete=()=>resolve(op.result);
     tx.onabort=()=>reject(tx.error);
    }catch(e){reject(e)}
    finally{db.result.close()}
   };
  });
 }
 return {read:key=>request(key),put:request};
}

async function parse(file,archive){
 if(file.size>maxSize)throw Error('Tone file too large');
 return decodeOverrides(await file.text(),archive);
}
async function findFile(directory,name){
 try{return await directory.getFileHandle(name)}
 catch(e){if(e.name!=='NotFoundError')throw e}
}
async function permitted(handle,mode,ask){
 const method=ask?'requestPermission':'queryPermission';
 return !handle?.[method]||await handle[method]({mode})==='granted';
}

export async function openToneFile(entry,archive,{cache=toneCache(),host=globalThis}={}){
 const {directory,file,configFile,fileHandle}=entry,name=sidecarName(file);
 let handle,records=new Map(),pending=new Set(),message='',cached,warning='';
 try{
  cached=await cache.read(archive);
  if(cached){
   records=decodeOverrides(cached.text,archive);
   pending=new Set(cached.pending);
   // Two physical copies can have the same name and identical bytes. A
   // stored write target is valid only for the source it was paired with.
   if(!directory&&fileHandle&&cached.input&&cached.handle?.name===name){
    try{if(await fileHandle.isSameEntry(cached.input))handle=cached.handle}catch{}
   }
  }
 }catch{warning='Could not read the browser backup.'}
 function merge(disk){
  for(const id of pending){
   if(records.has(id))disk.set(id,records.get(id));
   else disk.delete(id);
  }
  return disk;
 }
 async function backup(text,dirty){
  const data={text,pending:[...dirty]};
  if(handle&&fileHandle){
   try{return await cache.put(archive,{...data,handle,input:fileHandle})}catch{}
  }
  return cache.put(archive,data);
 }
 try{
  if(directory)handle=await findFile(directory,name);
  const legacy=directory&&!handle?await findFile(directory,file.name+'.fretlab.json'):null;
  const readable=handle||legacy;
  const sidecar=configFile||(readable&&await permitted(readable,'read',false)?await readable.getFile():null);
  if(sidecar){
   records=merge(await parse(sidecar,archive));
   // Keep the last disk copy available if this archive is later opened by
   // itself, where the browser cannot enumerate adjacent files.
   const text=encode(records,archive);
   if(cached?.text!==text)try{await backup(text,pending)}catch{}
  }else if(directory&&!handle){
   // A deliberate removal of the adjacent file restores the original.
   records=merge(new Map());
  }
  if(pending.size)message='Using edits saved in this browser.';
 }catch{warning='Cannot read the tone file. Rockfree will leave it intact.'}

 async function target(){
  let dir=directory;
  if(dir){
   if(!await permitted(dir,'readwrite',true))return;
  }else if(handle){
   if(!await permitted(handle,'readwrite',true))return;
   try{await handle.getFile();return handle}
   catch(e){if(e.name!=='NotFoundError')throw e}
  }
  if(!dir){
   // A standalone file grant cannot enumerate siblings. Ask for the
   // parent only on Save, and verify it contains that exact PSARC.
   if(!fileHandle||!host.showDirectoryPicker||configFile)return;
   dir=await host.showDirectoryPicker({mode:'readwrite',startIn:fileHandle,id:'rockfree-tones'});
   const source=await dir.getFileHandle(file.name);
   if(!await fileHandle.isSameEntry(source))throw Error('Choose the folder containing this PSARC.');
  }
  return (await findFile(dir,name))||dir.getFileHandle(name,{create:true});
 }
 async function save(part,events,preset){
  let next=new Map(records),written=false,note='',dest;
  const dirty=new Set(pending);
  try{
   dest=await target();
   if(dest){
    if(dest.name!==name||!dest.name.toLowerCase().endsWith('.psarc.rockfree.json')||
       (fileHandle&&await dest.isSameEntry?.(fileHandle)))throw Error('Incorrect file');
    const existing=await dest.getFile();
    if(existing.size)next=merge(await parse(existing,archive));
   }
  }catch(error){
   if(error.name==='AbortError')throw error;
   note='The file was left unchanged.';
   dest=null;
  }
  for(const e of events){
   const point=location(part,e),id=eventId(point);
   if(preset)next.set(id,validate({...point,...preset}));
   else next.delete(id);
   dirty.add(id);
  }
  const text=encode(next,archive);
  if(dest){
   let writer;
   try{
    writer=await dest.createWritable();
    await writer.write(text);await writer.close();
    written=true;handle=dest;dirty.clear();
   }catch{
    try{await writer?.abort()}catch{}
    note='Could not write the tone file.';
   }
  }
  let backedUp=false;
  try{
   await backup(text,dirty);
   backedUp=true;
  }catch{}
  if(!written&&!backedUp)throw Error('Could not save. Allow folder access or browser storage and try again.');
  records=next;pending=dirty;
  if(written)warning='';
  message=written?'Saved beside the PSARC.':'Saved in this browser. '+note;
  return {written,message:message.trim()};
 }
 return {
  name,save,get records(){return records},get message(){return message.trim()},get warning(){return warning},
  get hint(){
   if(directory||handle)return name;
   if(fileHandle&&host.showDirectoryPicker)return 'On save, choose the folder containing '+file.name+'.';
   return 'Saved in this browser. Download a JSON copy from Song tones.';
  },
  get localOnly(){return pending.size>0},
  json:()=>encode(records,archive)
 };
}
