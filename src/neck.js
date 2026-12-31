import {clamp,glow,line,label,gradient,path} from './paint.js';

import {fretRow} from './highway-view.js';

const dots=[3,5,7,9,12,15,17,19,21,24];

export function neck(c,view,front,colors,active,capo=0){
 const {project:P,top,gap,width}=view;
 const start=P(.5,top+gap*.48,0),end=P(24.5,top+gap*.48,0);
 const bottom=P(12,0,0);
 c.save();
 const shadow=gradient(c,0,start.y,0,bottom.y,'#09061123','#08050c78','#05050ddd');
 path(c,[start,end,P(24.5,-gap*1.5,0),P(.5,-gap*1.5,0)],shadow);
 const pitch=P(2,0,0).x-P(1,0,0).x;
 const spacing=Math.abs(P(12,gap,0).y-bottom.y);
 const size=clamp(Math.min(spacing*.8,pitch*.47),10,42);
 for(const f of dots){
  const p=P(f,gap*.5,0);
  if(p.x<-size||p.x>width+size)continue;
  const lit=front.left<f&&f<front.right;
  const r=clamp(spacing*.19,1.8,11);
  for(const dx of (f%12===0?[-1.45,1.45]:[0])){
   c.beginPath();c.arc(p.x+dx*r,p.y,r,0,Math.PI*2);
   c.fillStyle=lit?'#b0762875':'#20646770';c.fill();
   c.strokeStyle=lit?'#eebb48':'#347d79';c.lineWidth=Math.max(.7,r*.15);c.stroke();
  }
 }
 for(let s=0;s<6;s++){
  const y=(5-s)*gap,a=P(.5,y,0),b=P(24.5,y,0),color=colors[s];
  const sw=clamp(spacing*(.115-s*.011),1,7);
  const playing=active.has(s);
  c.save();
  for(const [w,alpha] of [[5,.045],[2.6,.085],[1.45,.21]]){
   c.globalAlpha=alpha*(playing?2:1);line(c,a,b,color,sw*w);
  }
  c.globalAlpha=playing?1:.83;
  line(c,a,b,color,sw);
  const offset=(v,dy)=>({x:v.x,y:v.y+dy});
  line(c,offset(a,-sw*.23),offset(b,-sw*.23),'#ffffff69',Math.max(.45,sw*.25));
  if(s<3&&sw>1.4){
   c.setLineDash([sw*.29,sw*.38]);
   line(c,a,b,'#17092388',sw);
  }
  c.restore();
 }
 for(let fret=1;fret<=25;fret++){
  const x=fret-.5,a=P(x,top+gap*.42,0),b=P(x,-gap*.45,0);
  if(Math.max(a.x,b.x)<-10||Math.min(a.x,b.x)>width+10)continue;
  const w=clamp(pitch*.073,2.5,14);
  const lit=x>=front.left-.1&&x<=front.right+.1;
  line(c,a,b,'#06050a',w);
  const inset=pt=>({x:pt.x+w*.17,y:pt.y});
  line(c,inset(a),inset(b),gradient(c,a.x,a.y,b.x,b.y,lit?'#ffc26a':'#ad895b','#251a16','#08070b','#2f211d','#988265'),w*.48);
  line(c,a,b,lit?'#e29c596e':'#91795f50',Math.max(.65,w*.12));
  path(c,[{x:a.x-w*.54,y:a.y},{x:a.x+w*.54,y:a.y},{x:a.x,y:a.y+w*1.26}],lit?'#fbc475':'#89684c');
  if(fret>24)break;
  const p=P(fret,...fretRow(gap));
  const focused=fret>=front.left&&fret<front.right;
  if(focused||dots.includes(fret)||fret===1||fret===capo){
   if(focused)glow(c,p.x,p.y,size*1.2,size*.78,'#f5992126');
   label(c,String(fret),p.x,p.y,focused?size:size*.86,fret===capo?'#ffde9c':focused?'#ffc14e':'#4e9c9e');
  }
 }
 // The gold rails surround the current hand position.
 const rails=(position,opacity)=>{
  c.globalAlpha=opacity;
  for(const x of [position.left,position.right]){
   const a=P(x,top+gap*.55,0),b=P(x,-gap*.55,0);
   const w=clamp(pitch*.043,1.5,9);
   for(const [factor,color] of [[5,'#ff42651c'],[3,'#fa594632'],[1.9,'#ff943d6b'],[1.3,'#ff9348'],[.62,'#fffce3']])
    line(c,a,b,gradient(c,a.x,a.y,b.x,b.y,'#fff7e000',color,color,color,'#fff7e000'),w*factor);
  }
 };
 rails(front,1-(front.mix||0));
 if(front.mix)rails(front.other,front.mix);
 c.restore();
}
