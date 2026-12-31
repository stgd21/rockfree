import {assetURL} from './assets.js';

const isSong=name=>/\.psarc$/i.test(name);
async function collect(dir,files,skipped,prefix=''){
 for await(const entry of dir.values()){
  try{
   const path=prefix+entry.name;
   if(entry.kind==='directory')await collect(entry,files,skipped,path+'/');
   else if(isSong(entry.name))files.push({file:await entry.getFile(),path,directory:dir,fileHandle:entry});
  }catch{skipped()}
 }
}

// A fresh File is always obtained. Only skip parsing unchanged metadata.
// Manual Rescan can refresh replacements with identical size and timestamp.
export function stamp(file,path=file.name){
 if(!Number.isFinite(file.lastModified))return;
 return JSON.stringify([1,path,file.size,file.lastModified]);
}
export async function indexSongs(source,selection,progress,force=false){
 const files=Array.from(selection||[],file=>({file,path:file.webkitRelativePath?.split('/').slice(1).join('/')||file.name}));
 let skipped=0;
 if(!selection){
  if(source.kind==='directory')await collect(source.handle,files,()=>skipped++);
  else files.push({file:await source.handle.getFile(),fileHandle:source.handle,path:source.name});
 }
 const configs=new Map(files.filter(({file})=>/\.psarc\.(?:rockfree|fretlab)\.json$/i.test(file.name)).map(({file,path})=>[path,file]));
 const queue=files.filter(({file})=>isSong(file.name)&&file.size<=160*1024*1024);
 queue.sort((a,b)=>Number(/_m\.psarc$/i.test(a.file.name))-Number(/_m\.psarc$/i.test(b.file.name)));
 const cache=new Map(),songs=[];
 if(!force)for(const row of source.rows||[]){
  if(!row.fileStamp)continue;
  if(!cache.has(row.fileStamp))cache.set(row.fileStamp,[]);
  cache.get(row.fileStamp).push(row);
 }
 let worker;
 try{
  let i=0;
  for(const {file,path,directory,fileHandle} of queue){
   progress(++i,queue.length);
   const fileStamp=stamp(file,path);
   // These capabilities belong to this scan only. Never serialize a whole
   // file or duplicate parent directory handles in the tape index.
   const location={file,directory,fileHandle,configFile:configs.get(path+'.rockfree.json')||configs.get(path+'.fretlab.json')};
   if(cache.has(fileStamp)){
    for(const row of cache.get(fileStamp))songs.push({...row,...location,needsCover:!row.cover});
    continue;
   }
   worker??=new Worker(assetURL('library-worker.js'));
   const rows=await new Promise((resolve,reject)=>{
    const timeout=setTimeout(()=>reject(Error('The library worker timed out.')),60000);
    worker.onmessage=e=>{clearTimeout(timeout);resolve(e.data)};
    worker.onmessageerror=worker.onerror=e=>{clearTimeout(timeout);reject(e)};
    try{worker.postMessage(file)}catch(e){clearTimeout(timeout);reject(e)}
   });
   if(rows?.unreadable){skipped++;continue}
   for(const row of rows)songs.push({...row,...location,fileStamp});
  }
 }finally{worker?.terminate()}
 return {rows:songs,skipped};
}
