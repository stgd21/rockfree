import {assetURL} from './assets.js';

export const speedPercent=x=>Number.isFinite(+x)?Math.min(200,Math.max(5,Math.round(+x/5)*5)):100;
export const atRate=(position,started,now,rate)=>position+(now-started)*rate;

// Keep one time stretcher per context. Normal speed uses an unmodified
// AudioBufferSource. No guitar or preview signal enters this processor.
export function stretchPlayer(onFailure){
 let ready,loaded,worklet,mode,queue=Promise.resolve(),pending;
 function discard(node){
  if(node&&worklet!==node)return;
  ready=null;loaded=null;worklet=null;mode=null;
 }
 async function respond(task){
  let timer;
  try{
   return await Promise.race([task,new Promise((_,reject)=>{
    timer=setTimeout(()=>reject(Error('Time stretching could not start.')),6000);
   })]);
  }finally{clearTimeout(timer)}
 }
 async function create(ctx){
  const url=assetURL('stretch.js');
  const {default:factory}=await import(url);
  factory.moduleUrl=url;
  const node=await factory(ctx);
  node.onprocessorerror=()=>{
   discard(node);onFailure?.(node);
  };
  return node;
 }
 function prepare(ctx,buffer){
  if(buffer===loaded&&worklet)return Promise.resolve(worklet);
  if(pending?.buffer===buffer)return pending.task;
  const task=queue.then(async()=>{
   if(buffer===loaded&&worklet)return worklet;
   try{
    ready??=create(ctx);
    worklet=await respond(ready);
    if(loaded)await respond(worklet.dropBuffers());
    loaded=null;
    // Transfer copies. The source buffer must remain playable at 1×.
    const channels=Array.from({length:Math.min(2,buffer.numberOfChannels)},(_,c)=>buffer.getChannelData(c).slice());
    await respond(worklet.addBuffers(channels,channels.map(c=>c.buffer)));
    loaded=buffer;
    return worklet;
   }catch(e){discard();throw e}
  });
  pending={buffer,task};
  queue=task.catch(()=>{}).then(()=>{if(pending?.task===task)pending=null});
  return task;
 }
 function release(){
  pending=null;
  queue=queue.then(async()=>{
   if(loaded&&worklet)await respond(worklet.dropBuffers());
   loaded=null;
  }).catch(()=>discard());
 }
 return {
  prepare,release,available:buffer=>loaded===buffer&&!!worklet,
  start(output,when,input,rate,range){
   worklet.connect(output);
   schedule(when,input,rate,range,true);
   return worklet;
  },
  owns:node=>!!node&&node===worklet,
  schedule
 };
 function schedule(when,input,rate,range,restart=false){
  // Longer windows improve pitch stability at extreme slowdown. The
  // worklet processes configuration and playback messages in FIFO order.
  const blockMs=rate<=.15?320:rate<=.3?160:96;
  if(restart||mode!==blockMs){
   mode=blockMs;
   worklet.configure({blockMs,intervalMs:Math.min(40,blockMs/4),splitComputation:true});
  }
  worklet.schedule({active:true,output:when,input,rate,semitones:0,
   loopStart:range?.a??0,loopEnd:range?.b??0});
 }
}

export function mountSpeed(row,change){
 const group=document.createElement('div');
 group.className='practice-pop speed-control';
 group.innerHTML='<button type="button" id="speedButton" aria-expanded="false" aria-controls="speedEditor" title="Practice speed · pitch stays the same">Speed <b>100%</b><span aria-hidden="true">⌄</span></button>'+
  '<div class="practice-card" id="speedEditor" hidden>'+
   '<div class="practice-line"><label for="songSpeed">Song speed</label><output for="songSpeed">100%</output></div>'+
   '<div class="speed-adjust"><button type="button" data-step="-5" aria-label="Decrease speed by 5 percent">−</button>'+
   '<input id="songSpeed" type="range" min="5" max="200" step="5" value="100">'+
   '<button type="button" data-step="5" aria-label="Increase speed by 5 percent">+</button></div>'+
   '<div class="quick-rates">'+[5,25,50,75,100,125,150,200].map(v=>'<button type="button" data-rate="'+v+'">'+v+'%</button>').join('')+'</div>'+
   '<p id="speedInfo" role="status">Pitch stays the same. Select 100% for normal speed.</p></div>';
 row.append(group);
 const button=group.querySelector('#speedButton'),editor=group.querySelector('#speedEditor');
 const input=group.querySelector('input'),out=group.querySelector('output'),info=group.querySelector('p');
 const normal=info.textContent;
 const rates=group.querySelectorAll('[data-rate]');
 function show(value,message=normal){
  input.value=value;
  input.setAttribute('aria-valuetext',value+'%');
  out.value=button.querySelector('b').textContent=value+'%';
  button.setAttribute('aria-label','Practice speed '+value+'%');
  button.classList.toggle('adjusted',value!==100);
  for(const b of rates)b.setAttribute('aria-pressed',String(+b.dataset.rate===value));
  info.textContent=message;
 }
 function set(v){
  const value=speedPercent(v);
  show(value);change(value);
 }
 const close=()=>{editor.hidden=true;button.setAttribute('aria-expanded','false')};
 function positionCard(){
  if(editor.hidden)return;
  const left=button.getBoundingClientRect().left;
  editor.style.setProperty('--nudge',Math.min(0,innerWidth-left-editor.getBoundingClientRect().width-10)+'px');
 }
 window.addEventListener('resize',positionCard);
 button.onclick=()=>{
  if(!editor.hidden){close();return}
  editor.hidden=false;button.setAttribute('aria-expanded','true');
  positionCard();
  input.focus({preventScroll:true});
 };
 input.oninput=()=>set(input.value);
 input.ondblclick=()=>set(100);
 for(const b of rates)b.onclick=()=>set(b.dataset.rate);
 for(const b of group.querySelectorAll('[data-step]'))b.onclick=()=>set(+input.value+ +b.dataset.step);
 document.addEventListener('pointerdown',e=>{if(!group.contains(e.target))close()});
 group.addEventListener('focusout',e=>{if(e.relatedTarget&&!group.contains(e.relatedTarget))close()});
 window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!editor.hidden){
   e.preventDefault();e.stopImmediatePropagation();close();button.focus();
  }
 },true);
 show(100);
 return {show,close};
}
