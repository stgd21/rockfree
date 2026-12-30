import {transpose} from './pitch.js';
import {clamp,db,nt,delay,filter,sat,lowpass,highpass,pass} from './core.js';

function oscillator(sr,start=0){
 let phase=start;
 return (rate,wave=0,width=50)=>{
  phase+=rate/sr;
  if(phase>=1)phase-=Math.floor(phase);
  if(wave===1)return 1-4*Math.abs(phase-.5);
  if(wave===2)return phase<clamp(width*.01,.05,.95)?1:-1;
  if(wave===3)return 2*phase-1;
  if(wave===4)return 1-2*phase;
  return Math.sin(2*Math.PI*phase);
 };
}

// Tape/analogue lines and paired studio taps have separate dry, return,
// and feedback laws. Loop gains are bounded even for self-oscillating
// presets. Keep the dry input in the current render quantum.
export function echo({type,p},stage,sr,side){
 const {key,v,authoredTimes}=stage,stereo=type==='stereo';
 const j=side<0?10:14;
 function tapTime(index){
  const id=index===10?'TimeL':'TimeR';
  return v[id]!=null&&authoredTimes?.[id]!==v[id]?v[id]/1000:p[index];
 }
 const time=stereo?tapTime(j):p[6]*.001;
 const offset=key==='Rack_TapeEcho'?1+side*.055*nt(v.Stereo):1;
 const samples=time*sr*offset,line=delay(sr,time*offset+.011);
 const dry=stereo?db(p[2]):p[0]*.01,wet=stereo?db(p[3]):p[1]*.01;
 const feedback=stereo?db(p[j+1]):p[7]*.01;
 const cross=stereo?db(p[j+2]):0;
 const tap=stereo?tapTime(side<0?14:10)*sr:0;
 const back=stereo?delay(sr,tap/sr+.005):null;
 const shape=stereo?filter('shelf',p[7],.707,p[6],sr):filter('low',p[4],clamp(p[5],.24,1.15),0,sr);
 const hp=stereo?pass:filter('high',p[2],clamp(p[3],.24,1),0,sr);
 const lp=lowpass(key==='Bass_Pedal_BassEnbig'?1500+nt(v.Filter)*12000:stereo?19000:p[4],sr);
 const regen=clamp(feedback,0,.944);
 const gain=stereo?Math.min(1,.947/(regen+cross)):.97;
 const heat=stereo?.2:.65+2.8*p[8],wobble=stereo?0:sr*.00085*p[8];
 const wave=oscillator(sr,side>0?.11:0);
 return x=>{
  const y=lp(hp(shape(line.read(samples+wobble*wave(.67)))));
  const other=back?back.read(tap):0;
  if(back)back.write(y);
  line.write(sat((x+(regen*y+cross*other)*gain)*heat)/heat);
  return dry*x+wet*y;
 };
}

function echoCell(n,feedback,lp){
 const data=new Float32Array(n);
 let i=0;
 return x=>{
  const z=data[i];
  data[i]=x+lp(z)*feedback;
  if(++i===n)i=0;
  return z;
 };
}
function diffuser(n,g){
 const data=new Float32Array(n);
 let i=0;
 return x=>{
  const z=data[i],v=x-z*g;
  data[i]=v;
  if(++i===n)i=0;
  return z+g*v;
 };
}
const sizes={SpringReverb:.68,TubeSpring:.81,PlateVerb:.77,DigitalVerb:1.1,
 StudioChamber:.94,StudioPlate:.85,StudioVerb:1.36,AcousticEmulator:.54};
export function reverb({type,p},{key,v},sr,side){
 const spring=type==='spring',name=key.split('_').at(-1);
 const depth=spring?nt(v.Depth):nt(p[15]);
 const scale=sizes[name]*(.68+.65*depth)*(1+side*.015);
 const damping=spring?p[1]:p[11];
 const cutoff=clamp((spring?6800:10500)/Math.sqrt(Math.max(.5,damping))*
  (name==='DigitalVerb'?.27+nt(v.Tone):1),1200,16500);
 const seconds=clamp(spring?p[0]:p[10],.09,15);
 const diffuse=spring?.24:.41+depth*.32;
 const lines=[.0297,.0331,.0367,.0411].map(s=>{
  const n=Math.round(s*sr*scale)|1;
  return echoCell(n,Math.min(.983,10**(-3*n/(sr*seconds))),lowpass(cutoff,sr));
 });
 const d1=diffuser(Math.round(.0043*scale*sr)|1,diffuse);
 const d2=diffuser(Math.round(.0027*scale*sr)|1,diffuse*.85);
 const hp=highpass(spring?205:115,sr),lp=lowpass(cutoff,sr);
 const early=delay(sr,.08);
 const dry=db(spring?p[3]:p[60]);
 // A chamber has many more reflecting surfaces than these four combs.
 // Rebalance early and diffuse energy while retaining the mix law.
 const first=db(spring?p[4]:p[61]),late=db(spring?p[4]:p[62]);
 // Limit extra energy as returns approach unity to keep fully wet
 // and long-decay settings from swamping the next note.
 const wet=spring?1.45:Math.min(3.25,.9/Math.max(first,late));
 const predelay=sr*(spring?p[5]:.003+.011*depth);
 return x=>{
  const z=lp(hp(x)),reflections=early.read(predelay);
  early.write(z);
  const out=lines[0](z)-lines[1](z)+lines[2](z)+lines[3](z);
  return dry*x+wet*(first*.58*reflections+late*1.08*d2(d1(out)));
 };
}

