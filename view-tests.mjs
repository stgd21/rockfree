import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildFocus,focusAt} from './src/focus.js';
import {positionHighwayCamera,fretCuePosition,fretRow} from './src/highway-view.js';
import {buildCameraPlan,cameraAt} from './src/camera-plan.js';
for(const aspect of [.65,1.3,16/9,2.6])for(const span of [10,16,24,32])for(const desiredCenter of [2.5,8,16]){
 const camera=new THREE.PerspectiveCamera(43,aspect,.1,110);const {gap,top,center}=positionHighwayCamera(camera,{span,center:desiredCenter});
 const label=new THREE.Vector3(center,-gap*.9,.04).project(camera);assert(Math.abs(label.y+.84)<1e-8,'label row must stay pinned');
 for(const height of [360,720,1440]){
  const width=aspect*height;
  const project=(x,y,z)=>{
   const p=new THREE.Vector3(x,y,z).project(camera);
   return {x:(1+p.x)*width/2,y:(1-p.y)*height/2};
  };
  for(const x of [1,7,15,24])for(const z of [0,-3,-10,-30,-55,-80]){
   const high=project(x,0,z),step=project(x+1,0,z).x-high.x;
   const h=Math.max(3,Math.min(step*.61*.47,Math.max(4,(high.y-project(x,gap,z).y)*.81)));
   const cue=fretCuePosition({gap,width,project},{x,z,step});
   assert.equal(cue.size,Math.max(8,Math.min(step*.44,37,width*.038)),'keep the original cue size at every depth');
   if(high.y<project(x,top,0).y)assert(cue.y-.46*cue.size>high.y+.5*h+Math.max(.9,h*.15)+step*.014,'high E must clear the cue');
   const row=project(x,...fretRow(gap,z));
   assert.equal(cue.x,row.x);
   assert(cue.y>=row.y);
   if(z===0)assert.equal(cue.y,row.y,'land on the printed row');
  }
 }
 for(const depth of [0,-12,-50,-80]){
  for(const fret of [.5,4.5,12.5,24.5]){
   const start=new THREE.Vector3(fret,top+gap*.55,depth).project(camera);
   const end=new THREE.Vector3(fret,-gap*.55,depth).project(camera);
   assert(Math.abs(start.x-end.x)<1e-10,'frets must remain vertical at every zoom and depth');
   const across=new THREE.Vector3(fret+2,top+gap*.55,depth).project(camera);
   const slope=(start.y-across.y)/((across.x-start.x)*aspect);
   assert(Math.abs(slope-Math.min(.046,.078/aspect))<1e-9,'string angle stays steady through zoom');
  }
 }
 const first=new THREE.Vector3(.35,-gap*1.4,0).project(camera);assert(first.x<=-1+1e-8,'camera must not reveal space before fret 1');
 const topString=new THREE.Vector3(center,top,.07).project(camera);assert(topString.y<-.25&&topString.y>-.88,'strings must sit in lower portion of canvas');
 const floor=new THREE.Vector3(center,0,.07).project(camera);assert(floor.y>-.95,'high E must stay on screen');
}
const song={duration:32,phrases:[{time:0},{time:8},{time:16},{time:24}],notes:[{time:1,fret:4,anchorFret:2,anchorWidth:4},{time:9,fret:5,anchorFret:3,anchorWidth:4},{time:17,fret:4,anchorFret:2,anchorWidth:4},{time:25,fret:5,anchorFret:3,anchorWidth:4}]};
const plan=buildCameraPlan(song);assert.equal(plan[1].span,plan[2].span);assert.equal(cameraAt(plan,10).center,cameraAt(plan,18).center);
const shifts=buildFocus({notes:[
 {time:1,fret:3,anchorFret:1},{time:2,fret:6,anchorFret:3},
 {time:2.17,fret:15,anchorFret:13},{time:2.34,fret:15,anchorFret:13}
]});
assert(focusAt(shifts,1.7).left>.5&&focusAt(shifts,1.7).left<2.5);
for(let i=0;i<=17;i++){
 const f=focusAt(shifts,2+i*.01);
 assert(f.left===2.5||f.left===12.5,'a lift must not cross unrelated frets');
 assert((f.mix??0)>=0&&(f.mix??0)<=.5);
}
assert.equal(focusAt(shifts,2).left,2.5);
assert.equal(focusAt(shifts,2.17).left,12.5);
console.log('PASS: vertical frets, sloped strings, hand shifts, pinned label row, lower strings, fret-1 left boundary at 48 aspect/zoom/center combinations; no tightening during short range changes');
