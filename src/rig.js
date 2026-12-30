import definitions from './gear-specs.json' with {type:'json'};
import guitarModels from './amp-models.json' with {type:'json'};

const four=prefix=>[1,2,3,4].map(n=>prefix+n);
export const groups=[
 {name:'Before amp',slots:four('PrePedal')},
 {name:'Amp & cabinet',slots:['Amp','Cabinet']},
 {name:'After amp',slots:four('PostPedal')},
 {name:'Rack',slots:four('Rack')}
];
export const slots=groups.flatMap(g=>g.slots);
export const slotLabel=slot=>slot.replace('PrePedal','Pre ').replace('PostPedal','Post ').replace('Rack','Rack ');
const lower=x=>String(x||'').toLowerCase();
const norm=(x,min,max,d)=>Number.isFinite(+x)?Math.max(min,Math.min(max,+x)):d;
// Some earlier manifests use a wider continuous range or a legacy knob
// identifier. Keep those values editable, including when the tone is saved.
const legacyRanges={
 Rack_StudioDelay:{TimeL:[10,1000],TimeR:[10,1000]},
 Rack_StudioEQ:{HiMidFreq:[.1,8],TrebleFreq:[1,20]},
 Rack_StudioCompressor:{Threshold:[-50,.5]},
 Pedal_Chorus:{Rate:[0,10]},Pedal_Chorus20:{Rate:[0,10]},
 Bass_Amp_EdenWT550:{LoFreq:[30,340]}
};
const byKey=new Map();
const inventory=[];
function register(device){
 inventory.push(device);
 byKey.set(lower(device.key),device);
}
export const gearFor=key=>byKey.get(lower(key));
export const cabinets=[];
for(const [key,name,kind,controls=[],cabinet] of definitions){
 if(kind==='Cabinet'||kind==='Speaker'){
  const family={key,name,variants:[]};
  cabinets.push(family);
  const mics=kind==='Speaker'?['']:['57','Condenser',key.startsWith('Bass_')?'Tube':'Ribbon'];
  for(const mic of mics)for(const position of (mic?['Cone','Edge','OffAxis']:[''])){
   const variant=mic?[key,mic,position].join('_'):key;
   const model={key:variant,name,kind:'Cabinet',family,mic,position,controls:[]};
   family.variants.push(model);register(model);
  }
 }else{
  const knobs=controls.map(([id,label,initial,min,max,step,unit,choices])=>{
   [min,max]=legacyRanges[key]?.[id]??[min,max];
   return {id,label,initial,min,max,step,unit,choices};
  });
  if(key==='Bass_Amp_HT100B')for(const id of ['LoShift','HiShift']){
   knobs.push({id,label:id==='LoShift'?'Low shift':'High shift',initial:0,min:0,max:1,step:1,unit:'enum',choices:{Off:'0',On:'1'}});
  }
  register({key,name,kind,controls:knobs,cabinet,category:kind==='Amp'?'Amp':key.startsWith('Rack_')?'Rack':'Pedal'});
 }
}
export const pedals=inventory.filter(d=>d.category==='Pedal');
export const racks=inventory.filter(d=>d.category==='Rack');
// The first 42 indices stay compatible with saved Fretlab v1 amp settings.
export const models=[...guitarModels];
for(const d of inventory.filter(d=>d.kind==='Amp'&&!models.some(m=>m.key===d.key))){
 models.push({key:d.key,name:d.name,curves:[],knobs:d.controls.map(k=>[k.label,k.initial,k.min,k.max,k.step,d.key+'_'+k.id])});
}
export const ampIndex=key=>models.findIndex(m=>lower(m.key)===lower(key));
export const ampDevices=models.map(m=>gearFor(m.key));

