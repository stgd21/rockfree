import {loadSong} from './psarc.js';
import {songKey,alignDurations,prepareView} from './arrangements.js';

self.onmessage=({data})=>{
 try{
  const song=loadSong(new Uint8Array(data.bytes||data),{requireBacking:true,key:data.key});
  alignDurations(song.arrangements);
  const key=data.key||songKey(song.arrangements[0]);
  // A compatibility archive can contain hundreds of unrelated songs.
  // Prepare all parts for this backing track, leaving other titles lazy.
  const views=song.arrangements.map(a=>songKey(a)===key?prepareView(a):null);
  const transfer=views.filter(Boolean).map(view=>view.plan.buffer);
  for(const bytes of [song.wem,song.previewWem,song.cover])if(bytes)transfer.push(bytes.buffer);
  self.postMessage({song,views},transfer);
 }catch(e){self.postMessage({error:e.message})}
};
