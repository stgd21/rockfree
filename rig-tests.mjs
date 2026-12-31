import {siteRoot} from './site-root.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import cabinetData from './src/dsp/cabinet-models.json' with {type:'json'};
import {makeDevice,makeRig,restoreRig,compileRig,gearFor,models,ampDevices,pedals,racks,cabinets,slots} from './src/rig.js';
import {processor,createChain} from './src/dsp/chain.js';

const devices=[...pedals,...racks,...ampDevices,...cabinets.flatMap(c=>c.variants)];
assert.deepEqual([pedals.length,racks.length,models.length,cabinets.length,devices.length],[83,17,63,58,613]);
assert.equal(new Set(devices.map(d=>d.key)).size,613);
assert.equal(slots.length,14);
const sr=44100;
// Exercise the range of each control with bright, quiet, sustained and
// impulsive inputs. Shift controls need a non-flat EQ, and gates must
// see both sides of their threshold.
const buf=Float32Array.from({length:sr},(_,i)=>[.001,.05,.37,.6,.08,0,.23,.01][Math.floor(i/1300)%8]*(Math.sin(i*.017)+.25*Math.sin(i*.049)+.16*Math.cos(i*.15)+.15*Math.sin(i*.67)+.12*Math.sin(i*1.3))+(i%2147===0?.94:0));

let n=0;
for(const d of [...pedals,...racks,...ampDevices]){
 const slot=d.category==='Rack'?'Rack1':d.kind==='Amp'?'Amp':'PrePedal1';
 for(const c of d.controls){
  const options=Object.fromEntries(d.controls.map(k=>[k.id,k.initial]));
  for(const k in options)if(!options[k]&&/^(Bass|Treble|LoMid|HiMid|Mid|Lo|Hi)$/.test(k))options[k]=5.5;
  for(const name of ['Mid','Treble','Bass'])if(options[name]===50)options[name]=70;
  if(d.kind==='Delay')options.Time=100;
  if('Auto' in options)options.Auto=c.id==='Pedal'?0:1;
  if(d.key==='Pedal_NoiseGate')options.Thresh=-45;
  if(c.id==='Pitch'||c.id==='Pitch1')options.Mix=100;
  if(d.key==='Pedal_Limiter'&&c.id==='Rate')options.Limit=85;
  function make(v,side){
   const p=compileRig({gear:{[slot]:makeDevice(d.key,{...options,[c.id]:v})}});
   return processor(p.stages[0],sr,side);
  }
  const side=/TimeR|Stereo/.test(c.id)?1:-1;
  const a=make(c.min,side),b=make(c.max,side);
  let sum=0;
  // Meter-driven release starts only after the attack and hold have
  // elapsed. Excite the meter, then leave a quiet tail to measure it.
  const release=c.id==='Release'&&d.kind!=='Dynamics'&&d.key!=='Pedal_BitCruncher';
  const length=release?sr*2:['Reverb','Delay','Dynamics'].includes(d.kind)?sr:8500;
  for(let i=0;i<length;i++){
   const x=release?Math.sin(i*.115)*(i<sr*.65?.44:.002):d.key==='Pedal_NoiseGate'?Math.sin(i*.16)*(i<2000?.04:.0006):buf[i];
   const da=a(x),db=b(x);
   sum+=Math.abs(da-db);
   if(sum>1e-3)break;
  }
  assert(sum>1e-7,d.key+' did not respond to '+c.id);
  n++;
 }
}

