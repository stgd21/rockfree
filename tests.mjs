import {siteRoot} from './site-root.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {Archive,normalize} from './parser-test.mjs';
assert.throws(()=>new Archive(new Uint8Array(40)),/not a PSARC/);
// A phrase whose maximum difficulty is lower must still appear in a full chart.
const song=normalize({levels:[{difficulty:1,notes:[{time:1,string:0,fret:3,sustain:0,phraseIterationId:0,chordId:0xffffffff}]},{difficulty:3,notes:[{time:2,string:1,fret:2,sustain:0,phraseIterationId:1,chordId:0xffffffff}]}],phraseIterations:[{phraseId:0},{phraseId:1}],phrases:[{maxDifficulty:1},{maxDifficulty:3}],metadata:{songLength:4,tuning:[0,0,0,0,0,0]},beats:[],sections:[],tone:[]});
assert.equal(song.notes.length,2);
const source=readFileSync(siteRoot+'/pitch-worklet.js','utf8');
for(const sampleRate of [44100,48000]){for(const hz of [82.4069,110,146.8324,195.9977,246.9417,329.6276,440]){
 let Processor;const reports=[];const sandbox={sampleRate,AudioWorkletProcessor:class{constructor(){this.port={postMessage:x=>reports.push(x)}}},registerProcessor:(name,p)=>Processor=p,Float32Array,Math};vm.runInNewContext(source,sandbox);const processor=new Processor();
 for(let start=0;start<sampleRate*.5;start+=128){const input=Float32Array.from({length:128},(_,i)=>{const t=(start+i)/sampleRate;return .3*Math.sin(2*Math.PI*hz*t)+.12*Math.sin(4*Math.PI*hz*t)+.05*Math.sin(6*Math.PI*hz*t)});processor.process([[input]],[[new Float32Array(128)]]);}
 const last=reports.at(-1);assert.ok(last.hz>0);assert.ok(Math.abs(1200*Math.log2(last.hz/hz))<8,`${sampleRate} Hz: expected ${hz}, got ${last.hz}`);
 for(let i=0;i<200;i++)processor.process([[new Float32Array(128)]],[[new Float32Array(128)]]);assert.equal(reports.at(-1).hz,0);
}}
console.log('PASS: invalid archive, per-phrase chart assembly, all open guitar strings and A4 at 44.1/48 kHz, silence rejection.');
