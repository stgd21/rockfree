import assert from 'node:assert/strict';
import {songMedia} from './src/backing.js';
import {coverFile,decodeCover} from './src/cover.js';
import {createAudition,previewRegion} from './src/deck-audio.js';
import {actualValue,dialValue} from './src/amp-dials.js';
import {ampDevices} from './src/rig.js';

function archive(files){
 const names=Object.keys(files);
 return {names,entries:[{},...Object.values(files)],file:path=>files[path]};
}
function bank(id){
 const bytes=new Uint8Array(28),view=new DataView(bytes.buffer);
 view.setUint32(0,0x424b4844);
 view.setUint32(8,0x44494458);
 view.setUint32(12,12,true);
 view.setUint32(16,id,true);
 return bytes;
}
// Preview can be larger than the backing. Bank IDs take precedence over sizes.
const files={'audio/main.bnk':bank(512),'audio/menu.bnk':bank(724),
 'audio/512.wem':new Uint8Array(8),'audio/724.wem':new Uint8Array(30)};
assert.deepEqual(songMedia(archive(files),{SongBank:'MAIN.bnk',PreviewBankPath:'folder/menu.bnk'}),
 {backing:'audio/512.wem',preview:'audio/724.wem'});
assert.deepEqual(songMedia(archive({'x_preview.bnk':bank(724),'724.wem':new Uint8Array(8)})),
 {backing:null,preview:'724.wem'});
assert.deepEqual(songMedia(archive({'x_preview.bnk':bank(724).slice(0,15),'song.wem':new Uint8Array(32)})),
 {backing:'song.wem',preview:null});

// Synthetic four-pixel BC1 block with red, green and both interpolated colors.
const square=new Uint8Array(136),v=new DataView(square.buffer);
v.setUint32(0,0x44445320);v.setUint32(84,0x44585431);
v.setUint32(16,4,true);v.setUint32(12,4,true);
v.setUint16(128,0xf800,true);v.setUint16(130,0x7e0,true);square[132]=0xe4;
const art=archive({'gfx/album_art/x_64.dds':new Uint8Array(2),'gfx/album_art/y_512.dds':new Uint8Array(1),'gfx/album_art/x_256.dds':square});
assert.equal(coverFile(art,{AlbumArt:'urn:art:x'}),square);
assert.deepEqual([...decodeCover(square).pixels.slice(0,16)],[255,0,0,255,0,255,0,255,170,85,0,255,85,170,0,255]);
assert.equal(decodeCover(square.slice(0,-1)),undefined);
v.setUint32(16,0xffffffff,true);
assert.equal(decodeCover(square),undefined);

const clip={duration:28},track={duration:145},song={duration:145,sections:[{name:'Chorus',time:41}]};
assert.equal(previewRegion(null,null,song),null);
assert.deepEqual(previewRegion(clip,track,song),{buffer:clip,start:0,length:28,embedded:true});
assert.deepEqual(previewRegion(null,track,song),{buffer:track,start:41,length:24,embedded:false});
const short=previewRegion(null,{duration:10},{notes:[{time:9}]});
assert(short.start>=0&&short.start+short.length<=10);

const sources=[],reports=[];
const ctx={currentTime:10,
 createBufferSource(){
  const node={connect(){},disconnect(){},start(...args){this.args=args},stop(t){this.stopTime=t}};
  sources.push(node);return node;
 },
 createGain(){return {gain:{cancelAndHoldAtTime(){},setValueAtTime(){},linearRampToValueAtTime(){}},connect(){},disconnect(){}}}
};
const player=createAudition(()=>ctx,()=>({}),on=>reports.push(on));
player.set(clip,track,song);player.play();player.play();
assert.equal(sources.length,1);assert.deepEqual(sources[0].args,[10,0,28]);
ctx.currentTime+=3;assert.equal(player.remaining(),25);
player.toggle();assert(sources[0].stopTime>ctx.currentTime);
player.play();sources[0].onended();
assert.equal(reports.at(-1),true,'an older preview ending must leave the next clip playing');
sources[1].onended();assert.equal(player.remaining(),0);assert.equal(reports.at(-1),false);
player.set(null,track,song);player.play();
assert.deepEqual(sources[2].args,[13,41,24]);player.stop();
const undo=player.early(clip);
assert.deepEqual(sources[3].args,[13,0,28]);
player.toggle();
assert.equal(player.remaining(),0);
undo();
player.play();
assert.deepEqual(sources[4].args,[13,41,24],'recover prior preview on a failed load');
player.stop();

for(const amp of ampDevices)for(const knob of amp.controls){
 assert.equal(dialValue(knob,knob.min),0);assert.equal(dialValue(knob,knob.max),10);
 assert.equal(actualValue(knob,-2),knob.min);assert.equal(actualValue(knob,12),knob.max);
 for(const dial of [0,1,2,5,7,9,10]){
  const roundtrip=dialValue(knob,actualValue(knob,dial));
  assert(Math.abs(roundtrip-dial)<=knob.step*5/(knob.max-knob.min)+.00001);
 }
}
console.log('PASS cassette media, album art, independent previews and 0–10 amp scales.');

