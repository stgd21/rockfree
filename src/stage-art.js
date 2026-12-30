import {TRACE_SIZE} from './speaker-input.js';

// Only the live guitar can move the speaker traces.
const circle=Array.from({length:TRACE_SIZE},(_,i)=>{
 const a=i*Math.PI*2/TRACE_SIZE;
 return [Math.cos(a),Math.sin(a)];
});
function fade(ctx,x,y,r,color){
 const g=ctx.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
}
function speaker(c,x,y,r){
 c.save();c.translate(x,y);c.scale(r,r);
 const box=c.createLinearGradient(-1,-1,1,1);
 box.addColorStop(0,'#62432b');box.addColorStop(.07,'#291e1b');box.addColorStop(.65,'#14121a');box.addColorStop(1,'#080a10');
 c.fillStyle=box;c.strokeStyle='#a5744266';c.lineWidth=.025;
 c.beginPath();c.roundRect(-1.32,-1.24,2.64,2.48,.12);c.fill();c.stroke();
 c.fillStyle='#0e0d11';c.fillRect(-1.22,-1.12,2.44,2.24);
 const cone=c.createRadialGradient(-.16,-.08,.03,0,0,1.04);
 for(const [p,v] of [[0,'#84623f'],[.25,'#221616'],[.3,'#06080d'],[.34,'#19141a'],[.74,'#513524'],[.79,'#09090f'],[.91,'#422517'],[.96,'#130f13'],[1,'#493024']])cone.addColorStop(p,v);
 c.fillStyle=cone;c.beginPath();c.arc(0,0,1.04,0,Math.PI*2);c.fill();
 c.strokeStyle='#c5793433';c.lineWidth=.018;
 for(let j=1;j<=6;j++){c.beginPath();c.arc(0,0,.33+j*.064,Math.PI*.7,Math.PI*1.85);c.stroke()}
 for(const i of [-1,1])for(const j of [-1,1]){
  c.beginPath();c.arc(i*1.1,j,.034,0,Math.PI*2);c.fillStyle='#7d6047';c.fill();
 }
 c.restore();
}

