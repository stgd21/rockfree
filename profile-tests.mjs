import assert from 'node:assert/strict';
import profiles from './src/dsp/control-models.json' with {type:'json'};
import cabs from './src/dsp/cabinet-models.json' with {type:'json'};
import {curveValue,profileFor} from './src/dsp/profiles.js';
import {makeDevice,makeRig,restoreRig,compileRig,gearFor,ampDevices,pedals,racks,cabinets,studioDelayMs} from './src/rig.js';
import {processor} from './src/dsp/chain.js';

const near=(a,b,t=1e-5)=>assert(Math.abs(a-b)<t,a+' expected near '+b);
const model=(key,raw={})=>profileFor({key,v:makeDevice(key,raw).values});
const devices=[...ampDevices,...pedals,...racks];
assert.deepEqual(Object.keys(profiles).sort(),devices.map(d=>d.key).sort());
let curves=0,motions=0,meters=0,stages=0;
const mapped=new Set(),optional=new Set();
for(const {key,controls} of devices){
 const nodes=model(key);
 let previousMeters=0;
 for(const [i,[type,base,cs]] of profiles[key].entries()){
  const node=nodes[i];
  stages++;
  assert.equal(node.type,type);
  assert(node.p.every(Number.isFinite),key);
  for(const [column,c] of Object.entries(cs)){
   const name=c[0];
   assert(+column>=0&&+column<node.p.length);
   assert.equal((c.length-2)%3,0);
   for(let j=2;j<c.length;j+=3){
    assert(Number.isFinite(curveValue(c,c[j])));
    if(j>2)assert(c[j]>=c[j-3],key);
   }
   if(name.startsWith('$env')){
    assert(+name.slice(4)<previousMeters,key);
    motions++;
   }else if(name.startsWith('?')){
    optional.add(key+'.'+name);
    assert.equal(node.p[column],base[column]??0,key);
   }else{
    assert(controls.some(k=>k.id===name),key+'.'+name);
    mapped.add(key+'.'+name);
   }
   curves++;
  }
  if(type==='meter'){previousMeters++;meters++}
 }
}
assert.deepEqual([devices.length,stages,curves,meters,motions,mapped.size,optional.size],[163,468,1404,14,43,657,6]);
assert.equal(devices.flatMap(d=>d.controls).length-mapped.size,16);

for(const [key,firstDrive] of [['Pedal_ShredZone',31],['Pedal_MarshallGuvnorPlus',14]]){
 const stack=model(key,{Gain:100});
 assert.deepEqual(stack.map(n=>n.type),['eq','tone','tone']);
 assert.equal(stack[1].p[61],firstDrive);
 assert(stack[1].p[60]&&stack[2].p[60]);
 near(stack[2].p[61],75.00897);
}
assert.deepEqual(model('Rack_StudioChorus').map(n=>n.type),['eq','mod','mod','eq']);
assert.deepEqual([0,1,2,3,4].map(Ratio=>model('Rack_StudioCompressor',{Ratio})[0].p[1]),[1.5,2,4,8,20]);
near(model('Rack_StudioEQ',{BassFreq:20})[0].p[2],20,.001);
near(model('Rack_StudioEQ',{BassFreq:500})[0].p[2],500,.001);
near(model('Amp_AT20',{Treble:1})[0].p[12],584.956,.01);
near(model('Amp_AT20',{Treble:100})[0].p[12],250,.01);

// An optional parameter only overrides the static settings for the exact
// device that the song specifies. Unknown fields remain in the saved rig.
for(const tag of optional){
 const [key,id]=tag.split('.?');
 const slot=gearFor(key).kind==='Amp'?'Amp':'PrePedal1';
 const raw={[key.toLowerCase()+'_'+id]:5,extraParameter:99};
 const rig=makeRig({GearList:{[slot]:{Key:key,KnobValues:raw}}});
 const saved=restoreRig({rig,name:tag}),stage=compileRig(saved).stages[0];
 assert.deepEqual(saved.gear[slot].sourceValues,raw);
 assert.deepEqual(stage.extra,{[id]:5});
 for(const [i,[,,curves]] of profiles[key].entries()){
  for(const [field,c] of Object.entries(curves)){
   if(c[0]==='?'+id)near(profileFor(stage)[i].p[field],curveValue(c,5));
  }
 }
}
const allCabs=cabinets.flatMap(c=>c.variants);
assert.equal(Object.keys(cabs.index).length,444);
assert.equal(new Set(Object.values(cabs.index)).size,363);
assert.equal(allCabs.filter(d=>!(d.key in cabs.index)).length,6);
for(const [key,index] of Object.entries(cabs.index)){
 assert.equal(gearFor(key).kind,'Cabinet');
 const row=cabs.models[index];
 assert(row.length>=6&&row.length%3===0&&row.every(Number.isFinite));
 assert(row[0]>0&&row[1]>row[0]);
 for(let i=3;i<row.length;i+=3)assert(row[i]>0&&row[i+2]>0);
}

// Measure real sample offsets after import, save and one-sided edits. A
// manual millisecond entry must never be rescaled as an authored axis value.
const delayKey='Rack_StudioDelay';
const song=(TimeL,TimeR)=>makeRig({GearList:{Rack1:{Key:delayKey,KnobValues:{Rack_StudioDelay_TimeL:TimeL,TimeR,Mix:25}}}});
const original=song(270,280);
const restored=restoreRig(JSON.parse(JSON.stringify({name:'Lead',rig:original})));
assert.deepEqual(compileRig(original),compileRig(restored));
near(studioDelayMs(270),336.363636);
near(studioDelayMs(280),345.454545);
const manual={gear:{Rack1:makeDevice(delayKey,{TimeL:270,TimeR:280,Mix:25})}};
const mixed=song(270,280);
delete mixed.gear.Rack1.authoredTimes.TimeL;
const cases=[[restored,studioDelayMs(270),studioDelayMs(280)],[manual,270,280],[mixed,270,studioDelayMs(280)],[song(10,1000),100,1000]];
for(const sr of [44100,48000,96000]){
 for(const [rig,l,r] of cases)for(const side of [-1,1]){
  const fn=processor(compileRig(rig).stages[0],sr,side);
  const expected=(side<0?l:r)*sr/1000;
  let first=Infinity;
  for(let i=0;i<=expected+3;i++){
   const sample=fn(i===0?.25:0);
   if(i>0&&Math.abs(sample)>1e-6){first=i;break}
  }
  near(first,expected,1.05);
 }
}
console.log('PASS 163 profiles, 468 stages, 1404 control curves, 444 cab/mic fits, conditional song parameters and stereo delay timing at 3 sample rates.');
