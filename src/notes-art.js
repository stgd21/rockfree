import {drawTechnique} from './technique-graphics.js';
import {tailPoint} from './techniques.js';
import {clamp,glow,line,path,gradient} from './paint.js';

const glyphs=['palmMute','fretMute','harmonic','pinch','tap','slap','pop','hammer','pull'];
function glyph(c,n,t,w,h,color){
 const marks=glyphs.filter(k=>t[k]);
 const size=Math.min(w*1.3/Math.max(1,marks.length),h*1.68);
 for(let i=0;i<marks.length;i++){
  c.save();
  c.translate((i-(marks.length-1)*.5)*size*.83-size*.5,-size*.5);
  c.scale(size/100,size/100);
  drawTechnique(c,marks[i],color);
  c.restore();
 }
 if(n.bend>0){
  const direction=n.string<2?1:-1;
  const count=Math.min(3,Math.ceil(n.bend));
  for(let j=0;j<count;j++){
   const y=direction*(.57+j*.34)*h;
   const points=[{x:-h*.36,y},{x:0,y:y+direction*h*.2},{x:h*.36,y}];
   path(c,points,null,'#170b1a',Math.max(2,h*.23));
   path(c,points,null,color,Math.max(1,h*.115));
  }
 }
}

export function face(c,item,receiver=false){
 const {n,p,w,h,color,hit,alpha,angle,tech}=item;
 c.save();c.translate(p.x,p.y);c.rotate(angle);c.globalAlpha*=alpha;
 const open=n.fret===0;
 if(receiver||hit||tech.accent){
  glow(c,0,0,w*.89,h*1.5,hit?'#fffdeeaa':color+(receiver?'88':'4e'));
 }
 if(open){
  const v=h/2,k=Math.min(w*.08,h*1.5);
  const shape=[{x:-w/2,y:0},{x:-w/2+k,y:-v},{x:w/2-k,y:-v},{x:w/2,y:0},{x:w/2-k,y:v},{x:-w/2+k,y:v}];
  path(c,shape,gradient(c,0,-v,0,v,color,'#070411',color),tech.accent?'#fff':color,Math.max(.8,h*.17));
  if(receiver)line(c,{x:-w/2,y:0},{x:w/2,y:0},color,1);
 }else{
  const x=-w/2,y=-h/2,edge=Math.max(.9,h*.15);
  if(tech.accent||hit){
   c.lineWidth=Math.max(1,h*.09);c.strokeStyle='#fffaff';c.strokeRect(x-edge,y-edge,w+edge*2,h+edge*2);
  }
  if(!receiver){
   c.fillStyle=gradient(c,0,y,0,-y,'#080815',color+'a0','#070613');
   c.fillRect(x,y,w,h);
  }
  c.strokeStyle='#0d0714';c.lineWidth=edge*1.8;c.strokeRect(x,y,w,h);
  c.strokeStyle=gradient(c,0,y,0,-y,color,'#ffffff',color);c.lineWidth=edge;c.strokeRect(x,y,w,h);
  c.strokeStyle=color;c.lineWidth=Math.max(.9,edge*.72);
  c.strokeRect(x,y,w,h);
  if(h>8){
   c.strokeStyle=color+'94';c.lineWidth=edge*.48;c.strokeRect(x+edge,y+edge,w-edge*2,h-edge*2);
   line(c,{x:x+edge,y:y+edge*.48},{x:-x-edge,y:y+edge*.48},'#ffffff80',edge*.34);
  }
  if(receiver){
   // Opaque corners keep the target visible over a long sustain.
   for(const s of [-1,1]){
    for(const v of [-1,1]){
     path(c,[{x:s*w*.29,y:v*h*.5},{x:s*w*.5,y:v*h*.5},{x:s*w*.5,y:v*h*.14}],null,color,edge*1.2);
    }
   }
   if(n.slide>0||n.slideUnpitchTo>0){
    const side=(n.slide>0?n.slide:n.slideUnpitchTo)>n.fret?1:-1;
    const dx=side*(w*.5+h*.24);
    path(c,[{x:dx,y:-h*.35},{x:dx+side*h*.2,y:0},{x:dx,y:h*.35}],null,color,Math.max(1.2,h*.13));
   }
  }
 }
 if(!receiver)glyph(c,n,tech,w,open?Math.max(8,h*3):h,color);
 else if(n.bend>0)glyph(c,n,{},w,h,color);
 c.restore();
}

