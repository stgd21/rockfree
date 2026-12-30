import {assetURL,storageKey} from './assets.js';
import {rememberAudio} from './preferences.js';
import {createAudition,tapeSounds} from './deck-audio.js';
import {mountDeck} from './deck.js';
import {indexAt} from './phrase-map.js';
import {countIn} from './count-in.js';
import {mountPhraseStrip} from './phrase-strip.js';
import {mountAmps} from './amps.js';
import {mountSongData} from './song-data.js';
import {authoredDensity} from './note-spacing.js';
import {mountSpacing} from './spacing-control.js';
import {alignDurations,arrangementTuning,choiceLabels,defaultArrangement,songKey} from './arrangements.js';
import {mountNotationGuide} from './notation-guide.js';
import {createHighway} from './highway.js';
import {createSpeakerInput} from './speaker-input.js';
const speakerInput=createSpeakerInput();

const $=id=>document.getElementById(id);
rememberAudio($);
const amps=mountAmps($,applyEffects);
const retainSongData=mountSongData();
const syncSpacing=mountSpacing($,value=>highway?.setSpacing(value));

const standard=[40,45,50,55,59,64],colors=['#ed8b79','#e5c478','#a5c67d','#76bba6','#7da8cd','#bb9ed0'];

let ctx,backingGain,stream,source,splitter,meter,pre,toneFilter,echoNode,feedback,wet,limiter,master;

let audioBuffer,player,playing=false,started=0,position=0,arrangements=[],arrangement,hitSet=new Set(),lastMidi=null,busy=false,connectionBusy=false,connected=false;

const demoNotes=Array.from({length:24},(_,i)=>({time:1+i*.6,string:[0,0,1,1,2,2,3,2][i%8],fret:[0,3,0,2,0,2,0,2][i%8],sustain:.32}));

const demo={name:'Lead · demo',title:'First light',artist:'An original warm-up · try the player before plugging in',duration:17,tuning:[0,0,0,0,0,0],capo:0,notes:demoNotes,beats:Array.from({length:29},(_,i)=>({time:i*.6,beat:i%4,measure:Math.floor(i/4)})),sections:[{name:'Warm-up',time:0}],phrases:Array.from({length:6},(_,i)=>({time:i?1+i*2.4:0,end:i===5?17:1+(i+1)*2.4}))};

arrangements=[demo];arrangement=demo;

function status(message,error=false){$('songStatus').textContent=message;$('songStatus').classList.toggle('error',error);}

let sounds;
async function context(resume=true){
 if(!ctx){
  ctx=new AudioContext({latencyHint:0.005});
  backingGain=ctx.createGain();backingGain.gain.value=+$('backingVolume').value;
  backingGain.connect(ctx.destination);
  sounds=tapeSounds(ctx,()=>$('deckSounds')?.checked);
 }
 if(resume&&ctx.state!=='running')await ctx.resume();
 return ctx;
}
const audition=createAudition(()=>ctx,()=>backingGain,(active,region)=>{
 const button=$('preview');
 button.setAttribute('aria-pressed',String(active));
 button.querySelector('span').textContent=active?'Stop preview':'Preview';
 button.querySelector('time').textContent=region?Math.ceil(region.length)+'s':'';
 button.title=region?.embedded?'Embedded song preview':'Short excerpt from the current track';
});

const countdown=countIn($('highwayView'),startPlayback);
let hasPlayed=false;
function clock(){return playing?position+(ctx.currentTime-started):position;}

function pause(){
 countdown.cancel();
 if(!playing)return;
 position=clock();playing=false;
 if(player){
  player.onended=null;
  try{player.stop()}catch{}
  player.disconnect();player=null;
 }
 deck.playing(false);
}

function startPlayback(){
 if(playing||!audioBuffer)return;
 audition.stop();deck.hide();
 if(position>=arrangement.duration-.002)position=0;
 const next=ctx.createBufferSource();
 next.buffer=audioBuffer;next.connect(backingGain);
 next.onended=()=>{
  if(player!==next||!playing)return;
  if($('loop').checked&&+$('loopB').value>=arrangement.duration-.05&&+$('loopA').value<arrangement.duration-.25){
   seek(+$('loopA').value);
   return;
  }
  pause();position=0;hasPlayed=false;deck.show();
 };
 next.start(0,Math.min(position,audioBuffer.duration-.001));
 player=next;started=ctx.currentTime;playing=true;hasPlayed=true;
 deck.playing(true);
}

