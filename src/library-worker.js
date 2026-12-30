import {arrangementTuning} from './arrangements.js';
import {Archive} from './psarc.js';
import {backingPath} from './backing.js';
import {coverFile} from './cover.js';
const decode=new TextDecoder();
self.onmessage=async({data:file})=>{
 try{
  let bytes;
  try{bytes=await file.arrayBuffer()}catch{return self.postMessage({unreadable:true})}
  const arc=new Archive(new Uint8Array(bytes));
  if(!backingPath(arc))return self.postMessage([]);
  const songs=new Map(),covers=new Map();
  for(const path of arc.names){
   if(!path.endsWith('.json'))continue;
   try{
    const doc=JSON.parse(decode.decode(arc.file(path)));
    for(const {Attributes:a} of Object.values(doc.Entries||{})){
     if(!a?.SongName||!a.ArrangementName||/vocals|showlights/i.test(a.ArrangementName))continue;
     const key=String(a.SongKey||[a.ArtistName,a.SongName].join('\n')).toLowerCase().trim();
     const tuning=arrangementTuning({source:{attributes:a}});
     const id=key+'|'+tuning;
     if(!covers.has(key))covers.set(key,coverFile(arc,a));
     if(!songs.has(id))songs.set(id,{key,tuning,asset:a.SongAsset,title:a.SongName,artist:a.ArtistName||'',
      album:a.AlbumName,cover:covers.get(key),duration:a.SongLength});
    }
   }catch{}
  }
  self.postMessage([...songs.values()]);
 }catch{self.postMessage([])}
};
