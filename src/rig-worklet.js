import {createChain} from './dsp/chain.js';

class RockfreeRig extends AudioWorkletProcessor{
 constructor(options){
  super();
  this.chain=createChain(sampleRate);
  this.chain.patch(options.processorOptions.patch);
  this.pending=null;
  this.port.onmessage=e=>{this.pending=e.data};
 }
 process(inputs,outputs){
  if(this.pending?.dispose)return false;
  if(this.pending){
   const patch=this.pending;
   this.pending=null;
   try{this.chain.patch(patch)}
   catch(error){this.port.postMessage({error:error.message})}
  }
  const [left,right]=outputs[0];
  this.chain.process(inputs[0]?.[0],left,right);
  return true;
 }
}
registerProcessor('rockfree-rig',RockfreeRig);