export function drawTail(c,view,item){
 const {n,color,center,span,tech}=item;
 const {project:P,time,horizon,gap,speed}=view;
 const age=Math.max(0,time-n.time),end=Math.min(n.sustain,time+horizon-n.time);
 if(!(end>age+.001)||n.chordRepeat)return;
 const steps=clamp(Math.ceil((end-age)*(tech.tremolo?96:tech.vibrato?72:28)),5,320);
 const l=[],r=[],open=n.fret===0;
 const bend=n.bend>0,guide=bend?[]:null,curve=bend?[]:null;
 // Merge the authored points with the regular samples so fast bends
 // retain their apex. Plain sustains take the original fast path.
 const points=bend?n.bends:null;
 let knot=0,peak=0,lift=0,peakTime=age;
 while(points&&knot<points.length&&points[knot].time-n.time<=age)knot++;
 for(let i=0;i<=steps;){
  let t=age+(end-age)*i/steps;
  if(points&&knot<points.length&&points[knot].time-n.time<t)t=points[knot++].time-n.time;
  else i++;
  const tail=tailPoint(n,t,gap);
  const z=-(n.time+t-time)*speed;
  const w=(open?span*.478:.103)*tail.taper,y=(5-n.string)*gap+tail.y;
  const x=(open?center:n.fret)+tail.x;
  l.push(P(x-w,y,z));r.push(P(x+w,y,z));
  if(bend){
   guide.push(P(x,(5-n.string)*gap,z));
   curve.push(P(x,y,z));
   if(Math.abs(tail.y)>lift){lift=Math.abs(tail.y);peak=curve.length-1;peakTime=t}
  }
 }
 const width=clamp((r[0].x-l[0].x)*(open ? .004 : .12),.72,3.2);
 c.save();
 c.globalAlpha=item.alpha;
 const endFade=clamp((n.time+end-time)/horizon,0,1);
 if(bend){
  // A translucent gap between the played pitch and the original string
  // makes the contour legible even when the bend points toward the viewer.
  const fade=endFade>.98;
  const shade=gradient(c,l[0].x,l[0].y,l.at(-1).x,l.at(-1).y,color+'46',color+'36',color+(fade?'00':'30'));
  path(c,curve.concat([...guide].reverse()),shade);
  path(c,guide,null,gradient(c,l[0].x,l[0].y,l.at(-1).x,l.at(-1).y,color+'92',color+'80',color+(fade?'00':'72')),Math.max(1,width*.55));
 }
 const tint=gradient(c,l[0].x,l[0].y,l.at(-1).x,l.at(-1).y,color+(open?'32':bend?'da':'a0'),color+(open?'19':bend?'b8':'78'),color+(endFade>.98?'00':open?'23':bend?'a8':'64'));
 path(c,l.concat([...r].reverse()),tint);
 for(const edge of [l,r]){
  const fade=opacity=>endFade>.98?gradient(c,edge[0].x,edge[0].y,edge.at(-1).x,edge.at(-1).y,
   color+opacity,color+opacity,color+'00'):color+opacity;
  path(c,edge,null,fade('42'),width*2.5);
  path(c,edge,null,fade(open?'88':'ef'),width);
 }
 if(bend){
  // Mark the greatest visible pitch change at its own depth. Otherwise
  // an upward curve can look like a straight sustain in perspective.
  const a=guide[peak],b=curve[peak],diff=b.y-a.y;
  if(Math.abs(diff)>7&&!open){
   const dir=Math.sign(diff),s=clamp(Math.abs(diff)*.21,2.5,6);
   const x=b.x+(r[peak].x-l[peak].x)*.5+s*1.55;
   const arrow=[{x,y:a.y},{x,y:b.y},{x:x-s,y:b.y-dir*s*1.35},{x,y:b.y},{x:x+s,y:b.y-dir*s*1.35}];
   c.globalAlpha*=clamp((horizon-(n.time+peakTime-time))/(.16*horizon),0,1);
   path(c,arrow,null,'#091424da',s*.48+2);
   path(c,arrow,null,color,s*.48);
  }
 }
 c.restore();
}

export function chordPanel(c,view,f,z,repeat,t,arpeggio=false){
 const {project:P,gap,top}=view;
 const high=repeat?gap*1.21:top+gap*.45,low=-gap*.31;
 const a=P(f.left,high,z),b=P(f.right,high,z),d=P(f.left,low,z),e=P(f.right,low,z);
 const color=arpeggio?'#b597ff':'#14f5f4',size=clamp((b.x-a.x)*.009,1,5);
 const outline=[a,b,e,d,a];
 c.save();
 const leveled=gradient(c,0,a.y,0,d.y,color+'20',arpeggio?'#20153748':'#05161d50',color+'15');
 path(c,outline,leveled,color+'68',size*.62);
 for(const [p,q] of [[a,d],[b,e]]){
  line(c,p,q,color+'23',size*3.7);
  line(c,p,q,gradient(c,p.x,p.y,q.x,q.y,color+'50',color+'96',color+'ed'),size);
 }
 for(const [p,q] of [[a,b],[d,e]]){
  line(c,p,q,gradient(c,p.x,p.y,q.x,q.y,color+'a8',color+'2b',color+'a8'),size);
 }
 if(t?.accent)path(c,outline,null,'#ffffffcc',size*.75);
 if(repeat&&(t.palmMute||t.fretMute)){
  const stroke=t.fretMute?'#f2fffc':'#288d98';
  for(const [p,q] of [[a,e],[b,d]]){
   line(c,p,q,'#00161c',size*1.35);
   line(c,p,q,stroke,Math.max(1,size*.7));
  }
 }
 c.restore();
 return {a,b,d,e};
}
