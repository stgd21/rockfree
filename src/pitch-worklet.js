// Pass the selected channel straight through. A short, decimated history
// is shared by the tuner and the attack detector, before any amp or effects.
class GuitarMeter extends AudioWorkletProcessor {
 constructor(){
  super();
  this.port.onmessage=e=>{if(e.data?.dispose)this.disposed=true};
  this.ring=new Float32Array(1024);
  this.frame=new Float32Array(1024);
  this.diff=new Float32Array(512);
  this.decimate=Math.max(1,Math.round(sampleRate/12000));
  this.rate=sampleRate/this.decimate;
  this.pos=this.count=this.phase=this.sum=this.tick=this.n=0;
  this.energy=this.peak=this.high=this.previous=0;
  this.onset=-1;
  this.fast=this.bright=this.age=0;
 }
 pitch(){
  const x=this.frame,d=this.diff,sr=this.rate;
  // Look at the newest samples first. Only extend the YIN search to
  // bass lags if no shorter high-confidence period was found.
  const min=Math.floor(sr/1500),max=Math.min(500,Math.ceil(sr/29));
  let total=0,tau=0;
  for(let t=1;t<=max;t++){
   let sum=0;
   const width=Math.max(280,Math.ceil(sr*.028));
   for(let j=1024-width;j<1024;j++){
    const delta=x[j]-x[j-t];sum+=delta*delta;
   }
   total+=sum;d[t]=total>0?sum*t/total:1;
   if(t>min+1&&d[t-1]<.17&&d[t]>d[t-1]){tau=t-1;break}
  }
  if(!tau)return {hz:0,confidence:0};
  const a=d[tau-1],b=d[tau],c=d[tau+1],den=a-2*b+c;
  const period=tau+(den?(a-c)/(2*den):0);
  return {hz:sr/period,confidence:1-b};
 }
 process(inputs,outputs){
  if(this.disposed)return false;
  const x=inputs[0]?.[0],out=outputs[0]?.[0];
  if(!x)return true;
  if(out)out.set(x);
  // Locate the start of a possible pick inside this report. The attack
  // gate below still decides whether to count it as a new sound.
  const threshold=Math.max(.004,this.fast*2.5);
  for(const v of x){
   const level=Math.abs(v);
   if(this.onset<0&&level>=threshold)this.onset=this.n;
   this.energy+=v*v;this.peak=Math.max(this.peak,level);
   this.high+=(v-this.previous)**2;this.previous=v;
   this.n++;this.sum+=v;
   if(++this.phase===this.decimate){
    this.ring[this.pos]=this.sum/this.decimate;this.pos=(this.pos+1)&1023;
    this.count++;this.phase=0;this.sum=0;
   }
  }
  this.tick+=x.length;
  if(this.tick<sampleRate*.016)return true;
  const rms=Math.sqrt(this.energy/this.n),high=Math.sqrt(this.high/this.n);
  this.age+=this.n/sampleRate;
  const attack=rms>.0028&&this.age>.042&&(
   rms>this.fast*1.65+.0012||high>this.bright*2.35+.00035&&rms>this.fast*.72);
  if(attack)this.age=0;
  this.fast=.54*this.fast+.46*rms;
  this.bright=.6*this.bright+.4*high;
  const report={rms,peak:this.peak,hz:0,confidence:0,attack,rate:this.rate,
   onsetAge:this.onset<0?0:(this.n-this.onset)/sampleRate,
   time:typeof currentTime==='number'?currentTime+x.length/sampleRate:0};
  if(rms>.0025&&this.count>=this.rate*.026){
   for(let i=0;i<1024;i++)this.frame[i]=this.ring[(this.pos+i)&1023];
   Object.assign(report,this.pitch());
   // Structured clone takes a snapshot. No samples leave this page.
   report.samples=this.frame;
  }
  this.port.postMessage(report);
  this.onset=-1;
  this.tick=this.energy=this.high=this.peak=this.n=0;
  return true;
 }
}
registerProcessor('guitar-meter',GuitarMeter);
