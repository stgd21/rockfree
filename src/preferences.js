import {storageKey} from './assets.js';
import {restoreRig} from './rig.js';

const portable={
 'preferred-arrangement':['Lead','Rhythm','Bass'],
 'tape-order':['title','artist'],
 'deck-sounds':['on','off']
};
const tonesKey=storageKey('tones-v1');

export function readTones(store){
 const tones=JSON.parse(store.getItem(tonesKey)||'[]');
 if(!Array.isArray(tones))throw Error('Cannot read saved tones.');
 return tones.filter(t=>t&&typeof t.name==='string'&&Array.isArray(t.fx));
}

export function exportPreferences(store){
 const settings={};
 for(const [key,values] of Object.entries(portable)){
  const value=store.getItem(storageKey(key));
  settings[key]=values.includes(value)?value:values[0];
 }
 return {format:'rockfree-settings',version:1,settings,tones:readTones(store)};
}

// An import only touches portable choices and adds presets. Local device
// IDs, microphone access, gain, monitoring and library links stay put.
export function importPreferences(data,store){
 if(!['rockfree-settings','fretlab-settings'].includes(data?.format)||data.version!==1||!data.settings||!Array.isArray(data.tones))throw Error('Invalid settings');
 const writes=new Map();
 for(const [key,values] of Object.entries(portable)){
  const value=data.settings[key];
  if(!values.includes(value))throw Error('Invalid choice');
  writes.set(storageKey(key),value);
 }
 const existing=readTones(store);
 const names=new Set(existing.map(t=>t.name));
 const ranges=[[0,100],[0,100],[0,60],[80,700]];
 const additions=[];
 for(const t of data.tones){
  if(typeof t?.name!=='string'||!t.name.trim()||!Array.isArray(t.fx)||t.fx.length!==4||
   !t.fx.every((n,i)=>['number','string'].includes(typeof n)&&+n>=ranges[i][0]&&+n<=ranges[i][1])||
   !(t.rig?.gear||Number.isInteger(t.amp)))throw Error('Invalid tone');
  if(names.has(t.name))continue;
  names.add(t.name);
  additions.push({name:t.name,rig:restoreRig(t),fx:t.fx.map(String)});
 }
 if(additions.length)writes.set(tonesKey,JSON.stringify([...existing,...additions]));
 const undo=[];
 try{
  for(const [key,value] of writes){
   const prior=store.getItem(key);
   store.setItem(key,value);
   undo.push([key,prior]);
  }
 }catch(error){
  for(const [key,prior] of undo.reverse()){
   if(prior===null)store.removeItem(key);
   else store.setItem(key,prior);
  }
  throw error;
 }
 return additions.length;
}

export function rememberAudio($,host=window){
 const ids=['output','backingVolume','offset','monitor','channel','externalRig'];
 for(const id of ids){
  const field=$(id),key=storageKey('audio-'+id);
  if(!field)continue;
  const toggle=id==='monitor'||id==='externalRig';
  try{
   const saved=host.localStorage.getItem(key);
   if(toggle){
    if(saved==='on'||saved==='off')field.checked=saved==='on';
   }else if(id==='channel'){
    if(saved==='0'||saved==='1')field.value=saved;
   }else if(saved!==null&&saved!==''&&+saved>=+field.min&&+saved<=+field.max)field.value=saved;
  }catch{}
  field.addEventListener('change',()=>{
   try{host.localStorage.setItem(key,toggle?(field.checked?'on':'off'):field.value)}catch{}
  });
 }
}
