import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {siteRoot} from './site-root.mjs';
import {practiceChart,percentage,practiceView} from './src/difficulty.js';
import {assess} from './src/performance.js';
import {instrument,hzFor,inputTracker,hasPitch,matches} from './src/recognition.js';
import {masteryRecord} from './src/mastery.js';
import {speedPercent,atRate} from './src/practice-speed.js';
import {drawCapo,playFeedback} from './src/fret-feedback.js';

const note=(time,string=0,fret=0,extra={})=>({time,string,fret,...extra});
const strum=t=>[0,1,2].map(s=>note(t,s,s===0?0:2,{chord:'E5',chordId:1}));
const phrase=(time,end)=>({time,end});
const song={
 name:'Lead',duration:7,phrases:[phrase(.5,3),phrase(3,6)],
 notes:[...strum(1),...strum(1.5),note(2,2,4),note(2.7,3,5),
  note(3.1,3,7,{tech:{linked:true}}),note(4),note(5)],
 handShapes:[{time:1,end:1.3,chordId:1},{time:1.5,end:1.7,chordId:1}],
 source:{sng:{levels:[
  {difficulty:2,notes:[1,1.5,2,2.7,4,5].map(time=>({time}))},
  {difficulty:0,notes:[{time:1.5}]},
  {difficulty:1,notes:[{time:1.5},{time:2.7}]}
 ]}}
};
const copy=structuredClone(song);
const chart=practiceChart(song);
assert.deepEqual(chart.phrases.map(p=>p.count),[0,4,2,0]);
assert.equal(chart.view,song);
assert.equal(chart.edit(1,2),true);
assert.equal(percentage(chart.phrases[1]),50);
assert.deepEqual(chart.visible.map(g=>g.time),[1.5,2.7,4,5]);
assert.deepEqual(chart.view.notes.map(n=>n.originalIndex),[3,4,5,7,8,9,10]);
assert.ok(chart.view.notes.slice(0,3).every(n=>!n.chordRepeat));
assert.equal(chart.view.handShapes.length,1);
assert.equal(chart.view.handShapes[0].time,1.5);
const next=practiceChart(song,chart.phrases.map(p=>p.kept));
assert.deepEqual(next.visible.map(g=>g.time),[1.5,2.7,4,5]);
assert.equal(percentage(practiceChart(song).phrases[1]),100);
const base={focus:[],plan:[1,3,5]};
const view=practiceView(chart.view,base);
assert.equal(view.plan,base.plan);
assert.equal(view.cues.length,chart.view.notes.length);
chart.edit(1,1);
assert.deepEqual(chart.visible.map(g=>g.time),[1.5,4,5]);
assert.ok(!chart.view.notes.some(n=>n.time===3.1),'links follow a hidden parent');
chart.edit(1,-10);
assert.deepEqual(chart.view.notes.map(n=>n.time),[4,5]);
assert.equal(chart.edit(0,0),false);
assert.equal(chart.edit(1,NaN),false);
chart.edit(2,0);
assert.equal(chart.view.notes.length,0);
assert.equal(chart.edit(-1),true);
assert.equal(chart.view,song);
assert.deepEqual(song,copy);
for(const length of [17,1019]){
 const chart=practiceChart({duration:length,notes:Array.from({length},(_,i)=>note(i))});
 let prior=new Set();
 for(const count of [1,3,9,15]){
  chart.edit(0,count);
  const now=new Set(chart.visible.map(g=>g.time));
  assert.equal(now.size,count);assert.ok([...prior].every(t=>now.has(t)));prior=now;
 }
}

assert.deepEqual([0,5,8,100,194,199,206,NaN].map(speedPercent),[5,5,10,100,195,200,200,100]);
assert.equal(atRate(2,10,15,.05),2.25);
assert.equal(atRate(2.25,15,17,2),6.25);
assert.equal(instrument({name:'Bass',tuning:[-2]})(note(1)),26);
const guitar=instrument({name:'Lead',capo:2,tuning:[-1],source:{attributes:{CentOffset:-15}}});
assert.equal(guitar(note(0)),40.85);
assert.equal(guitar(note(0,0,5)),43.85);
assert.equal(instrument({capo:-1})(note(1)),40);
assert.equal(instrument({capo:5})(note(1,0,17,{tech:{harmonic:true}})),57);
assert.ok(matches({n:note(1,1,2,{tech:{fretMute:true}})}, {},{percussive:true},0,false));
assert.ok(!matches({n:note(1,1,2,{tech:{fretMute:true}})}, {},{percussive:false},0,false));

