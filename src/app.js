import {assetURL,storageKey} from './assets.js';
import {rememberAudio} from './preferences.js';
import {createAudition,tapeSounds} from './deck-audio.js';
import {mountDeck} from './deck.js';
import {indexAt} from './phrase-map.js';
import {countIn} from './count-in.js';
import {mountPhraseStrip} from './phrase-strip.js';
import {activeLoop,loopTime} from './loop-edges.js';
import {mountAmps} from './amps.js';
import {openToneFile,partId} from './tone-overrides.js';
import {practiceChart} from './difficulty.js';
import {assess} from './performance.js';
import {mountSpeed,atRate,stretchPlayer} from './practice-speed.js';
import {monitorRoute} from './monitor-route.js';
import {mountSongData} from './song-data.js';
import {authoredDensity} from './note-spacing.js';
import {mountSpacing} from './spacing-control.js';
import {alignDurations,arrangementTuning,choiceLabels,defaultArrangement,songKey} from './arrangements.js';
import {mountNotationGuide} from './notation-guide.js';
import {createHighway} from './highway.js';
import {createSpeakerInput} from './speaker-input.js';
const speakerInput=createSpeakerInput();

const $=id=>document.getElementById(id);
let amps;
const retainSongData=mountSongData();
const syncSpacing=mountSpacing($,value=>highway?.setSpacing(value));

const standard=[40,45,50,55,59,64];

let ctx,backingGain,stream,source,splitter,meter,pre,monitor,master;

let audioBuffer,player,playing=false,started=0,position=0,arrangements=[],arrangement,busy=false,connectionBusy=false,connected=false;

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

const charts=new WeakMap(),densityMemory=new Map();
let archiveId='warmup',chart,score,scoreLabel='';
let rate=1,desiredRate=1,speedUI,speedVersion=0;
const stretch=stretchPlayer(node=>{
 if(!playing||player!==node)return;
 // Recover at the same position if the browser terminates the processor.
 pause();rate=desiredRate=1;
 speedUI.show(100,'Practice speed stopped. Playing at normal speed.');
 startPlayback();
});
function chartFor(song){
 if(!charts.has(song)){
  const key=archiveId+'-'+partId(song,arrangements);
  const result=practiceChart(song,densityMemory.get(key));
  result.key=key;
  charts.set(song,result);
 }
 return charts.get(song);
}
function chartEdited(active){
 if(active!==chart)return;
 if(active.view===active.song)densityMemory.delete(active.key);
 else densityMemory.set(active.key,active.phrases.map(p=>p.kept));
 $('noteCount').textContent=active.visible.length.toLocaleString()+' attacks';
 score.reindex(clock(),activeLoop($,arrangement.duration)?.b);
}
function updateScore(){
 if(!score)return;
 const {hits,late,misses,mastery,available}=score.stats();
 const stamp=[hits,late,misses,mastery,available,connected].join('/');
 if(stamp===scoreLabel)return;
 scoreLabel=stamp;
 $('hitTotal').textContent=hits;
 $('missTotal').textContent=misses;
 $('practiceTally').hidden=!connected;
 const tally=hits+(hits===1?' hit':' hits')+' ('+late+' late), '+misses+(misses===1?' miss':' misses')+' this pass';
 $('practiceTally').setAttribute('aria-label',tally);
 $('practiceTally').title=tally+'. Late notes count as hits.';
 $('mastery').textContent=mastery+'%';
 $('masteryBadge').setAttribute('aria-label','Mastery '+mastery+'% for this arrangement');
 $('masteryBadge').title=(available?'Best per phrase in this arrangement.':'Browser storage unavailable. This session only.')+
  ' Full notes at 100% speed earn full credit.'+(connected?'':' Connect an input to score.');
}
function restartScore(t,options){
 score?.reset(t,activeLoop($,arrangement.duration)?.b,options);
 updateScore();
}
function setBacking(buffer){
 if(audioBuffer!==buffer){
  speedVersion++;stretch.release();
  audioBuffer=buffer;
 }
}
async function prepareSpeed(){
 const version=++speedVersion,buffer=audioBuffer;
 if(!buffer||desiredRate===1)return true;
 try{
  if(!stretch.available(buffer)){
   speedUI.show(Math.round(desiredRate*100),'Preparing pitch-preserving playback…');
   await stretch.prepare(ctx,buffer);
  }
  if(version!==speedVersion||buffer!==audioBuffer)return false;
  speedUI.show(Math.round(desiredRate*100));
 }catch{
  if(version!==speedVersion||buffer!==audioBuffer)return false;
  desiredRate=1;
  speedUI.show(100,'Could not load practice speed. Try Chrome or Edge and reload.');
  deck.notice('Practice speed unavailable. Using 100%.');
 }
 return true;
}
async function changeSpeed(value){
 desiredRate=value/100;
 if(!await prepareSpeed())return;
 if(playing&&rate!==desiredRate){
  const now=ctx.currentTime;
  position=loopTime(atRate(position,started,now,rate),sourceLoop);
  started=now;
  rate=desiredRate;
  if(stretch.owns(player)&&rate!==1)stretch.schedule(now,position,rate,sourceLoop);
  else{stopSource();playing=false;startPlayback()}
 }else if(!playing)rate=desiredRate;
}
const countdown=countIn($('highwayView'),startPlayback);
let hasPlayed=false,sourceLoop=null;
function clock(){
 return playing?loopTime(atRate(position,started,ctx.currentTime,rate),sourceLoop):position;
}
function setSourceLoop(source,range){
 // Web Audio wraps at the audio clock even when drawing stalls. Update
 // the current source in place if the player is still inside a resized loop.
 sourceLoop=range;
 if(stretch.owns(source)){
  stretch.schedule(started,position,rate,range);
  return;
 }
 if(range){
  source.loopStart=range.a;
  source.loopEnd=range.b;
 }
 source.loop=!!range;
}
function loopChanged(){
 const range=activeLoop($,arrangement.duration),now=clock();
 score?.reindex(now,range?.b);
 if(range&&(now<range.a||now>=range.b)){seek(range.a);return}
 if(!playing)return;
 position=now;started=ctx.currentTime;
 setSourceLoop(player,range);
}
for(const id of ['loop','loopA','loopB'])$(id).onchange=loopChanged;