function preview(t){position=Math.max(0,Math.min(arrangement.duration,t))}

function seek(t){
 const was=playing;
 pause();preview(t);hitSet.clear();updateHits();
 if(was&&position<arrangement.duration)startPlayback();
}

function demoAudio(){const b=ctx.createBuffer(1,Math.ceil(demo.duration*ctx.sampleRate),ctx.sampleRate),out=b.getChannelData(0);for(const n of demo.notes){const f=440*2**((standard[n.string]+n.fret-69)/12),start=Math.floor(n.time*ctx.sampleRate);for(let i=0;i<ctx.sampleRate*.48;i++){const t=i/ctx.sampleRate;out[start+i]+=.23*(1-Math.exp(-t*160))*Math.exp(-t*8)*(Math.sin(2*Math.PI*f*t)+.28*Math.sin(4*Math.PI*f*t)+.1*Math.sin(6*Math.PI*f*t));}}return b;}

function preparePart(a,view){
 highway?.prepare(a,view);
 strip.prepare(a,amps.timeline(a));
}

function chooseArrangement(i,newSong=false){
 const next=arrangements[i];
 if(!next||(!newSong&&arrangement===next))return;
 const reset=newSong||songKey(next)!==songKey(arrangement);
 if(reset){
  strip.cancel();pause();position=0;hasPlayed=false;
  $('loopA').value=0;$('loopB').value=next.duration;$('loop').checked=false;
 }
 // During a part switch the AudioBufferSource, start time, loop points,
 // audio routing and the current play/pause state stay exactly as they are.
 arrangement=next;
 hitSet.clear();updateHits();
 $('arrangement').value=String(i);
 $('songTitle').textContent=next.title;$('songArtist').textContent=next.artist;
 $('noteCount').textContent=next.notes.length.toLocaleString()+' notes';
 const tuning=next.tuning||[];
 $('tuningLabel').textContent=tuning.every(n=>n===0)?'STANDARD TUNING':tuning.map(n=>(n>0?'+':'')+n).join(' / ');
 if(next.capo>0)$('tuningLabel').textContent+=' · CAPO '+next.capo;
 syncSpacing(next,authoredDensity(next.dynamicVisualDensity));
}

async function togglePlayback(){
 if(busy||strip.scrubbing()||deck.loading())return;
 if(playing||countdown.active()){deck.show();return}
 try{
  await context();
  if(!audioBuffer&&arrangement===demo)audioBuffer=demoAudio();
  if(!audioBuffer||playing||countdown.active()||busy||deck.loading()||strip.scrubbing())return;
  if(hasPlayed||position>0){
   audition.stop();deck.hide();countdown.begin();
  }else startPlayback();
 }catch(e){status(e.message,true);deck.notice(e.message)}
}
$('play').onclick=togglePlayback;

$('restart').onclick=()=>{if(!busy&&!deck.loading()&&!strip.scrubbing())seek(0)};$('arrangement').onchange=e=>{if(!busy&&!deck.loading())chooseArrangement(+e.target.value)};$('backingVolume').oninput=e=>{if(backingGain)backingGain.gain.setTargetAtTime(+e.target.value,ctx.currentTime,.02);};

function workerTask(url,data,timeout=60000,awaitReady=false){return new Promise((resolve,reject)=>{const w=new Worker(assetURL(url));const timer=setTimeout(()=>{w.terminate();reject(Error('Song processing took too long. Try a smaller song file.'));},timeout);const finish=(fn,v)=>{clearTimeout(timer);w.terminate();fn(v);};w.onerror=e=>finish(reject,Error(e.message||'Song worker failed.'));w.onmessage=e=>{if(e.data.ready){w.postMessage(data,[data]);return;}if(e.data.error)finish(reject,Error(e.data.error));else finish(resolve,e.data);};if(!awaitReady)w.postMessage(data,[data.bytes]);});}

