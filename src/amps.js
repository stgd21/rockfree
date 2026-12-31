import {storageKey} from './assets.js';
import {readTones} from './preferences.js';
import {songFollower} from './follow.js';
import {indexAt} from './phrase-map.js';
import {tonePanel} from './tone-panel.js';
import {defaultFx} from './tone-overrides.js';
import {models,gearFor,ampIndex,makeRig,makeDevice,restoreRig,compileRig} from './rig.js';
import {mountRigEditor} from './rig-editor.js';
import {renderDials} from './amp-dials.js';
import {renderEffects} from './face-effects.js';

export function mountAmps($,update,stopPreview){
 const menu=$('amp'),rack=$('ampControls'),saved=$('rigSaved'),dialog=$('rigDialog');
 const tonesKey=storageKey('tones-v1');
 const ids=['drive','tone','echo','delay'];
 const followBox=$('followTone'),manualBox=$('manualTone');
 const status=$('toneStatus');
 let presets=[],rig=makeRig(),node,signature='';
 let song,clock=0,preview=null,playingIndex=-1,selected=-1,external=false;
 let manualPreset,editing,saving=false,dirty=false,beforeEdit;
 const start=gearFor('Amp_AT20');
 rig.gear.Amp=makeDevice(start.key);
 rig.gear.Cabinet=makeDevice(start.cabinet);
 try{
  presets=readTones(localStorage);
  const trim=localStorage.getItem(storageKey('input-trim'));
  if(trim!=null&&Number.isFinite(+trim))$('inputTrim').value=trim;
 }catch{}
 for(const [i,m] of models.entries())menu.add(new Option(m.name,String(i)));

 const snapshot=()=>({name:rig.name,rig:structuredClone(rig),fx:ids.map(id=>$(id).value)});
 const setFx=fx=>{
  ids.forEach((id,i)=>$(id).value=fx[i]);
  $('preset').value=({'0,55,0,280':'clean','30,38,8,210':'crunch','60,45,25,360':'lead'})[fx.join(',')]||'';
 };
 function loadEvent(event){
  rig=event.preset?restoreRig({name:event.name,rig:event.preset.rig}):makeRig(event.tone);
  rig.name=event.name;
  setFx(event.preset?.fx||defaultFx);
  saved.value='';$('rigName').value='';
  dirty=false;
  refresh();
 }
 const follower=songFollower($,models,(_,tone,event)=>loadEvent(event));
 const panel=tonePanel($,follower.timeline,choose);
 const timeline=panel.eventsFor;
 const following=()=>followBox.checked&&!!song&&!!timeline(song).length;
 const activeEvent=()=>song&&timeline(song)[selected];

 function sync(next,time){
  const events=timeline(next);
  if(song!==next){
   if(song&&!timeline(song).length&&!external)manualPreset=snapshot();
   song=next;preview=null;dirty=false;follower.reset();
   if(!events.length&&manualPreset&&followBox.checked&&!external)restoreManual();
  }
  clock=time;
  playingIndex=indexAt(events,time);
  selected=following()||external?(preview??playingIndex):-1;
  if(!editing&&!external&&following())follower.follow(song,events[selected]?.time??time,events);
  panel.update(song,events,selected,playingIndex,external);
  return events;
 }
 function setMode(on){
  if(external||editing)return;
  if(on&&manualBox.checked)manualPreset=snapshot();
  preview=null;dirty=false;
  followBox.checked=on;manualBox.checked=!on;
  follower.reset();
  if(!on){
   if(!manualPreset)manualPreset=snapshot();
   restoreManual();
  }
  if(song)sync(song,clock);
 }
 function restoreManual(){
  rig=restoreRig(manualPreset);
  setFx(manualPreset.fx);
  $('rigName').value=rig.name==='Manual tone'?'':rig.name;
  saved.value='';
  refresh();
 }
 // A row and its diamond audition exactly the same preset without seeking.
 function choose(i){
  if(!song||!timeline(song)[i]||editing||$('deck').hidden||$('deck').classList.contains('loading'))return;
  stopPreview();
  if(!external&&!followBox.checked)setMode(true);
  preview=i;
  if(i!==selected)follower.reset();
  sync(song,clock);
  panel.reveal(true);
 }
 function resetPreview(){
  if(preview===null&&!dirty)return;
  preview=null;dirty=false;follower.reset();
  if(song)sync(song,clock);
 }
 function setExternal(){
  external=$('externalRig').checked;
  follower.bypass(external);
  preview=null;dirty=false;
  $('monitorText').textContent=external?'Hear direct input':'Hear processed guitar';
  $('trimGroup').hidden=external;
  $('directNotice').hidden=!external;
  $('deck').classList.toggle('direct-input',external);
  for(const el of document.querySelectorAll('#deck .amp-panel,#deck .fx-panel'))el.inert=external||$('deck').classList.contains('loading');
  manualBox.disabled=external;
  if(song){
   if(!external&&!timeline(song).length&&manualPreset)restoreManual();
   sync(song,clock);
  }
  update();
 }
 function edited(){
  if(following()){
   dirty=true;
   if(!editing)status.textContent='Unsaved changes · Edit tone to save';
  }else manualPreset=snapshot();
 }
 function ampControls(){
  const g=rig.gear.Amp;
  const current=ampIndex(g?.key);
  menu.value=current>=0?String(current):'';
  renderDials(rack,gearFor(g?.key),g,()=>{
   g.bypass=false;edited();
   updateOnOff();editor.refresh();update();
  });
 }
 function updateOnOff(){
  const button=$('ampPower'),amp=rig.gear.Amp;
  button.disabled=!gearFor(amp?.key);
  button.title=amp&&!amp.bypass?'Bypass amp':'Enable amp';
  button.setAttribute('aria-pressed',String(!!amp&&!amp.bypass));
  rack.classList.toggle('bypassed',!!amp?.bypass);
 }
 function face(){
  updateOnOff();
  const cabinet=rig.gear.Cabinet;
  const label=gearFor(cabinet?.key)?.name||cabinet?.key||'Add cabinet';
  $('cabinetFace').textContent=label;
  $('cabinetFace').title='Cabinet · '+label+(cabinet?.bypass?' (bypassed)':'');
  $('cabinetFace').classList.toggle('bypassed',!!cabinet?.bypass);
  renderEffects($('effectStrip'),rig.gear,open,bypass);
 }
 function bypass(slot){
  const g=rig.gear[slot];
  if(!g||!gearFor(g.key))return;
  g.bypass=!g.bypass;edited();
  face();editor.refresh();update();
 }
 const editor=mountRigEditor($,()=>rig,slot=>{
  edited();
  if(slot==='Amp')ampControls();
  face();editor.summary();update();
 });
 function refresh(){
  ampControls();face();editor.refresh();update();
 }
 function list(){
  saved.replaceChildren(new Option('Load a saved tone',''));
  presets.forEach((p,i)=>saved.add(new Option(p.name,String(i))));
  saved.disabled=!presets.length;
 }
 function saveManual(){
  const name=$('rigName').value.trim();
  if(!name){$('rigName').focus();editor.setMessage('Enter a name for your tone.');return}
  try{
   const item={...snapshot(),name};item.rig.name=name;
   const next=[item,...readTones(localStorage).filter(p=>p.name!==name)];
   localStorage.setItem(tonesKey,JSON.stringify(next));
   presets=next;list();
   rig.name=name;manualPreset=item;
   $('rigTitle').textContent=name;saved.value='0';
   editor.setMessage('Saved “'+name+'” on this device.');
  }catch{editor.setMessage('Could not save. Check browser storage.')}
 }
 function load(index){
  const p=presets[index];if(!p||editing)return;
  rig=restoreRig(p);setFx(p.fx);
  $('rigName').value=p.name;manualPreset=snapshot();
  refresh();editor.setMessage('Loaded “'+p.name+'”.');
 }
 function open(slot){
  if(external||dialog.open)return;
  stopPreview();
  editing=following()?panel.context(song,activeEvent()):null;
  if(editing){
   beforeEdit=snapshot();
   if(!dirty)loadEvent(editing.event);
   const {matches,event,range,section,part,hint}=editing;
   $('rigContext').textContent='Song tone · '+part;
   $('rigScope').textContent=section+' · '+range;
   $('matchLabel').hidden=matches.length<2;
   $('matchText').textContent='Apply to all '+matches.length+' sections using this tone in this arrangement';
   $('sameTone').checked=false;
   $('restoreTone').textContent='Restore original';
   $('restoreTone').hidden=!event.preset;
   $('saveLocation').textContent=hint;
  }else{
   $('rigContext').textContent='Manual tone chain';
   $('rigScope').textContent='One tone for the entire song';
   $('saveLocation').textContent='Saved on this device';
  }
  editor.open(slot,!!editing);
 }
 function finishEdit(){
  if(!editing)return;
  editing=null;dirty=false;follower.reset();
  if(activeEvent()?.id<0&&!activeEvent()?.preset){
   rig=restoreRig(beforeEdit);setFx(beforeEdit.fx);refresh();
  }
  beforeEdit=null;
  sync(song,clock);
 }
 async function persist(restore=false){
  if(!editing||saving)return;
  const all=$('sameTone').checked;
  const count=all?editing.matches.length:1;
  const preset=restore?null:snapshot();
  saving=true;
  dialog.setAttribute('aria-busy','true');
  for(const el of dialog.children)el.inert=true;
  editor.setMessage('Saving tone…');
  try{
   const result=await editing.save(all,preset);
   dialog.close();
   finishEdit();
   status.textContent=(restore?'Restored ':'Updated ')+count+' section'+(count===1?'':'s')+' · '+result.message;
  }catch(error){
   editor.setMessage(error.name==='AbortError'?'Save cancelled. Your edits are still here.':error.message);
  }finally{
   saving=false;dialog.removeAttribute('aria-busy');
   for(const el of dialog.children)el.inert=false;
  }
 }
 dialog.addEventListener('cancel',e=>{if(saving)e.preventDefault()});
 dialog.addEventListener('close',finishEdit);
 $('sameTone').onchange=()=>{
  if(!editing)return;
  $('restoreTone').hidden=!editing.event.preset&&!($('sameTone').checked&&editing.matches.some(e=>e.preset));
  $('restoreTone').textContent=$('sameTone').checked?'Restore all matches':'Restore original';
 };
 $('saveOverride').onclick=()=>persist();
 $('restoreTone').onclick=()=>persist(true);
 $('rigSave').onclick=saveManual;
 saved.onchange=()=>load(saved.value);
 $('ampPower').onclick=()=>bypass('Amp');
 $('cabinetFace').onclick=()=>open('Cabinet');
 $('editSongTone').onclick=()=>open('Amp');
 $('showRig').onclick=()=>open();
 followBox.onchange=()=>setMode(true);
 manualBox.onchange=()=>setMode(false);
 $('externalRig').onchange=setExternal;
 menu.onchange=()=>{
  const model=models[menu.value];
  if(model){
   const associated=gearFor(rig.gear.Amp?.key)?.cabinet;
   rig.gear.Amp=makeDevice(model.key);
   const cab=gearFor(model.key).cabinet;
   if(cab&&(!rig.gear.Cabinet||rig.gear.Cabinet.key===associated))rig.gear.Cabinet=makeDevice(cab);
  }else{delete rig.gear.Amp;delete rig.gear.Cabinet}
  edited();refresh();
 };
 for(const id of ids)$(id).oninput=()=>{$('preset').value='';edited();update()};
 $('preset').onchange=()=>{
  const values={clean:defaultFx,crunch:[30,38,8,210],lead:[60,45,25,360]}[$('preset').value];
  if(values){setFx(values);edited();update()}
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
 list();refresh();setExternal();
 return {
  disconnect,timeline,attach:panel.attach,follow:sync,choose,resetPreview,
  selected:()=>selected,
  reveal:()=>panel.reveal(),
  connect(ctx,input,output){
   const config=patch();
   signature=JSON.stringify(config);
   node=new AudioWorkletNode(ctx,'rockfree-rig',{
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
