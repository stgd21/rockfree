import * as THREE from 'three';

// The travelling cues and the printed fret numbers share one row. This
// stays independent of the road surface, which cuts through high-E faces.
export const fretRow=(gap,z=0)=>[-gap*.9,z+.04];
export function fretCuePosition(view,item){
 const {project:P,gap,width}=view;
 const {x,z,step}=item;
 const row=P(x,...fretRow(gap,z)),high=P(x,0,z);
 const spacing=high.y-P(x,gap,z).y;
 const size=THREE.MathUtils.clamp(step*.44,8,Math.min(37,width*.038));
 // At the horizon the label and note outlines have a minimum pixel size.
 // Keep that clearance for the whole chord, even if the first cue belongs
 // to another string. As the neck approaches, the two rows converge.
 const h=Math.min(Math.max(3,step*.61*.47),Math.max(4,spacing*.81));
 const edge=Math.max(.9,h*.15);
 const clearance=.5*h+edge+Math.max(.5,h*.045)+step*.015+size*.46+1;
 // The cue has already faded by the time it passes behind the neck.
 // Settle onto its exact printed center there, without changing its size.
 const neckTop=P(x,gap*5,0).y;
 const bridge=P(x,0,0).y;
 const visible=THREE.MathUtils.clamp((bridge-high.y)/Math.max(1,bridge-neckTop),0,1);
 return {x:row.x,y:row.y+visible*Math.max(0,high.y+clearance-row.y),size};
}

// Keep the play line low in screen space, including during zooms and resizing.
export function positionHighwayCamera(camera,framing){
 // Keep the strings separated through a dolly. Let the board breathe a
 // little at a wide zoom, without compressing six strings into a thin band.
 const gap=THREE.MathUtils.clamp((.397+framing.span*.012)/camera.aspect,.14,.70),top=gap*5;
 // Shipped GRCameraBot default: 40 degrees. Dolly instead of animating the lens.
 // The reference-offset pitch is adapted to our fret-unit geometry.
 const vertical=Math.max(framing.span/camera.aspect,gap*14);
 camera.fov=40;
 const distance=vertical/(2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2)));
 camera.far=Math.max(110,distance+105); // Keep the full approach visible on narrow screens.
 const pitch=THREE.MathUtils.lerp(Math.atan(14.5/37),Math.atan(46.55/101.07),Math.min(1,Math.max(0,(framing.span-10)/18)));
 const targetY=gap*2.5;
 // Parallel fret posts at every depth. Tilt the road into the distance
 // without rotating the foreground plane or shearing its horizontal axis.
 const center=Math.max(.35+vertical*camera.aspect*.5,framing.center);
 camera.position.set(center,targetY,distance);
 camera.up.set(0,1,0);camera.lookAt(center,targetY,0);
 camera.updateProjectionMatrix();camera.updateMatrixWorld();
 const m=camera.projectionMatrix.elements;
 // Screen-space slope independent of zoom and pan. Only the projected
 // height varies with fret number, so fret posts stay vertical.
 const slope=Math.min(.046,.078/camera.aspect);
 m[1]=-m[0]*camera.aspect*slope;
 const tilt=m[5]*Math.sin(pitch)*1.1;
 m[5]*=Math.cos(pitch);
 m[9]=-tilt;
 m[13]=-tilt*distance;
 // Off-axis projection pins the label row at 92% of the canvas height.
 const label=new THREE.Vector3(center,...fretRow(gap)).project(camera);
 m[9]+=label.y+.84;
 camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
 return {gap,top,center,slope};
}
