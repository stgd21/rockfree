import assert from 'node:assert/strict';
import {library} from './src/library.js';
import {tapeKey,snapshot,combineTapes,findSource} from './src/library-store.js';
import {exportPreferences,importPreferences,rememberAudio,readTones} from './src/preferences.js';
import {makeDevice} from './src/rig.js';

const tape={key:'test',artist:'Local artist',title:'First track',album:'Sample',asset:'a',duration:75,tuning:'E standard'};
const file={name:'piece_p.psarc',size:14,lastModified:123,rows:[tape]};
const extra={...tape,key:'extra',title:'Second track'};
const file2={...file,name:'other.psarc',rows:[extra]};
let mode='granted',prompts=0,scans=0;
const handle=(kind,name,extra={})=>({kind,name,
 queryPermission:async opts=>{assert.deepEqual(opts,{mode:'read'});return mode},
 requestPermission:async opts=>{assert.deepEqual(opts,{mode:'read'});prompts++;return mode},
 async isSameEntry(other){return this===other},...extra});
const single=handle('file',file.name,{getFile:async()=>file});
const folder=handle('directory','Practice',{async *values(){
 yield handle('file','missing.psarc',{async getFile(){throw Error('File is in use')}});
 yield handle('directory','Inside',{async *values(){yield handle('file',file2.name,{getFile:async()=>file2})}});
}});
const local=()=>{const data=new Map();return {
 all:async()=>[...data.values()],put:async record=>data.set(record.id,record),remove:async id=>data.delete(id),data
}};
const copy=local(),other=local();
globalThis.window={showOpenFilePicker:async()=>[single],showDirectoryPicker:async({mode})=>{assert.equal(mode,'read');return folder}};
globalThis.Worker=class{
 postMessage(file){scans++;this.onmessage({data:file.rows})}
 terminate(){}
};
async function visit(store){
 const fields={},$=id=>fields[id]??={};
 let rows=[],sources=[],actions;
 const api=library($,tapes=>rows=tapes,{store,
  openFile:async(file,handle)=>api.rememberFile({...tape,file,cover:new Uint8Array(10)},handle),
  manage:(list,fn)=>{sources=list;actions=fn}
 });
 await api.ready;
 return {$,api,get rows(){return rows},get sources(){return sources},get actions(){return actions}};
}
let v=await visit(copy);
await v.$('pickFolder').onclick();
await v.$('single').onclick();
assert.equal(v.rows.length,2);
assert.equal(copy.data.size,2);
assert.match(v.$('libraryInfo').textContent,/1 unreadable/);
assert.equal(v.$('restoreFolder').textContent,'Rescan');
for(const s of copy.data.values()){
 assert(s.handle);
 assert(!('file' in s.rows[0]));
 assert(!('cover' in s.rows[0]));
}
assert.equal((await visit(other)).rows.length,0);
const firstScans=scans;
v=await visit(copy);
assert.equal(v.rows.filter(r=>r.file).length,2);
assert.equal(scans,firstScans,'reopening unchanged songs only reads file metadata');
assert(v.rows.every(r=>r.needsCover));
file2.lastModified++;
v=await visit(copy);
assert.equal(scans,firstScans+1,'the changed archive was indexed again');
await v.$('restoreFolder').onclick();
assert.equal(scans,firstScans+3,'explicit rescan reads all connected archives');
assert.equal(prompts,0);
mode='prompt';
const priorScans=scans;
v=await visit(copy);
assert.equal(prompts,0,'restore must never request disk access without a click');
assert.equal(scans,priorScans);
assert.equal(v.rows.length,2);
assert(v.rows.every(s=>!s.file));
assert.equal(v.$('restoreFolder').textContent,'Reconnect');
mode='denied';
assert.equal(await v.api.resolveTape(v.rows[0]),undefined);
assert.equal(prompts,1);
assert.equal(copy.data.size,2);
mode='granted';
const picked=await v.api.resolveTape(v.rows.find(s=>s.key==='test'));
assert.equal(picked.file,file);
await v.$('restoreFolder').onclick();
assert(v.rows.every(s=>s.file));
await v.$('pickFolder').onclick();
assert.equal(copy.data.size,2,'same folder is refreshed, not duplicated');
const anotherFolder=handle('directory','Practice');
assert.equal(await findSource(v.sources,'directory','Practice',anotherFolder),undefined);
await v.actions.forget(v.sources.find(s=>s.kind==='directory'));
assert.equal((await visit(copy)).rows.length,1,'forgetting a folder leaves opened files intact');
assert.equal((await visit(other)).rows.length,0);

const lost=local();
const invalid=handle('file','removed.psarc',{async getFile(){throw Error('File moved')}});
lost.data.set('a',{kind:'file',id:'a',handle:invalid,name:invalid.name,rows:[extra]});
v=await visit(lost);
assert.equal(v.rows[0].key,'extra');
assert(!v.rows[0].file);
assert.equal(v.$('restoreFolder').textContent,'Reconnect');
assert.equal(lost.data.get('a').handle,invalid);