assert.equal(n,673);
const ids=new Map();
let checked=0;
for(const d of devices){
 assert.equal(gearFor(d.key.toLowerCase()),d);
 const slot=d.category==='Rack'?'Rack1':d.kind==='Cabinet'?'Cabinet':d.kind==='Amp'?'Amp':'PrePedal1';
 for(const mode of (d.controls.length?['initial','min','max']:['initial'])){
  const values=Object.fromEntries(d.controls.map(k=>[k.id,k[mode]]));
  const device=makeDevice(d.key,values);
  const patch=compileRig({gear:{[slot]:device}});
  const apply=processor(patch.stages[0],sr);
  let energy=0;
  const length=d.kind==='Delay'?sr*2.3:d.kind==='Cabinet'?1200:9000;
  for(let i=0;i<length;i++){
   const y=apply(buf[i%buf.length]);
   if(!Number.isFinite(y)||Math.abs(y)>1000)assert.fail(d.key+' '+mode+' unstable at '+i);
   energy+=Math.abs(y);
  }
  if(mode==='initial'){
   assert(energy>1e-8,d.key+' silent at default');
   // Both studio EQs are intentionally flat at factory settings.
   if(d.key!=='Rack_StudioGraphicEQ'){
    const signature=energy.toPrecision(10);
    const model=cabinetData.index[d.key],previous=ids.get(signature);
    const shared=model!==undefined&&model===cabinetData.index[previous];
    assert(!previous||shared,d.key+' duplicates '+previous);
    ids.set(signature,d.key);
   }
  }
  checked++;
 }
}

const rig=makeRig({Name:'Lab',Volume:'-18.5',GearList:{
 Rack4:{Key:'Rack_StudioDelay',KnobValues:{Rack_StudioDelay_TimeL:138}},
 PostPedal2:{Key:'Pedal_SpringReverb'},
 Cabinet:{Key:'Cab_GB412CMKIII_Ribbon_OffAxis'},
 Amp:{Key:'amp_gb100',KnobValues:{AMP_GB100_GAIN:98}},
 PrePedal3:{Key:'Pedal_Compression',KnobValues:{Release:75}},
 PrePedal1:{Key:'Pedal_CustomDrive',KnobValues:{Pedal_CustomDrive_Gain:69,legacy:12}},
 Rack1:{Key:'Rack_StudioEQ',KnobValues:{HiMidFreq:.4,LoMidFreq:350}},
 Rack2:{Key:'Unknown model',KnobValues:{Custom:99}},
 PrePedal4:{Key:'Pedal_Limiter',Bypass:true}
}});
const restored=restoreRig(JSON.parse(JSON.stringify({rig,name:'Lab'})));
assert.deepEqual(restored,rig);
const cfg=compileRig(restored,110,-35);
assert.deepEqual(cfg.stages.map(s=>s.slot),['PrePedal1','PrePedal3','Amp','Cabinet','PostPedal2','Rack1','Rack4']);
assert.deepEqual([cfg.volume,cfg.drive,cfg.trim],[-18.5,100,-18]);
assert.equal(cfg.stages[0].v.Gain,69);
assert.equal(cfg.stages[1].v.Release,75);
assert.equal(cfg.stages[2].v.Gain,98);
assert.equal(cfg.stages[3].mic,'Ribbon');
assert.equal(cfg.stages[3].position,'OffAxis');
assert.equal(cfg.stages[5].v.HiMidFreq,.4);
assert.equal(cfg.stages[6].v.TimeL,138);
assert.equal(restored.gear.PrePedal1.sourceValues.legacy,12);
assert.equal(makeDevice('Bass_Amp_BT600B',{Bass_Amp_BT600B_320:4}).values['340'],4);
assert.equal(restoreRig({name:'Older',amp:'0',values:[51]}).gear.Amp.values.Gain,51);
assert.equal(makeDevice('Amp_AT20',{Gain:500}).values.Gain,100);
assert.equal(makeDevice('Amp_AT20',{Gain:NaN}).values.Gain,gearFor('Amp_AT20').controls[0].initial);