function stopSource(){
 if(player){
  if(!stretch.owns(player))player.onended=null;
  try{player.stop()}catch{}
  player.disconnect();player=null;
 }
}
function pause(){
 countdown.cancel();
 if(!playing)return;
 position=clock();playing=false;
 score?.flush();stopSource();
 deck.playing(false);
}
function finished(){
 if(connected)score?.advance(arrangement.duration,rate,ctx.currentTime*1000,true);
 pause();position=0;hasPlayed=false;deck.show();
}

function startPlayback(){
 if(playing||!audioBuffer)return;
 audition.stop();deck.hide();
 const range=activeLoop($,arrangement.duration);
 if(range){
  if(position<range.a||position>=range.b)position=range.a;
 }else if(position>=arrangement.duration-.002)position=0;
 if(!hasPlayed&&position===0&&score?.last>0)restartScore(0);
 rate=desiredRate!==1&&stretch.available(audioBuffer)?desiredRate:1;
 started=ctx.currentTime;
 sourceLoop=range;
 if(rate!==1){
  player=stretch.start(backingGain,started,position,rate,range);
 }else{
  const next=ctx.createBufferSource();
  next.buffer=audioBuffer;next.connect(backingGain);
  setSourceLoop(next,range);
  next.onended=()=>{if(player===next&&playing)finished()};
  next.start(started,Math.min(position,audioBuffer.duration-.001));
  player=next;
 }
 playing=true;hasPlayed=true;
 deck.playing(true);
}

function preview(t){amps.resetPreview();position=Math.max(0,Math.min(arrangement.duration,t))}

function seek(t){
 const was=playing;
 pause();preview(t);restartScore(position);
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
 score?.flush();
 arrangement=next;
 chart=chartFor(next);
 score=chart.score??=assess(chart,chart.key);
 restartScore(clock());
 const capo=Number(next.capo);
 $('capoBadge').hidden=!(capo>0);
 $('capoBadge').textContent=capo>0?'Capo '+capo:'';
 $('capoBadge').title=capo>0?'Place a capo behind fret '+capo:'';
 $('arrangement').value=String(i);
 $('songTitle').textContent=next.title;$('songArtist').textContent=next.artist;
 $('noteCount').textContent=chart.visible.length.toLocaleString()+' attacks';
 const tuning=next.tuning||[];
 $('tuningLabel').textContent=tuning.every(n=>n===0)?'STANDARD TUNING':tuning.map(n=>(n>0?'+':'')+n).join(' / ');
 if(next.capo>0)$('tuningLabel').textContent+=' · CAPO '+next.capo;
 syncSpacing(next,authoredDensity(next.dynamicVisualDensity));
 amps.follow(arrangement,clock());
}

