// RS2014 SNG bit definitions: psarcjs (MIT), src/types/constants.ts.
export const MASK={FRET_MUTE:0x8,TREMOLO:0x10,HARMONIC:0x20,PALM_MUTE:0x40,SLAP:0x80,POP:0x100,HAMMER:0x200,PULL:0x400,SLIDE:0x800,BEND:0x1000,SUSTAIN:0x2000,TAP:0x4000,PINCH:0x8000,VIBRATO:0x10000,MUTE:0x20000,IGNORE:0x40000,DENSE:0x200000,UNPITCHED:0x400000,CHORD_NOTES:0x1000000,ACCENT:0x4000000,PARENT:0x8000000,CHILD:0x10000000,ARPEGGIO:0x20000000,STRUM:0x80000000};
export const has=(mask,flag)=>((mask>>>0)&flag)!==0;
export function techniques(n){
 const mask=n.mask>>>0;
 return {hammer:has(mask,MASK.HAMMER),pull:has(mask,MASK.PULL),palmMute:has(mask,MASK.PALM_MUTE),fretMute:has(mask,MASK.FRET_MUTE|MASK.MUTE),harmonic:has(mask,MASK.HARMONIC),pinch:has(mask,MASK.PINCH),tap:has(mask,MASK.TAP),slap:has(mask,MASK.SLAP),pop:has(mask,MASK.POP),accent:has(mask,MASK.ACCENT),tremolo:has(mask,MASK.TREMOLO),vibrato:has(mask,MASK.VIBRATO)||n.vibrato>0,ignore:has(mask,MASK.IGNORE),linked:has(mask,MASK.CHILD)};
}
export function noteData(n){
 const bends=(n.bends||[]).filter(b=>Number.isFinite(b.time)&&Number.isFinite(b.step)).map(b=>({time:b.time,step:b.step})).sort((a,b)=>a.time-b.time);
 const data={mask:n.mask>>>0,sustain:Math.max(0,n.sustain||0),slide:Number.isFinite(n.slideTo)?n.slideTo:-1,slideUnpitchTo:Number.isFinite(n.slideUnpitchTo)?n.slideUnpitchTo:-1,bend:Math.max(n.maxBend||0,...bends.map(b=>b.step),0),bends,vibrato:n.vibrato||0,finger:n.leftHand??-1,pickDirection:n.pickDirection??0};
 return {...data,tech:techniques(data)};
}
// Absolute SNG bend timestamps retain pre-bends, held bends and releases.
export function bendAt(n,age){
 const points=n.bends||[],t=n.time+age;
 if(!points.length)return (n.bend||0)*Math.min(1,age/Math.max(.001,(n.sustain??0)*.65));
 let prev={time:n.time,step:0};
 for(const p of points){if(p.time>t){const u=Math.max(0,Math.min(1,(t-prev.time)/Math.max(.00001,p.time-prev.time)));return prev.step+(p.step-prev.step)*u;}prev=p;}
 return prev.step;
}
export function tailPoint(n,age,gap=1){
 const u=Math.max(0,Math.min(1,age/Math.max(.001,n.sustain??0))),smooth=u*u*(3-2*u),tech=n.tech||techniques(n);
 const end=n.slide>=0?n.slide:n.slideUnpitchTo;
 let x=end>=0?(end-n.fret)*smooth:0;
 let y=bendAt(n,age)*gap*1.04*(n.string<2?-1:1);
 if(tech.tremolo)x+=Math.asin(Math.sin(age*Math.PI*24))*2/Math.PI*.15;
 if(tech.vibrato)y+=Math.sin(age*Math.PI*12)*gap*.12;
 return {x,y,taper:n.slideUnpitchTo>=0&&n.slide<0?Math.max(.015,1-u*u):1};
}