const fallback=local();
const put=fallback.put;
fallback.put=async value=>{if(value.handle)throw Error('Cannot clone handle');await put(value)};
v=await visit(fallback);await v.$('single').onclick();
assert(v.rows[0].file);
assert.equal([...fallback.data.values()][0].handle,undefined);
v=await visit(fallback);
assert.equal(v.rows[0].title,tape.title);
assert(!v.rows[0].file);
delete window.showOpenFilePicker;
let asked=0;v.$('songFile').click=()=>asked++;
await v.$('restoreFolder').onclick();
assert.equal(asked,1);
v.$('songFile').files=[file];await v.$('songFile').onchange();
assert.equal(v.rows.length,1);assert.equal(v.rows[0].file,file);
assert.equal(fallback.data.size,1);

assert.equal(tapeKey(tape),tapeKey({...tape,title:'FIRST TRACK'}));
assert.equal(combineTapes([{rows:[tape]},{rows:[{...tape,file}]}])[0].file,file);
assert.equal(combineTapes([{rows:[tape,{...tape,tuning:'Drop D'}]}]).length,2);
assert(!JSON.stringify(snapshot({rows:[{...tape,file,cover:'audio data',buffer:'secret'}]})).includes('secret'));

function settings(){
 const data=new Map();
 return {setItem:(k,v)=>data.set(k,String(v)),getItem:k=>data.get(k)??null,removeItem:k=>data.delete(k),data};
}
const mine=settings(),yours=settings();
mine.setItem('fretlab-input','private-device');
mine.setItem('fretlab-audio-output','41');
mine.setItem('fretlab-preferred-arrangement','Bass');
mine.setItem('fretlab-tape-order','artist');
const rig={gear:{Amp:makeDevice('Amp_AT20')},volume:-12};
mine.setItem('fretlab-tones-v1',JSON.stringify([{name:'Saved',fx:['0','55','0','280'],rig}]));
const backup=exportPreferences(mine);
assert.equal(backup.format,'rockfree-settings');
const previous=settings();
assert.equal(importPreferences({...backup,format:'fretlab-settings'},previous),1);
assert.equal(exportPreferences(previous).settings['preferred-arrangement'],'Bass');
assert.equal(readTones(previous)[0].rig.gear.Amp.key,'Amp_AT20');
assert.doesNotMatch(JSON.stringify(backup),/private-device|audio-output|psarc/i);
assert.equal(exportPreferences(yours).settings['preferred-arrangement'],'Lead');
assert.equal(importPreferences(backup,yours),1);
assert.equal(readTones(yours)[0].rig.gear.Amp.key,'Amp_AT20');
assert.equal(exportPreferences(yours).settings['preferred-arrangement'],'Bass');
assert.equal(importPreferences(backup,yours),0);
assert.equal(readTones(yours).length,1);
assert.equal(yours.getItem('fretlab-input'),null);
const before=[...yours.data];
assert.throws(()=>importPreferences({...backup,tones:[{name:'Bad',fx:['0'],rig}]},yours));
assert.deepEqual(before,[...yours.data]);
const limited=settings();
const save=limited.setItem;
limited.setItem=(key,value)=>{if(key==='fretlab-tones-v1')throw Error('Full');save(key,value)};
assert.throws(()=>importPreferences(backup,limited));
assert.equal(limited.data.size,0);
const controls=()=>Object.fromEntries(['output','monitor','channel','backingVolume','offset','externalRig'].map(key=>[key,
 {value:key==='backingVolume'?'0.6':'100',min:0,max:key==='backingVolume'?1:100,checked:key==='monitor',addEventListener(k,fn){this[k]=fn}}]));
let audio=controls();
rememberAudio(id=>audio[id],{localStorage:mine});
assert.equal(audio.output.value,'41');
audio.channel.value='1';audio.channel.change();
audio.monitor.checked=false;audio.monitor.change();
audio.backingVolume.value='0.35';audio.backingVolume.change();
audio.externalRig.checked=true;audio.externalRig.change();
audio=controls();rememberAudio(id=>audio[id],{localStorage:mine});
assert.equal(audio.channel.value,'1');assert.equal(audio.monitor.checked,false);
assert.equal(audio.output.value,'41');assert.equal(audio.backingVolume.value,'0.35');assert(audio.externalRig.checked);
audio=controls();rememberAudio(id=>audio[id],{localStorage:yours});
assert.equal(audio.output.value,'100');assert.equal(audio.monitor.checked,true);
assert.equal(audio.backingVolume.value,'0.6');assert(!audio.externalRig.checked);
console.log('PASS multiple local libraries, reconnect, fallback, forget, private preferences, safe settings transfer and audio recall.');
