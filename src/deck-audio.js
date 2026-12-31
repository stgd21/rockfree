import {assetURL} from './assets.js';
// The cassette preview has its own source and envelope. It never advances
// the arrangement playhead or contributes to the guitar pitch detector.
export function previewRegion(clip,backing,song){
 if(clip?.duration>0)return {buffer:clip,start:0,length:clip.duration,embedded:true};
 if(!backing?.duration)return null;
 const total=Math.min(song.duration||Infinity,backing.duration);
 const length=Math.min(24,total*.55);
 const entry=song.sections?.find(s=>/chorus|hook|refrain/i.test(s.name)&&s.time+length<=total);
 const start=Math.max(0,Math.min(total-length,entry?.time??song.notes?.[0]?.time??0));
 return {buffer:backing,start,length,embedded:false};
}
export function createAudition(context,output,report){
 let region,active;
 function stop(){
  const old=active;
  active=null;
  if(old){
   const now=context().currentTime;
   const gain=old.fade.gain;
   if(gain.cancelAndHoldAtTime)gain.cancelAndHoldAtTime(now);
   else{
    const level=gain.value;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(level,now);
   }
   gain.linearRampToValueAtTime(0,now+.025);
   old.node.stop(now+.03);
  }
  report(false,region);
 }
 function set(clip,backing,song){
  stop();
  region=previewRegion(clip,backing,song);
  report(false,region);
 }
 // An embedded clip can be ready well ahead of its full-length track.
 // Keep the prior region available for recovery if the track fails.
 function early(clip){
  const prior=region;
  set(clip);play();
  return ()=>{stop();region=prior;report(false,region)};
 }
 function play(){
  if(!region||active)return;
  const ctx=context(),now=ctx.currentTime;
  const {buffer,start,length}=region;
  const node=ctx.createBufferSource(),fade=ctx.createGain();
  node.buffer=buffer;node.connect(fade);fade.connect(output());
  const peak=.72;
  fade.gain.setValueAtTime(0,now);
  fade.gain.linearRampToValueAtTime(peak,now+Math.min(.16,length*.2));
  fade.gain.setValueAtTime(peak,now+length-Math.min(.55,length*.25));
  fade.gain.linearRampToValueAtTime(0,now+length);
  node.onended=()=>{
   node.disconnect();fade.disconnect();
   if(active?.node===node){active=null;report(false,region)}
  };
  node.start(now,start,length);
  active={node,fade,now};report(true,region);
 }
 function remaining(){
  return active?Math.max(0,region.length-(context().currentTime-active.now)):0;
 }
 return {set,play,stop,early,remaining,toggle(){if(active)stop();else play()}};
}

export function tapeSounds(ctx,enabled){
 const clips={};
 let lastTick=-1;
 for(const kind of ['tick','latch']){
  fetch(assetURL('tape-'+kind+'.wav')).then(r=>r.arrayBuffer()).then(bytes=>ctx.decodeAudioData(bytes))
   .then(buffer=>{clips[kind]=buffer}).catch(()=>{});
 }
 function play(kind,level,rate){
  if(!enabled()||!clips[kind]||ctx.state!=='running')return;
  const node=ctx.createBufferSource(),volume=ctx.createGain();
  node.buffer=clips[kind];node.playbackRate.value=rate;
  volume.gain.value=level;
  node.connect(volume);volume.connect(ctx.destination);
  node.onended=()=>{node.disconnect();volume.disconnect()};
  node.start();
 }
 return {
  hover(){
   if(ctx.currentTime-lastTick<.075)return;
   lastTick=ctx.currentTime;
   play('tick',.32,.97+Math.random()*.06);
  },
  latch(){play('latch',.53,1)}
 };
}