async function decodeAudio(wem){
 const {wav}=await workerTask('decode-worker.js',wem.buffer,90000,true);
 return ctx.decodeAudioData(wav);
}
async function loadFile(entry,showTape){
 const {file,key}=entry;
 if(file.size>160*1024*1024){status('Choose an individual song PSARC under 160 MB.',true);return}
 strip.cancel();pause();busy=true;
 $('load').disabled=$('play').disabled=$('arrangement').disabled=true;
 status('Reading '+file.name+' locally…');
 try{
  await context();
  const {song,views}=await workerTask('song-worker.js',{bytes:await file.arrayBuffer(),key});
  if(entry.needsCover){
   entry.cover=song.cover;entry.needsCover=false;
   showTape?.();
  }
  status('Arrangements loaded. Decoding backing audio in your browser…');
  let decoded,clip;
  try{
   [decoded,clip]=await Promise.all([decodeAudio(song.wem),song.previewWem?decodeAudio(song.previewWem).catch(()=>null):null]);
  }catch{throw Error('Could not play this backing track. Choose a different song PSARC.')}
  const indices=song.arrangements.map((a,i)=>i).filter(i=>!key||songKey(song.arrangements[i])===key);
  if(!indices.length)throw Error('Song unavailable. Rescan the folder.');
  arrangements=indices.map(i=>song.arrangements[i]);audioBuffer=decoded;
  alignDurations(arrangements,audioBuffer.duration);
  retainSongData(file,song);
  $('arrangement').replaceChildren(...choiceLabels(arrangements).map((name,i)=>new Option(name,i)));
  arrangements.forEach((a,i)=>{preparePart(a,views[indices[i]])});
  const part=defaultArrangement(arrangements,deck.preferredArrangement(),entry);
  chooseArrangement(part,true);$('songBadge').textContent='LOCAL SONG';
  if(!entry.key)Object.assign(entry,{
   cover:song.cover,album:arrangement.source.attributes.AlbumName,key:songKey(arrangement),
   asset:arrangement.source.attributes.SongAsset,title:arrangement.title,artist:arrangement.artist,duration:arrangement.duration,
   tuning:arrangementTuning(arrangement)
  });
  audition.set(clip,audioBuffer,arrangement);
  status('Ready · '+arrangements.length+' arrangements · '+(song.warnings.join(' ')||'Song files stay on this device.'));
  return true;
 }catch(err){status(err.message,true)}
 finally{
  busy=false;$('load').disabled=$('play').disabled=$('arrangement').disabled=false;
 }
};

async function refreshDevices(){const list=await navigator.mediaDevices.enumerateDevices(),selected=$('device').value;$('device').replaceChildren(new Option('System default',''));list.filter(d=>d.kind==='audioinput').forEach((d,i)=>$('device').add(new Option(d.label||'Input '+(i+1),d.deviceId)));if([...$('device').options].some(o=>o.value===selected))$('device').value=selected;}

function cleanupInput(){speakerInput.disconnect();amps.disconnect();connected=false;stream?.getTracks().forEach(t=>t.stop());[source,splitter,meter,pre,toneFilter,echoNode,feedback,wet,limiter,master].forEach(n=>{try{n?.disconnect();}catch{}});if(meter){meter.port.onmessage=null;meter.port.postMessage({dispose:true});meter.port.close()}stream=source=splitter=meter=pre=toneFilter=echoNode=feedback=wet=limiter=master=null;lastMidi=null;$('disconnect').disabled=true;$('inputBadge').textContent='OFFLINE';$('inputBadge').classList.remove('accent');$('connect').textContent='Connect guitar ↗';$('note').textContent='—';$('frequency').textContent='— Hz';$('cents').textContent='Play one string at a time';$('meterFill').style.width='0%';$('levelText').textContent='— dB';}

let workletLoaded=false;

