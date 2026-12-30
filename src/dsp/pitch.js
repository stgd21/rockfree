// Time-domain pitch transposition with waveform-matched overlaps. Both
// heads advance at the requested playback rate. Move the quiet head to
// a matching part of the waveform at each handoff. A fixed jump length
// can cancel low notes or change the perceived pitch of a steady string.
export function transpose(sr,ratio){
 if(ratio===1)return x=>x;
 const drift=1-ratio;
 const hop=Math.max(8,Math.ceil(sr*Math.min(.026,.012/Math.abs(drift))));
 const min=Math.ceil(Math.max(0,-2*hop*drift))+3;
 const spread=Math.ceil(sr*.0255),max=min+spread,target=min+spread*.42;
 const stride=Math.max(2,Math.round(sr/6300)),count=60;
 const length=max+Math.ceil(Math.max(0,2*drift*hop))+count*stride+32;
 // A mirrored ring keeps the hot correlation loop free of wrap branches.
 const data=new Float32Array(length*2),ref=new Float32Array(count);
 const blend=Float32Array.from({length:hop},(_,i)=>.5-.5*Math.cos(Math.PI*i/hop));
 let write=0,age=0,current=target+drift*hop,next=target;
 function sample(lag){
  const p=write+length-lag,i=Math.floor(p);
  return data[i]+(data[i+1]-data[i])*(p-i);
 }
 let energy=0;
 function difference(lag){
  let e=0,p=write+length-lag;
  for(let j=0;j<count;j++,p-=stride){
   const delta=data[p]-ref[j];
   e+=delta*delta;
  }
  // Break ties between successive cycles in favour of the nominal lag.
  const bias=(lag-target)/spread;
  return e+energy*.00015*bias*bias;
 }
 function align(){
  energy=0;
  for(let j=0;j<count;j++){
   const x=sample(current+j*stride);
   ref[j]=x;energy+=x*x;
  }
  if(energy<1e-10)return target;
  let best=min,error=Infinity;
  for(let i=min;i<=max;i+=stride){
   const v=difference(i);
   if(v<error){error=v;best=i}
  }
  const l=Math.max(min,best-stride),r=Math.min(max,best+stride);
  for(let i=l;i<=r;i++){
   const v=difference(i);
   if(v<error){error=v;best=i}
  }
  const a=difference(best-1),b=difference(best+1),d=a+b-2*error;
  const offset=d>1e-14 ? .5*(a-b)/d:0;
  return best+Math.max(-.5,Math.min(.5,offset));
 }
 return x=>{
  data[write]=data[write+length]=x;
  if(age===hop){
   current=next;
   next=align();
   age=0;
  }
  const a=sample(current),y=a+(sample(next)-a)*blend[age++];
  current+=drift;next+=drift;
  if(++write===length)write=0;
  return y;
 };
}
