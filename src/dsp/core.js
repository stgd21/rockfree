// Low latency, causal DSP primitives. Coefficients are computed at patch time.
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const db=x=>10**(x/20);
export const nt=(value,def=50)=>clamp((value??def)/100,0,1);
export const pass=x=>x;
export const sat=x=>x/Math.sqrt(1+x*x);
export const timeFactor=(ms,sr)=>1-Math.exp(-1000/(Math.max(.02,ms)*sr));

export function envelope(attack,release,sr){
 const rise=timeFactor(attack,sr),fall=timeFactor(release,sr);
 let value=0;
 return x=>{
  const abs=Math.abs(x);
  value+=(abs-value)*(abs>value?rise:fall);
  return value;
 };
}

export function lowpass(hz,sr){
 const k=1-Math.exp(-2*Math.PI*clamp(hz,8,.47*sr)/sr);
 let z=0;
 return x=>z+=k*(x-z);
}
export function highpass(hz,sr){
 const lp=lowpass(hz,sr);
 return x=>x-lp(x);
}

export function filter(type,hz,q,gain,sr){
 const f=clamp(hz,12,.47*sr),w=2*Math.PI*f/sr,s=Math.sin(w),c=Math.cos(w);
 const A=db(gain*.5),alpha=s/(2*q),k=2*Math.sqrt(A)*alpha;
 let b0,b1,b2,a0=1+alpha,a1=-2*c,a2=1-alpha;
 switch(type){
 case 'low': b0=b2=(1-c)*.5;b1=1-c;break;
 case 'high':b0=b2=(1+c)*.5;b1=-1-c;break;
 case 'band':b0=alpha;b1=0;b2=-alpha;break;
 case 'notch':b0=b2=1;b1=-2*c;break;
 case 'shelf':
  b0=A*(A+1-(A-1)*c+k);b1=2*A*(A-1-(A+1)*c);b2=A*(A+1-(A-1)*c-k);
  a0=A+1+(A-1)*c+k;a1=-2*(A-1+(A+1)*c);a2=A+1+(A-1)*c-k;break;
 case 'air':
  b0=A*(A+1+(A-1)*c+k);b1=-2*A*(A-1+(A+1)*c);b2=A*(A+1+(A-1)*c-k);
  a0=A+1-(A-1)*c+k;a1=2*(A-1-(A+1)*c);a2=A+1-(A-1)*c-k;break;
 default:
  b0=1+alpha*A;b1=-2*c;b2=1-alpha*A;a0=1+alpha/A;a2=1-alpha/A;
 }
 b0/=a0;b1/=a0;b2/=a0;a1/=a0;a2/=a0;
 let z1=0,z2=0;
 return x=>{
  const y=b0*x+z1;
  z1=b1*x-a1*y+z2;z2=b2*x-a2*y;
  return y;
 };
}
export function eq(sr,bands){
 const filters=bands.filter(b=>b&&b[2]!==0).map(([type,hz,gain=0,q=.707])=>filter(type,hz,q,gain,sr));
 return x=>{
  for(let i=0;i<filters.length;i++)x=filters[i](x);
  return x;
 };
}

// Fractional sample delay. The caller reads before writing the current sample.
export function delay(sr,seconds){
 const size=Math.ceil(sr*seconds)+4,buffer=new Float32Array(size);
 let index=0;
 return {
  write(x){buffer[index]=x;if(++index>=size)index=0},
  read(samples){
   let p=index-clamp(samples,1,size-2);
   if(p<0)p+=size;
   // Rounding a tiny negative fraction up to size is an exact wrap.
   if(p>=size)p=0;
   const i=Math.floor(p);
   return buffer[i]+(buffer[i+1===size?0:i+1]-buffer[i])*(p-i);
  }
 };
}

export function cycle(hz,sr,wave=0,initial=0){
 let p=initial;
 const step=hz/sr;
 return ()=>{
  p+=step;if(p>=1)p-=1;
  if(wave===1)return 1-4*Math.abs(p-.5);
  if(wave>=2)return p<(wave===3 ? .22 : wave===4 ? .78 : .5)?1:-1;
  return Math.sin(2*Math.PI*p);
 };
}

export function wetMix(process,mix){
 if(mix>=1)return process;
 if(mix<=0)return pass;
 return x=>x+(process(x)-x)*mix;
}

export function compressor(sr,threshold,ratio,attack,release,makeup=0){
 const detector=envelope(attack,release,sr);
 const limit=db(threshold),power=1/ratio-1,level=db(makeup);
 return x=>{
  const z=detector(x);
  return x*level*(z>limit?(z/limit)**power:1);
 };
}

// Evaluate two points per sample to soften the transition into clipping.
export function clipper(drive,bias=0,hard=0){
 let previous=0,priorOut=0;
 const offset=sat(bias);
 const shape=x=>{
  const z=drive*x+bias;
  const smooth=sat(z)-offset;
  return smooth+hard*(clamp(z,-1,1)-bias-smooth);
 };
 return x=>{
  const y=shape(x),mid=shape((x+previous)*.5);
  const out=.25*(priorOut+y)+.5*mid;
  previous=x;priorOut=y;
  return out;
 };
}