async function connect(auto=false){if(connectionBusy)return;connectionBusy=true;$('connect').disabled=true;$('device').disabled=true;$('channel').disabled=true;cleanupInput();$('inputStatus').textContent='Waiting for audio input permission…';

 try{await context(false);if(!navigator.mediaDevices?.getUserMedia)throw Error('Audio input requires Chrome or Edge over HTTPS or localhost.');let device=$('device').value;if(auto){await refreshDevices();let saved='';try{saved=localStorage.getItem(storageKey('input'))||'';}catch{}const devices=await navigator.mediaDevices.enumerateDevices();const preferred=devices.find(d=>d.kind==='audioinput'&&d.deviceId===saved)||devices.find(d=>d.kind==='audioinput'&&/rocksmith|real.?tone/i.test(d.label))||devices.find(d=>d.kind==='audioinput'&&/evo/i.test(d.label));device=preferred?.deviceId||'';$('device').value=device;}stream=await navigator.mediaDevices.getUserMedia({audio:{deviceId:device?{exact:device}:undefined,channelCount:{ideal:2},echoCancellation:false,noiseSuppression:false,autoGainControl:false,latency:{ideal:0},sampleRate:{ideal:ctx.sampleRate}},video:false});

  if(auto&&!device){const devices=await navigator.mediaDevices.enumerateDevices();const preferred=devices.find(d=>d.kind==='audioinput'&&/rocksmith|real.?tone/i.test(d.label))||devices.find(d=>d.kind==='audioinput'&&/evo/i.test(d.label));if(preferred&&preferred.deviceId!==stream.getAudioTracks()[0].getSettings().deviceId){const next=await navigator.mediaDevices.getUserMedia({audio:{deviceId:{exact:preferred.deviceId},channelCount:{ideal:2},echoCancellation:false,noiseSuppression:false,autoGainControl:false,latency:{ideal:0}},video:false});stream.getTracks().forEach(t=>t.stop());stream=next;device=preferred.deviceId;}}const track=stream.getAudioTracks()[0],settings=track.getSettings();try{localStorage.setItem(storageKey('input'),settings.deviceId||device);}catch{}if(!workletLoaded){await Promise.all(['pitch-worklet.js','rig-worklet.js'].map(file=>ctx.audioWorklet.addModule(assetURL(file))));workletLoaded=true;}

  source=ctx.createMediaStreamSource(stream);splitter=ctx.createChannelSplitter(2);pre=ctx.createGain();meter=new AudioWorkletNode(ctx,'guitar-meter',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1],channelCount:1,channelCountMode:'explicit'});toneFilter=ctx.createBiquadFilter();toneFilter.type='lowpass';toneFilter.Q.value=-3;echoNode=ctx.createDelay(1);feedback=ctx.createGain();feedback.gain.value=.28;wet=ctx.createGain();wet.gain.value=0;limiter=ctx.createWaveShaper();const limitCurve=new Float32Array(4097);for(let i=0;i<limitCurve.length;i++){const x=i*2/(limitCurve.length-1)-1;limitCurve[i]=Math.abs(x)<.8?x:Math.sign(x)*(.8+.18*Math.tanh((Math.abs(x)-.8)/.18));}limiter.curve=limitCurve;limiter.oversample='none';master=ctx.createGain();master.gain.value=0;

  source.connect(splitter);if(settings.channelCount===1)$('channel').value='0';splitter.connect(pre,+$('channel').value,0);pre.connect(meter);speakerInput.connect(ctx,pre);amps.connect(ctx,meter,toneFilter);toneFilter.connect(limiter);toneFilter.connect(echoNode);echoNode.connect(feedback);feedback.connect(echoNode);echoNode.connect(wet);wet.connect(limiter);limiter.connect(master);master.connect(ctx.destination);meter.port.onmessage=e=>meterReading(e.data);connected=true;applyEffects();ctx.resume().catch(()=>{});ctx.onstatechange=()=>{if(connected&&ctx.state==='running')$('inputStatus').textContent=(stream?.getAudioTracks()[0]?.label||'Guitar')+' · Monitoring '+($('monitor').checked?'on':'off')+'.';};

  track.onended=()=>{cleanupInput();$('inputStatus').textContent='The input disconnected. Reconnect the cable and try again.';};await refreshDevices();if(settings.deviceId)$('device').value=settings.deviceId;$('disconnect').disabled=false;$('inputBadge').textContent='CONNECTED';$('inputBadge').classList.add('accent');$('connect').textContent='Reconnect guitar ↗';$('inputStatus').textContent=(track.label||'Audio input')+' · '+(settings.channelCount||'?')+' channel(s). '+(ctx.state==='running'?'Play a string to check the meter.':'Click anywhere or press a key to enable audio.');$('latency').textContent='Output estimate: '+Math.round(((ctx.baseLatency||0)+(ctx.outputLatency||0))*1000)+' ms · '+Math.round(ctx.sampleRate/1000)+' kHz. '+(settings.latency?'Input reports '+Math.round(settings.latency*1000)+' ms. ':'Input latency not reported. ')+'Browser shared audio; no exclusive/ASIO mode.';

 }catch(e){cleanupInput();$('inputStatus').textContent=e.name==='NotAllowedError'?'Microphone permission was denied. Allow it in the browser’s site settings, then reconnect.':e.message;}finally{connectionBusy=false;$('connect').disabled=false;$('device').disabled=false;$('channel').disabled=false;}}

