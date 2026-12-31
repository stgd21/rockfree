import {putCover} from './cover.js';

export function insertTape(stage,song,button,mouth,latch,origin){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const base=stage.getBoundingClientRect(),to=mouth.getBoundingClientRect();
 const source=origin||button?.getBoundingClientRect()||to;
 const width=400,thick=53,depth=252;
 const w=base.width,h=base.height;
 const scene=document.createElement('div');
 scene.className='tape-flight';
 scene.setAttribute('aria-hidden','true');
 scene.innerHTML='<div class="tape-body"><div class="tape-spine"></div><div class="tape-face"><div class="face-sticker"><div class="cover-square"><b>≋</b><canvas></canvas></div><div class="liner"><strong></strong><small></small><span></span><div class="hubs"><i></i><b></b><i></i></div></div></div><div class="tape-base"><i></i><i></i><i></i><i></i></div></div><div class="tape-end left"></div><div class="tape-end right"></div></div>';
 const body=scene.firstElementChild,spine=body.firstElementChild;
 body.style.setProperty('--w',width+'px');
 body.style.setProperty('--thick',thick+'px');
 body.style.setProperty('--depth',depth+'px');
 const ink=button?.style.getPropertyValue('--ink')||'#c74425';
 body.style.setProperty('--ink',ink);
 spine.innerHTML='<i></i><span><strong></strong><small></small></span><b></b><i></i>';
 const canvas=body.querySelector('canvas');
 canvas.hidden=true;
 let ended=false;
 function update({title,artist,album,art}){
  if(ended)return;
  for(const [selector,value] of [['strong',title],['small',artist],['span',album]]){
   if(value==null)continue;
   body.querySelector('.liner '+selector).textContent=value;
   if(selector!=='span')spine.querySelector(selector).textContent=value;
  }
  if(art)putCover(canvas,art);
 }
 update({...song,album:song.album||'Rockfree'});
 const cx=r=>r.left-base.left+r.width/2,cy=r=>r.top-base.top+r.height/2;
 const sx=button?cx(source):w*.2,sy=button?cy(source):h*.48,ex=cx(to),ey=cy(to);
 const big=Math.min(1.23,w/505,h/370),small=Math.min(to.width*.965/width,to.height*.98/thick);
 const start=button?source.width/width:big*.63;
 const midX=w*.51,midY=h*.49;
 const pose=(x,y,scale,rx=0,ry=0,rz=0)=>'translate3d('+(x-width/2)+'px,'+(y-thick/2)+'px,0) perspective(1450px) scale('+scale+') translateZ('+(-depth/2)+'px) rotateZ('+rz+'deg) rotateY('+ry+'deg) rotateX('+rx+'deg)';
 stage.append(scene);
 if(button)button.style.visibility='hidden';
 const total=reduced?240:1750;
 const frames=reduced?[
  {transform:pose(midX,midY,big,-87)},
  {transform:pose(midX,midY,big,-87)}
 ]:[
  {transform:pose(sx,sy,start),easing:'ease-out'},
  {transform:pose(sx+(midX-sx)*.15,sy+(midY-sy)*.18,start*1.08,-16,9,-2),offset:.10,easing:'cubic-bezier(.34,.03,.12,1)'},
  {transform:pose(midX-12,midY,big,-77,12,-5),offset:.36,easing:'ease-in-out'},
  {transform:pose(midX+6,midY-4,big*1.025,-84,-6,2),offset:.63,easing:'cubic-bezier(.55,.05,.22,1)'},
  {transform:pose(ex,ey,small*1.08,-6,-2,0),offset:.86,easing:'ease-in'},
  {transform:pose(ex,ey,small),offset:.92,easing:'ease-in'},
  {transform:pose(ex,ey,small*.97)+' scaleY(.06)'}
 ];
 const motion=body.animate(frames,{duration:total,fill:'forwards'});
 // Fade the outer scene only. Opacity on the moving solid flattens
 // its children and hides the top face in Chromium.
 const fade=scene.animate(reduced?[{opacity:0},{opacity:1,offset:.2},{opacity:1,offset:.8},{opacity:0}]:
  [{opacity:1},{opacity:1,offset:.93},{opacity:0}],{duration:total});
 const shade=scene.animate([{backgroundColor:'#05070d00'},{backgroundColor:'#05070d9c',offset:.29},{backgroundColor:'#05070d9c',offset:.67},{backgroundColor:'#05070d00'}],{duration:total});
 const timer=setTimeout(latch,reduced?0:total*.74);
 function cleanup(){
  if(ended)return;
  ended=true;
  clearTimeout(timer);fade.cancel();shade.cancel();motion.cancel();scene.remove();
  if(button)button.style.visibility='';
 }
 const finished=motion.finished.then(cleanup,cleanup);
 return {update,finished,cancel:cleanup};
}