async function togglePlayback(){
 if(busy||strip.scrubbing()||deck.loading())return;
 strip.closeControls();speedUI.close();
 if(playing||countdown.active()){deck.show();return}
 try{
  await context();
  if(!audioBuffer&&arrangement===demo)setBacking(demoAudio());
  if(!audioBuffer||playing||countdown.active()||busy||deck.loading()||strip.scrubbing())return;
  if(!await prepareSpeed()||playing||countdown.active()||busy||deck.loading()||strip.scrubbing())return;
  if(hasPlayed||position>0){
   audition.stop();deck.hide();countdown.begin();
  }else startPlayback();
 }catch(e){status(e.message,true);deck.notice(e.message)}
}
$('play').onclick=togglePlayback;

$('restart').onclick=()=>{if(!busy&&!deck.loading()&&!strip.scrubbing())seek(activeLoop($,arrangement.duration)?.a??0)};
$('arrangement').onchange=e=>{if(!busy&&!deck.loading())chooseArrangement(+e.target.value)};

function workerTask(url,data,{timeout=60000,awaitReady=false,onTape}={}){
 return new Promise((resolve,reject)=>{
  const w=new Worker(assetURL(url));
  const finish=(fn,v)=>{clearTimeout(timer);w.terminate();fn(v)};
  const timer=setTimeout(()=>finish(reject,Error('Song processing took too long. Try a smaller song file.')),timeout);
  w.onerror=e=>finish(reject,Error(e.message||'Song worker failed.'));
  w.onmessage=e=>{
   if(e.data.ready){w.postMessage(data,[data]);return}
   if(e.data.tape){onTape?.(e.data.tape);return}
   if(e.data.error)finish(reject,Error(e.data.error));
   else finish(resolve,e.data);
  };
  if(!awaitReady)w.postMessage(data);
 });
}

async function decodeAudio(wem){
 const {wav}=await workerTask('decode-worker.js',wem.buffer,{timeout:90000,awaitReady:true});
 return ctx.decodeAudioData(wav);
}
async function loadFile(entry,flight){
 const {file,key}=entry;
 if(file.size>160*1024*1024){status('Choose an individual song PSARC under 160 MB.',true);return}
 strip.cancel();pause();busy=true;
 $('load').disabled=$('play').disabled=$('arrangement').disabled=true;
 status('Reading '+file.name+' locally…');
 let open=true,restorePreview;
 try{
  // Waking a suspended output can take a while. Read the file and
  // paint the cassette while it resumes, within the same user gesture.
  const [{song,views,archive}]=await Promise.all([
   workerTask('song-worker.js',{file,key,cover:entry.cover},{onTape:flight.update}),
   context()
  ]);
  if(entry.needsCover){
   entry.cover=song.cover;entry.needsCover=false;
  }
  status('Arrangements loaded. Decoding backing audio in your browser…');
  const indices=song.arrangements.map((a,i)=>i).filter(i=>!key||songKey(song.arrangements[i])===key);
  if(!indices.length)throw Error('Song unavailable. Rescan the folder.');
  const preview=song.previewWem?decodeAudio(song.previewWem).catch(()=>null):Promise.resolve(null);
  // Start once the tape has landed and its clip is ready, even if
  // decoding the full track takes longer. Never restart a stopped clip.
  Promise.all([preview,flight.finished]).then(([clip])=>{
   if(!open||!clip)return;
   restorePreview=audition.early(clip);
   $('preview').disabled=false;
   $('loadedTape').textContent=song.arrangements[indices[0]].title;
  });
  const [decoded,clip,toneFile]=await Promise.all([
   decodeAudio(song.wem).catch(()=>{throw Error('Could not play this backing track. Choose a different song PSARC.')}),
   preview,openToneFile(entry,archive)
  ]);
  archiveId=archive;arrangements=indices.map(i=>song.arrangements[i]);setBacking(decoded);
  alignDurations(arrangements,audioBuffer.duration);
  retainSongData(file,song);
  amps.attach(arrangements,toneFile);
  $('arrangement').replaceChildren(...choiceLabels(arrangements).map((name,i)=>new Option(name,i)));
  arrangements.forEach((a,i)=>{preparePart(a,views[indices[i]])});
  const part=defaultArrangement(arrangements,deck.preferredArrangement(),entry);
  chooseArrangement(part,true);$('songBadge').textContent='LOCAL SONG';
  if(!entry.key)Object.assign(entry,{
   cover:song.cover,album:arrangement.source.attributes.AlbumName,key:songKey(arrangement),
   asset:arrangement.source.attributes.SongAsset,title:arrangement.title,artist:arrangement.artist,duration:arrangement.duration,
   tuning:arrangementTuning(arrangement)
  });
  if(!restorePreview)audition.set(clip,audioBuffer,arrangement);
  status('Ready · '+arrangements.length+' arrangements · '+(song.warnings.join(' ')||'Song files stay on this device.'));
  return {previewed:!!restorePreview};
 }catch(err){restorePreview?.();status(err.message,true)}
 finally{
  open=false;
  busy=false;$('load').disabled=$('play').disabled=$('arrangement').disabled=false;
 }
};

