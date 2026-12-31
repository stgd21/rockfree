import {storageKey} from './assets.js';

// One full-speed attack is worth one unit. A strum shares that unit
// across its playable strings. Never accumulate loop iterations.
export function masteryRecord(key,totals,store=globalThis){
 const storage=storageKey('mastery-v1-'+key);
 const total=totals.reduce((a,b)=>a+b,0);
 const best=totals.map(()=>0);
 let changed=false,available=true,timer;
 function merge(){
  try{
   const raw=store.localStorage.getItem(storage);
   if(!raw)return;
   const data=JSON.parse(raw);
   if(!Array.isArray(data.best)||data.best.length!==best.length||data.total!==total)return;
   data.best.forEach((value,i)=>{
    if(Number.isFinite(value)&&value>best[i]&&value<=totals[i])best[i]=value;
   });
  }catch{available=false}
 }
 function flush(){
  clearTimeout(timer);timer=null;
  if(!changed)return;
  merge();
  try{
   store.localStorage.setItem(storage,JSON.stringify({total,best,percentage:percent()}));
   changed=false;available=true;
  }catch{available=false}
 }
 function percent(){
  if(!total)return 0;
  const value=100*best.reduce((a,b)=>a+b,0)/total;
  return value>=99.999999?100:Math.min(99.9,Math.round(value*10)/10);
 }
 merge();
 return {
  total,percent,flush,
  get available(){return available},
  improve(part,credit){
   if(!Number.isFinite(credit)||credit<=best[part]||totals[part]===0)return;
   best[part]=Math.min(totals[part],credit);
   changed=true;
   if(!timer)timer=setTimeout(flush,850);
  }
 };
}