export function makeDevice(key,raw={},bypass=false){
 const d=gearFor(key);
 if(!d)return {key:String(key),values:{...raw},bypass:true};
 const entries=Object.entries(raw||{});
 const lookup=new Map(entries.map(([k,v])=>[lower(k),v]));
 const values={},retained=new Set(lookup.keys());
 for(const k of d.controls){
  const full=lower(d.key+'_'+k.id),short=lower(k.id);
  const alias=full==='bass_amp_bt600b_340'?'bass_amp_bt600b_320':null;
  const id=[full,short,alias].find(s=>s&&lookup.has(s));
  const value=lookup.get(id);
  const clean=norm(value,k.min,k.max,k.initial);
  values[k.id]=k.choices?Math.round(clean):clean;
  if(id!==alias&&values[k.id]===Number(value))retained.delete(id);
 }
 // Retain obsolete, unnamed and out-of-range source values for round trips.
 const device={key:d.key,values,bypass:!!bypass};
 if(retained.size)device.sourceValues=Object.fromEntries(entries.filter(([id])=>retained.has(lower(id))));
 return device;
}

// Studio delay input axis 10..1000 maps linearly onto 100..1000 ms.
// Imported numbers remain intact for round-trips. Expose actual ms to edits.
export const studioDelayMs=x=>100+(x-10)*900/990;

export function makeRig(tone){
 const gear={};
 for(const slot of slots){
  const g=tone?.GearList?.[slot];
  if(!g?.Key)continue;
  const d=gear[slot]=makeDevice(g.Key,g.KnobValues,g.Bypass);
  // Only imported studio-delay times use the original control
  // scale. User edits and older manual presets specify real milliseconds.
  if(d.key==='Rack_StudioDelay'){
   d.authoredTimes={};
   for(const id of ['TimeL','TimeR']){
    if(Object.keys(g.KnobValues||{}).some(k=>lower(k)===lower(id)||lower(k)===lower(d.key+'_'+id)))
     d.authoredTimes[id]=d.values[id];
   }
  }
 }
 return {gear,volume:norm(tone?.Volume,-60,0,-15),name:String(tone?.Name||tone?.Key||'Manual tone')};
}

export function restoreRig(saved){
 const rig=makeRig();
 rig.name=saved.name;
 if(saved.rig?.gear){
  rig.volume=norm(saved.rig.volume,-60,0,-15);
  for(const slot of slots){
   const g=saved.rig.gear[slot];
   if(!g?.key)continue;
   const device=makeDevice(g.key,g.values,g.bypass);
   if(g.authoredTimes&&device.key==='Rack_StudioDelay')device.authoredTimes={...g.authoredTimes};
   if(g.sourceValues)device.sourceValues={...g.sourceValues};
   rig.gear[slot]=device;
  }
 }else{
  const model=models[saved.amp];
  if(model){
   const raw=Object.fromEntries(model.knobs.map((k,i)=>[k[5],saved.values?.[i]??k[1]]));
   rig.gear.Amp=makeDevice(model.key,raw);
  }
 }
 return rig;
}

// Some banks have additional parameter curves with no editable dial.
// Only forward recognized, explicitly supplied song settings to the worklet.
const extraControls={
 Amp_EpiphoneZephyr:['Tone'],Amp_OrangeOR100:['FAC','HFDrive'],
 Bass_Amp_BT880B:['Enhance'],Bass_Amp_CH600B:['15000'],Pedal_BobFilter:['Res']
};
export function compileRig(rig,drive=0,trim=0){
 const stages=[];
 for(const slot of slots){
  const g=rig.gear[slot],d=gearFor(g?.key);
  if(!d||g.bypass)continue;
  const stage={slot,key:d.key,kind:d.kind,v:{...g.values}};
  if(g.authoredTimes)stage.authoredTimes={...g.authoredTimes};
  if(g.sourceValues&&extraControls[d.key]){
   const raw=new Map(Object.entries(g.sourceValues).map(([k,v])=>[lower(k),v]));
   for(const id of extraControls[d.key]){
    const x=raw.get(lower(d.key+'_'+id))??raw.get(lower(id));
    if((typeof x==='number'||typeof x==='string'&&x.trim())&&Number.isFinite(+x))
     (stage.extra??={})[id]=+x;
   }
  }
  if(d.kind==='Cabinet'){
   stage.family=d.family.key;
   stage.mic=d.mic;stage.position=d.position;
  }
  stages.push(stage);
 }
 return {stages,drive:norm(drive,0,100,0),trim:norm(trim,-18,18,0),volume:norm(rig.volume,-60,0,-15)};
}
