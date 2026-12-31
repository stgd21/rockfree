import assert from 'node:assert/strict';
import {buildPhrases,indexAt} from './src/phrase-map.js';
import {toneEvents} from './src/tone-events.js';
import {songFollower} from './src/follow.js';
import {fretCues,alignDurations,choiceLabels,prepareView} from './src/arrangements.js';
import {buildCameraPlan,cameraAt} from './src/camera-plan.js';
import {authoredDensity,noteSpacing,spacingRange} from './src/note-spacing.js';
import {mountSpacing} from './src/spacing-control.js';
import {createSpeakerInput,TRACE_SIZE} from './src/speaker-input.js';

const flags=rows=>Array.from(fretCues(rows.map(([time,fret,extra])=>({time,fret,...extra}))));
assert.deepEqual(flags([[0,1],[1,2],[2,3],[3,4],[4,5],[4.9,1],[12,1]]),[1,1,1,1,1,1,1]);
assert.deepEqual(flags([[0,1],[1,2],[2,3],[3,4],[4,5],[5,1]]),[1,1,1,1,1,1]);
assert.deepEqual(flags([[0,3],[0,3],[0,5],[1,0],[2,6,{tech:{linked:true}}],[7,3],[8,6]]),[1,0,1,0,0,1,1]);
assert.deepEqual(flags([[0,3],[1,3],[2,3],[3,3],[4,3],[5,3],[8,3]]),[1,0,0,0,0,1,1]);
assert.deepEqual(flags([[0,2],[1,4],[2,2],[3,4],[4,2],[5,4]]),[1,1,0,0,1,1]);
// Shared frets get a new cue on a shift, a width change and a return.
const moving={duration:4,notes:[
 [0,1,4,3],[.2,1,4,3],[.4,2,4,3],[.4,2,4,3],[.4,2,4,4],
 [.6,2,4,4],[.8,2,5,4],[1,1,4,3],[1.2,1,4,3]
].map(([time,anchorFret,anchorWidth,fret])=>({time,anchorFret,anchorWidth,fret}))};
const planned=prepareView(moving);
assert.deepEqual(Array.from(planned.cues),[1,0,1,0,1,0,1,1,0]);
assert.deepEqual([7,1,6,2,3,7].map(i=>planned.cues[i]),[1,0,1,1,0,1]);
const song={
 title:'Test',name:'Lead',duration:12,
 notes:[2,2,2,4,7,8,9].map((time,i)=>({time,fret:i===6?15:i+2,string:i%6,sustain:.4})),
 phrases:[{time:2,end:5,difficulty:4},{time:7,end:9,difficulty:8},{time:9,end:10}],
};
const parts=buildPhrases(song);
assert.deepEqual(parts.map(p=>[p.time,p.end,p.count]),[[0,2,0],[2,5,2],[5,7,0],[7,9,2],[9,10,1],[10,12,0]]);
assert.deepEqual(parts.map(p=>p.height),[0,1,0,1,1,0],'full note sets fill their bars independently of the original level count');
for(const t of [0,7,11,1,2,12,9,5.5,2.9,-1])assert.equal(indexAt(parts,t),parts.findLastIndex(p=>p.time<=t));
assert.deepEqual(buildPhrases({duration:10,sections:[{time:0},{time:8}],notes:[]}).map(p=>p.time),[0,8]);

const attrs={Tone_Base:'Soft',Tone_A:'Soft',Tone_B:'HARD',Tone_C:'odd',
 Tones:['Soft','Hard','Odd'].map((Key,i)=>({Key,Name:Key+'_sound',GearList:{Amp:{Key,KnobValues:{Gain:i*6}}}}))};
const timeline={duration:12,source:{attributes:attrs,sng:{tone:[{time:10,id:2},{time:5,id:1},{time:6,id:1},{time:3,id:0},{time:18,id:0}]}}};
const models=['soft','hard'].map(key=>({key,name:key,knobs:[['Gain',2,0,10,1,'Gain']]}));
const events=toneEvents(timeline,models);
assert.deepEqual(events.map(e=>[e.time,e.id,e.name]),[[0,0,'Soft sound'],[5,1,'Hard sound'],[10,-1,'Odd sound']]);
const controls=new Map(),$=id=>{
 if(!controls.has(id))controls.set(id,{checked:true,addEventListener(){}});
 return controls.get(id);
};
const gains=[];
const follower=songFollower($,models,settings=>gains.push(settings[0]));
for(const t of [6,6.1,3,11,7])follower.follow(timeline,t);
assert.deepEqual(gains,[6,0,6]);
$('followTone').checked=false;$('followTone').onchange();follower.follow(timeline,1);
assert.deepEqual(gains,[6,0,6]);
$('followTone').checked=true;$('followTone').onchange();follower.follow(timeline,1);
assert.deepEqual(gains,[6,0,6,0]);

