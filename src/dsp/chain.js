import {clamp,db,nt,sat,pass} from './core.js';
import {cabinet} from './amps.js';
import {deviceProcessor} from './device.js';

export function processor(stage,sr,side=-1){
 switch(stage.kind){
 case 'Cabinet':return cabinet(stage,sr);
 case 'Input':
  {
   const gain=db(stage.trim),boost=nt(stage.drive);
   if(!boost)return x=>x*gain;
   const factor=1+35*boost;
   return x=>sat(x*gain*factor)*(.8-.35*boost);
  }
 case 'Output':
  {
   // Preserve relative preset balance with headroom for stacked effects.
   // The saved dB control follows a 1 dB per dB law. Above the knee,
   // reserve headroom for the separate delay send and the backing track.
   const gain=db(clamp(stage.volume+15,-45,15));
   return x=>{
    const y=x*gain,a=Math.abs(y);
    return a<.36?y:Math.sign(y)*(.36+.37*sat((a-.36)/.37));
   };
  }
 default:return deviceProcessor(stage,sr,side);
 }
}

const slots=['Input',...['PrePedal','Amp','Cabinet','PostPedal','Rack'].flatMap(slot=>
 slot==='Amp'||slot==='Cabinet'?[slot]:[1,2,3,4].map(i=>slot+i)),'Output'];
const stereoKinds=new Set(['Modulation','Tremolo & vibrato','Delay','Reverb']);
function channel(sr,side){
 const fade=Math.ceil(sr*.009),bySlot=new Map();
 let active=[],initialized=false;
 function patch(stages){
  active=[];
  for(const slot of slots){
   const stage=stages.get(slot);
   const prev=bySlot.get(slot);
   if(!stage&&!prev)continue;
   const id=stage?JSON.stringify(stage):'';
   if(prev?.id===id){
    if(stage||prev.fade>0)active.push(prev);
    continue;
   }
   const next={id,run:stage?processor(stage,sr,side):pass,
    before:prev?.run??pass,fade:initialized?fade:0};
   bySlot.set(slot,next);active.push(next);
  }
  initialized=true;
 }
 function run(x){
  for(let j=0;j<active.length;j++){
   const block=active[j];
   const out=block.run(x);
   if(block.fade>0){
    x=out+(block.before(x)-out)*(block.fade/fade);
    if(--block.fade===0)block.before=pass;
   }else x=out;
  }
  return Number.isFinite(x)?x:0;
 }
 return {patch,run};
}

// All slots run in one render quantum. Reuse untouched stages so a change to
// the amp doesn't cut off an unrelated delay or reset a modulation oscillator.
export function createChain(sr){
 const left=channel(sr,-1),fade=Math.ceil(sr*.009);
 let right=null,stereo=false,width=0,initialized=false;
 function patch(config){
  const stages=new Map(config.stages.map(s=>[s.slot,s]));
  stages.set('Input',{kind:'Input',drive:config.drive,trim:config.trim});
  stages.set('Output',{kind:'Output',volume:config.volume});
  left.patch(stages);
  stereo=config.stages.some(s=>stereoKinds.has(s.kind)||s.key==='Rack_StudioPitch');
  if(stereo&&!right)right=channel(sr,1);
  if(right)right.patch(stages);
  if(!initialized)width=stereo?fade:0;
  initialized=true;
 }
 function process(input,l,r){
  for(let i=0;i<l.length;i++){
   const sample=input?input[i]:0;
   const x=left.run(sample);
   l[i]=x;
   if(!right){if(r)r[i]=x;continue}
   // Fade across mono/stereo transitions too. A brand-new right channel
   // otherwise starts with cold filters and empty delay lines.
   const y=right.run(sample);
   if(r)r[i]=x+(y-x)*(width/fade);
   if(stereo)width=Math.min(fade,width+1);
   else if(--width<=0){width=0;right=null}
  }
 }
 return {patch,process};
}
