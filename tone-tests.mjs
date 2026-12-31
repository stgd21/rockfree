import assert from 'node:assert/strict';
import {toneEvents} from './src/tone-events.js';
import {songFollower} from './src/follow.js';
import {makeDevice,makeRig,models,compileRig} from './src/rig.js';
import {indexSongs,stamp} from './src/library-index.js';
import {combineTapes,snapshot} from './src/library-store.js';
import {applyOverrides,decodeOverrides,matchingEvents,openToneFile,partId,sidecarName} from './src/tone-overrides.js';
import {monitorRoute} from './src/monitor-route.js';

const song={
 name:'Combo',duration:150,source:{
  attributes:{SongKey:'Test',PersistentID:'lead',SongAsset:'part-1',Tone_Base:'clear',Tone_A:'Clean',Tone_B:'DRIVE',
   Tones:[{Key:'clear',Name:'Clean',GearList:{Amp:{Key:'Amp_AT20'}}},
    {Key:'drive',Name:'Drive',Volume:-19,GearList:{
     Amp:{Key:'Amp_GB100'},PrePedal1:{Key:'Pedal_CustomDrive'},
     Rack1:{Key:'Rack_StudioDelay',KnobValues:{TimeL:246,TimeR:325}}
    }}]},
  sng:{tone:[{time:76.4,id:1},{time:30.125,id:1},{time:42,id:0},{time:90,id:0}]}
 }};
const other=structuredClone(song);other.source.attributes.PersistentID='rhythm';
const parts=[song,other],lead=partId(song,parts),rhythm=partId(other,parts);
assert.notEqual(lead,rhythm);
assert.equal(lead,partId(song,[other,song]));
const events=toneEvents(song,models),base=structuredClone(events);
assert.deepEqual(events.map(e=>e.time),[0,30.125,42,76.4,90]);
assert.equal(matchingEvents(events,events[0]).length,3,'name and key resolve to the same original tone');
const matches=matchingEvents(events,events[1]);
assert.deepEqual(matches,[events[1],events[3]]);

const file={name:'example_p.psarc',lastModified:15,size:210};
const name=sidecarName(file);
assert.equal(name,'example_p.psarc.rockfree.json');
function cacheStore(){
 const files=new Map();
 return {read:k=>files.get(k),put:(k,v)=>files.set(k,v)};
}
function folder(){
 let text=null,asks=0,writes=0,mode='granted';
 const sibling={name,kind:'file',
  getFile:async()=>new File([text],name),queryPermission:async()=>mode,requestPermission:async()=>mode,
  createWritable:async()=>{
   let value;
   return {write:async s=>value=s,close:async()=>{writes++;text=value}};
  }};
 const psarc={kind:'file',name:file.name,getFile:async()=>file,isSameEntry:async other=>other===psarc};
 const directory={name:'songs',kind:'directory',
  async *values(){yield psarc;if(text!=null)yield sibling},
  requestPermission:async options=>{asks++;assert.equal(options.mode,'readwrite');return mode},
  getFileHandle:async (n,{create=false}={})=>{
   if(n===file.name){assert(!create);return psarc}
   if(n===file.name+'.fretlab.json')throw new DOMException('No file','NotFoundError');
   assert.equal(n,name);
   if(text===null&&!create)throw new DOMException('No file','NotFoundError');
   if(text==null)text='';
   return sibling;
  }};
 return {directory,psarc,sibling,get text(){return text},set text(v){text=v},get writes(){return writes},get asks(){return asks},set mode(v){mode=v}};
}
const disk=folder(),cache=cacheStore();
const archive='fixture-a',entry={directory:disk.directory,file};
const open=(e=entry,c=cache,host={})=>openToneFile(e,archive,{cache:c,host});
const raw=makeRig(events[1].tone);
const input={rig:structuredClone(raw),fx:['12','61','17','260']};
input.rig.gear.Amp=makeDevice('Amp_AT20',{Gain:71});
input.rig.gear.PrePedal1.bypass=true;
input.rig.volume=-10.7;
let config=await open();
assert.equal(disk.asks,0,'browsing does not ask for write access');
await config.save(lead,[events[1]],input);
assert.equal(disk.writes,1);
assert.deepEqual(events,base,'original tone and events stay unchanged');
const only=applyOverrides(config.records,lead,events);
assert(only[1].preset&&!only[3].preset);
assert.equal(only[1].amp,'AT-20');
assert.deepEqual(only[1].preset.fx,input.fx);
assert.deepEqual(compileRig(only[1].preset.rig),compileRig(input.rig));
assert(!applyOverrides(config.records,rhythm,events).some(e=>e.preset));
assert.throws(()=>decodeOverrides(disk.text,'different-archive'));
assert.throws(()=>decodeOverrides(disk.text.replace('71','{}'),archive));
assert(!disk.text.includes('example_p.psarc'));
assert.equal((await open(entry,cacheStore())).records.size,1,'disk alone restores tone changes');
// Prefer a Rockfree sidecar when present. Otherwise carry forward any
// Fretlab overrides into the next save, leaving the old file untouched.
const migration=folder(),oldText=disk.text.replace('rockfree-song-tones','fretlab-song-tones');
const directory=migration.directory,getFile=directory.getFileHandle;
directory.getFileHandle=async(n,options)=>{
 if(n!==file.name+'.fretlab.json')return getFile(n,options);
 assert.ok(!options?.create);
 return {getFile:async()=>({size:oldText.length,text:async()=>oldText})};
};
const openMigrated=()=>open({directory,file},cacheStore());
const legacy=await openMigrated();
assert.equal(legacy.records.size,1);
await legacy.save(rhythm,[events[0]],input);
assert.equal(migration.writes,1);
assert.equal(JSON.parse(migration.text).format,'rockfree-song-tones');
assert.equal((await openMigrated()).records.size,2);
await config.save(rhythm,[events[1]],{...input,rig:raw});
await config.save(lead,matches,input);
assert.equal(config.records.size,3);
assert.equal(applyOverrides(config.records,lead,events).filter(e=>e.preset).length,2);
await config.save(lead,[events[3]],null);
assert.equal(config.records.size,2);
assert(!applyOverrides(config.records,lead,events)[3].preset);
assert.equal(applyOverrides(config.records,rhythm,events)[1].preset.rig.volume,raw.volume);

