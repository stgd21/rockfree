import {renderDials} from './amp-dials.js';
import {groups,gearFor,ampDevices,makeDevice,pedals,racks,cabinets,slotLabel,studioDelayMs} from './rig.js';

function node(tag,cls,text,parent){
 const el=document.createElement(tag);
 if(cls)el.className=cls;
 if(text!=null)el.textContent=text;
 parent?.append(el);
 return el;
}
function button(parent,cls,text,click){
 const b=node('button',cls,text,parent);
 b.type='button';b.onclick=click;
 return b;
}
function picker(parent,label,id,options,value,change){
 const wrap=node('label','rig-field',label,parent);
 const select=node('select','',null,wrap);
 select.id=id;select.setAttribute('aria-label',label);
 const grouped=new Map();
 for(const [key,name,group] of options){
  let dest=select;
  if(group){
   if(!grouped.has(group)){
    const holder=node('optgroup','',null,select);
    holder.label=group;grouped.set(group,holder);
   }
   dest=grouped.get(group);
  }
  dest.append(new Option(name,key));
 }
 select.value=String(value);
 select.onchange=()=>change(select.value);
 return select;
}
const units={hz:' Hz',khz:' kHz',db:' dB',ms:' ms','%':'%'};
export function renderKnobs(parent,device,prefix,edit){
 parent.replaceChildren();
 const model=gearFor(device?.key);
 if(!model)return;
 model.controls.forEach((k,i)=>{
  const wrap=node('div','rig-knob',null,parent);
  const label=node('label','slider-label',k.label,wrap);
  const control=node(k.choices?'select':'input','',null,wrap);
  const original=device.values[k.id];
  const value=device.authoredTimes?.[k.id]===original?studioDelayMs(original):original;
  control.id=prefix+i;control.dataset.param=k.id;
  label.htmlFor=control.id;
  let out;
  const display=()=>{if(out)out.value=Number((+control.value).toFixed(3))+(units[k.unit]||'')};
  if(k.choices){
   for(const [text,v] of Object.entries(k.choices))control.append(new Option(text,v));
  }else{
   // An authored value may fall between UI ticks (e.g. a 75 ms release).
   // Offer finer steps for that knob so its actual setting is visible.
   let step=k.step;
   for(const n of [value,k.initial]){
    const ticks=(n-k.min)/step;
    if(Math.abs(ticks-Math.round(ticks))>.0001)step=Math.min(step,Number.isInteger(n)?1:.001);
   }
   Object.assign(control,{type:'range',min:k.min,max:k.max,step});
   out=node('output','',null,label);out.htmlFor.add(control.id);
  }
  control.value=value;display();
  control.oninput=()=>{
   if(device.authoredTimes)delete device.authoredTimes[k.id];
   device.values[k.id]=Number(control.value);
   display();edit(k.id);
  };
  control.ondblclick=()=>{control.value=k.initial;control.oninput()};
 });
}

