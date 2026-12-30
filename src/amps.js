import {storageKey} from './assets.js';
import {readTones} from './preferences.js';
import {songFollower} from './follow.js';
import {models,gearFor,ampIndex,makeRig,makeDevice,restoreRig,compileRig} from './rig.js';
import {mountRigEditor} from './rig-editor.js';
import {renderDials} from './amp-dials.js';
import {renderEffects} from './face-effects.js';

export function mountAmps($,update){
 const menu=$('amp'),rack=$('ampControls'),saved=$('savedTone'),rigSaved=$('rigSaved');
 const tonesKey=storageKey('tones-v1');
 const ids=['drive','tone','echo','delay'];
 let presets=[],rig=makeRig(),node,signature='';
 try{
  presets=readTones(localStorage);
  const trim=localStorage.getItem(storageKey('input-trim'));
  if(trim!=null&&Number.isFinite(+trim))$('inputTrim').value=trim;
 }catch{}
 for(const [i,m] of models.entries())menu.add(new Option(m.name,String(i)));

 function mode(on){
  $('rigFollow').checked=on;
  if(!on){saved.value=rigSaved.value=''}
 }
 const follower=songFollower($,models,(_,tone,event)=>{
  rig=makeRig(tone);rig.name=event.name;
  saved.value=rigSaved.value='';
  $('toneName').value=$('rigName').value='';
  refresh();
 },mode);

 function ampControls(){
  const g=rig.gear.Amp;
  const current=ampIndex(g?.key);
  menu.value=current>=0?String(current):'';
  renderDials(rack,gearFor(g?.key),g,()=>{
   follower.manual();g.bypass=false;
   updateOnOff();editor.refresh();update();
  });
 }
 function updateOnOff(){
  const button=$('ampPower'),amp=rig.gear.Amp;
  if(!button)return;
  button.disabled=!gearFor(amp?.key);
  button.title=amp&&!amp.bypass?'Bypass amp':'Enable amp';
  button.setAttribute('aria-pressed',String(!!amp&&!amp.bypass));
  rack.classList.toggle('bypassed',!!amp?.bypass);
 }
 function face(){
  if(!$('effectStrip'))return;
  updateOnOff();
  const cabinet=rig.gear.Cabinet;
  const label=gearFor(cabinet?.key)?.name||cabinet?.key||'Add cabinet';
  $('cabinetFace').textContent=label;
  $('cabinetFace').title='Cabinet · '+label+(cabinet?.bypass?' (bypassed)':'');
  $('cabinetFace').classList.toggle('bypassed',!!cabinet?.bypass);
  renderEffects($('effectStrip'),rig.gear,editor.open,bypass);
 }
 function bypass(slot){
  const g=rig.gear[slot];
  if(!g||!gearFor(g.key))return;
  follower.manual();g.bypass=!g.bypass;
  face();editor.refresh();update();
 }
 const editor=mountRigEditor($,()=>rig,slot=>{
  follower.manual();
  if(slot==='Amp')ampControls();
  face();editor.summary();update();
 });
 function refresh(){
  ampControls();face();editor.refresh();update();
 }
 function list(){
  for(const parent of [saved,rigSaved]){
   parent.replaceChildren(new Option('Load a saved tone',''));
   presets.forEach((p,i)=>parent.add(new Option(p.name,String(i))));
   parent.disabled=!presets.length;
  }
 }
 list();
 function save(field){
  const name=field.value.trim();
  if(!name){field.focus();editor.setMessage('Enter a name for your tone.');return}
  const item={name,rig:structuredClone(rig),fx:ids.map(id=>$(id).value)};
  try{
   const next=[item,...readTones(localStorage).filter(p=>p.name!==name)];
   localStorage.setItem(tonesKey,JSON.stringify(next));
   presets=next;list();
   if(!$('followTone').checked){
    rig.name=name;
    $('rigTitle').textContent=name;
   }
   saved.value=rigSaved.value='0';
   $('toneName').value=$('rigName').value=name;
   $('saveStatus').textContent='Saved on this device.';
   editor.setMessage('Saved “'+name+'” on this device.');
  }catch{
   $('saveStatus').textContent='Browser storage unavailable.';
   editor.setMessage('Could not save. Check browser storage.');
  }
 }
 function load(index){
  const p=presets[index];if(!p)return;
  follower.manual();
  rig=restoreRig(p);
  saved.value=rigSaved.value=index;
  $('toneName').value=$('rigName').value=p.name;
  ids.forEach((id,i)=>$(id).value=p.fx[i]);
  $('preset').value=({ '0,55,0,280':'clean','30,38,8,210':'crunch','60,45,25,360':'lead' })[p.fx.join(',')]||'';
  refresh();editor.setMessage('Loaded “'+p.name+'”.');
 }
 $('saveTone').onclick=()=>save($('toneName'));
 $('rigSave').onclick=()=>save($('rigName'));
 saved.onchange=()=>load(saved.value);
 rigSaved.onchange=()=>load(rigSaved.value);
 menu.onchange=()=>{
  follower.manual();
  const model=models[menu.value];
  if(model){
   const associated=gearFor(rig.gear.Amp?.key)?.cabinet;
   rig.gear.Amp=makeDevice(model.key);
   const cab=gearFor(model.key).cabinet;
   if(cab&&(!rig.gear.Cabinet||rig.gear.Cabinet.key===associated))rig.gear.Cabinet=makeDevice(cab);
  }else{
   delete rig.gear.Amp;delete rig.gear.Cabinet;
  }
  refresh();
 };
 $('inputTrim').oninput=()=>{editor.summary();update()};
 $('inputTrim').onchange=()=>{try{localStorage.setItem(storageKey('input-trim'),$('inputTrim').value)}catch{}};
 const patch=()=>compileRig(rig,+$('drive').value,+$('inputTrim').value);
 function disconnect(){
  if(node){
   node.onprocessorerror=null;node.port.onmessage=null;
   node.port.postMessage({dispose:true});node.port.close();node.disconnect();node=null;
  }
 }
 editor.summary();
 return {
  ...follower,disconnect,
  mountFace(){
   // A clean, low-gain starting rig for the warm-up. Song presets replace it.
   const start=gearFor('Amp_AT20');
   rig.gear.Amp=makeDevice(start.key);
   rig.gear.Cabinet=makeDevice(start.cabinet);
   $('ampPower').onclick=()=>bypass('Amp');
   $('cabinetFace').onclick=()=>editor.open('Cabinet');
   refresh();
  },
  connect(ctx,input,output){
   const config=patch();
   signature=JSON.stringify(config);
   node=new AudioWorkletNode(ctx,'fretlab-rig',{
    numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:1,
    channelCountMode:'explicit',processorOptions:{patch:config}
   });
   const report=message=>{$('toneStatus').textContent=message;editor.setMessage(message)};
   node.port.onmessage=e=>{if(e.data.error)report(e.data.error)};
   node.onprocessorerror=()=>report('Audio processor stopped. Reconnect your guitar.');
   input.connect(node);node.connect(output);
  },
  apply(){
   if(!node)return;
   const config=patch(),next=JSON.stringify(config);
   if(signature===next)return;
   signature=next;
   node.port.postMessage(config);
  }
 };
}
