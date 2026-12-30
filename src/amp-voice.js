const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
// Approximate Wwise curve shapes. The plug-in parameter mapping below is inferred.
function read(points,x){
 for(let i=1;i<points.length;i++){
  const [a,y,s]=points[i-1],[b,z]=points[i];
  if(x>b)continue;
  const t=clamp((x-a)/(b-a||1),0,1);
  const f=[1-(1-t)**3,Math.sin(t*Math.PI/2),1-(1-t)**1.4,t*t*(3-2*t),t,
   .5+4*(t-.5)**3,t**1.4,1-Math.cos(t*Math.PI/2),t**3,0][s]??t;
  return y+(z-y)*f;
 }
 return points.at(-1)[1];
}
export function voice(model,values){
 const v={bass:0,mid:0,treble:0,presence:0,hz:850,drive:1,bias:0};
 const band={Bass:'bass',Resonance:'bass',Mid:'mid',Treble:'treble',Tone:'treble',Punch:'presence',Presence:'presence',Bright:'presence'};
 model.knobs.forEach(([name,,min,max],i)=>{
  const x=values[i],t=(x-min)/(max-min);
  const rows=model.curves.filter(c=>c[0]===i);
  const get=(id,p)=>rows.find(c=>c[1]===id&&c[2]===p)?.[4];
  const val=(id,p,d)=>get(id,p)?read(get(id,p),x):d;
  if(name==='Mid-Frequency')v.hz=clamp(10**val(8257539,42,2.3+t),150,4000);
  else if(band[name]){
   const row=rows.find(c=>c[1]===8257539&&c[2]%10===1&&c[4][0][1]!==c[4].at(-1)[1]);
   let response=t;
   if(row){
    const pts=row[4],a=pts[0][1],b=pts.at(-1)[1];
    response=clamp((read(pts,x)-a)/(b-a),0,1);
   }
   v[band[name]]+=(response-.5)*(name==='Bright'?6:16);
  }else{
   const trash=val(593971,13,t*6),ww=val(8257539,61,t*50),futz=val(7213059,2,0);
   v.drive*=1+clamp(trash*.34+ww*.014+futz*.025,0,6)**2*(.15+.85*t);
   v.bias=clamp(val(593971,14,0)*.32,-.2,.2);
  }
 });
 v.drive=clamp(v.drive,1,36);
 return v;
}
