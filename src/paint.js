// Screen-space primitives. Projected geometry and glyphs share one backing
// store, so they are cleared and painted together even on a discontinuous seek.
export const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export function path(c,pts,fill,stroke,width=1){
 c.beginPath();
 c.moveTo(pts[0].x,pts[0].y);
 for(let i=1;i<pts.length;i++)c.lineTo(pts[i].x,pts[i].y);
 if(fill){c.closePath();c.fillStyle=fill;c.fill()}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
export function line(c,a,b,color,width){
 c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);
 c.lineWidth=width;c.strokeStyle=color;c.stroke();
}
export function gradient(c,x,y,u,v,...stops){
 const g=c.createLinearGradient(x,y,u,v);
 for(let i=0;i<stops.length;i++)g.addColorStop(i/(stops.length-1),stops[i]);
 return g;
}
export function glow(c,x,y,w,h,color){
 if(w<=0||h<=0)return;
 c.save();c.translate(x,y);c.scale(w,h);
 const g=c.createRadialGradient(0,0,0,0,0,1);
 g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
 c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}
export function label(c,text,x,y,size,color,align='center'){
 c.font='900 '+Math.round(size)+'px Arial, sans-serif';c.textAlign=align;c.textBaseline='middle';
 c.lineJoin='round';c.lineWidth=Math.max(1.5,size*.12);c.strokeStyle='#070713be';c.fillStyle=color;
 c.strokeText(text,x,y);c.fillText(text,x,y);
}
export function overlap(a,b,space=2){
 return a.left<b.right+space&&a.right>b.left-space&&a.top<b.bottom+space&&a.bottom>b.top-space;
}
