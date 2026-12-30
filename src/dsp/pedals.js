import {clamp,db,nt,filter,clipper,highpass,pass,compressor,envelope,timeFactor} from './core.js';
import {curveValue} from './profiles.js';

// A meter is inserted at its own position in the chain. It observes the
// filters and input gain ahead of it, without changing the audible signal.
export function meterStage(p,sr,meters){
 const index=meters.length;
 meters.push(p[2]);
 const rise=timeFactor(p[0]*1000,sr),fall=timeFactor(1000*p[1],sr);
 const hold=p[6]*sr;
 let level=0,held=0,i=0;
 return x=>{
  const a=Math.abs(x);
  if(a>=level){level+=rise*(a-level);held=hold}
  else if(held--<=0)level+=fall*(a-level);
  if((i++&15)===0)meters[index]=clamp(20*Math.log10(level+1e-9),p[2],p[3]);
  return x;
 };
}
export function controlRate(run,{motion,p},meters){
 if(!motion.length)return run;
 let n=0;
 return x=>{
  if((n++&15)===0){
   for(let i=0;i<motion.length;i++){
    const a=motion[i];
    p[a.id]=curveValue(a.curve,meters[a.meter]);
   }
  }
  return run(x);
 };
}

const toneFilters=['shelf','peak','air','low','high','band'];
const eqFilters=['low','high','band','notch','shelf','air','peak'];
// Topology-preserving state variable for moving cutoffs, resonance and gain.
// Smooth the control updates with the same integrator states throughout.
function trackingBand(type,p,j,sr){
 let z1=0,z2=0,n=0,k=1,g=0,A=1,dg=0,dk=0,da=0;
 return x=>{
  if((n++&15)===0){
   const f=clamp(p[j+2],20,.42*sr),q=clamp(p[j+3],.1,15);
   const a=type==='peak'?db(p[j+1]*.5):1;
   dg=(Math.tan(Math.PI*f/sr)-g)/16;
   dk=(1/(q*a)-k)/16;
   da=(a-A)/16;
  }
  g+=dg;k+=dk;A+=da;
  const bp=(z1+g*(x-z2))/(1+g*(g+k)),lp=z2+g*bp;
  z1=2*bp-z1;z2=2*lp-z2;
  if(type==='low')return lp;
  if(type==='high')return x-k*bp-lp;
  if(type==='band')return k*bp;
  return x+k*(A*A-1)*bp;
 };
}
function bandStack(node,sr,start,count,step){
 const {p,motion}=node,bands=[];
 const types=step===10?toneFilters:eqFilters;
 for(let j=start;j<start+count*step;j+=step){
  if(!p[j+4])continue;
  const type=types[p[j]]??'peak';
  if(motion.some(m=>m.id>=j&&m.id<j+4)){
   bands.push(trackingBand(type,p,j,sr));continue;
  }
  const shelf=type==='shelf'||type==='air';
  if((shelf||type==='peak')&&Math.abs(p[j+1])<.0001)continue;
  bands.push(filter(type,p[j+2],shelf?Math.SQRT1_2:clamp(p[j+3],.1,15),p[j+1],sr));
 }
 if(!bands.length)return pass;
 return x=>{
  for(let i=0;i<bands.length;i++)x=bands[i](x);
  return x;
 };
}

export function equalizer(node,sr){
 const shape=bandStack(node,sr,0,3,5),level=db(node.p[15]);
 return x=>level*shape(x);
}
export function toneStack(node,sr){
 const {p,motion}=node;
 const pre=bandStack(node,sr,0,3,10),post=bandStack(node,sr,30,3,10);
 const mode=p[60],mix=nt(p[65]),level=db(p[64]),dynamic=motion.some(m=>m.id===64);
 let drive=pass;
 if(mode){
  const gain=nt(p[61]),rect=nt(p[63]),tone=nt(p[62]);
  const shape=clipper(1+gain**1.7*[0,22,42,78,28][mode],rect*.25,[0,.13,.7,.91,.36][mode]);
  const dc=highpass(27,sr),bright=filter('air',2500,.707,(tone-.5)*8,sr);
  drive=x=>{
   const y=shape(x);
   return bright(dc(y+rect*(Math.abs(y)-y)));
  };
 }
 return x=>{
  const wet=post(drive(pre(x)));
  return (x+(wet-x)*mix)*(dynamic?db(p[64]):level);
 };
}

export function dynamics({type,p},sr){
 if(type==='gate'){
  // Map the game meter to the quieter, unboosted USB cable level.
  const threshold=db(p[0]-13),follow=envelope(.25,12,sr);
  const rise=timeFactor(1000*p[2],sr),fall=timeFactor(1000*p[3],sr);
  let g=0,open=false;
  return x=>{
   open=follow(x)>threshold*(open?.71:1);
   g+=((open?1:0)-g)*(open?rise:fall);
   return x*g;
  };
 }
 if(type==='limit'){
  // No lookahead. Catch the detector's initial transient in a soft knee.
  const comp=compressor(sr,p[0],p[1],p[2]*1000,p[3]*1000,p[4]);
  return x=>Math.tanh(comp(x));
 }
 return compressor(sr,p[0],Math.max(1,p[1]),p[2]*1000,p[3]*1000,p[4]);
}
