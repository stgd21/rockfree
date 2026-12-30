import {db,eq,pass} from './core.js';
import {tubeStage,colorStage} from './amps.js';
import {meterStage,controlRate,equalizer,toneStack,dynamics} from './pedals.js';
import {echo,reverb,pitchShift,amplitude,modulation,sweep} from './time.js';
import {profileFor} from './profiles.js';

// A few controls in the gear inventory have no matching sound bank curve.
// Keep their manual response and avoid inventing a bank control binding.
function adapt(stage,profile,sr){
 const {key,v}=stage;
 switch(key){
 // The listed treble/shift curves address inactive bands. Route them
 // to the audible tone stack so the physical knobs still function.
 case 'Amp_GibsonGA79':case 'Amp_GibsonGA88':
  profile[0].p[44]=1;break;
 case 'Bass_Pedal_EdenWTDI':
  profile[1].p[42]=profile[1].p[12];break;
 case 'Amp_EpiphoneZephyr':return eq(sr,[['shelf',140,(v.Bass-50)*.13],['air',2300,(v.Treble-50)*.13]]);
 case 'Amp_OrangeOR100':return eq(sr,[['peak',760,(v.Mid-50)*.14,.8]]);
 case 'Pedal_AcousticEmulator':
  // Restore some pick definition above the body resonance.
  return eq(sr,[['air',750,5.5],['peak',2600,2,.9]]);
 case 'Bass_Amp_CH350B':return eq(sr,[['peak',15000,v[15000],1.1]]);
 case 'Bass_Amp_HT100B':
  if(v.LoShift)profile[0].p[32]=85;
  if(v.HiShift)profile[0].p[52]=1740;
  break;
 case 'Bass_Pedal_MBComp':
  profile[2].p[12]=profile[4].p[12]=v.Filter;
  profile[5].p[52]=v.Filter*.55;
  break;
 }
 return pass;
}

function make(node,stage,sr,side,meters){
 switch(node.type){
 case 'tone':return toneStack(node,sr);
 case 'eq':return equalizer(node,sr);
 case 'color':return colorStage(node.p,sr);
 case 'tube':return tubeStage(node.p,sr);
 case 'meter':return meterStage(node.p,sr,meters);
 case 'limit':case 'comp':case 'gate':return dynamics(node,sr);
 case 'mod':return modulation(node,stage,sr,side);
 case 'trem':return amplitude(node,stage,sr,side);
 case 'sweep':return sweep(node,stage,sr,side);
 case 'stereo':case 'echo':return echo(node,stage,sr,side);
 case 'room':case 'spring':return reverb(node,stage,sr,side);
 case 'voice':case 'pitch':return pitchShift(node,stage,sr,side);
 default:throw Error('Invalid stage '+node.type+' on '+stage.key);
 }
}

const referenceTrim={
 DI_Amp_TubePre:8,DI_Amp_MixerPre:3,DI_Amp_BassDriver:1,
 Amp_OrangeTinyTerror:-12,Amp_BT30:-6,Amp_HG180:-3,Amp_EN30:-2,
 Bass_Amp_CS75B:-5,Bass_Amp_HT100B:-4,Bass_Amp_CS300B:5,Bass_Amp_BT880B:3,
 Rack_StudioWahFilter:-6,Pedal_BobFilter:-5,Pedal_Swole:-3
};

export function deviceProcessor(stage,sr,side){
 const profile=profileFor(stage),meters=[];
 const fix=adapt(stage,profile,sr);
 const steps=profile.map(node=>controlRate(make(node,stage,sr,side,meters),node,meters));
 if(fix!==pass)steps.push(fix);
 // Device trims come from a shared cable-level sweep. Preserve the
 // separate saved volume control as well as each effect's gain curve.
 const trim=referenceTrim[stage.key];
 if(trim){
  const gain=db(trim);
  steps.push(x=>x*gain);
 }
 return x=>{
  for(let i=0;i<steps.length;i++)x=steps[i](x);
  return x;
 };
}