const stereo=compileRig({gear:{Rack1:makeDevice('Rack_StudioDelay',{TimeL:70,TimeR:110,Mix:68})}});
for(const rate of [44100,48000,96000]){
 const chain=createChain(rate);
 chain.patch(stereo);
 const one=new Float32Array(128),l=new Float32Array(128),r=new Float32Array(128);
 one[0]=.3;
 chain.process(one,l,r);
 assert(l[0]>0&&r[0]>0,'the through signal should start immediately');
 one[0]=0;
 // Repatching another stage must preserve delay history.
 chain.patch({...stereo,trim:2});
 const max=[0,0],where=[0,0];
 for(let t=128;t<rate*.14;t+=128){
  chain.process(one,l,r);
  for(let i=0;i<128;i++)for(let j=0;j<2;j++){
   const a=Math.abs(j?r[i]:l[i]);
   if(a>max[j]){max[j]=a;where[j]=t+i}
  }
 }
 assert(Math.abs(where[0]-.070*rate)<6&&Math.abs(where[1]-.110*rate)<6,'stereo repeat timing');
 chain.patch(compileRig(makeRig()));
 for(let i=0;i<24;i++)chain.process(one,l,r);
 assert.deepEqual(l,r,'mono returns to both channels');
 const input=buf.subarray(0,128).map(x=>x*.1);
 chain.process(input,l,r);
 assert.deepEqual(input,l,'empty chain at nominal settings should pass low-level audio unchanged');
}

// Verify actual transposition from the settled output, including low E.
// Fixed, unaligned grain boundaries fail this check by several semitones.
for(const Pitch of [-12,12,-5,7,-2,2]){
 const sampleRate=48000;
 const stage=compileRig({gear:{Rack1:makeDevice('Rack_StudioPitch',{Pitch,Mix:100})}}).stages[0];
 for(const hz of [41.2,82.4,110,146.83,196,246.94,329.63,440,550,700]){
  const fx=processor(stage,sampleRate);
  let first,last,prev=0,cycles=0;
  for(let i=0;i<sampleRate*.64;i++){
   const y=fx(.1*Math.sin(hz*i*2*Math.PI/sampleRate));
   if(i>sampleRate*.22&&y>0&&prev<=0){
    last=i-y/(y-prev);first??=last;cycles++;
   }
   prev=y;
  }
  const pitch=(cycles-1)*sampleRate/(last-first);
  const error=1200*Math.log2(pitch/(hz*2**(Pitch/12)));
  assert(Math.abs(error)<3,Pitch+' on '+hz+' Hz off by '+error+' cents');
 }
}

// A high-gain amp should add harmonics even for a relatively quiet input.
function harmonicRatio(amp,gain){
 const high=compileRig({gear:{Amp:makeDevice(amp,{Gain:gain})}});
 const fx=processor(high.stages[0],sr);
 let a=0,b=0,rms=0;
 for(let i=0;i<sr*1.2;i++){
  const t=i*2*Math.PI*110/sr,y=fx(.015*Math.sin(t));
  if(i>=sr*.2){a+=y*Math.cos(t);b+=y*Math.sin(t);rms+=y*y}
 }
 const fundamental=2*(a*a+b*b)/sr;
 return Math.sqrt(Math.max(0,rms-fundamental)/fundamental);
}
assert(harmonicRatio('Amp_GB100',100)>.13);
assert(harmonicRatio('Amp_AT20',1)<.01);

// Exercise the actual bundled AudioWorklet, including patch coalescing
// and shutdown. A reconnect must not leave a live processor behind.
let Rig;
vm.runInNewContext(readFileSync(siteRoot+'/rig-worklet.js','utf8'),{
 sampleRate:48000,AudioWorkletProcessor:class{constructor(){this.port={postMessage:x=>assert.fail(x.error)}}},
 registerProcessor:(name,p)=>{assert.equal(name,'rockfree-rig');Rig=p}
});
const node=new Rig({processorOptions:{patch:cfg}});
const dry=buf.subarray(0,128),out=[new Float32Array(128),new Float32Array(128)];
const process=()=>node.process([[dry]],[out]);
assert(process()&&out[0].some(x=>x!==0));
node.port.onmessage({data:stereo});
node.port.onmessage({data:compileRig(makeRig())});
for(let i=0;i<10;i++)assert(process()&&out[0].every(Number.isFinite));
node.port.onmessage({data:{dispose:true}});
assert.equal(process(),false);
console.log('PASS',devices.length,'gear entries,',checked,'settings,',n,'controls, 60 pitch checks, drive, slot order, bypass, save, stereo, delay and worklet lifetime.');
