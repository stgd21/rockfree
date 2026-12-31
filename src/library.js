import {combineTapes,findSource,libraryStore,permission,snapshot,tapeKey} from './library-store.js';
import {indexSongs,stamp} from './library-index.js';

const id=()=>globalThis.crypto.randomUUID();
const folder='directory';
const titleFor=count=>count+(count===1?' song':' songs');
const countSongs=rows=>new Set(rows.map(r=>JSON.stringify([r.artist,r.title]).toLowerCase())).size;

export function library($,display,{openFile,store=libraryStore(),manage}={}){
 const info=$('libraryInfo'),pick=$('pickFolder'),restore=$('restoreFolder'),input=$('folderFiles');
 const single=$('single'),songFile=$('songFile');
 const sources=new Map();
 let busy=true,storageOK=true;

 function controls(){
  const list=[...sources.values()];
  const offline=list.find(s=>!s.ready);
  restore.hidden=!offline&&!list.some(s=>s.handle);
  restore.textContent=offline?'Reconnect':'Rescan';
  restore.title=offline?'Reconnect '+offline.name:'Refresh all saved songs';
  single.disabled=pick.disabled=restore.disabled=busy;
  manage?.(list,{busy,storageOK,reconnect,forget});
 }

 function render(message){
  const rows=combineTapes(sources.values());
  const offline=[...sources.values()].filter(s=>!s.ready);
  const count=countSongs(rows);
  const source=sources.size===1?[...sources.values()][0]:null;
  let text=message||(count?(source?.name?source.name+' · ':'')+titleFor(count):
   sources.size?'No songs with backing audio found. Choose a different PSARC folder.':'Choose your PSARC folder to fill the rack.');
  if(!message&&offline.length)text=(count?titleFor(count)+' · ':'')+'Reconnect '+offline[0].name+(offline.length>1?' + '+(offline.length-1)+' more':'');
  const skipped=[...sources.values()].reduce((sum,s)=>sum+(s.skipped||0),0);
  if(skipped)text+=' · '+skipped+' unreadable';
  if(!storageOK&&sources.size)text+=' · Storage unavailable. Changes last until reload.';
  info.textContent=text;
  display(rows);
  controls();
 }

 async function save(source){
  // If this browser cannot serialize handles, keep just the labels and
  // allow reselecting through the regular browser file/folder inputs.
  const data=snapshot(source);
  try{await store.put(data)}
  catch{
   if(data.handle){
    try{await store.put({...data,handle:undefined});source.labelsOnly=true;return}catch{}
   }
   storageOK=false;
  }
 }
 async function install(source,rows){
  source.rows=rows.map(row=>({...row,sourceId:source.id}));
  source.ready=true;
  sources.set(source.id,source);
  await save(source);
 }

 async function scan(source,files,force=false){
  const {rows,skipped}=await indexSongs(source,files,(i,n)=>info.textContent=source.name+' · Reading '+i+' / '+n,force);
  if(skipped&&!rows.length)throw Error('No readable files');
  source.skipped=skipped;
  await install(source,rows);
 }
 async function identify(kind,name,handle){
  const prior=await findSource(sources.values(),kind,name,handle);
  return {id:prior?.id||id(),kind,name,handle,rows:prior?.rows};
 }
 async function exclusive(work){
  if(busy)return;
  busy=true;controls();
  let message;
  try{await work()}
  catch(e){
   if(e.name!=='AbortError')message='Could not read this location. Choose it again.';
  }finally{busy=false;render(message)}
 }

 function pickDirectory(){
  if(!window.showDirectoryPicker)return input.click();
  return exclusive(async()=>{
   let handle;
   try{handle=await window.showDirectoryPicker({mode:'read'})}
   catch(e){if(e.name!=='AbortError')input.click();return}
   await scan(await identify(folder,handle.name,handle));
  });
 }

 async function pickFile(){
  if(busy)return;
  if(!window.showOpenFilePicker)return songFile.click();
  let handle;
  try{
   [handle]=await window.showOpenFilePicker({multiple:false,types:[{description:'PSARC song',accept:{'application/octet-stream':['.psarc']}}]});
  }catch(e){if(e.name!=='AbortError')songFile.click();return}
  try{await openFile(await handle.getFile(),handle)}
  catch{info.textContent='Could not read this file. Open it again.'}
 }
 async function rememberFile(entry,handle){
  const source=await identify('file',entry.file.name,handle);
  await install(source,[{...entry,fileStamp:stamp(entry.file)}]);
  render();
 }
 async function refresh(source,ask,force=false){
  if(await permission(source.handle,ask)){
   try{return await scan(source,null,force)}catch{}
  }
  source.ready=false;
  source.rows=snapshot(source).rows.map(row=>({...row,sourceId:source.id}));
 }
 async function reconnect(source){
  if(busy)return;
  if(!source.handle)return source.kind===folder?pickDirectory():pickFile();
  await exclusive(()=>refresh(source,true,source.ready));
  if(!source.ready)info.textContent='Choose '+source.name+' again to restore access.';
 }
 async function resolveTape(row){
  if(row.file)return row;
  if(busy){info.textContent='Finishing the library scan. Try this tape again shortly.';return}
  const source=sources.get(row.sourceId);
  if(!source)return;
  await reconnect(source);
  if(source.ready)return source.rows.find(r=>tapeKey(r)===tapeKey(row));
 }
 async function forget(source){
  if(busy)return;
  try{await store.remove(source.id)}
  catch{storageOK=false}
  sources.delete(source.id);
  render(storageOK?undefined:'Could not update browser storage. This link may return after reload.');
 }

 input.onchange=()=>{
  const files=Array.from(input.files);input.value='';
  if(!files.length)return;
  const name=files[0].webkitRelativePath?.split('/')[0]||'Local folder';
  return exclusive(async()=>scan(await identify(folder,name),files));
 };
 songFile.onchange=()=>{
  const file=songFile.files[0];songFile.value='';
  if(file)return openFile(file);
 };
 pick.onclick=pickDirectory;
 single.onclick=pickFile;
 $('load').onclick=pickFile;
 restore.onclick=()=>{
  const offline=[...sources.values()].find(s=>!s.ready);
  if(offline)return reconnect(offline);
  return exclusive(async()=>{for(const source of sources.values())if(source.handle)await refresh(source,false,true)});
 };

 controls();
 const ready=(async()=>{
  let list;
  try{list=await store.all()}catch{storageOK=false;list=[]}
  busy=false;
  if(!list.length){controls();return}
  for(const record of list){
   if(sources.has(record.id))continue;
   const source={...record,ready:false};
   source.rows=record.rows.map(r=>({...r,sourceId:source.id}));
   sources.set(source.id,source);
  }
  render();
  await exclusive(async()=>{
   for(const source of sources.values()){
    if(!source.ready&&source.handle)await refresh(source,false);
   }
  });
 })();
 return {rememberFile,resolveTape,ready};
}
