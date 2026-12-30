// Original vector drawings following Ubisoft's RS2014 Notehead and Tail Guide.
// No game textures or models are used.
export function drawTechnique(ctx,kind,color='#16b7ff'){
 const path=(points,fill=false,stroke='#fff',width=9)=>{ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle=stroke;ctx.lineWidth=width;if(fill){ctx.closePath();ctx.fillStyle=stroke;ctx.fill();}else ctx.stroke();};
 if(kind==='hammer'||kind==='pull'){const a=kind==='hammer'?24:76;const pts=[[25,a],[75,a],[50,100-a]];path([...pts,pts[0]],false,'#140e20',9);path([...pts,pts[0]],false,color,5);path(pts,true);}

 if(kind==='palmMute'||kind==='fretMute'){
  const c=kind==='fretMute'?'#fff':color;
  path([[18,25],[82,75]],false,'#090b10',19);path([[18,75],[82,25]],false,'#090b10',19);
  path([[18,25],[82,75]],false,c,8);path([[18,75],[82,25]],false,c,8);
 }
 if(kind==='harmonic'||kind==='pinch'){
  ctx.strokeStyle=kind==='harmonic'?'#fff':color;ctx.lineWidth=7;ctx.beginPath();ctx.ellipse(50,50,27,30,0,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.ellipse(50,50,11,13,0,0,Math.PI*2);ctx.stroke();
 }
 if(kind==='tap'){path([[15,25],[50,75],[85,25]],false,'#090b10',19);path([[15,25],[50,75],[85,25]],false,color,8);}
 if(kind==='slap'){path([[12,42],[44,68],[87,30]],false,'#090b10',19);path([[12,42],[44,68],[87,30]],false,color,8);}
 if(kind==='pop'){path([[12,66],[50,31],[87,66]],false,'#090b10',19);path([[12,66],[50,31],[87,66]],false,color,8);}
}
