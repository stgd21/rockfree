// The pitch meter copies its input sample-for-sample. Route its output to
// exactly one destination so delay tails and gain cannot leak into direct mode.
export function monitorRoute(ctx,meter,master,amps){
 let rack,external;
 function clear(){
  meter.disconnect();
  if(rack){
   amps.disconnect();
   for(const node of Object.values(rack))node.disconnect();
   rack=null;
  }
 }
 function route(direct){
  if(external===direct)return;
  clear();
  if(direct){
   meter.connect(master);
  }else{
   const filter=ctx.createBiquadFilter(),echo=ctx.createDelay(1);
   const feedback=ctx.createGain(),wet=ctx.createGain(),limiter=ctx.createWaveShaper();
   rack={filter,echo,feedback,wet,limiter};
   filter.type='lowpass';filter.Q.value=-3;
   feedback.gain.value=.28;wet.gain.value=0;
   const curve=new Float32Array(4097);
   for(let i=0;i<curve.length;i++){
    const v=i/2048-1;
    curve[i]=Math.abs(v)<.8?v:Math.sign(v)*(.8+.18*Math.tanh((Math.abs(v)-.8)/.18));
   }
   limiter.curve=curve;limiter.oversample='none';
   amps.connect(ctx,meter,filter);
   filter.connect(limiter);filter.connect(echo);
   echo.connect(feedback);feedback.connect(echo);
   echo.connect(wet);wet.connect(limiter);limiter.connect(master);
  }
  external=direct;
 }
 function apply($){
  const now=ctx.currentTime;
  route($('externalRig').checked);
  master.gain.setTargetAtTime($('monitor').checked?+$('output').value/100:0,now,.015);
  if(external)return;
  amps.apply();
  const {filter,echo,wet}=rack;
  const brightness=+$('tone').value;
  filter.frequency.setTargetAtTime(Math.min(ctx.sampleRate*.47,brightness<=55?1000*15**(brightness/55):15000+(brightness-55)*160),now,.02);
  echo.delayTime.setTargetAtTime(+$('delay').value/1000,now,.04);
  wet.gain.setTargetAtTime(+$('echo').value/100,now,.02);
 }
 return {apply,disconnect:clear};
}