const controls=new Map();
const $=id=>{if(!controls.has(id))controls.set(id,{checked:true,value:''});return controls.get(id)};
const heard=[];
const follower=songFollower($,models,(_,tone,event)=>heard.push(event.preset?.rig.volume??tone.Volume??'clean'));
const timeline=applyOverrides(config.records,lead,events);
for(const t of [0,30.124,30.125,41.999,42,77,31])follower.follow(song,t,timeline);
assert.deepEqual(heard,['clean',-10.7,'clean',-19,-10.7]);
follower.bypass(true);follower.follow(song,0,timeline);assert.equal(heard.length,5);
follower.bypass(false);follower.follow(song,0,timeline);assert.equal(heard.at(-1),'clean');
const silent={...input,rig:{gear:{},name:'Amp off',volume:-22}};
await config.save(lead,[events[0]],silent);
assert.equal(applyOverrides(config.records,lead,events)[0].amp,'No amp');

const count=disk.writes;
disk.mode='denied';
const localOnly=await config.save(lead,[events[1]],null);
assert(!localOnly.written);assert.equal(disk.writes,count);
assert(!(await open()).records.has(JSON.stringify([lead,'drive',30.125])));
disk.mode='granted';
config=await open();
assert(!applyOverrides(config.records,lead,events)[1].preset,'local reset wins over older disk data');
await config.save(lead,[events[3]],input);
assert(!config.localOnly);
assert(!applyOverrides(decodeOverrides(disk.text,archive),lead,events)[1].preset);
assert.equal((await open({file})).records.size,config.records.size);
const unrelated=await openToneFile({file},'fixture-b',{cache,host:{}});
assert.equal(unrelated.records.size,0);
const bad=folder();
bad.text='{"not":"a tone file"}';
const blocked=await open({file,directory:bad.directory},cacheStore());
assert(blocked.warning);
assert(!(await blocked.save(lead,matches,input)).written);
assert.equal(bad.writes,0,'unrecognized files are never overwritten');
const denied=await open({file},{read(){},put(){throw Error('quota')}});
await assert.rejects(()=>denied.save(lead,matches,input),/Could not save/);
assert.equal(denied.records.size,0);
const choice=folder();
const standalone={file,fileHandle:choice.psarc};
const soloCache=cacheStore();
const pick=await open(standalone,soloCache,{showDirectoryPicker:async opt=>{
 assert.equal(opt.startIn,choice.psarc);return choice.directory;
}});
assert((await pick.save(lead,matches,input)).written);
assert.equal(choice.writes,1);
const reopened=await open(standalone,soloCache);
assert((await reopened.save(lead,[events[1]],null)).written,'reuse a verified file grant');
const copy=folder();
const duplicate=await open({file,fileHandle:copy.psarc},soloCache,{showDirectoryPicker:async()=>copy.directory});
assert((await duplicate.save(lead,matches,input)).written);
assert.equal(copy.writes,1,'a duplicate PSARC saves in its own folder');
assert.equal(choice.writes,2,'a different copy cannot write to the remembered location');
const unlinked=await open({file},soloCache);
assert(!(await unlinked.save(lead,matches,null)).written,'plain file inputs cannot reuse a write grant');
assert.equal(copy.writes,1);
const wrong=await open(standalone,cacheStore(),{showDirectoryPicker:async()=>disk.directory});
assert(!(await wrong.save(lead,matches,input)).written);
const cancel=await open(standalone,cacheStore(),{showDirectoryPicker:async()=>{throw new DOMException('cancel','AbortError')}});
await assert.rejects(()=>cancel.save(lead,matches,input),{name:'AbortError'});
assert.equal(cancel.records.size,0);
const root={async *values(){yield disk.directory}};
const row={title:'Test',artist:'Artist',tuning:'Standard',fileStamp:stamp(file,'songs/'+file.name)};
const {rows}=await indexSongs({rows:[row],kind:'directory',handle:root},null,()=>{});
assert.equal(rows[0].directory,disk.directory,'use the actual nested parent');
assert.equal(rows[0].fileHandle,disk.psarc);
assert.equal(snapshot({rows}).rows[0].fileHandle,undefined);
assert.equal(snapshot({rows}).rows[0].directory,undefined);
const selected=combineTapes([{rows:[{...row,file}]},{rows}]);
assert.equal(selected[0].directory,disk.directory);
const pickedFile={...file,webkitRelativePath:'Music/songs/'+file.name};
const json=new File([disk.text],name);
Object.defineProperty(json,'webkitRelativePath',{value:'Music/songs/'+name});
const fallback=await indexSongs({rows:[row],kind:'directory'},[pickedFile,json],()=>{});
assert.equal(fallback.rows[0].configFile,json);
assert.equal((await open(fallback.rows[0],cacheStore())).records.size,config.records.size);

