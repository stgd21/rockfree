import assert from 'node:assert/strict';
import * as THREE from 'three';
import {buildCameraPlan,cameraAt} from './src/camera-plan.js';
import {positionHighwayCamera} from './src/highway-view.js';
const note=(time,fret,extra={})=>({time,fret,sustain:0,...extra});
const song={duration:40,notes:[...Array.from({length:10},(_,i)=>note(i,2)),...Array.from({length:10},(_,i)=>note(i+15,17)),...Array.from({length:8},(_,i)=>note(i+30,3))]};
const plan=buildCameraPlan(song);
assert.deepEqual(plan,buildCameraPlan({...song,phrases:[{time:1},{time:13},{time:24}]}),'phrase markers must not create cuts');
for(const n of song.notes){const f=cameraAt(plan,n.time);assert.ok(n.fret>=f.center-f.span/2-.2&&n.fret<=f.center+f.span/2-.3,`arrival clipped at ${n.time}`);}
assert.ok(cameraAt(plan,10).span>cameraAt(plan,5).span,'upcoming shift opens frame early');
let maxStep=0;for(let i=1;i<plan.length;i++){maxStep=Math.max(maxStep,Math.abs(plan[i].center-plan[i-1].center));assert.ok(plan[i].left>=.35);}
assert.ok(maxStep<.1,`camera jumps ${maxStep} frets/frame`);
for(const t of [32,5,17,0,40])assert.deepEqual(cameraAt(plan,t),cameraAt(buildCameraPlan(song),t),'seek determinism');
const steady=buildCameraPlan({duration:25,notes:Array.from({length:50},(_,i)=>note(i*.5,i%2?3:4,{anchorFret:1,anchorWidth:4}))});
assert.ok(steady.every(s=>s.center===steady[0].center&&s.span===steady[0].span),'nearby notes must not move camera');
const held=cameraAt(buildCameraPlan({duration:25,notes:[note(0,2,{sustain:20}),note(10,20)]}),10);
assert.ok(held.center-held.span/2<=2&&held.center+held.span/2>=20,'sustains remain in occupied range');
for(const aspect of [.6,1,1.6,2.4])for(const span of [10,18,28]){
 const c=new THREE.PerspectiveCamera(40,aspect,.1,200),view=positionHighwayCamera(c,{center:span/2+.35,span});
 assert.equal(c.fov,40);
 const label=new THREE.Vector3(view.center,-view.gap*.9,.04).project(c);
 assert.ok(Math.abs(label.y+.84)<1e-9,'label row stays low');
 assert.ok(Number.isFinite(c.position.length()));
 const horizon=new THREE.Vector3(view.center,0,-80).project(c);
 assert.ok(horizon.z<1,'dolly must not clip the distant highway');
}
const c=new THREE.PerspectiveCamera(40,1.6,.1,200);positionHighwayCamera(c,{center:6,span:10});const near=c.position.z;positionHighwayCamera(c,{center:11,span:20});assert.ok(c.position.z>near,'zoom must dolly');
assert.ok(Number.isFinite(cameraAt(buildCameraPlan({notes:[]}),0).center));
console.log('PASS camera occupancy, anticipation, steady rail, sustains, seeks, continuity, fixed lens and pinned foreground. Max lateral step:',maxStep);
