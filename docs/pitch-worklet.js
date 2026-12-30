// Independent YIN-style single-pitch estimator. Not Rocksmith's detection engine.
class GuitarMeter extends AudioWorkletProcessor {
 constructor(){super();this.port.onmessage=e=>{if(e.data?.dispose)this.disposed=true};this.ring=new Float32Array(1024);this.frame=new Float32Array(1024);this.diff=new Float32Array(512);this.pos=0;this.count=0;this.decimate=Math.max(1,Math.round(sampleRate/12000));this.phase=0;this.sum=0;this.tick=0;this.energy=0;this.peak=0;this.n=0;}
 process(inputs,outputs){if(this.disposed)return false;const x=inputs[0]?.[0],out=outputs[0]?.[0];if(!x)return true;if(out)out.set(x);for(const v of x){this.energy+=v*v;this.peak=Math.max(this.peak,Math.abs(v));this.n++;this.sum+=v;if(++this.phase===this.decimate){this.ring[this.pos]=this.sum/this.decimate;this.pos=(this.pos+1)%1024;this.count++;this.phase=0;this.sum=0;}}
  this.tick+=x.length;if(this.tick>=sampleRate/20){this.tick=0;const rms=Math.sqrt(this.energy/Math.max(1,this.n)),peak=this.peak;this.energy=0;this.peak=0;this.n=0;let hz=0,confidence=0;
   if(rms>.003&&this.count>=1024){for(let i=0;i<1024;i++)this.frame[i]=this.ring[(this.pos+i)%1024];let total=0;this.diff[0]=1;const sr=sampleRate/this.decimate,max=Math.min(510,Math.floor(sr/65)),min=Math.floor(sr/1400);let tau=0;
    for(let t=1;t<=max;t++){let sum=0;for(let j=0;j<512;j++){const d=this.frame[j]-this.frame[j+t];sum+=d*d;}total+=sum;this.diff[t]=total?sum*t/total:1;}
    for(let t=min;t<max-1;t++){if(this.diff[t]<.14){while(t+1<max&&this.diff[t+1]<this.diff[t])t++;tau=t;break;}}
    if(tau){const a=this.diff[tau-1],b=this.diff[tau],c=this.diff[tau+1],den=a-2*b+c;const refined=tau+(den?(a-c)/(2*den):0);hz=sr/refined;confidence=1-b;}
   }this.port.postMessage({rms,peak,hz,confidence});}return true;
 }
}
registerProcessor('guitar-meter',GuitarMeter);