const links=new Map();
function node(){
 const gain={setTargetAtTime(value){this.value=value}};
 const n={gain,frequency:gain,delayTime:gain,Q:{},connect(target){links.get(n).add(target)},disconnect(){links.get(n).clear()}};
 links.set(n,new Set());return n;
}
const meter=node(),master=node();
let patches=0,disposals=0;
const route=monitorRoute({currentTime:1,sampleRate:48000,createBiquadFilter:node,createDelay:node,
 createGain:node,createWaveShaper:node},meter,master,
 {connect(ctx,input,output){input.connect(output)},apply(){patches++},disconnect(){disposals++}});
$('externalRig').checked=true;$('monitor').checked=true;$('output').value='44';
route.apply($);assert.deepEqual([...links.get(meter)],[master]);
assert.equal(master.gain.value,.44);assert.equal(patches,0);
$('externalRig').checked=false;route.apply($);
assert(!links.get(meter).has(master));assert.equal(patches,1);
$('externalRig').checked=true;route.apply($);
assert.equal(disposals,1);assert.deepEqual([...links.get(meter)],[master]);
for(const [n,edges] of links)if(n!==meter)assert.equal(edges.size,0,'all processed paths disconnected');
$('monitor').checked=false;route.apply($);assert.equal(master.gain.value,0);
route.disconnect();assert.equal(links.get(meter).size,0);
console.log('PASS isolated song overrides, matching changes, reset, round trips, folder grants, read-only saves and direct monitor routing.');