const values=new Map(),store={localStorage:{
 getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)
}};
const tone=(midi,attack=true)=>({hz:hzFor(midi),rms:.11,confidence:.995,attack});
const play=(s,t,midi,speed=1,now=t*1000)=>s.hear(tone(midi),t,speed,now);
const part=practiceChart({duration:4,notes:[note(1),note(1.4,0,2,{sustain:.6}),note(2.1,0,4),note(3,0,5),note(3.8,0,6,{tech:{ignore:true}})],phrases:[phrase(0,2),phrase(2,4)]});
const score=assess(part,'first',store);
assert.equal(score.record.total,4);
play(score,.7,40);
play(score,1,42);
assert.equal(score.stats().hits,0);
score.advance(1.31,1,1310);
assert.equal(score.stats().misses,1);
assert.equal(score.sample(1310).effects[0].n.fret,0);
assert.equal(score.sample(1310).effects[0].result,'miss');
play(score,1.45,42);
assert.ok(score.sample(1450).held.has(1));
assert.equal(score.sample(1450).effects.at(-1).result,'hit');
assert.equal(score.sample(1790).effects.length,0);
play(score,2.1,44,.5);
play(score,3,45,2);
score.advance(4,1,4000,true);
assert.deepEqual(score.stats(),{late:0,misses:1,hits:3,mastery:62.5,available:true});
score.flush();
assert.equal(JSON.parse([...values.values()][0]).percentage,62.5);
assert.equal(assess(part,'first',store).stats().mastery,62.5);
assert.equal(assess(part,'other',store).stats().mastery,0);
score.reset(1,1.4);
play(score,1,40);score.advance(1.4,1,1400,true);
assert.equal(score.stats().hits,1);
score.reset(1,1.4,{wrap:true});
score.hear(tone(40,false),1,1,1600);
assert.equal(score.stats().hits,0,'a held note across the wrap should not be replayed');
play(score,1.05,40,1,1650);
assert.equal(score.stats().mastery,62.5,'repeat of the same loop');
score.reset(0);
play(score,1,40);play(score,1.4,42);play(score,2.1,44);play(score,3,45);
assert.equal(score.stats().mastery,100);score.flush();
part.edit(0,0);
const sparse=assess(part,'sparse',store);
play(sparse,1,40);play(sparse,1.4,42);play(sparse,2.1,44);play(sparse,3,45);
sparse.advance(4,1,4000,true);sparse.flush();
assert.deepEqual(sparse.stats(),{late:0,misses:0,hits:2,mastery:50,available:true});
const single=assess(practiceChart({duration:2,notes:[note(1),note(1.06),note(1.12)]}),'repeat',store);
for(let i=0;i<14;i++)single.hear(tone(40,i===0),1+i*.016,1,1000+i*16);
single.advance(1.45,1,1450);single.flush();
assert.equal(single.stats().hits,1);assert.equal(single.stats().misses,2);
for(const rate of [.05,.5,1,2]){
 const s=assess(practiceChart({duration:2,notes:[note(1)]}),'speed'+rate,store);
 play(s,1+.1*rate,40,rate);
 assert.equal(s.stats().hits,1);
 assert.equal(s.stats().mastery,Math.min(100,rate*100));
 s.reset(0);s.advance(1+.14*rate,rate,1150);
 assert.equal(s.stats().misses,0);
 s.advance(1+.27*rate,rate,1270);
 assert.equal(s.stats().misses,0);
 s.advance(1+.31*rate,rate,1310);
 assert.equal(s.stats().misses,1);
 for(const [delay,result] of [[.155,'hit'],[.156,'late'],[.22,'late'],[.28,'late'],[.281,'miss']]){
  s.reset(0);
  const time=1+delay*rate;
  s.advance(time,rate,1000+delay*1000);
  assert.equal(s.stats().misses,0,'no premature miss while waiting for the pick');
  play(s,time,40,rate,1000+delay*1000);
  s.advance(1+.41*rate,rate,1410);
  assert.equal(s.stats().hits,result==='miss'?0:1);
  assert.equal(s.stats().late,result==='late'?1:0);
  assert.equal(s.stats().misses,result==='miss'?1:0);
  if(result!=='hit')assert.deepEqual(s.sample(1410).effects.map(e=>e.result),[result]);
 }
 s.flush();
}
const timed=assess(practiceChart({duration:3,notes:[note(1,0,3,{sustain:.6})]}),'timed',store);
const attack={attack:true,rms:.08,confidence:0,hz:0};
// A pick at +273 ms reaches the UI in one block. Its pitch takes several
// more blocks to arrive. The highway must not flash a miss in between.
timed.hear({...attack,onsetAge:.015},1.288,1,1288);
timed.advance(1.31,1,1310);
assert.equal(timed.sample(1310).effects.length,0);
timed.hear(tone(43,false),1.345,1,1345);
timed.advance(1.51,1,1510);
assert.deepEqual(timed.stats(),{hits:1,late:1,misses:0,mastery:100,available:true});
assert.ok(timed.sample(1510).held.has(0),'late picks retain the sustain guide');
timed.flush();
const offPitch=assess(practiceChart({duration:3,notes:[note(1)]}),'wrong',store);
play(offPitch,1.23,42);
offPitch.advance(1.45,1,1450);
assert.deepEqual(offPitch.stats(),{hits:0,late:0,misses:1,mastery:0,available:true});
const closeNotes=assess(practiceChart({duration:3,notes:[note(1),note(1.2)]}),'close',store);
play(closeNotes,1.19,40);
assert.deepEqual([...closeNotes.sample(1190).resolved],[1],'nearest matching attack wins over the grace window');
play(closeNotes,1.26,40);
assert.equal(closeNotes.stats().hits,1,'a second pick cannot fill in an older skipped note on the same string');
closeNotes.advance(1.31,1,1310);
assert.deepEqual(closeNotes.sample(1310).effects.map(e=>e.result),['hit'],'a previous timeout cannot cover a fresh hit');
assert.deepEqual(closeNotes.stats(),{hits:1,late:0,misses:1,mastery:50,available:true});
closeNotes.reset(1,1.2);
play(closeNotes,1.18,40);
closeNotes.advance(1.2,1,1200,true);
assert.equal(closeNotes.stats().late,1,'loop excludes the next attack at its right edge');
closeNotes.reset(1,1.2,{wrap:true});
assert.equal(closeNotes.stats().late,0);
closeNotes.hear(tone(40,false),1.03,1,1230);
assert.equal(closeNotes.stats().hits,0,'a ringing late pick cannot score twice across the loop');
closeNotes.flush();
const chord=assess(practiceChart({duration:2,notes:strum(1)}),'chord',store);
play(chord,1,40);chord.advance(1.31,1,1310);chord.flush();
assert.deepEqual(chord.stats(),{late:0,hits:1,misses:2,mastery:33.3,available:true});
const tracker=inputTracker();
let start=tracker.listen(tone(40),1);
assert.equal(tracker.listen(tone(52,false),1.056).sequence,start.sequence);
assert.equal(tracker.listen(tone(40,false),1.072).sequence,start.sequence);
tracker.listen(tone(42,false),1.22);
assert.notEqual(tracker.listen(tone(42,false),1.24).sequence,start.sequence);
const local=masteryRecord('local',[2],{get localStorage(){throw Error('blocked')}});
local.improve(0,1);local.flush();assert.equal(local.percent(),50);assert.equal(local.available,false);
const first=masteryRecord('tabs',[2,1],store),second=masteryRecord('tabs',[2,1],store);
first.improve(0,2);first.flush();second.improve(1,1);second.flush();
assert.equal(masteryRecord('tabs',[2,1],store).percent(),100);
assert.equal(masteryRecord('tabs',[4,1],store).percent(),0);