export function createStage(){
 let w,h,back,stacks;
 function build(width,height){
  w=width;h=height;back=document.createElement('canvas');back.width=w;back.height=h;
  const c=back.getContext('2d');
  const base=c.createLinearGradient(0,0,0,h);
  for(const [p,color] of [[0,'#0d0c16'],[.21,'#45312b'],[.37,'#5d4231'],[.57,'#241f24'],[.78,'#0b0c15'],[1,'#05060a']])base.addColorStop(p,color);
  c.fillStyle=base;c.fillRect(0,0,w,h);
  let seed=193;
  function random(){seed=seed*16807%2147483647;return seed/2147483647}
  // Raked trusses and pools of light on the stage.
  for(const side of [-1,1]){
   c.save();c.translate(w/2,h*.31);c.scale(side,1);
   c.strokeStyle='#06070c66';c.lineWidth=h*.008;
   for(let i=0;i<4;i++){
    c.beginPath();c.moveTo(0,0);c.lineTo(w*(.52-i*.075),-h*.34);c.stroke();
   }
   c.fillStyle='#0f0d1199';c.fillRect(0,-h*.157,w*.52,h*.015);
   c.restore();
  }
  const lights=[.034,.118,.194,.265,.36,.452,.55,.652,.741,.83,.92,.978];
  for(const f of lights){
   const x=f*w,y=h*(.115+.145*Math.sin(Math.PI*f)+random()*.022),r=h*(.008+.009*random());
   c.save();c.translate(x,y);c.rotate((f-.5)*1.24);
   c.fillStyle='#0b0a10ba';c.fillRect(-r*1.35,-r*3,r*2.7,r*3);
   const light=c.createLinearGradient(0,0,0,h*.48);
   light.addColorStop(0,'#ffbf5f54');light.addColorStop(.55,'#ffbd5721');light.addColorStop(1,'#e59c2b00');
   for(let j=0;j<7;j++){
    c.globalAlpha=.17;
    c.fillStyle=light;c.beginPath();c.moveTo(-r,0);c.lineTo(r,0);
    const fw=h*(.05+.014*j);c.lineTo(fw,h*.48);c.lineTo(-fw,h*.48);c.fill();
   }
   c.globalAlpha=1;c.globalCompositeOperation='lighter';
   fade(c,0,0,r*8,'#ff822a65');fade(c,0,0,r*3.7,'#ffb12bbf');fade(c,0,0,r*1.55,'#fff3a9e0');
   c.restore();
  }
  // Soft, irregular warm haze on both sides leaves the vanishing point dark.
  for(let i=0;i<180;i++){
   const x=random()*w,y=(.17+random()*.44)*h;
   fade(c,x,y,h*(.02+.17*random()),random()>.5?'#ffac440f':'#fff1ac08');
  }
  for(let i=0;i<420;i++){
   c.fillStyle='rgba(255,200,120,'+random()*.28+')';
   c.fillRect(random()*w,h*(.24+.4*random()),.5+random()*1.4,1);
  }
  stacks=[];
  const r=Math.min(w*.057,h*.104);
  for(const side of [-1,1]){
   const x=w*(.5+side*.416),y=h*.47;
   const stack={x,y,r,side};stacks.push(stack);
   c.save();c.translate(x,y);c.transform(1,-.055*side,0,1,0,0);
   speaker(c,0,0,r);speaker(c,0,2.49*r,r);
   c.fillStyle='#181219';c.fillRect(-r*1.2,-r*1.91,2.4*r,r*.66);
   c.fillStyle='#c68b4780';c.fillRect(-r*1.18,-r*1.53,2.36*r,r*.17);
   for(let k=0;k<9;k++){c.fillStyle='#20191a';c.beginPath();c.arc(r*(k*.19-.82),-r*1.45,r*.047,0,Math.PI*2);c.fill()}
   c.restore();
   fade(c,x,y,r*2.3,'#ff83352b');
  }
  const shade=c.createLinearGradient(0,0,0,h);
  for(const [k,v] of [[0,.50],[.14,.43],[.19,.34],[.29,.03],[.38,0],[.53,.19],[.76,.8],[1,.95]])shade.addColorStop(k,'rgba(6,6,15,'+v+')');
  c.fillStyle=shade;c.fillRect(0,0,w,h);
  fade(c,w/2,h*.45,w*.32,'#0d101d85');
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 return function stage(ctx,width,height,signal){
  const size=Math.min(1.5,1920/width);
  const W=Math.max(1,Math.round(width*size)),H=Math.max(1,Math.round(height*size));
  if(w!==W||h!==H)build(W,H);
  ctx.drawImage(back,0,0,width,height);
  if(!signal)return;
  const {level,attack}=signal;
  ctx.save();ctx.scale(width/w,height/h);ctx.globalCompositeOperation='lighter';
  for(const {x,y,r,side} of stacks){
   for(let i=0;i<2;i++){
    const cy=y+i*2.49*r;
    const wave=i?signal.low:signal.high;
    const response=i?signal.bass:signal.treble;
    const strength=level*(.32+.76*response);
    const motion=reduced.matches?0:strength;
    const kick=reduced.matches?0:attack;
    const intensity=Math.min(1,strength+.32*attack)*(i ? .84 : 1);
    ctx.globalAlpha=intensity;
    fade(ctx,x,cy,r*(1.8+motion*.55),'#ff701948');
    fade(ctx,x,cy,r*(.62+motion*.3),'#ffb83b98');
    for(let j=0;j<4;j++){
     const radius=r*(.28+j*.265+motion*(.06+j*.048)+.14*kick);
     ctx.beginPath();
     for(let k=0;k<TRACE_SIZE;k++){
      const [u,v]=circle[k];
      const d=radius+r*motion*(.12+.032*j)*wave[k];
      ctx.lineTo(x+side*d*u,cy+d*v);
     }
     ctx.closePath();
     ctx.globalAlpha=intensity*(j===3 ? .72 : 1);
     ctx.strokeStyle=j===1||j===2?'#ffb448':'#ff7d2a';
     ctx.lineWidth=Math.max(1,r*(.013+.01*motion));ctx.stroke();
     ctx.globalAlpha*=.19;ctx.lineWidth=r*(.058+.042*motion);ctx.stroke();
    }
   }
  }
  ctx.restore();
 };
}
