import {PerspectiveCamera,Matrix4} from 'three';
import {positionHighwayCamera,fretCuePosition} from './highway-view.js';
import {noteSpacing} from './note-spacing.js';
import {tailPoint,techniques} from './techniques.js';
import {cameraAt} from './camera-plan.js';
import {prepareView} from './arrangements.js';
import {practiceView} from './difficulty.js';
import {focusAt} from './focus.js';
import {indexAt} from './phrase-map.js';
import {createStage} from './stage-art.js';
import {clamp,gradient,line,glow,label,overlap,path} from './paint.js';
import {neck} from './neck.js';
import {drawCapo,playFeedback} from './fret-feedback.js';
import {road} from './road.js';
import {face,chordPanel,drawTail} from './notes-art.js';

export const STRING_COLORS=['#ff243d','#ffe62e','#139eff','#ff861b','#54f427','#ce34ff'];

// Project through the Three.js lens, then rasterize vector faces, curves and
// text directly at display resolution. No independent CSS label animation.
function projection(camera,width,height){
 const m=new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).elements;
 return (x,y,z)=>{
  const d=1/(m[3]*x+m[7]*y+m[11]*z+m[15]);
  return {x:width*.5*(1+(m[0]*x+m[4]*y+m[8]*z+m[12])*d),
          y:height*.5*(1-(m[1]*x+m[5]*y+m[9]*z+m[13])*d)};
 };
}
function noteItem(n,index,view,focus,resolved){
 const {project:P,time,speed,horizon,gap}=view;
 const f=focusAt(focus,n.time),center=(f.left+f.right)/2,span=f.right-f.left;
 const dt=n.time-time,z=-Math.max(0,dt)*speed;
 const x=n.fret||center,tech=n.tech||techniques(n);
 const y=(5-n.string)*gap+tailPoint(n,0,gap).y;
 const p=P(x,y,z),right=P(x+.5,y,z),step=2*(right.x-p.x);
 const w=n.fret?Math.max(5,step*.61):step*(span-.13);
 const h=n.fret?clamp(w*.47,3,Math.max(4,(p.y-P(x,y+gap,z).y)*.81)):clamp(step*.046,1.45,8);
 const angle=Math.atan2(right.y-p.y,right.x-p.x);
 const alpha=clamp((horizon-dt)/(.16*horizon),0,1);
 const done=resolved.has(n.originalIndex??index);
 return {n,index,dt,p,x,y,z,step,w,h,angle,alpha,center,span,f,tech,done,
         color:STRING_COLORS[n.string],head:!done&&dt>=-.04&&!n.chordRepeat&&!tech.linked};
}

function drawHand(c,view,shape,focus){
 const {time,speed,horizon,trackY,project:P,gap}=view;
 const start=Math.max(time,shape.time),end=Math.min(time+horizon,shape.end);
 const f=focusAt(focus,shape.time),z=-(start-time)*speed;
 const color=shape.arpeggio?'#9686fc':'#29e7ee';
 c.save();
 c.globalAlpha=clamp((end-start)*7,.12,1);
 // Fill the same projected interval as the side rails. Keep the fret
 // grid visible and leave arpeggio guides visually distinct.
 const farZ=-(end-time)*speed;
 if(!shape.arpeggio&&end>start){
  const a=P(f.left,trackY,z),b=P(f.right,trackY,z);
  const d=P(f.left,trackY,farZ),e=P(f.right,trackY,farZ);
  path(c,[a,b,e,d],gradient(c,a.x,a.y,d.x,d.y,'#38dfff55','#1daaff45','#44e5ff50'));
  line(c,d,e,'#73eaff96',clamp((e.x-d.x)*.006,1,2.5));
 }
 for(const x of [f.left,f.right]){
  const a=P(x,trackY,z),b=P(x,trackY,farZ);
  const w=clamp((P(x+1,trackY,z).x-a.x)*.064,1,9);
  line(c,a,b,color+'38',w*2.25);
  line(c,a,b,color+'ae',w*.74);
 }
 if(shape.arpeggio){
  chordPanel(c,view,f,z,false,null,true);
  shape.frets.forEach((fret,i)=>{
   if(fret<0)return;
   const x=fret||(f.left+f.right)*.5,y=(5-i)*gap;
   const p=P(x,y,z),w=(P(x+1,y,z).x-p.x)*(fret ? .31 : (f.right-f.left)*.48);
   const h=(p.y-P(x,y+gap,z).y)*.29;
   for(const side of [-1,1]){
    const dx=p.x+w*side;
    path(c,[{x:dx-side*h*.72,y:p.y-h},{x:dx,y:p.y-h},{x:dx,y:p.y+h},{x:dx-side*h*.72,y:p.y+h}],null,STRING_COLORS[i]+'c9',Math.max(.9,h*.18));
   }
  });
 }
 c.restore();
}