const source=readFileSync(siteRoot+'/pitch-worklet.js','utf8');
for(const sampleRate of [44100,48000,96000]){
 const reports=[];
 let Meter;
 const env={sampleRate,currentTime:0,Math,Float32Array,
  AudioWorkletProcessor:class{constructor(){this.port={postMessage:x=>reports.push(structuredClone(x))}}},
  registerProcessor:(key,p)=>{assert.equal(key,'guitar-meter');Meter=p}
 };
 vm.runInNewContext(source,env);
 for(const midi of [24,26,28,40,64,76,86]){
  const meter=new Meter();
  reports.length=0;
  for(let i=0;i<sampleRate*.28;i+=128){
   env.currentTime=i/sampleRate;
   const input=Float32Array.from({length:128},(_,j)=>i<sampleRate*.065?0:.13*Math.sin(2*Math.PI*hzFor(midi)*(i+j)/sampleRate));
   const out=new Float32Array(128);
   meter.process([[input]],[[out]]);
   assert.deepEqual(input,out);
  }
  assert.ok(reports.some(r=>r.attack));
  const strike=reports.find(r=>r.attack);
  const inputStart=Math.ceil(sampleRate*.065/128)*128/sampleRate;
  assert.ok(Math.abs(strike.time-strike.onsetAge-inputStart)<.001,'time the pick inside the input block');
  const frame=reports.at(-1);
  assert.ok(Math.abs(1200*Math.log2(frame.hz/hzFor(midi)))<10,'pitch '+midi+' at '+sampleRate+' measured '+frame.hz);
  assert.ok(frame.confidence>.95);
 }
}
const sound=mids=>{
 const samples=Float32Array.from({length:1024},(_,i)=>mids.reduce((x,m)=>x+.09*Math.sin(2*Math.PI*i*hzFor(m)/12000),0));
 return {samples,rate:12000,rms:Math.sqrt(samples.reduce((a,v)=>a+v*v,0)/samples.length)};
};
const mixed=sound([45,50,55]);
for(const m of [45,50,55])assert.ok(hasPitch(mixed,m));
assert.ok(!hasPitch(mixed,64));
const multi=assess(practiceChart({duration:3,notes:[note(1,1),note(1,2),note(1,3)]}),'poly',store);
multi.hear({...mixed,attack:true},1,1,1000);
multi.hear(mixed,1.1,1,1100);multi.advance(1.2,1,1200);multi.flush();
assert.equal(multi.stats().mastery,100);
for(const [after,late] of [[.115,0],[.247,3]]){
 multi.reset(0);
 const start=1+after;
 multi.hear({...mixed,attack:true},start,1,start*1000);
 multi.advance(start+.07,1,start*1000+70);
 multi.hear(mixed,start+.095,1,start*1000+95);
 multi.advance(1.5,1,1500);
 assert.deepEqual(multi.stats(),{hits:3,late,misses:0,mastery:100,available:true},'same timing for all strings of a strum');
}