async function refreshDevices(){const list=await navigator.mediaDevices.enumerateDevices(),selected=$('device').value;$('device').replaceChildren(new Option('System default',''));list.filter(d=>d.kind==='audioinput').forEach((d,i)=>$('device').add(new Option(d.label||'Input '+(i+1),d.deviceId)));if([...$('device').options].some(o=>o.value===selected))$('device').value=selected;}

function cleanupInput(){speakerInput.disconnect();monitor?.disconnect();monitor=null;connected=false;stream?.getTracks().forEach(t=>t.stop());[source,splitter,meter,pre,master].forEach(n=>{try{n?.disconnect();}catch{}});if(meter){meter.port.onmessage=null;meter.port.postMessage({dispose:true});meter.port.close()}stream=source=splitter=meter=pre=master=null;$('disconnect').disabled=true;$('inputBadge').textContent='OFFLINE';$('inputBadge').classList.remove('accent');$('connect').textContent='Connect guitar ↗';$('note').textContent='—';$('frequency').textContent='— Hz';$('cents').textContent='Play one string at a time';$('meterFill').style.width='0%';$('levelText').textContent='— dB';}

let workletLoaded=false;

async function connect(auto=false){if(connectionBusy)return;connectionBusy=true;$('connect').disabled=true;$('device').disabled=true;$('channel').disabled=true;cleanupInput();$('inputStatus').textContent='Waiting for audio input permission…';

 try{await context(false);if(!navigator.mediaDevices?.getUserMedia)throw Error('Audio input requires Chrome or Edge over HTTPS or localhost.');let device=$('device').value;if(auto){await refreshDevices();let saved='';try{saved=localStorage.getItem(storageKey('input'))||'';}catch{}const devices=await navigator.mediaDevices.enumerateDevices();const preferred=devices.find(d=>d.kind==='audioinput'&&d.deviceId===saved)||devices.find(d=>d.kind==='audioinput'&&/rocksmith|real.?tone/i.test(d.label))||devices.find(d=>d.kind==='audioinput'&&/evo/i.test(d.label));device=preferred?.deviceId||'';$('device').value=device;}stream=await navigator.mediaDevices.getUserMedia({audio:{deviceId:device?{exact:device}:undefined,channelCount:{ideal:2},echoCancellation:false,noiseSuppression:false,autoGainControl:false,latency:{ideal:0},sampleRate:{ideal:ctx.sampleRate}},video:false});

  if(auto&&!device){const devices=await navigator.mediaDevices.enumerateDevices();const preferred=devices.find(d=>d.kind==='audioinput'&&/rocksmith|real.?tone/i.test(d.label))||devices.find(d=>d.kind==='audioinput'&&/evo/i.test(d.label));if(preferred&&preferred.deviceId!==stream.getAudioTracks()[0].getSettings().deviceId){const next=await navigator.mediaDevices.getUserMedia({audio:{deviceId:{exact:preferred.deviceId},channelCount:{ideal:2},echoCancellation:false,noiseSuppression:false,autoGainControl:false,latency:{ideal:0}},video:false});stream.getTracks().forEach(t=>t.stop());stream=next;device=preferred.deviceId;}}const track=stream.getAudioTracks()[0],settings=track.getSettings();try{localStorage.setItem(storageKey('input'),settings.deviceId||device);}catch{}if(!workletLoaded){await Promise.all(['pitch-worklet.js','rig-worklet.js'].map(file=>ctx.audioWorklet.addModule(assetURL(file))));workletLoaded=true;}

  source=ctx.createMediaStreamSource(stream);splitter=ctx.createChannelSplitter(2);pre=ctx.createGain();meter=new AudioWorkletNode(ctx,'guitar-meter',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1],channelCount:1,channelCountMode:'explicit'});
  master=ctx.createGain();master.gain.value=0;

  source.connect(splitter);if(settings.channelCount===1)$('channel').value='0';splitter.connect(pre,+$('channel').value,0);pre.connect(meter);speakerInput.connect(ctx,pre);monitor=monitorRoute(ctx,meter,master,amps);
  master.connect(ctx.destination);meter.port.onmessage=e=>meterReading(e.data);connected=true;restartScore(clock());applyEffects();ctx.resume().catch(()=>{});ctx.onstatechange=()=>{if(connected&&ctx.state==='running')$('inputStatus').textContent=(stream?.getAudioTracks()[0]?.label||'Guitar')+' · Monitoring '+($('monitor').checked?'on':'off')+'.';};

  track.onended=()=>{cleanupInput();$('inputStatus').textContent='The input disconnected. Reconnect the cable and try again.';};await refreshDevices();if(settings.deviceId)$('device').value=settings.deviceId;$('disconnect').disabled=false;$('inputBadge').textContent='CONNECTED';$('inputBadge').classList.add('accent');$('connect').textContent='Reconnect guitar ↗';$('inputStatus').textContent=(track.label||'Audio input')+' · '+(settings.channelCount||'?')+' channel(s). '+(ctx.state==='running'?'Play a string to check the meter.':'Click anywhere or press a key to enable audio.');$('latency').textContent='Output estimate: '+Math.round(((ctx.baseLatency||0)+(ctx.outputLatency||0))*1000)+' ms · '+Math.round(ctx.sampleRate/1000)+' kHz. '+(settings.latency?'Input reports '+Math.round(settings.latency*1000)+' ms. ':'Input latency not reported. ')+'Browser shared audio; no exclusive/ASIO mode.';

 }catch(e){cleanupInput();$('inputStatus').textContent=e.name==='NotAllowedError'?'Microphone permission was denied. Allow it in the browser’s site settings, then reconnect.':e.message;}finally{connectionBusy=false;$('connect').disabled=false;$('device').disabled=false;$('channel').disabled=false;}}

