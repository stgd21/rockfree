import {clamp,gradient,line,glow} from './paint.js';
import {focusAt} from './focus.js';
import {tailPoint} from './techniques.js';

// This is the last pass over the finished neck, including its note targets.
// Timing labels stay on the physical string even when a bend moves the head.
export function playFeedback(c,view,focus,colors,feedback,reduced=false){
 if(!feedback?.effects.length)return;
 const {gap,project:P}=view;
 for(const {n,result,at,duration} of feedback.effects){
  const u=(feedback.now-at)/duration;
  if(u<0||u>=1)continue;
  const hit=result==='hit';
  const f=n.fret?null:focusAt(focus,n.time);
  const x=n.fret||(f.left+f.right)/2;
  const y=(5-n.string)*gap+(hit?tailPoint(n,0,gap).y:0);
  const p=P(x,y,0),q=P(x+1,y,0);
  const h=Math.abs(P(x,y+gap,0).y-p.y);
  const pitch=q.x-p.x,ink=colors[n.string];
  c.save();c.translate(p.x,p.y);
  c.rotate(Math.atan2(q.y-p.y,q.x-p.x));c.lineCap='round';
  if(hit){
   const a=1-(1-u)**3,r=clamp(Math.min(h*.38,pitch*.21),4,19);
   c.globalAlpha=(1-u)**1.5;
   glow(c,0,0,r*2.25,r*1.85,ink+'ad');
   c.strokeStyle='#fcffed';c.lineWidth=Math.max(1.3,r*.2);
   c.beginPath();c.arc(0,0,r*(reduced?.76:.28+a*.96),0,Math.PI*2);c.stroke();
   if(!reduced){
    for(let i=0;i<6;i++){
     const t=i*Math.PI/3+.12,dx=Math.cos(t)*r,dy=Math.sin(t)*r;
     const k=.55+1.15*a;
     line(c,{x:dx*k,y:dy*k},{x:dx*(k+.38),y:dy*(k+.38)},'#fff9d6',Math.max(1.5,r*.19));
    }
   }
  }else{
   // Keep the word still and within one fret. A dark hairline separates
   // matching ink from the string without adding a badge or glow.
   const size=Math.round(clamp(Math.min(h*.58,pitch*.34),11,26));
   const width=Math.max(22,pitch*.9);
   const t=clamp((1-u)*2,0,1),fade=t*t*(3-2*t);
   c.font='700 '+size+'px Arial, sans-serif';
   c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
   c.globalAlpha=.94*fade;c.lineWidth=Math.max(2.5,size*.2);
   c.strokeStyle='#0b0814';c.strokeText(result,0,0,width);
   c.globalAlpha=.8*fade;c.fillStyle=ink;
   c.fillText(result,0,0,width);
  }
  c.restore();
 }
}

export function drawCapo(c,view,capo){
 if(!(capo>0&&capo<=24))return;
 const {gap,top,project:P,width}=view;
 // Sit just behind the metal fret wire. A dark rubber pad, brushed
 // aluminium bar, hinge and end cap leave the string colors legible.
 const x=capo+.24;
 const a=P(x,top+gap*.32,0),b=P(x,-gap*.32,0);
 const w=clamp((P(x+1,0,0).x-b.x)*.235,6,31),h=Math.hypot(b.y-a.y,b.x-a.x);
 if(a.x<-w||a.x>width+w)return;
 c.save();c.translate(a.x,a.y);c.rotate(-Math.atan2(b.x-a.x,b.y-a.y));
 const bar=(x,y,width,height,r,fill,stroke)=>{
  c.beginPath();c.roundRect(x,y,width,height,r);c.fillStyle=fill;c.fill();
  if(stroke){c.strokeStyle=stroke;c.lineWidth=Math.max(1,w*.065);c.stroke()}
 };
 c.shadowColor='#000b';c.shadowBlur=w*.52;c.shadowOffsetX=-w*.16;c.shadowOffsetY=w*.18;
 bar(-w*.68,0,1.36*w,h,.27*w,'#161720','#06080c');
 c.shadowColor='transparent';c.shadowOffsetX=c.shadowOffsetY=0;
 const steel=gradient(c,-w*.54,0,w*.52,0,'#656675','#d6e5e9','#fcfeef','#a7bbc4','#72828f','#263540');
 bar(-w*.54,-w*.12,1.08*w,h+w*.24,.26*w,steel,'#12141f');
 bar(-w*.16,w*.5,w*.27,Math.max(2,h-w),w*.1,'#536471a8');
 for(const y of [0,h]){
  bar(-w*.67,y-w*.29,w*1.34,w*.65,w*.19,'#30404b','#0a1014');
  bar(-w*.52,y-w*.18,w*1.04,w*.22,w*.08,'#ffcf76');
 }
 c.beginPath();c.arc(0,0,w*.34,0,Math.PI*2);c.fillStyle=steel;c.fill();c.lineWidth=1.4;c.strokeStyle='#101819';c.stroke();
 line(c,{x:-w*.13,y:.12*w},{x:w*.13,y:-w*.12},'#243342',w*.105);
 c.restore();
}
