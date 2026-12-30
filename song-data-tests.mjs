import assert from 'node:assert/strict';
import {normalize} from './parser-test.mjs';
import {authoredDensity,noteSpacing} from './src/note-spacing.js';
const curve=[4.5,4.3,4.1,3.9,3.7,3.4,3.1,2.8,2.5,2.2,1.9,1.7,1.5,1.3,1.3,1.3,1.3,1.3,1.3,1.3];
const attr={ArrangementName:'Lead',DynamicVisualDensity:curve,FutureField:{unknown:'retained'},Tone_A:'Lead tone'};
const sng={levels:[{difficulty:0,notes:[]},{difficulty:1,notes:[{time:1,string:0,fret:3,phraseIterationId:0,chordId:0xffffffff,unknownNote:42}]}],phraseIterations:[{phraseId:0}],phrases:[{maxDifficulty:1}],metadata:{songLength:4,tuning:[0,0,0,0,0,0],unknownMetadata:true},beats:[],sections:[],tone:[{time:2,id:1}],events:[{time:3,name:'test'}],unknownTopLevel:['preserve']};
const before=structuredClone({sng,attr}),song=normalize(sng,attr);
assert.deepEqual(song.source,{sng:before.sng,attributes:before.attr});
assert.deepEqual({sng,attr},before,'normalization must not mutate source');
assert.deepEqual(song.notes[0].sourceRef,{difficulty:1,noteIndex:0});
assert.deepEqual(song.dynamicVisualDensity,curve);
assert.equal(authoredDensity(curve),1.3);
for(const d of [1,1.3,1.4,2]){const p=noteSpacing({dynamicVisualDensity:[d]});assert.ok(Math.abs(p.speed-40.3/d)<1e-12);assert.ok(p.authored);assert.ok(Math.abs(p.horizon*p.speed-80)<1e-9);}
assert.ok(noteSpacing({dynamicVisualDensity:[1]}).speed>noteSpacing({dynamicVisualDensity:[2]}).speed);
assert.equal(noteSpacing(song,'1.8').speed,18);
for(const value of [null,[],[0,-1,NaN,Infinity],['1.3']]){const p=noteSpacing({dynamicVisualDensity:value});assert.ok(Math.abs(p.speed-31)<1e-10);assert.equal(p.authored,false);}
console.log('PASS complete source retention, unknown fields, immutable normalization, note provenance, authored density, overrides and missing-data fallback.');