const lead={...song,name:'Combo',source:{attributes:{ArrangementProperties:{pathLead:1}}}};
const rhythm={...song,name:'Combo',duration:13,source:{attributes:{ArrangementProperties:{pathRhythm:1}}}};
const alt={...rhythm},other={...song,title:'Other title',duration:8};
const choices=[lead,rhythm,alt,other];
assert.deepEqual(choiceLabels(choices),['Test · Lead (Combo)','Test · Rhythm (Combo) · 1','Test · Rhythm (Combo) · 2','Other title · Lead']);
alignDurations(choices,12.8);
assert.deepEqual(choices.map(a=>a.duration),[12.8,12.8,12.8,8]);
const compact=prepareView(lead),full=buildCameraPlan(lead);
assert(compact.plan instanceof Float32Array);
for(const t of [-1,4,2.123,4.66,7,9,12.5,100]){
 const a=cameraAt(compact.plan,t),b=cameraAt(full,t);
 assert(Math.abs(a.center-b.center)+Math.abs(a.span-b.span)<.000005);
}

const applied=[];
$('noteSpacing').setAttribute=()=>{};
Object.defineProperty($('noteSpacing'),'valueAsNumber',{get(){return Number(this.value)}});
$('spacingMarker').style={};$('spacingReset').classList={toggle(){}};
const sync=mountSpacing($,v=>applied.push(v));
for(const [density,expected] of [[null,3.1],[1.3,3.1],[1,4.03],[2,2.02],[1.4,2.88],[.5,8.06],[5,.81],[1.57,2.57]]){
 lead.dynamicVisualDensity=[density];
 sync(lead,authoredDensity(lead.dynamicVisualDensity));
 const {value,min,max}=spacingRange(density);
 assert.equal(value,expected);
 assert(min<=value&&value<=max);
 if(density===1.3)assert.deepEqual([min,value,max],[.5,3.1,5.7]);
 assert.equal($('noteSpacing').valueAsNumber,expected);
 assert.equal(applied.at(-1),'song');
 assert(Math.abs(noteSpacing(lead,applied.at(-1)).speed-expected*10)<.051);
 assert(!/NaN/.test($('spacingMarker').style.left));
 $('noteSpacing').value=1.9;$('noteSpacing').oninput();
 sync(lead,density);
 assert.equal(applied.at(-1),1.9,'seeking within the same arrangement keeps the override');
 $('spacingReset').onclick();
 assert.equal(applied.at(-1),'song');
}
$('noteSpacing').value=1.8;$('noteSpacing').oninput();
sync(rhythm,1.57);
assert.equal(applied.at(-1),'song','a new part always reloads its own default');

for(const rate of [44100,48000,96000]){
 let hz=110,amplitude=0,now=0;
 const context={state:'running',sampleRate:rate,createAnalyser:()=>({
  context,disconnect(){},getFloatTimeDomainData(x){
   for(let i=0;i<x.length;i++)x[i]=.00025+amplitude*Math.sin(i*hz*2*Math.PI/rate);
  }
 })};
 const input={connect(){},disconnect(){}},scope=createSpeakerInput();
 const read=()=>scope.sample(now+=1000/60);
 assert.equal(read(),null);scope.connect(context,input);
 assert.equal(read(),null);
 amplitude=.0005;assert.equal(read(),null,'noise below gate');
 amplitude=.02;
 const quiet=read().level;
 amplitude=.25;
 const onset=read().attack;
 let frame;
 for(let i=0;i<20;i++)frame=read();
 assert(onset>frame.attack&&frame.level>quiet&&frame.bass>frame.treble);
 assert.equal(frame.low.length,TRACE_SIZE);
 assert(frame.low.some(x=>Math.abs(x)>.15));
 hz=880;
 for(let i=0;i<20;i++)frame=read();
 assert(frame.treble>frame.bass);
 assert(frame.high.every(Number.isFinite));
 amplitude=0;
 assert(read().level>0,'release is smooth');
 for(let i=0;i<35;i++)frame=read();
 assert.equal(frame,null,'silence goes completely idle');
 amplitude=.2;assert(read().level>0);
 context.state='suspended';assert.equal(read(),null);
 scope.disconnect();assert.equal(read(),null);
}
console.log('PASS phrase gaps and seeks, tone events, preloaded arrangements, slider defaults and live speaker response.');
