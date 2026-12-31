import {storageKey} from './assets.js';

// Keep version 1 and its original object store. Older installs have a single
// FileSystemDirectoryHandle at "music". It is upgraded on the next scan.
export function libraryStore(factory){
 function transaction(write,operation){
  return new Promise((resolve,reject)=>{
   const request=(factory||globalThis.indexedDB).open(storageKey('library'),1);
   request.onupgradeneeded=()=>request.result.createObjectStore('folders');
   request.onerror=()=>reject(request.error);
   request.onblocked=()=>reject(Error('Library storage is busy.'));
   request.onsuccess=()=>{
    const db=request.result;
    try{
     const tx=db.transaction('folders',write?'readwrite':'readonly');
     const result=operation(tx.objectStore('folders'));
     tx.oncomplete=()=>resolve(result.result);
     tx.onabort=()=>reject(tx.error);
    }catch(e){reject(e)}
    finally{db.close()}
   };
  });
 }
 return {
  async all(){
   const list=await transaction(false,s=>s.getAll());
   return list.flatMap(value=>{
    if(value?.kind==='directory'&&!value.id&&value.name){
     return [{id:'music',kind:'directory',name:value.name,handle:value,rows:[]}];
    }
    return value?.id&&Array.isArray(value.rows)?[value]:[];
   });
  },
  put:record=>transaction(true,s=>s.put(record,record.id)),
  remove:id=>transaction(true,s=>s.delete(id))
 };
}

export const tapeKey=s=>JSON.stringify([s.artist||'',s.title,s.tuning]).toLowerCase();

// Only store song labels, file metadata and links. File objects, audio, covers,
// decoded charts and machine-specific absolute paths stay out of IndexedDB.
export function snapshot(source){
 const {id,kind,name,handle,rows}=source;
 return {id,kind,name,handle,rows:rows.map(({key,title,artist,album,tuning,asset,duration,fileStamp})=>
  ({key,title,artist,album,tuning,asset,duration,fileStamp}))};
}

export function combineTapes(sources){
 const songs=new Map();
 for(const source of sources){
  for(const row of source.rows){
   const id=tapeKey(row),previous=songs.get(id);
   if(!previous||(!previous.file&&row.file)||
     (row.file&&previous.file&&row.file.name===previous.file.name&&row.file.size===previous.file.size&&
      !previous.directory&&!previous.configFile&&(row.directory||row.configFile)))songs.set(id,row);
  }
 }
 return [...songs.values()];
}

export async function findSource(sources,kind,name,handle){
 for(const existing of sources){
  if(existing.kind!==kind||existing.name!==name)continue;
  if(!existing.handle||!handle)return existing;
  try{if(await handle.isSameEntry(existing.handle))return existing}catch{}
 }
}

export async function permission(handle,ask=false){
 if(!handle)return false;
 const mode={mode:'read'};
 try{
  if(ask)return (await handle.requestPermission(mode))==='granted';
  return (await handle.queryPermission(mode))==='granted';
 }catch{return false}
}
