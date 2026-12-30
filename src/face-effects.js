import {groups,gearFor,slotLabel} from './rig.js';

export function renderEffects(parent,gear,open,bypass){
 parent.replaceChildren();
 for(const {name,slots} of groups){
  if(slots.includes('Amp'))continue;
  const group=document.createElement('div');
  const label=document.createElement('b');
  label.textContent=name;
  group.className='fx-bank';
  const first=slots.find(s=>!gear[s]);
  const row=document.createElement('div');
  row.className='fx-row';
  for(const slot of slots){
   const device=gear[slot],spec=gearFor(device?.key);
   if(!device&&slot!==first)continue;
   const box=document.createElement('div');
   box.className='fx-unit';
   box.dataset.slot=slot;
   const edit=document.createElement('button');
   edit.className='fx-name';
   const title=spec?.name||device?.key;
   if(device){
    const switcher=document.createElement('button');
    switcher.className='fx-footswitch';
    switcher.title=(device.bypass?'Enable ':'Bypass ')+title;
    switcher.setAttribute('aria-label',switcher.title);
    switcher.setAttribute('aria-pressed',String(!device.bypass));
    switcher.disabled=!spec;
    switcher.onclick=()=>{bypass(slot);parent.querySelector('[data-slot="'+slot+'"] .fx-footswitch')?.focus({preventScroll:true})};
    box.append(switcher);
    edit.textContent=title;
    edit.title='Edit '+title+' · '+slotLabel(slot);
    box.classList.toggle('off',!!device.bypass);
    box.dataset.kind=spec?.kind||'';
   }else{
    edit.textContent=slots.some(s=>gear[s])?'＋':'＋ Add';
    edit.title='Add to '+slotLabel(slot);
    box.classList.add('empty');
   }
   edit.onclick=()=>open(slot);
   edit.setAttribute('aria-label',edit.title);
   box.append(edit);row.append(box);
  }
  group.append(label,row);parent.append(group);
 }
}