const marks=[],calls=[];
const words=[];
const pen=new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),
 fillText(text,x,y){
  words.push({text,x:marks.at(-1)[0]+x,y:marks.at(-1)[1]+y,color:this.fillStyle,opacity:this.globalAlpha});
 }},{
 get:(obj,key)=>obj[key]??((...args)=>{calls.push(key);if(key==='translate')marks.push(args)})
});
const vp={width:900,top:50,gap:10,project:(x,y,z)=>({x:x*70,y:200-y+z})};
for(const absent of [undefined,-1,0,22])drawCapo(pen,vp,absent);
assert.equal(marks.length,0);
drawCapo(pen,vp,5);
assert.ok(marks[0][0]>350&&marks[0][0]<385,'clamp sits behind the wire at fret 5');
assert.ok(calls.includes('roundRect'));
marks.length=calls.length=0;
const f=[{time:0,left:.5,right:4.5}];
const inks=['#ff243d','#ffe62e','#139eff','#ff861b','#54f427','#ce34ff'];
const effects=[{result:'hit',at:0,duration:185,n:note(1,0,3)},{result:'miss',at:0,duration:520,n:note(1,5)}];
playFeedback(pen,vp,f,inks,{now:90,effects});
assert.ok(marks.some(([x,y])=>x===210&&y===150));
assert.deepEqual(words,[{text:'miss',x:175,y:200,color:inks[5],opacity:.8}],'open high E is centered on its string');
playFeedback(pen,vp,f,inks,{now:410,effects},true);
assert.ok(words.at(-1).opacity>0&&words.at(-1).opacity<.8);
marks.length=0;
playFeedback(pen,vp,f,inks,{now:521,effects});
assert.equal(marks.length,0);
words.length=0;
playFeedback(pen,vp,f,inks,chord.sample(1330));
assert.deepEqual(words.map(w=>[w.text,w.x,w.y,w.color]),[
 ['miss',140,160,inks[1]],['miss',140,170,inks[2]]
],'only missed chord strings get a label');
words.length=0;
playFeedback(pen,vp,f,inks,timed.sample(1540));
assert.deepEqual(words,[{text:'late',x:210,y:150,color:inks[0],opacity:.8}],'late labels use the physical fret and muted string color');
timed.reset(0);
assert.equal(timed.sample(1540).effects.length,0);
assert.equal(timed.stats().late,0);
const bends=assess(practiceChart({duration:4,notes:[
 note(1,2,3,{bends:[{time:1,step:2}]}),note(1.36,2,3),note(1.55,2,5)
]}),'labels',store);
bends.advance(1.35,1,1350); // A delayed repaint should still show the feedback.
playFeedback(pen,vp,f,inks,bends.sample(1350));
assert.deepEqual(words.at(-1),{text:'miss',x:210,y:170,color:inks[2],opacity:.8},'a pre-bend stays on the physical string');
bends.advance(1.67,1,1670);
assert.deepEqual(bends.sample(1670).effects.map(e=>e.n.time),[1.36],'repeat misses renew the word');
play(bends,1.68,55);
assert.equal(bends.sample(1680).effects.length,1);
assert.equal(bends.sample(1680).effects[0].result,'hit','a successful pick clears old feedback on the string');
assert.equal(bends.sample(1870).effects.length,0);
assert.deepEqual(bends.stats(),{late:0,hits:1,misses:2,mastery:33.3,available:true});
bends.flush();
bends.reset(0);bends.advance(4,1,4000);
assert.equal(bends.sample(4000).effects.length,0,'a background tab does not replay stale misses');

console.log('PASS Rockfree phrase controls, links, pick timing, late hits, mastery, playback rates, pitch worklet, chords, capo and fretboard feedback.');