const palette={
 'Drive':'#ffc076','Dynamics':'#81decf','Delay':'#82c5ff','Reverb':'#cba0ff',
 'Pitch':'#f3a7d7','EQ & filters':'#e3d579','Modulation':'#8ec2fc','Tremolo & vibrato':'#c6a9ff',
 'Amp':'#f6c38a','Cabinet':'#e9b67d'
};
const detail=d=>d.mic?(d.mic==='57'?'Dynamic 57':d.mic)+' · '+(d.position==='OffAxis'?'Off-axis':d.position):'Direct speaker';
const manualMessage='Manual tone · turn on Follow song tones to restore the song preset.';
export function mountRigEditor($,getRig,commit){
 const dialog=$('rigDialog'),inspector=$('rigInspector'),board=$('rigBoard');
 let selected='Amp';
 const selectedDevice=()=>getRig().gear[selected];
 const selectedModel=()=>gearFor(selectedDevice()?.key);
 const updateLevel=()=>{$('rigVolumeValue').value=(+$('rigVolume').value).toFixed(1)+' dB'};
 const setMessage=text=>{$('rigMessage').textContent=text};
 function summary(){
  const rig=getRig();
  const busy=Object.values(rig.gear).filter(g=>!g.bypass),active=busy.length;
  const drive=busy.map(g=>gearFor(g.key)).find(d=>d?.kind==='Drive');
  const count=Object.keys(rig.gear).length;
  $('rigSummary').textContent=count?(drive?.name||count+(count===1?' device':' devices'))+' · '+active+' active':'Choose pedals, a cabinet and racks';
  $('rigCount').textContent=active+' active';
  $('rigLevel').textContent=(+$('inputTrim').value>0?'+':'')+$('inputTrim').value+' dB';
 }
 function paintBoard(){
  board.replaceChildren();
  const gear=getRig().gear;
  for(const {name,slots} of groups){
   const block=node('section','rig-bank',null,board);
   node('h3','',name,block);
   const row=node('div','rig-slots',null,block);
   for(const slot of slots){
    const g=gear[slot],d=gearFor(g?.key);
    const b=button(row,'rig-slot','',()=>{
     selected=slot;paintBoard();paintInspector();
     board.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
     if(matchMedia('(max-width:620px)').matches&&inspector.getBoundingClientRect().top>innerHeight*.65)
      inspector.scrollIntoView({block:'start'});
    });
    b.dataset.slot=slot;
    b.setAttribute('aria-pressed',String(slot===selected));
    b.style.setProperty('--accent',palette[d?.kind]||'#abbeae');
    b.classList.toggle('empty',!g);b.classList.toggle('bypassed',!!g?.bypass);
    node('small','',slotLabel(slot),b);
    node('strong','',d?.name||g?.key||'＋ Add',b);
    if(g)node('span','',g.bypass?'Bypassed':slot==='Cabinet'&&d?detail(d):d?.kind||'Unknown',b);
   }
   const current=row.querySelector('[aria-pressed=true]');
   if(current&&row.scrollWidth>row.clientWidth)
    row.scrollLeft=current.getBoundingClientRect().right-row.getBoundingClientRect().right+4;
  }
 }
 function changed(redraw=true){
  commit(selected);
  setMessage(manualMessage);
  if(redraw){paintBoard();paintInspector()}
 }
 function assign(key){
  const rig=getRig(),prior=selectedDevice();
  if(key)rig.gear[selected]=makeDevice(key);
  else delete rig.gear[selected];
  if(selected==='Amp'&&key&&!prior&&!rig.gear.Cabinet&&gearFor(key).cabinet)
   rig.gear.Cabinet=makeDevice(gearFor(key).cabinet);
  changed();
 }
 function paintCabinet(parent,d){
  picker(parent,'Cabinet model','rigModel',[
   ['','Choose a cabinet'],...cabinets.map(f=>[f.key,f.name,f.key.startsWith('Bass_')?'Bass':f.variants.length===1?'PA & playback':'Guitar'])
  ],d?.family?.key||'',key=>{
   const family=cabinets.find(c=>c.key===key);
   const match=family?.variants.find(g=>g.mic===d?.mic&&g.position===d?.position);
   assign((match||family?.variants[0])?.key);
  });
  if(!d?.mic)return;
  const options=d.family.variants;
  const entry=(mic,position)=>{
   const next=options.find(g=>g.mic===mic&&g.position===position);
   if(next){selectedDevice().key=next.key;changed()}
  };
  const row=node('div','rig-pair',null,parent);
  const mics=[...new Set(options.map(g=>g.mic))].map(m=>[m,m==='57'?'Dynamic 57':m]);
  picker(row,'Microphone','rigMic',mics,d.mic,m=>entry(m,d.position));
  picker(row,'Position','rigPosition',[['Cone','Cone'],['Edge','Edge'],['OffAxis','Off-axis']],d.position,p=>entry(d.mic,p));
 }
 function paintInspector(){
  const g=selectedDevice(),d=selectedModel();
  inspector.replaceChildren();
  inspector.style.setProperty('--accent',palette[d?.kind]||'#c4f581');
  const heading=node('div','rig-part',null,inspector);
  node('span','rig-kicker',slotLabel(selected),heading);
  if(g){
   const bypass=button(heading,'rig-bypass',g.bypass?'Bypassed':'Active',()=>{g.bypass=!g.bypass;changed()});
   bypass.id='rigBypass';bypass.setAttribute('aria-pressed',String(g.bypass));bypass.disabled=!d;
   bypass.title=g.bypass?'Enable device':'Bypass device';
  }
  node('h3','rig-device',d?.name||g?.key||'Empty slot',inspector);
  if(selected==='Cabinet')paintCabinet(inspector,d);
  else{
   const isAmp=selected==='Amp',isRack=selected.startsWith('Rack');
   const kind=isAmp?'amp':isRack?'rack effect':'pedal';
   const options=(isAmp?ampDevices:isRack?racks:pedals).map(m=>[m.key,m.name,isAmp?
    m.key.startsWith('Bass_')?'Bass':m.key.startsWith('DI_')?'Direct input':'Guitar':m.kind]);
   picker(inspector,'Model','rigModel',[['','Choose '+(isAmp?'an ':'a ')+kind],...options],d?.key||'',assign);
  }
  if(!g){
   node('p','rig-hint','Choose a model to add it here. Other devices stay in their slots.',inspector);
   return;
  }
  if(!d)node('p','rig-hint','Unknown gear. Its original settings remain in the imported song.',inspector);
  if(selected==='Amp'&&d){
   const knobs=node('div','rig-dials',null,inspector);
   renderDials(knobs,d,g,()=>changed(false),'rigParam');
  }else{
   const knobs=node('div','rig-knobs',null,inspector);
   renderKnobs(knobs,g,'rigParam',()=>changed(false));
  }
  const actions=node('div','rig-actions',null,inspector);
  if(d?.controls.length)button(actions,'quiet','Reset knobs',()=>{g.values=makeDevice(g.key).values;delete g.authoredTimes;changed()}).id='rigReset';
  button(actions,'quiet rig-delete','Remove',()=>assign('')).id='rigRemove';
  if(/Pedal|Rack/.test(selected)){
   const slotList=groups.flatMap(g=>g.slots).filter(k=>k!==selected&&(/Rack/.test(selected)?/Rack/:/Pedal/).test(k));
   picker(inspector,'Move or swap','rigMove',[['','Choose a slot'],...slotList.map(k=>{
    const target=getRig().gear[k];return [k,slotLabel(k)+' · '+(gearFor(target?.key)?.name||'Empty')];
   })],'',slot=>{
    if(!slot)return;
    const gear=getRig().gear;
    if(gear[slot])gear[selected]=gear[slot];else delete gear[selected];
    gear[slot]=g;selected=slot;changed();
   });
  }
 }
 function refresh(){
  summary();
  $('rigFollow').checked=$('followTone').checked;
  if(!dialog.open)return;
  const rig=getRig();
  $('rigTitle').textContent=rig.name.replaceAll('_',' ');
  $('rigVolume').value=rig.volume;updateLevel();
  setMessage($('followTone').checked?'Editing a device switches to manual mode.':manualMessage);
  paintBoard();paintInspector();
 }
 function open(slot){
  dialog.showModal();
  $('rigName').value=$('toneName').value;
  if(typeof slot==='string')selected=slot;
  else if(!selectedDevice())selected=getRig().gear.Amp?'Amp':'PrePedal1';
  refresh();
 }
 $('rigVolume').oninput=()=>{getRig().volume=+$('rigVolume').value;updateLevel();commit('Volume');setMessage(manualMessage)};
 $('rigFollow').onchange=()=>{
  $('followTone').checked=$('rigFollow').checked;
  $('followTone').onchange();
  setMessage($('rigFollow').checked?'Following song tones.':manualMessage);
 };
 $('editRig').onclick=$('showRig').onclick=open;
 $('rigClose').onclick=()=>dialog.close();
 $('rigName').oninput=()=>$('toneName').value=$('rigName').value;
 $('rigName').onkeydown=e=>{if(e.key==='Enter')$('rigSave').click()};
 return {refresh,summary,setMessage,open};
}