$('connect').onclick=()=>connect();$('disconnect').onclick=()=>{cleanupInput();$('inputStatus').textContent='Disconnected. Reconnect when you’re ready.';};$('device').onchange=()=>{if(connected)connect();};$('channel').onchange=()=>{if(splitter&&pre){speakerInput.reset();restartScore(clock());splitter.disconnect();splitter.connect(pre,+$('channel').value,0);}};

function applyEffects(){
 for(const id of ['drive','tone','echo','delay','output','offset','inputTrim']){
  const unit=id==='inputTrim'?' dB':['delay','offset'].includes(id)?' ms':'%';
  $(id+'Value').textContent=$(id).value+unit;
 }
 monitor?.apply($);
}

function setBackingVolume(){
 const value=+$('backingVolume').value;
 $('backingVolumeValue').textContent=Math.round(value*100)+'%';
 $('backingVolume').setAttribute('aria-valuetext',Math.round(value*100)+'%');
 if(backingGain)backingGain.gain.setTargetAtTime(value,ctx.currentTime,.02);
}

function meterReading(frame){
 const {rms,peak,hz,confidence}=frame;
 if(playing&&connected){
  const at=frame.time||ctx.currentTime;
  if(at>=started){
   const time=atRate(position,started,at,rate);
   if(!sourceLoop||time<sourceLoop.b)score.hear(frame,time+rate*+$('offset').value/1000,rate,at*1000);
  }
 }
 const db=20*Math.log10(Math.max(rms,.00001));$('levelText').textContent=peak>.98?'CLIPPING':Math.round(db)+' dB';$('meterFill').style.width=Math.max(0,Math.min(100,(db+60)/60*100))+'%';if(hz>0&&confidence>.8){const midi=69+12*Math.log2(hz/440),nearest=Math.round(midi),cents=(midi-nearest)*100,last=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'][((nearest%12)+12)%12];$('note').textContent=last+String(Math.floor(nearest/12)-1);$('frequency').textContent=hz.toFixed(1)+' Hz';$('cents').textContent=Math.abs(cents)<5?'In tune':(cents>0?'+':'')+Math.round(cents)+' cents';$('needle').style.left=(50+Math.max(-48,Math.min(48,cents)))+'%';

 }else{$('note').textContent='—';$('frequency').textContent='— Hz';$('cents').textContent=rms>.003?'Play a clear single note':'Play one string at a time';}}

