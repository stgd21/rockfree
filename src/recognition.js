import {arrangementPaths} from './arrangements.js';
import {bendAt} from './techniques.js';

const guitar=[40,45,50,55,59,64];
export const hzFor=midi=>440*2**((midi-69)/12);
export const pitchFor=hz=>69+12*Math.log2(hz/440);
export function instrument(song){
 const a=song.source?.attributes;
 const bass=arrangementPaths(song).includes('Bass');
 const cents=Number(a?.CentOffset)||0;
 const capo=song.capo>0?song.capo:0;
 return n=>{
  // SNG fretted notes are absolute. Only open strings start at the capo.
  let midi=guitar[n.string]-(bass?12:0)+(song.tuning?.[n.string]||0)+(n.fret||capo)+cents/100;
  if(n.tech?.harmonic){
   const harmonic={4:5,5:4,7:3,9:5,12:2,16:5,19:3,24:4}[n.fret-capo];
   if(harmonic)midi+=12*Math.log2(harmonic)-n.fret+capo;
  }
  return midi;
 };
}

// Hann-windowed Goertzel measurement. Test just the expected frequencies
// and nearby bins when a chord is due, rather than scoring all strings
// from a single tuner reading.
function amplitude(x,sr,hz){
 if(!x||!sr||hz>=sr*.48)return 0;
 const coeff=2*Math.cos(2*Math.PI*hz/sr);
 let prev=0,older=0;
 for(let i=0;i<x.length;i++){
  const sample=x[i]*windowTable[i]+coeff*prev-older;
  older=prev;prev=sample;
 }
 return 4*Math.sqrt(Math.max(0,prev*prev+older*older-coeff*older*prev))/x.length;
}
const windowTable=Float32Array.from({length:1024},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/1023));
export function hasPitch(frame,midi){
 if(!frame.samples||frame.samples.length!==1024||!(frame.rate>0))return false;
 const f=hzFor(midi),amp=hz=>amplitude(frame.samples,frame.rate,hz);
 const strength=amp(f),floor=Math.max(.0007,frame.rms*.085);
 if(strength<floor)return false;
 // Compare against the frets either side. Nearby notes can obscure a
 // fundamental, so also look for its second and third partials.
 const peak=(hz,v)=>{
  const d=Math.max(frame.rate/1024*.39,hz*.051);
  return v>amp(hz-d)*1.02&&v>amp(hz+d)*1.02;
 };
 const base=peak(f,strength),second=amp(f*2),third=amp(f*3);
 const octave=second>floor*1.18&&peak(f*2,second);
 const fifth=third>floor&&peak(f*3,third);
 if(!base&&(!(octave||fifth)||strength<floor*1.45))return false;
 // A ringing low E alone also contains B and high E. If an apparent
 // note coincides with an overtone of a stronger string, require
 // additional evidence that the higher string is vibrating too.
 for(let harmonic=2;harmonic<=5&&f/harmonic>28;harmonic++){
  const lower=f/harmonic,level=amp(lower);
  if(level<Math.max(floor*1.85,strength*.34)||!peak(lower,level))continue;
  if(harmonic===2){
   // Guitar strings often have a louder second partial than first.
   // To infer a *separate* octave string, look at its own overtones.
   if(!((octave&&second>level*.47)||(fifth&&third>level*.42)||
        (octave&&fifth&&second>level*.29&&third>level*.23&&strength<level)))return false;
  }else if(!((octave&&second>level*.34&&fifth)||(fifth&&third>level*.32&&second>floor)))return false;
 }
 return base||octave&&second>floor*2&&third>floor||fifth&&third>floor*2&&second>floor;
}
function candidates(target,age){
 const {n,midi}=target;
 const semis=n.bend?bendAt(n,Math.max(0,age)):0;
 if(n.tech?.pinch)return [midi,midi+12,midi+19,midi+24,midi+28,midi+31];
 if(semis)return [midi+semis,midi];
 return [midi];
}

// A pick can take several analysis frames to identify, especially a chord.
export const PICK_WINDOW=.14;
export function inputTracker(){
 let lastPitch=null,candidate=null,trigger=-Infinity,silent=0,sequence=0;
 return {
  reset(){lastPitch=candidate=null;trigger=-Infinity;silent=0;sequence++},
  listen(frame,now){
   const midi=frame.hz>0&&frame.confidence>=.82?pitchFor(frame.hz):null;
   if(frame.rms<.0026){silent++;return null}
   // A held note across a loop, seek or resume is not a fresh attack.
   const newAttack=frame.attack||silent>=2;
   // Require a stable new pitch for legato. Alternating octave estimates
   // during a strum must not turn one pick into several attacks.
   const moving=midi!==null&&lastPitch!==null&&Math.abs(midi-lastPitch)>.7;
   const changed=moving&&candidate!==null&&Math.abs(midi-candidate)<.45&&
    (!frame.samples||amplitude(frame.samples,frame.rate,hzFor(midi))>=frame.rms*.11);
   candidate=moving&&!changed?midi:null;
   const onset=newAttack?now-(frame.onsetAge||0):now;
   if((newAttack||changed)&&onset-trigger>.039){
    trigger=onset;sequence++;
   }
   if(newAttack||!moving&&midi!==null||changed)lastPitch=midi;
   silent=0;
   if(now-trigger>PICK_WINDOW)return null;
   return {midi,sequence,age:now-trigger,percussive:newAttack};
  }
 };
}

export function matches(target,frame,signal,age,chord){
 if(target.n.tech?.fretMute)return signal.percussive;
 const pitches=candidates(target,age);
 if(signal.midi!==null&&pitches.some(v=>Math.abs(signal.midi-v)<.54)){
  // Two notes a fifth apart can yield a strong pitch an octave below
  // the root. Require energy at a chord string's actual frequency.
  if(!chord||!frame.samples||amplitude(frame.samples,frame.rate,hzFor(signal.midi))>=frame.rms*.11)return true;
 }
 // Let the first pick transient clear the analysis window before
 // assigning the remaining strings. Single pitches still score at once.
 if(!chord||signal.age<.075)return false;
 if(signal.midi!==null&&frame.confidence>.975&&frame.samples&&
    amplitude(frame.samples,frame.rate,frame.hz)>frame.rms*.26)return false;
 return pitches.some(v=>hasPitch(frame,v));
}
