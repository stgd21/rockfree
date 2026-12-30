// Authored note/anchor positions determine each part of the approaching ribbon.
export function buildFocus(song){
 const groups=[];let ai=0;const anchors=song.anchors||[];
 for(const n of song.notes){while(ai+1<anchors.length&&anchors[ai+1].time<=n.time)ai++;
  let g=groups.at(-1);if(!g||Math.abs(g.time-n.time)>.0001){const a=anchors[ai];const prior=groups.at(-1);const fallback=prior&&(!n.fret||(n.fret>prior.left&&n.fret<prior.right))?prior.left+.5:Math.max(1,n.fret);const fret=n.anchorFret>0?n.anchorFret:(a?.fret||fallback);const width=n.anchorWidth>=4?n.anchorWidth:(a?.width||4);g={time:n.time,left:fret-.5,right:fret-.5+Math.max(4,width)};groups.push(g);}
  if(n.fret>0){g.left=Math.min(g.left,n.fret-.5);g.right=Math.max(g.right,n.fret+.5);}
 }
 if(!groups.length)return[{time:0,lastTime:0,left:.5,right:4.5}];
 const events=[];for(const g of groups){const prev=events.at(-1);if(prev&&prev.left===g.left&&prev.right===g.right)prev.lastTime=g.time;else events.push({...g,lastTime:g.time});}return events;
}
// A change that has no common frets is a hand lift. Connecting both
// positions with a diagonal stripe implies playing the intervening frets.
export function handLift(a,b){
 if(!a||!b||a.right>b.left&&b.right>a.left)return null;
 return (a.lastTime+b.time)*.5;
}

export function focusAt(events,time){
 let l=0,r=events.length;
 while(l<r){const m=(l+r)>>1;if(events[m].time<=time)l=m+1;else r=m}
 const i=Math.max(0,l-1),a=events[i],b=events[i+1];
 if(!b)return {left:a.left,right:a.right};
 const lift=handLift(a,b);
 if(lift!==null){
  const near=time<lift?a:b,other=near===a?b:a;
  const radius=Math.min(.23,(b.time-a.lastTime)*.5);
  const x=radius>0?Math.max(0,1-Math.abs(time-lift)/radius):0;
  return {left:near.left,right:near.right,other,mix:x*x*(3-2*x)*.5};
 }
 const duration=Math.min(.75,Math.max(0,b.time-a.lastTime)*.9),start=b.time-duration;
 const x=duration>0?Math.max(0,Math.min(1,(time-start)/duration)):0,s=x*x*(3-2*x);
 return {left:a.left+(b.left-a.left)*s,right:a.right+(b.right-a.right)*s};
}
