import {percentage} from './difficulty.js';

const stamp=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const upDown='Drag the top of a purple bar to change the notes for that phrase.';

// The thin drag targets are siblings of the scrub slider so each has its
// own keyboard semantics. The larger Notes control works for short phrases.
export function phraseControls(rail,row,actions,help,tip,hideTip){
 const controls=document.createElement('div');
 controls.className='practice-pop notes-control';
 controls.innerHTML='<button id="phraseNotes" type="button" aria-expanded="false" aria-controls="phraseEditor" title="'+upDown+'">Notes <b>100%</b><span aria-hidden="true">⌄</span></button>'+
  '<div class="practice-card" id="phraseEditor" hidden>'+
   '<div class="practice-line"><button type="button" data-prev aria-label="Previous playable phrase">‹</button><strong></strong><button type="button" data-next aria-label="Next playable phrase">›</button></div>'+
   '<div class="practice-line"><label for="noteDensity">Notes shown</label><output for="noteDensity"></output></div>'+
   '<input type="range" min="0" step="1" aria-label="Notes in selected phrase" id="noteDensity">'+
   '<p>'+upDown+' A chord counts as one attack.</p>'+
   '<div class="practice-line"><button type="button" data-one>Full phrase</button><button type="button" data-all>Reset all</button></div>'+
  '</div>';
 row.append(controls);
 const get=s=>controls.querySelector(s);
 const button=get('#phraseNotes'),editor=get('#phraseEditor'),slider=get('#noteDensity'),label=get('strong');
 const back=get('[data-prev]'),next=get('[data-next]'),one=get('[data-one]'),all=get('[data-all]');
 const layer=document.createElement('div');
 layer.className='density-handles';rail.append(layer);
 layer.setAttribute('role','group');layer.setAttribute('aria-label','Phrase difficulty');
 let chart,phrases=[],playable=[],handles=[],drag=null,selection=-1,current=-1;
 const text=p=>percentage(p)+'% · '+p.kept+' of '+p.count;
 const describe=(i,p)=>'Phrase '+(i+1)+' · '+stamp(p.time)+' · '+text(p);
 function mark(i){
  const p=phrases[i],h=handles[i];
  if(!h)return;
  const ratio=100*p.kept/p.count+'%';
  p.node.style.setProperty('--level',ratio);
  p.node.classList.toggle('reduced',p.kept!==p.count);
  p.node.classList.toggle('empty',p.kept===0);
  h.style.setProperty('--fill',ratio);
  h.setAttribute('aria-valuenow',String(p.kept));
  h.setAttribute('aria-valuetext',text(p));
 }
 function paint(){
  const p=phrases[selection],index=playable.indexOf(selection);
  button.disabled=!p;
  button.querySelector('b').textContent=p?percentage(p)+'%':'—';
  if(!p)return;
  button.setAttribute('aria-label','Adjust notes for '+describe(selection,p));
  label.textContent='Phrase '+(selection+1)+' · '+stamp(p.time);
  slider.max=p.count;slider.value=p.kept;
  slider.setAttribute('aria-valuetext',text(p));
  get('output').textContent=text(p);
  back.disabled=index<=0;next.disabled=index>=playable.length-1;
  one.disabled=p.kept===p.count;
  all.disabled=!phrases.some(p=>p.kept!==p.count);
  for(const i of playable){
   handles[i].tabIndex=i===selection?0:-1;
   handles[i].classList.toggle('selected',i===selection&&!editor.hidden);
  }
 }
 function select(i){
  if(!handles[i])return;
  selection=i;paint();
 }
 function adjust(i,count){
  if(!chart||!actions.ready())return;
  if(chart.edit(i,count)){
   if(i===-1)playable.forEach(mark);else mark(i);
   actions.edited(chart);
  }
  paint();
 }
 function reveal(i){
  const p=phrases[i];
  tip((p.time+p.end)*.5,'↕ '+describe(i,p)+' notes');
 }
 function finish(cancel=false){
  if(!drag)return;
  const {el,id,index,original}=drag;
  drag=null;
  if(el.hasPointerCapture(id))el.releasePointerCapture(id);
  el.classList.remove('dragging');
  if(cancel)adjust(index,original);
  hideTip();
 }
 function move(e){
  if(!drag||e.pointerId!==drag.id)return;
  const {index,original,y,height}=drag;
  const p=phrases[index],dy=y-e.clientY;
  adjust(index,original+dy/height*p.count);
  reveal(index);
 }
 function create(i){
  const p=phrases[i],el=document.createElement('div');
  el.className='density-handle';
  el.style.left=100*p.time/chart.song.duration+'%';
  el.style.width=100*(p.end-p.time)/chart.song.duration+'%';
  el.setAttribute('role','slider');el.setAttribute('aria-orientation','vertical');
  el.setAttribute('aria-label','Notes for phrase '+(i+1)+' at '+stamp(p.time));
  el.setAttribute('aria-describedby',help.id);
  el.setAttribute('aria-valuemin','0');el.setAttribute('aria-valuemax',String(p.count));
  el.onpointerenter=()=>{if(!actions.blocked())reveal(i)};
  el.onpointerleave=el.onblur=()=>{if(!drag)hideTip()};
  el.onfocus=()=>{select(i);reveal(i)};
  el.onpointerdown=e=>{
   if(!actions.ready()||actions.blocked()||e.button!==0||!e.isPrimary)return;
   e.preventDefault();
   select(i);el.focus({preventScroll:true});
   const height=Math.max(1,rail.getBoundingClientRect().height-4);
   drag={el,id:e.pointerId,index:i,original:p.kept,y:e.clientY,height};
   el.setPointerCapture(e.pointerId);el.classList.add('dragging');reveal(i);
  };
  el.onpointermove=move;
  el.onpointerup=e=>{if(drag?.id===e.pointerId){move(e);finish()}};
  el.onpointercancel=el.onlostpointercapture=e=>{if(drag?.id===e.pointerId)finish(true)};
  el.onkeydown=e=>{
   if(actions.blocked()||!actions.ready())return;
   const step=e.shiftKey?Math.max(1,Math.round(p.count*.1)):1;
   if(['ArrowRight','ArrowLeft'].includes(e.key)){
    e.preventDefault();const to=playable[playable.indexOf(i)+(e.key==='ArrowLeft'?-1:1)];
    handles[to]?.focus();return;
   }
   const keys={ArrowUp:p.kept+step,ArrowDown:p.kept-step,Home:0,End:p.count,
    PageUp:p.kept+Math.max(1,Math.round(p.count/10)),PageDown:p.kept-Math.max(1,Math.round(p.count/10))};
   if(Object.hasOwn(keys,e.key)){e.preventDefault();adjust(i,keys[e.key]);reveal(i)}
  };
  handles[i]=el;layer.append(el);mark(i);
 }
 function close(){
  editor.hidden=true;button.setAttribute('aria-expanded','false');
  handles[selection]?.classList.remove('selected');
 }
 button.onclick=()=>{
  if(!editor.hidden){close();return}
  if(!actions.ready()||actions.blocked())return;
  editor.hidden=false;button.setAttribute('aria-expanded','true');paint();
  positionCard();
  slider.focus({preventScroll:true});
 };
 function positionCard(){
  if(editor.hidden)return;
  const left=button.getBoundingClientRect().left;
  editor.style.setProperty('--nudge',Math.min(0,innerWidth-left-editor.getBoundingClientRect().width-10)+'px');
 }
 window.addEventListener('resize',positionCard);
 slider.oninput=()=>adjust(selection,+slider.value);
 back.onclick=()=>select(playable[playable.indexOf(selection)-1]);
 next.onclick=()=>select(playable[playable.indexOf(selection)+1]);
 one.onclick=()=>adjust(selection,phrases[selection].count);
 all.onclick=()=>adjust(-1);
 document.addEventListener('pointerdown',e=>{if(!controls.contains(e.target))close()});
 controls.addEventListener('focusout',e=>{if(e.relatedTarget&&!controls.contains(e.relatedTarget))close()});
 window.addEventListener('blur',()=>finish(true));
 window.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||(!drag&&editor.hidden))return;
  e.preventDefault();e.stopImmediatePropagation();
  if(drag)finish(true);else{close();button.focus()}
 },true);
 return {
  close,
  active:()=>!!drag,
  cancel(){finish(true);close()},
  mount(next){
   finish(true);close();
   chart=next;phrases=chart.phrases;playable=[];handles=[];layer.replaceChildren();
   for(const [i,p] of phrases.entries())if(p.count){playable.push(i);create(i)}
   selection=playable[0]??-1;current=-1;paint();
  },
  follow(index){
   if(current===index)return;
   current=index;
   if(!editor.hidden||drag||layer.contains(document.activeElement)&&!actions.playing())return;
   select(playable.find(i=>i>=index)??playable.at(-1));
  }
 };
}