export function pitchShift({p},{key,v},sr,side){
 const semitones=v.Pitch??p[6]*.01;
 const shift=transpose(sr,2**(semitones/12));
 const balance=Math.min(1,1+side*(nt(v.Pan)*2-1));
 const bass=key==='Pedal_BassEmulator',dry=bass?0:db(p[3]);
 const wet=balance*db(p[8])*(bass?1:db(p[4]));
 const tone=p[9]===6?filter('peak',p[11],p[12]||.8,p[10],sr):
  p[9]===2?filter('shelf',p[11],.707,p[10],sr):pass;
 const lp=lowpass(p[11]||12500,sr);
 return x=>x*dry+tone(lp(shift(x)))*wet;
}

export function amplitude({p},{key,v},sr,side){
 const wave=oscillator(sr,side>0?p[8]/360:0);
 const gain=db(p[9]),ring=key==='Pedal_RingMod';
 const mix=key==='Pedal_TremOle'?nt(v.Mix):1;
 const smooth=lowpass(200+nt(p[4])*2200,sr);
 return x=>{
  const w=wave(p[2],p[3],p[5]),mod=ring?w:smooth(w);
  const amount=p[1]*.01*mix;
  return x*gain*(1+amount*(ring?mod-1:.5*(mod-1)));
 };
}
export function modulation({p},{key,v},sr,side){
 const ms=p[0],mix=nt(p[1]),gain=db(p[16]);
 const base=sr*ms*.001;
 const depthFraction=key==='Pedal_BakedRotatoe'?nt(v.Depth):1;
 const depth=nt(p[10])*Math.min(ms*.93,key==='Pedal_ModDelay'?9:7)*sr*.001*depthFraction;
 const line=delay(sr,ms*.001+.015),wave=oscillator(sr,side>0?p[22]/360:0);
 const regen=clamp(p[7],-.956,.956);
 const smooth=lowpass(12+(1-nt(p[18]))*500,sr);
 const cut=key==='Bass_Pedal_BassChorus'?22+nt(v.LoFilter)*700:20;
 const hp=highpass(cut,sr),lp=lowpass(15500,sr);
 return x=>{
  const w=smooth(wave(p[9],key==='Pedal_MultiVibe'&&v.Waveform>=2?2:p[8],p[19]));
  const y=hp(lp(line.read(base+depth*w)));
  line.write(x+y*regen);
  return gain*(x+mix*(y-x));
 };
}

// Each phaser band has a separate pair of endpoints and cycle duration.
export function sweep({p},{key,v},sr,side){
 const bands=[],scale=key==='Bass_Pedal_BassPhase'?.4+1.2*nt(v.Filter):1;
 for(let j=0;j<36;j+=12){
  if(!p[j+5])continue;
  const lo=p[j+1]*scale,span=Math.log(p[j+8]/p[j+1]);
  const period=sr*.001*p[j+7],rate=sr/period;
  const a=p[j+4],b=p[j+9],q=p[j+2]||1;
  const wave=oscillator(sr,side>0?.24:0);
  const amount=p[j+3],end=p[j+11];
  let z1=0,z2=0,step=0,g=0,k=1,depth=0;
  bands.push(x=>{
   if((step++&7)===0){
    const u=.5+.5*wave(8*rate);
    g=Math.tan(Math.PI*clamp(lo*Math.exp(span*u),22,sr*.42)/sr);
    k=1/Math.max(.35,q+(p[j+10]-q)*u);
    depth=(db(a+(b-a)*u)-1)*(.6+.4*(amount+(end-amount)*u));
   }
   const bp=(z1+g*(x-z2))/(1+g*(g+k)),lp=z2+g*bp;
   z1=2*bp-z1;z2=2*lp-z2;
   return x+depth*k*bp;
  });
 }
 const mix=key==='Pedal_PlanePhase'?nt(v.Mix):1;
 return x=>{
  let y=x;
  for(let j=0;j<bands.length;j++)y=bands[j](y);
  return x+mix*(y-x);
 };
}
