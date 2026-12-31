import cabs from './cabinet-models.json' with {type:'json'};
import {clamp,db,eq,highpass,clipper,nt,pass,filter} from './core.js';

// Seven transfer families. The stage values describe gain, bias, model and
// blend. The waveshapes themselves are Rockfree approximations. Soft/hard
// balance, sensitivity and asymmetry vary independently of the tone stack.
const tubes={
 1:[.40,1.16,.32],4:[.08,.86,.20],5:[.02,.78,.17],6:[.29,1.09,.26],
 7:[.14,1,.31],9:[.17,.89,.42],10:[.24,1.04,.21]
};
export function tubeStage(p,sr){
 const [hard,sensitivity,bias]=tubes[p[17]]??tubes[7];
 const drive=clamp(p[13],0,10),mix=nt(p[15]);
 // Preserve the measured small-signal level at low gain. Soften extreme
 // negative makeup values, which assume a different clipping ceiling.
 const input=db(p[12]),level=db(p[16]-Math.min(0,p[16]+6)*.64);
 const clean=1/(1+(drive/1.3)**2);
 const soft=p[17]===7;
 const crunch=clamp((drive-3.1)/3,0,1);
 const lift=soft?db(-4.6*(1-crunch)):1;
 const heat=(1.1+drive*.83+drive**2.3*.74)*sensitivity*(1+clean*.85);
 const tube=clipper(heat*input,clamp(p[14]*bias,-.44,.44),hard);
 // Cable comparisons show a different high-frequency slope between
 // the brighter soft tube and the more aggressive high-gain families.
 const voicing=eq(sr,[
  ['peak',470,-1.9-clean*1.2,1.25],['peak',1110,1.45,1.27],
  ['air',soft?3050:2250,soft?6:p[17]===5?5.7:0],
  ['peak',310,soft?-1.8*crunch:0,1.1],
 ]);
 const dc=highpass(21,sr);
 return x=>voicing(dc((1-mix)*x+mix*tube(x)))*level*lift;
}

// A separate color stage follows the valve model on most amps. It is
// also used as a stand-alone overdrive, lo-fi filter and bit reducer.
export function colorStage(p,sr){
 const blend=nt(p[42]),gain=db(p[40]),volume=db(p[41]);
 const tone=eq(sr,[p[50]&&['high',p[55]],p[50]&&['low',p[52]],
  p[60]&&['peak',p[62],p[64],clamp(p[63],.45,8)]]);
 const heat=nt(p[2]),body=nt(p[3]),asym=nt(p[4]);
 const hardness=({0:.28,1:.12,7:.55,9:.65})[p[1]]??.35;
 const drive=1+heat*(3.5+body*7)+heat*heat*10;
 const tube=p[0]?clipper(drive,.33*asym,hardness):pass;
 const dc=highpass(16,sr);
 const bits=p[30]?2**clamp(16-p[31],1,16):0;
 const smooth=bits?filter('low',17000-nt(p[33])*15800,.71,0,sr):pass;
 let held=0,step=0;
 return x=>{
  let y=tube(gain*tone(x));
  if(bits){
   y=smooth(y);
   if(step--<=0){
    step=p[32];
    held=Math.round(bits*y)/bits;
   }
   y=held;
  }
  return (x+(dc(y)-x)*blend)*volume;
 };
}

// Fit a minimum-phase cascade to the smoothed cabinet magnitude. Rows
// contain the HP and LP cutoffs, trim, then center Hz / dB / Q triples.
// Shared measurements reference one model. No wave data or FFT latency.
export function cabinet({key,family},sr){
 const row=cabs.models[cabs.index[key]];
 if(row){
  const [hp,lp,trim]=row,level=db(trim-.5),q=Math.SQRT1_2;
  const bands=[['high',hp,undefined,q],['low',lp,undefined,q],['low',lp,undefined,q]];
  for(let i=3;i<row.length;i+=3)bands.push(['peak',row[i],row[i+1],row[i+2]]);
  const shape=eq(sr,bands);
  return x=>level*shape(x);
 }
 // Six special playback devices use filtered/electronic coloration.
 const [hz,color,cut]={
  Cab_Audiophile:[36,1,15600],Cab_BoomBox:[116,4,7810],Cab_CabinetRadio:[240,6,3820],
  Cab_Gramophone:[420,9,2960],Cab_JukeBox:[99,3,6890],Cab_VintageHiFi:[57,1.8,11800]
 }[family];
 const shape=eq(sr,[['high',hz],['peak',hz*1.5,color*.8,.8],['peak',1360,color*.62,.8],['low',cut]]);
 return x=>shape(x);
}