$('connect').onclick=()=>connect();$('disconnect').onclick=()=>{cleanupInput();$('inputStatus').textContent='Disconnected. Reconnect when you’re ready.';};$('device').onchange=()=>{if(connected)connect();};$('channel').onchange=()=>{if(splitter&&pre){speakerInput.reset();splitter.disconnect();splitter.connect(pre,+$('channel').value,0);}};

function applyEffects(){
 for(const id of ['drive','tone','echo','delay','output','offset','inputTrim']){
  const unit=id==='inputTrim'?' dB':['delay','offset'].includes(id)?' ms':'%';
  $(id+'Value').textContent=$(id).value+unit;
 }
 if(!master)return;
 amps.apply();
 const now=ctx.currentTime;
 // At neutral brightness the cabinet and rack set the high end.
 // A dimmer setting is still available for manual presets.
 const brightness=+$('tone').value;
 toneFilter.frequency.setTargetAtTime(Math.min(ctx.sampleRate*.47,brightness<=55?1000*15**(brightness/55):15000+(brightness-55)*160),now,.02);
 echoNode.delayTime.setTargetAtTime(+$('delay').value/1000,now,.04);
 wet.gain.setTargetAtTime(+$('echo').value/100,now,.02);
 master.gain.setTargetAtTime($('monitor').checked?+$('output').value/100:0,now,.02);
}

['drive','tone','echo','delay','output','offset','monitor'].forEach(id=>$(id).oninput=applyEffects);

$('preset').onchange=()=>{if(!$('preset').value)return;const values={clean:[0,55,0,280],crunch:[30,38,8,210],lead:[60,45,25,360]}[$('preset').value];['drive','tone','echo','delay'].forEach((id,i)=>$(id).value=values[i]);applyEffects();};

function updateHits(){$('hitCount').textContent='Single-note hits: '+hitSet.size;}

function meterReading({rms,peak,hz,confidence}){const db=20*Math.log10(Math.max(rms,.00001));$('levelText').textContent=peak>.98?'CLIPPING':Math.round(db)+' dB';$('meterFill').style.width=Math.max(0,Math.min(100,(db+60)/60*100))+'%';if(hz>0&&confidence>.8){const midi=69+12*Math.log2(hz/440),nearest=Math.round(midi),cents=(midi-nearest)*100,last=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'][((nearest%12)+12)%12];lastMidi=nearest;$('note').textContent=last+String(Math.floor(nearest/12)-1);$('frequency').textContent=hz.toFixed(1)+' Hz';$('cents').textContent=Math.abs(cents)<5?'In tune':(cents>0?'+':'')+Math.round(cents)+' cents';$('needle').style.left=(50+Math.max(-48,Math.min(48,cents)))+'%';

  if(playing){const now=clock()+ +$('offset').value/1000;for(let i=lowerBound(arrangement.notes,now-.22);i<arrangement.notes.length&&arrangement.notes[i].time<now+.1;i++){const n=arrangement.notes[i];if(n.chord||n.bend>0||n.slide>=0||n.slideUnpitchTo>=0||n.tech?.fretMute||n.tech?.palmMute||n.tech?.ignore||n.tech?.linked||n.tech?.harmonic||n.tech?.pinch||n.tech?.hammer||n.tech?.pull||n.tech?.tap||n.tech?.tremolo||n.tech?.vibrato)continue;const target=standard[n.string]+(arrangement.tuning[n.string]||0)+n.fret;if(target===nearest)hitSet.add(i);}updateHits();}

 }else{lastMidi=null;$('note').textContent='—';$('frequency').textContent='— Hz';$('cents').textContent=rms>.003?'Play a clear single note':'Play one string at a time';}}

function lowerBound(notes,t){let l=0,r=notes.length;while(l<r){const m=(l+r)>>1;if(notes[m].time<t)l=m+1;else r=m;}return l;}

const strip=mountPhraseStrip($,{pause,preview,seek,clock,start:startPlayback,
 duration:()=>arrangement.duration,playing:()=>playing,ready:()=>!busy&&!countdown.active()&&!deck.loading()&&arrangement.duration>0});
let highway;

try{highway=createHighway($('tab'));}catch(e){status('3D graphics could not start. Reload in Chrome or Edge. '+e.message,true);}

