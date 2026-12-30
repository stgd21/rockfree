import {siteRoot} from './site-root.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {backingPath} from './src/backing.js';
import {library} from './src/library.js';
import {bindScrubber} from './src/scrub.js';

// The first archive entry is the member listing. Only real audio counts.
const archive=members=>({names:Object.keys(members),entries:[{length:100000},...Object.values(members).map(length=>({length}))]});
assert.equal(backingPath(archive({'part.sng':6000,'song.bnk':100,'data.json':15})),null);
assert.equal(backingPath(archive({'audio/track.wem':0})),null);
assert.equal(backingPath(archive({'part.sng':200000,'preview.wem':12,'audio/song.WEM':600})),'audio/song.WEM');

const elements=new Map();
const $=id=>{
 if(!elements.has(id))elements.set(id,{});
 return elements.get(id);
};
const events={};
globalThis.window={addEventListener:(name,handler)=>{events[name]=handler}};
globalThis.Worker=class {
 postMessage(file){this.onmessage({data:file.rows})}
 terminate(){}
};
const row={title:'Test',artist:'Test artist',tuning:'E standard'};
const file=(name,rows)=>({name,rows,webkitRelativePath:'DLC/'+name,size:1});
const win=file('a_p.psarc',[row,{...row,tuning:'Drop D'}]);
const mac=file('a_m.psarc',[row]);
const empty=file('no-audio.psarc',[]);
let loaded;
await library($,rows=>loaded=rows).ready;
async function scan(files){
 $('folderFiles').files=files;
 $('folderFiles').onchange();
 await new Promise(resolve=>setImmediate(resolve));
}
await scan([empty,mac,win]);
assert.deepEqual(loaded.map(r=>r.file),[win,win]);
assert.equal($('libraryInfo').textContent,'DLC · 1 song · Storage unavailable. Changes last until reload.');
await scan([empty]);
assert.deepEqual(loaded,[],'an empty scan clears prior tapes');
assert.match($('libraryInfo').textContent,/No songs with backing audio/);

// Seeking works without a second slider. Preview never starts another source.
assert.doesNotMatch(readFileSync(siteRoot+'/index.html','utf8'),/id="seek"|class="timeline"/);
const track={focus(){},setPointerCapture(){},hasPointerCapture(){return false}};
let time=15,playing=false,starts=0;
$('loopA').value=12;$('loopB').value=18;$('loop').checked=true;
const scrub=bindScrubber($,track,{
 clock:()=>time,duration:()=>60,playing:()=>playing,ready:()=>true,
 pause:()=>playing=false,preview:t=>time=t,seek:t=>time=t,
 start:()=>{starts++;playing=true}
},e=>e.clientX,()=>{},()=>{});
const at=clientX=>({clientX,pointerId:1,button:0,isPrimary:true,preventDefault(){}});
track.onpointerdown(at(15));track.onpointermove(at(35));
assert.equal(time,35);assert(scrub.active());
events.keydown({key:'Escape',preventDefault(){},stopImmediatePropagation(){}});
assert.equal(time,15);assert(!scrub.active());assert($('loop').checked);
track.onpointerdown(at(15));track.onpointerup(at(32));
assert.equal(time,32);assert(!$('loop').checked);assert.equal(starts,0);
playing=true;track.onpointerdown(at(9));track.onpointermove(at(30));
assert.equal(starts,0);track.onpointerup(at(25));
assert.equal(starts,1);assert.equal(time,25);
track.onpointerdown(at(45));track.onpointerup(at(60));
assert(!playing);assert.equal(starts,1,'do not wrap a seek to the end');
assert(!elements.has('seek'));
console.log('PASS backing audio selection, empty rescans, tuning duplicates and purple strip scrubbing.');
