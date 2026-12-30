// A parallel, input-only scope. No additional node in the monitor path.
// The same analyser sees the selected channel even with monitoring muted.
const clamp=x=>Math.max(0,Math.min(1,x));
export const TRACE_SIZE=144;
export function createSpeakerInput(){
 let analyser,buffer,rate,lastTime,state,source;
 function reset(){
  state={level:0,attack:0,bass:0,treble:0,revision:0,
         low:new Float32Array(TRACE_SIZE),high:new Float32Array(TRACE_SIZE)};
  lastTime=undefined;
 }
 function disconnect(){
  if(analyser){source.disconnect(analyser);analyser.disconnect();source=null}
  analyser=null;buffer=null;reset();
 }
 function connect(context,input){
  disconnect();
  rate=context.sampleRate;
  analyser=context.createAnalyser();
  analyser.fftSize=2**Math.ceil(Math.log2(rate*.04));
  buffer=new Float32Array(analyser.fftSize);
  source=input;input.connect(analyser);
 }
 function sample(now){
  if(!analyser)return null;
  if(analyser.context.state!=='running'){
   if(state.level)reset();
   return null;
  }
  const dt=lastTime===undefined?1/60:Math.max(0,Math.min(.12,(now-lastTime)/1000));
  lastTime=now;
  analyser.getFloatTimeDomainData(buffer);
  return traceInput(state,buffer,rate,dt);
 }
 return {connect,disconnect,reset,sample};
}

// Quick attack, slower release. Peak and short-window RMS also respond to
// chords, percussive mutes and noise that the single-note tuner cannot name.
export function traceInput(s,x,rate,dt){
 const end=x.length,start=end-Math.round(.016*rate);
 let dc=0;
 for(let i=0;i<end;i++)dc+=x[i];
 dc/=end;
 let peak=0,power=0,bass=0,treble=0,low=0;
 const mix=1-Math.exp(-2*Math.PI*240/rate);
 for(let i=0;i<end;i++){
  const v=x[i]-dc;
  low+=mix*(v-low);
  if(i<start)continue;
  peak=Math.max(peak,Math.abs(v));
  power+=v*v;bass+=low*low;treble+=(v-low)**2;
 }
 const rms=Math.sqrt(power/(end-start));
 const amount=.78*rms+.22*peak;
 const open=amount>(s.level>.06 ? .0016 : .003);
 const target=open?clamp((20*Math.log10(amount)+57)/46):0;
 const rise=Math.max(0,target-s.level);
 s.attack=Math.max(clamp(rise*1.9),s.attack*Math.exp(-dt/.085));
 s.level+=(target-s.level)*(1-Math.exp(-dt/(rise>0 ? .008 : .092)));
 if(!open&&s.level<.007){
  if(s.level){s.level=s.attack=s.bass=s.treble=0;s.low.fill(0);s.high.fill(0)}
  return null;
 }
 if(open){
  const strength=Math.sqrt(Math.max(power,1e-12));
  const approach=1-Math.exp(-dt/.036);
  s.bass+=(clamp(Math.sqrt(bass)/strength)-s.bass)*approach;
  s.treble+=(clamp(Math.sqrt(treble)/strength)-s.treble)*approach;
  // Phase-lock to a recent rising crossing. Fade the join of the circular
  // trace and use a real sample window, with no synthetic beat or oscillator.
  const span=Math.floor(rate*.024);
  const latest=end-span-1,earliest=Math.max(0,latest-Math.floor(rate*.014));
  let offset=latest;
  for(let i=latest;i>earliest;i--){
   if(x[i-1]<=dc&&x[i]>dc){offset=i;break}
  }
  const scale=1/Math.max(.002,peak,1.6*rms);
  const smoothing=1-Math.exp(-dt/.023);
  low=0;
  let j=0;
  for(let k=0;k<TRACE_SIZE;k++){
   const next=Math.floor((k+1)*span/TRACE_SIZE);
   let sum=0;
   const count=next-j;
   for(;j<next;j++){
    const v=x[offset+j]-dc;
    low+=mix*(v-low);
    sum+=v;
   }
   const v=sum/Math.max(1,count);
   const edge=clamp(Math.min(k,TRACE_SIZE-k)/8);
   s.low[k]+=(edge*Math.tanh((low*.85+v*.35)*scale)-s.low[k])*smoothing;
   s.high[k]+=(edge*Math.tanh((v*1.35-low*.75)*scale)-s.high[k])*smoothing;
  }
 }
 s.revision++;
 return s;
}