function stems(c,view,items){
 const {project:P,trackY}=view;
 for(const {n,x,p,z,step,color,alpha,head,f} of items){
  if(!head)continue;
  c.save();c.globalAlpha=alpha;
  const targets=n.fret?[x]:[f.left,f.right];
  for(const foot of targets){
   const b=P(foot,trackY,z);
   const a=n.fret?p:P(foot,(5-n.string)*view.gap,z);
   const k=clamp(step*.022,.65,3);
   if(!n.chord){
    line(c,a,b,gradient(c,a.x,a.y,b.x,b.y,color+'12',color+'59',color+'af'),k);
    line(c,a,b,color+'22',k*3);
   }
   const pad=n.fret?step*.43:step*.075;
   line(c,{x:b.x-pad,y:b.y},{x:b.x+pad,y:b.y},n.fret?'#66bed458':color+'ac',k*2.4);
  }
  c.restore();
 }
}

// Fade before the neck covers the incoming numbers.
function fretNumbers(c,view,items,cues){
 const {project:P,top,gap,trackY}=view;
 const spacing=P(1,top-gap,0).y-P(1,top,0).y;
 c.save();
 for(const item of items){
  const {n,index,x,dt,alpha,head}=item;
  if(!head||!cues[index]||dt<=0)continue;
  // Share the head's entrance alpha from its first frame. Never wait for
  // a size threshold or a gap to open between other notes.
  const q=fretCuePosition(view,item),size=q.size;
  const neckY=P(x,top,0).y;
  // Lowering the glyph must not shorten its original full-size approach.
  const roadY=P(x,trackY,item.z).y;
  const t=clamp((neckY+spacing*.38-roadY)/Math.max(spacing*1.45,size*1.4),0,1);
  if(t===0)continue;
  c.globalAlpha=alpha*t*t*(3-2*t);
  label(c,String(n.fret),q.x,q.y,size,'#ffbe49');
 }
 c.restore();
}

function annotate(c,view,items){
 const {width,height,project:P,trackY,horizon,gap}=view;
 const occupied=[],chordTimes=new Set();
 const names=[];
 for(const item of items){
  if(!item.head||item.alpha<.1)continue;
  const {p,w,h}=item;
  occupied.push({left:p.x-w/2,right:p.x+w/2,top:p.y-h*.55,bottom:p.y+h*.55});
 }
 const topLimit=height*.198;
 function available(b){
  return b.left>1&&b.right<width-1&&b.top>=topLimit&&b.bottom<height*.94&&!occupied.some(r=>overlap(r,b,2));
 }
 let lastName;
 for(const item of items){
  const {n,p,f,z,step,dt,alpha,head}=item;
  if(!head||dt<0||alpha<.1)continue;
  if(n.chord&&!chordTimes.has(n.time)){
   chordTimes.add(n.time);
   if(n.chord!==lastName&&n.chord!=='Chord'){
    const size=clamp(step*.46,Math.min(14,width*.032),Math.min(38,width*.043));
    const text=n.chord;
    c.font='900 '+Math.round(size)+'px Arial, sans-serif';
    const w=c.measureText(text).width;
    for(const side of [-1,1]){
     const q=P(side<0?f.left:f.right,view.top+gap*.43,z);
     const left=side<0?q.x-w-size*.48:q.x+size*.48;
     const b={left,right:left+w,top:q.y-size*.75,bottom:q.y+size*.45};
     if(!available(b))continue;
     occupied.push(b);names.push({text,left,y:q.y-size*.15,size,alpha});lastName=n.chord;
     break;
    }
   }
  }else if(!n.chord)lastName=null;
 }
 for(const {text,left,y,size,alpha} of names){
  c.globalAlpha=alpha;label(c,text,left,y,size,'#fff6df','left');
 }
 c.globalAlpha=1;
}