function draw(frameTime=performance.now()){
 requestAnimationFrame(draw);
 countdown.tick();
 let time=clock();

 if(playing){const a=+$('loopA').value,b=+$('loopB').value;if($('loop').checked&&Number.isFinite(a)&&Number.isFinite(b)&&a>=0&&b>a+.25&&b<=arrangement.duration+.1&&time>=b){seek(a);time=a;}else if(time>=arrangement.duration){pause();position=0;hasPlayed=false;time=0;deck.show();}}


 syncSpacing(arrangement,authoredDensity(arrangement.dynamicVisualDensity));
 const events=amps.follow(arrangement,time);strip.draw(arrangement,time,events);
 if(!playing){
  const label=time>.01&&time<arrangement.duration-.002?'▶ Resume':'▶ Play';
  const button=$('play').firstElementChild;
  if(button.textContent!==label)button.textContent=label;
  const left=audition.remaining();
  if(left>0){
   const counter=$('preview').querySelector('time'),text=Math.ceil(left)+'s';
   if(counter.textContent!==text)counter.textContent=text;
  }
 }
 highway?.render(arrangement,time+ +$('offset').value/1000,hitSet,speakerInput.sample(frameTime));

 const section=arrangement.sections[indexAt(arrangement.sections,time)];
 const title=(section?.name||'INTRO').replaceAll('_',' ').toUpperCase();
 if($('sectionLabel').textContent!==title)$('sectionLabel').textContent=title;

}

$('expandHighway').onclick=()=>{document.body.classList.toggle('highway-focus');$('expandHighway').textContent=document.body.classList.contains('highway-focus')?'↙ Compact view':'⛶ Expand highway';};

for(const [button,dialog] of [['help','helpDialog'],['about','aboutDialog']])$(button).onclick=()=>$(dialog).showModal();document.querySelectorAll('dialog .close, .close-help').forEach(b=>b.onclick=()=>b.closest('dialog').close());

window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&countdown.active()){
  e.preventDefault();e.stopImmediatePropagation();deck.show();return;
 }
 if(e.code!=='Space'||e.altKey||e.ctrlKey||e.metaKey||e.isComposing||e.defaultPrevented)return;
 if(e.target.closest('input:not([type=range]),textarea,[contenteditable=true],dialog')||document.querySelector('dialog[open]'))return;
 e.preventDefault();
 if(!e.repeat)togglePlayback();
});

document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&countdown.active())deck.show();
});
window.addEventListener('pagehide',()=>{audition.stop();cleanupInput();pause();ctx?.close()});

$('arrangement').options[0].value='0';
chooseArrangement(0,true);applyEffects();

function unlockAudio(){if(ctx?.state==='suspended')ctx.resume().catch(()=>{});}

window.addEventListener('pointerdown',unlockAudio);window.addEventListener('keydown',unlockAudio);

connect(true);


const fullscreenButton=$('fullscreenHighway'),fullscreenPanel=document.querySelector('.player-panel');
fullscreenButton.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await fullscreenPanel.requestFullscreen();}catch(error){$('songStatus').textContent='Fullscreen is unavailable here. Open the app in Edge or Chrome, or use Expand highway.';}};
document.addEventListener('fullscreenchange',()=>{
 const active=document.fullscreenElement===fullscreenPanel;
 fullscreenButton.textContent=active?'Exit fullscreen':'⛶ Fullscreen';
 fullscreenButton.setAttribute('aria-pressed',String(active));
});

mountNotationGuide();
const deck=mountDeck($,{
 pause,counting:countdown.active,blocked:()=>busy||strip.scrubbing(),
 hover:()=>sounds?.hover(),latch:()=>sounds?.latch(),
 stopPreview:()=>audition.stop(),startPreview:()=>audition.play(),
 async audition(){
  if(busy||playing||deck.loading())return;
  await context();
  if(!audioBuffer&&arrangement===demo){
   audioBuffer=demoAudio();
   audition.set(null,audioBuffer,demo);
  }
  audition.toggle();
 },
 async load(s,showTape){
  await context();
  if(s.file)return loadFile(s,showTape);
  $('showSongData').disabled=true;
  pause();arrangements=[demo];audioBuffer=demoAudio();$('arrangement').replaceChildren(new Option(demo.name,'0'));
  chooseArrangement(0,true);audition.set(null,audioBuffer,demo);$('songBadge').textContent='DEMO RIFF';status('Ready · Warm-up');return true;
 }
});
countdown.onCancel(()=>deck.show());
amps.mountFace();
draw();
