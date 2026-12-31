import {loadSong} from './psarc.js';
import {songKey,alignDurations,prepareView} from './arrangements.js';

self.onmessage=async({data})=>{
 try{
  // Identify the archive by its contents. A moved file can reuse its
  // settings, but an unrelated file with the same name cannot.
  const digest=crypto.subtle.digest('SHA-256',data.bytes||data);
  const song=loadSong(new Uint8Array(data.bytes||data),{requireBacking:true,key:data.key});
  alignDurations(song.arrangements);
  const key=data.key||songKey(song.arrangements[0]);
  // A compatibility archive can contain hundreds of unrelated songs.
  // Prepare all parts for this backing track, leaving other titles lazy.
  const views=song.arrangements.map(a=>songKey(a)===key?prepareView(a):null);
  const transfer=views.filter(Boolean).map(view=>view.plan.buffer);
  for(const bytes of [song.wem,song.previewWem,song.cover])if(bytes)transfer.push(bytes.buffer);
  const archive=Array.from(new Uint8Array(await digest),b=>b.toString(16).padStart(2,'0')).join('');
  self.postMessage({song,views,archive},transfer);
 }catch(e){self.postMessage({error:e.message})}
};