const strip=mountPhraseStrip($,{pause,preview,seek,clock,loopChanged,start:startPlayback,
 chart:chartFor,edited:chartEdited,speedControls:row=>{speedUI=mountSpeed(row,changeSpeed)},
 selectTone:i=>{if(!playing&&!deck.loading()){deck.show();amps.choose(i)}},
 selectedTone:()=>amps.selected(),
 duration:()=>arrangement.duration,playing:()=>playing,ready:()=>!busy&&!countdown.active()&&!deck.loading()&&arrangement.duration>0});
let highway;

try{highway=createHighway($('tab'));}catch(e){status('3D graphics could not start. Reload in Chrome or Edge. '+e.message,true);}

function draw(frameTime=performance.now()){
 requestAnimationFrame(draw);
 countdown.tick();
 let time=position;
 if(playing){
  const now=ctx.currentTime;
  time=atRate(position,started,now,rate);
  if(sourceLoop&&time>=sourceLoop.b){
   time=loopTime(time,sourceLoop);
   if(connected)score.advance(sourceLoop.b,rate,now*1000,true);
   position=time;started=now;restartScore(sourceLoop.a,{wrap:true});
  }else if(time>=arrangement.duration){
   finished();time=0;
  }
 }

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
 const boardTime=time+rate*+$('offset').value/1000;
 const audioNow=(ctx?.currentTime||0)*1000;
 if(playing&&connected)score.advance(boardTime,rate,audioNow);
 updateScore();
 highway?.render(chart.view,boardTime,score.sample(audioNow,rate),speakerInput.sample(frameTime));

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
window.addEventListener('pagehide',()=>{score?.flush();audition.stop();cleanupInput();pause();ctx?.close()});

$('arrangement').options[0].value='0';

function unlockAudio(){if(ctx?.state==='suspended')ctx.resume().catch(()=>{});}

window.addEventListener('pointerdown',unlockAudio);window.addEventListener('keydown',unlockAudio);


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
 onShow:()=>amps?.reveal(),onHide:()=>{amps?.resetPreview();strip.closeControls();speedUI?.close()},
 hover:()=>sounds?.hover(),latch:()=>sounds?.latch(),
 stopPreview:()=>audition.stop(),startPreview:()=>audition.play(),
 async audition(){
  if(playing||$('preview').disabled)return;
  await context();
  if(!deck.loading()&&!audioBuffer&&arrangement===demo){
   setBacking(demoAudio());
   audition.set(null,audioBuffer,demo);
  }
  audition.toggle();
 },
 async load(s,flight){
  if(s.file)return loadFile(s,flight);
  await context();
  $('showSongData').disabled=true;
  pause();archiveId='warmup';arrangements=[demo];setBacking(demoAudio());$('arrangement').replaceChildren(new Option(demo.name,'0'));
  chooseArrangement(0,true);audition.set(null,audioBuffer,demo);$('songBadge').textContent='DEMO RIFF';status('Ready · Warm-up');return {previewed:false};
 }
});
countdown.onCancel(()=>deck.show());
rememberAudio($);
amps=mountAmps($,applyEffects,()=>audition.stop());
$('backingVolume').oninput=setBackingVolume;
for(const id of ['output','offset','monitor'])$(id).oninput=applyEffects;
setBackingVolume();
chooseArrangement(0,true);applyEffects();
connect(true);
draw();