export function createHighway(canvas){
 const c=canvas.getContext('2d',{alpha:false});
 const camera=new PerspectiveCamera(40,1,.1,200);
 const stage=createStage();
 const views=new WeakMap();
 function prepare(a,data){
  if(!views.has(a))views.set(a,data||(a.originalChart?practiceView(a,prepare(a.originalChart)):prepareView(a)));
  return views.get(a);
 }
 let song,focus,plan,cues,maxSustain,mode='song',dirty=true,lastTime,lastHits,lastRevision=0,lastSignal;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const empty=new Set();
 let activeEffects=false;
 function render(next,time,feedback=null,signal=null){
  const width=canvas.clientWidth,height=canvas.clientHeight;
  if(!(width>0&&height>0))return;
  const ratio=Math.min(devicePixelRatio||1,2,Math.sqrt(5300000/(width*height)));
  const w=Math.round(width*ratio),h=Math.round(height*ratio);
  if(canvas.width!==w||canvas.height!==h){
   canvas.width=w;canvas.height=h;
   dirty=true;
  }
  if(song!==next){
   song=next;
   ({focus,plan,cues,maxSustain}=prepare(next));
   dirty=true;
  }
  const revision=signal?.revision??0;
  const hits=feedback?.resolved??empty,serial=feedback?.serial??0;
  if(!dirty&&!activeEffects&&!feedback?.effects.length&&lastTime===time&&lastHits===serial&&lastSignal===signal&&lastRevision===revision)return;
  activeEffects=!!feedback?.effects.length;
  dirty=true;
  camera.aspect=width/height;
  const framing=cameraAt(plan,time);
  const {gap,top}=positionHighwayCamera(camera,framing);
  const {speed,horizon}=noteSpacing(song,mode);
  const project=projection(camera,width,height);
  const view={project,time,speed,horizon,trackY:-gap*.32,width,height,top,gap};
  c.setTransform(w/width,0,0,h/height,0,0);
  c.globalAlpha=1;c.lineJoin='round';c.lineCap='butt';
  stage(c,width,height,signal);
  const front=road(c,view,song,focus);
  const items=[],active=new Set(),targets=new Map();
  const late=feedback?.late??.16;
  const notes=song.notes;
  for(let i=Math.max(0,indexAt(notes,time-maxSustain-late));i<notes.length;i++){
   const n=notes[i],dt=n.time-time;
   if(dt>=horizon)break;
   if(dt< -Math.max(.04,late)&&dt+(n.sustain||0)<=0)continue;
   const item=noteItem(n,i,view,focus,hits);
   items.push(item);
   if(item.done||n.chordRepeat||item.tech.linked)continue;
   if(dt>=-late&&dt<.29){
    const key=n.string+'-'+n.fret;
    if(!targets.has(key)||Math.abs(targets.get(key).dt)>Math.abs(dt))targets.set(key,item);
    if(dt<=.065)active.add(n.string);
   }
  }
  for(const shape of song.handShapes||[]){
   if(shape.end<time)continue;
   if(shape.time>time+horizon)break;
   drawHand(c,view,shape,focus);
  }
  fretNumbers(c,view,items,cues);
  neck(c,view,front,STRING_COLORS,active,song.capo);
  drawCapo(c,view,song.capo);
  // Composite from the far end toward the bridge. Within a chord the
  // backing panel sits behind the tails, posts and individual faces.
  for(let end=items.length;end>0;){
   let start=end-1;
   while(start>0&&items[start-1].n.time===items[end-1].n.time)start--;
   const group=items.slice(start,end),first=group[0];
   if(first.n.chord&&first.dt>=0&&group.some(item=>!item.done)){
    c.save();c.globalAlpha=first.alpha;
    chordPanel(c,view,first.f,first.z,first.n.chordRepeat,first.tech);
    c.restore();
   }
   // The head clears when played. Keep the path of a sustain, bend
   // or slide visible so the player can still follow it to the end.
   for(const item of group)if(!item.done||feedback?.held.has(item.n.originalIndex??item.index))drawTail(c,view,item);
   stems(c,view,group);
   for(const item of group)if(item.head)face(c,item);
   end=start;
  }
  annotate(c,view,items);
  for(const item of targets.values()){
   const {n,x,y,dt,hit,color,span}=item;
   const p=project(x,y,0),right=project(x+.5,y,0);
   const step=(right.x-p.x)*2;
   const alpha=clamp(1-Math.abs(dt)/(dt<0 ? late : .29),0,1);
   const size=n.fret?step*.61:step*(span-.13);
   const hh=n.fret?clamp(size*.47,3,(p.y-project(x,y+gap,0).y)*.81):clamp(step*.046,1.45,8);
   if(Math.abs(dt)<.065||hit)glow(c,p.x,p.y,size*.86,hh*1.6,hit?'#fffadc9f':color+'57');
   face(c,{...item,p,w:size,h:hh,alpha},true);
  }
  playFeedback(c,view,focus,STRING_COLORS,feedback,reduced.matches);
  lastSignal=signal;lastRevision=revision;
  lastHits=serial;lastTime=time;dirty=false;
 }
 return {render,prepare,setSpacing(value){mode=value;dirty=true}};
}
