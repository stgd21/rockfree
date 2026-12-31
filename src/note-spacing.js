// The manifest's 20-entry DynamicVisualDensity table controls scroll density.
// Keep spacing independent of the user's per-phrase practice cuts so the
// highway doesn't accelerate and decelerate between edited phrases.
export function authoredDensity(values){
 if(!Array.isArray(values))return null;
 for(let i=values.length-1;i>=0;i--)if(typeof values[i]==='number'&&Number.isFinite(values[i])&&values[i]>=.5&&values[i]<=5)return values[i];
 return null;
}
// 1.00× is the previous standard override, 10 world units per second.
// Keep the common range easy to adjust, and include outlying authored values.
// Calibrated against Cherub Rock (density 1.3 at 3.10x).
const defaultSpeed=density=>40.3/(density??1.3);
export function spacingRange(density){
 const value=Math.round(defaultSpeed(density)*10+1e-9)/100;
 return {min:Math.min(.5,value),max:Math.max(5.7,value),value,density};
}
export function noteSpacing(song,mode='song'){
 const density=authoredDensity(song.dynamicVisualDensity);
 const {min,max}=spacingRange(density);
 const speed=mode==='song'?defaultSpeed(density):10*Math.max(min,Math.min(max,Number(mode)||3.1));
 return {speed,horizon:80/speed,density,authored:mode==='song'&&density!==null};
}
