// The printed scale is always 0–10. Only turn a dial when the player
// actually edits it, preserving the full precision of loaded song settings.
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
export const dialValue=(k,value)=>clamp(10*(value-k.min)/(k.max-k.min),0,10);
export function actualValue(k,dial){
 const raw=k.min+(k.max-k.min)*clamp(dial,0,10)/10;
 const next=k.min+Math.round((raw-k.min)/k.step)*k.step;
 return +clamp(next,k.min,k.max).toFixed(6);
}
const unit={hz:' Hz',khz:' kHz',db:' dB','%':'%'};
const scaled=(k,x)=>Number(dialValue(k,x).toFixed(1)).toString();
const suffix=(k,x)=>unit[k.unit]?' · '+x+unit[k.unit]:'';
function part(parent,tag,css,text){
 const n=document.createElement(tag);
 n.className=css;
 if(text!=null)n.textContent=text;
 parent.append(n);return n;
}
function scale(face){
 for(let i=0;i<=10;i++){
  const mark=part(face,'i','',i);
  const a=(i*27-135)*Math.PI/180;
  mark.style.left=(50+44*Math.sin(a))+'%';
  mark.style.top=(50-44*Math.cos(a))+'%';
 }
}
function rotary(wrap,k,id,value,edit){
 const face=part(wrap,'div','dial-scale');
 face.setAttribute('aria-hidden','true');
 scale(face);
 const cap=part(face,'div','dial-cap');
 part(cap,'i','dial-line');
 const input=part(wrap,'input','dial-input');
 Object.assign(input,{id,type:'range',min:0,max:10,step:'any'});
 input.setAttribute('aria-label',k.label);
 input.dataset.param=k.id;
 const readout=part(face,'span','dial-readout');
 function draw(raw){
  input.value=dialValue(k,raw);
  const label=scaled(k,raw);
  readout.textContent=label;
  wrap.style.setProperty('--turn',(dialValue(k,raw)*27-135)+'deg');
  input.setAttribute('aria-valuetext',label+' of 10'+suffix(k,raw));
  input.title=k.label+' · '+label+' / 10'+suffix(k,raw)+' · Drag up or down. Double-click to reset.';
 }
 draw(value);
 const set=raw=>{
  draw(raw);
  if(raw===value)return;
  value=raw;edit(raw);
 };
 const change=dial=>set(actualValue(k,dial));
 input.oninput=()=>change(+input.value);
 input.ondblclick=()=>set(k.initial);
 let drag;
 input.onpointerdown=e=>{
  if(e.button!==0||!e.isPrimary)return;
  e.preventDefault();
  input.focus({preventScroll:true});
  input.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,raw:value};
  wrap.classList.add('turning');
 };
 input.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return;
  const delta=(drag.y-e.clientY)+(e.clientX-drag.x)*.65;
  change(dialValue(k,drag.raw)+delta/(e.shiftKey?65:13));
 };
 input.onpointerup=input.onpointercancel=input.onlostpointercapture=e=>{
  if(drag?.id!==e.pointerId)return;
  drag=null;wrap.classList.remove('turning');
  if(input.hasPointerCapture(e.pointerId))input.releasePointerCapture(e.pointerId);
 };
 input.onkeydown=e=>{
  const dir={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1,PageUp:1,PageDown:-1}[e.key];
  if(dir){
   const step=e.key.startsWith('Page')||e.shiftKey?1:.1;
   change(dialValue(k,value)+dir*Math.max(step,k.step*10/(k.max-k.min)));
  }else if(e.key==='Home')change(0);
  else if(e.key==='End')change(10);
  else if(e.key==='Escape'&&drag){set(drag.raw);input.releasePointerCapture(drag.id);e.stopPropagation()}
  else return;
  e.preventDefault();
 };
 input.addEventListener('wheel',e=>{
  if(!e.deltaY||document.activeElement!==input)return;
  e.preventDefault();
  const step=Math.max(e.shiftKey ? .05 : .2,10*k.step/(k.max-k.min));
  change(dialValue(k,value)-Math.sign(e.deltaY)*step);
 },{passive:false});
}
function selector(wrap,k,id,value,edit){
 const opts=k.choices?Object.entries(k.choices):k.max===1?[['Off',0],['On',1]]:[['1',0],['2',1],['3',2]];
 const control=part(wrap,'button','dial-toggle');
 control.type='button';control.id=id;control.dataset.param=k.id;
 const text=part(control,'span','');
 function draw(){
  text.textContent=opts.find(([,v])=>+v===value)?.[0]||String(value);
  control.setAttribute('aria-label',k.label+' · '+text.textContent);
  if(opts.length===2)control.setAttribute('aria-pressed',String(value!==0));
  control.classList.toggle('on',value!==0);
 }
 draw();
 control.onclick=()=>{
  value=+opts[(opts.findIndex(([,v])=>+v===value)+1)%opts.length][1];
  draw();edit(value);
 };
}
export function renderDials(parent,model,device,onChange,prefix='knob'){
 parent.replaceChildren();
 const controls=model?.controls||[];
 if(!controls.length){
  part(parent,'span','no-amp','Choose an amp to adjust its controls.');
  return;
 }
 parent.style.setProperty('--knobs',controls.length);
 parent.classList.toggle('dense',controls.length>6);
 controls.forEach((k,i)=>{
  const id=prefix+i,wrap=part(parent,'div','face-knob');
  const control=k.choices||k.max-k.min<=2?selector:rotary;
  control(wrap,k,id,device.values[k.id],v=>{device.values[k.id]=v;onChange()});
  const label=part(wrap,'label','dial-name',k.label);label.htmlFor=id;label.title=k.label;
 });
}
