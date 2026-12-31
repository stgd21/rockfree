import assert from 'node:assert/strict';
import {activeLoop,bindLoopEdges,loopStamp,loopTime} from './src/loop-edges.js';
import {mountPhraseStrip} from './src/phrase-strip.js';
import {countIn} from './src/count-in.js';
import {tailPoint} from './src/techniques.js';
import {drawTail} from './src/notes-art.js';

const listeners={};
globalThis.window={addEventListener:(name,f)=>listeners[name]=f};
function node(){
 return {children:[],style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){},toggle(){}},
  replaceWith(){},getAttribute(k){return this[k]},
  append(child){this.children.push(child)},setAttribute(k,v){this[k]=v},
  focus(){},setPointerCapture(id){this.pointer=id},hasPointerCapture(id){return this.pointer===id},
  releasePointerCapture(){this.pointer=null;this.onlostpointercapture({pointerId:1})},
  getBoundingClientRect:()=>({width:1000})};
}
globalThis.document={createElement:node};
const fields={loopA:{value:4},loopB:{value:12},loop:{checked:true}};
const interval=activeLoop(id=>fields[id],17);
assert.equal(activeLoop(id=>fields[id],10),null,'ignore out-of-song settings');
assert.equal(loopTime(2,interval),4);
assert.equal(loopTime(5.25,interval),5.25);
assert.equal(loopTime(12,interval),4,'wrap exactly on the end boundary');
assert.equal(loopTime(36.5,interval),4.5,'keep the remainder across missed frames');
assert.equal(loopTime(36.5,null),36.5);
assert(Math.abs(loopTime(5+100*.251+.005,{a:5,b:5.251})-5.005)<1e-10);
const rail=node();
let time=6,seeks=0,tip='',scrubbing=false;
const edges=bindLoopEdges(id=>fields[id],rail,{
 clock:()=>time,duration:()=>100,ready:()=>true,seek:t=>{time=t;seeks++}
},{active:()=>scrubbing},()=>edges.draw(true,edges.range()),(t,s)=>tip=s,()=>tip='');
const [left,right]=rail.children;
const at=clientX=>({pointerId:1,clientX,isPrimary:true,button:0,preventDefault(){}});
const key=key=>({key,preventDefault(){},stopImmediatePropagation(){}});
edges.draw(true,edges.range());
assert.equal(left.style.left,'4%');
right.onpointerdown(at(125));right.onpointermove(at(185));
assert.match(tip,/0:04.00.*0:18.00.*14.00 s/);
assert.equal(fields.loopB.value,12,'drag does not move playback boundaries until release');
right.onpointerup(at(185));
assert.deepEqual(edges.range(),[4,18]);assert.equal(seeks,0);
left.onpointerdown(at(36));left.onpointerup(at(86));
assert.equal(time,9);assert.equal(seeks,1);assert.equal(tip,'');
left.onpointerdown(at(90));left.onpointermove(at(380));
assert.deepEqual(edges.range(),[18-.251,18]);
assert.equal(right.style.left,'18%','the end stays pinned while dragging the start against it');
listeners.keydown(key('Escape'));assert.deepEqual(edges.range(),[9,18]);
right.onpointerdown(at(180));right.onpointermove(at(1));listeners.blur();
assert.deepEqual(edges.range(),[9,18]);
right.onpointerdown(at(180));right.onpointerup(at(2));
assert.deepEqual(edges.range(),[9,9+.251]);
assert.equal(left.style.left,'9%','the start stays pinned after dragging the end against it');
left.onkeydown(key('End'));right.onkeydown(key('Home'));
assert.deepEqual(edges.range(),[9,9+.251],'repeated input at minimum width never moves the other handle');
left.onkeydown(key('Home'));right.onkeydown(key('End'));
assert.deepEqual(edges.range(),[0,100]);
left.onkeydown(key('ArrowRight'));right.onkeydown({...key('ArrowLeft'),shiftKey:true});
assert.deepEqual(edges.range(),[.1,99]);
scrubbing=true;left.onpointerdown(at(10));assert(!edges.active());
edges.draw(false,edges.range());assert(left.hidden&&right.hidden);

// The range follows uncommitted handle motion even when the clock is paused.
assert.equal(loopStamp(59.999),'1:00.00');
const screen=node(),song={duration:100,notes:[],phrases:[{time:0,end:63.875},{time:63.875,end:100}]};
const controls={...fields,highwayView:screen,followTone:{checked:true},amp:{selectedOptions:[]}};
const strip=mountPhraseStrip(id=>controls[id],{ready:()=>true,clock:()=>time,seek:t=>time=t,duration:()=>song.duration});
const events=[],update=()=>strip.draw(song,time,events);
controls.loop.checked=false;
time=60;update();
const hud=screen.children[0],timing=hud.children.find(n=>n.className==='phrase-timing');
const [clock,range]=timing.children,readRange=()=>range.children.at(-1).textContent;
const row=hud.children.find(n=>n.className==='phrase-info');
const toggle=row.children.find(n=>n.className==='loop-phrase');
assert.equal(clock.textContent,'1:00 / 1:40');
assert(range.hidden);
assert(!row.children.some(n=>n.className==='song-tempo'));
toggle.onclick();update();
assert(!range.hidden);
assert.equal(readRange(),'0:00.00 – 1:03.88');
const grip=hud.children.find(n=>n.className==='phrase-rail').children.find(n=>n.className==='loop-edge loop-start');
grip.onpointerdown(at(0));grip.onpointermove(at(35));update();
assert.equal(readRange(),'0:03.50 – 1:03.88');
assert.equal(+controls.loopA.value,0);
listeners.keydown(key('Escape'));
assert.equal(readRange(),'0:00.00 – 1:03.88');
controls.loopB.value=73.5;update();
assert.equal(readRange(),'0:00.00 – 1:13.50');
toggle.onclick();assert(range.hidden);
time=99.8;update();assert.equal(clock.textContent,'1:39 / 1:40');

let now=100,plays=0;
const view=node(),count=countIn(view,()=>plays++,()=>now);
const ring=view.children[0],digit=ring.children[0];
count.begin();
for(const [ms,value] of [[0,'3'],[999,'3'],[1000,'2'],[2000,'1'],[2999,'1']]){
 now=100+ms;count.tick();assert.equal(digit.textContent,value);assert.equal(plays,0);
}
now=3100;count.tick();count.tick();assert.equal(plays,1);assert(ring.hidden);
count.begin();now+=1000;count.cancel();now+=5000;count.tick();assert.equal(plays,1);
assert(!count.active());
const n={string:4,time:1,bend:2,sustain:1,fret:7,bends:[{time:1,step:0},{time:1.01,step:2},{time:1.02,step:0}]};
assert(tailPoint(n,.01).y>2);assert.equal(tailPoint(n,.02).y,0);
assert(tailPoint({...n,string:0},.01).y< -2);
const heights=[];
const ctx={save(){},restore(){},beginPath(){},moveTo(){},lineTo(x,y){heights.push(y)},
 closePath(){},stroke(){},fill(){},createLinearGradient(){return {addColorStop(){}}}};
drawTail(ctx,{project:(x,y)=>({x,y}),time:1,horizon:3,gap:1,speed:1},{n,tech:{},color:'#00ffff',alpha:1});
assert(Math.max(...heights)>3,'fast bend apex between regular samples is drawn');
console.log('PASS song clock, live loop times, custom handles, scrub isolation, cancellation, three-second resume and fast bends.');
