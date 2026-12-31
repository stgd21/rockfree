import profiles from './control-models.json' with {type:'json'};
import {clamp} from './core.js';

// Every curve is [control, units, x0, y0, shape0, x1, y1, shape1, ...].
// Interpolate in control space *before* converting to dB or Hz.
// Shape names and scaling cross-checked against wwiser's bnode_rtpc.
function blend(u,shape){
 switch(shape){
 case 0:return 1-(1-u)**3;
 case 1:return Math.sin(Math.PI*.5*u);
 case 2:return u*(1.5-.5*u);
 case 3:return u<.5?.5*Math.sin(Math.PI*u):1-.5*Math.sin(Math.PI*u);
 case 5:return .5-.5*Math.cos(Math.PI*u);
 case 6:return u*(.5+.5*u);
 case 7:return 1-Math.cos(Math.PI*.5*u);
 case 8:return u*u*u;
 case 9:return 0;
 default:return u;
 }
}
export function curveValue(c,x){
 let i=2;
 while(i+3<c.length&&x>=c[i+3])i+=3;
 let y=c[i+1];
 if(i+3<c.length&&x>c[i]){
  const u=(x-c[i])/(c[i+3]-c[i]);
  y+=(c[i+4]-y)*blend(u,c[i+2]);
 }
 if(c[1]===1)return y===0?0:-20*Math.sign(y)*Math.log10(Math.max(.00001585,1-Math.abs(y)));
 return c[1]===2?10**y:y;
}

// A small number of Rockfree controls have different units from their
// underlying curve axes. Keep saved/legacy rig values in their own units.
function axis(key,name,x){
 if(key==='Bass_Amp_HT400B'&&/^(Bass|Mid|Treble)$/.test(name))return (x+12)*100/24;
 if(/^(Pedal_AutoVibe|Pedal_TremOle|Pedal_RingMod)$/.test(key)){
  if(name==='Attack')return (x-1)*100/249;
  if(name==='Release')return (x-10)*100/990;
 }
 if(key==='Bass_Pedal_BassEnbig'&&name==='Rate')return (x-.1)*100/9.9;
 if(key==='Bass_Pedal_BassWah'&&name==='Speed')return x*5;
 if(key==='Rack_TapeEcho'&&name==='Filter')return x*50;
 return x;
}
export function profileFor({key,v,extra}){
 return profiles[key].map(([type,base,curves])=>{
  // Individual mutable parameter arrays belong to this channel only.
  const p=new Float64Array(66),motion=[];
  for(const id in base)p[id]=base[id];
  for(const id in curves){
   const c=curves[id],name=c[0];
   // An optional song parameter only overrides the static setting when
   // explicitly present. It has no corresponding front-panel control.
   if(name.startsWith('?')){
    const x=extra?.[name.slice(1)];
    if(Number.isFinite(x))p[id]=curveValue(c,x);
   }else if(name.startsWith('$env')){
    motion.push({meter:+name.slice(4),id:+id,curve:c});
    p[id]=curveValue(c,c[2]);
   }else{
    const x=axis(key,name,v[name]??c[2]);
    p[id]=curveValue(c,x);
    // Older manifests allow extended time/frequency ranges.
    if(type==='echo'&&name==='Time'&&x>1000)p[id]=clamp(x,1000,2000);
    if(key==='Rack_StudioEQ'&&x<c[2]&&name.endsWith('Freq'))p[id]=1000*x;
   }
  }
  return {type,p,motion};
 });
}
