import assert from 'node:assert/strict';
import {arrangementTuning,choiceLabels,defaultArrangement} from './src/arrangements.js';
import {mountArrangementPreference} from './src/deck.js';

const chart=(name,flags={},attrs={})=>({name,source:{attributes:{
 SongKey:'Test',SongAsset:name,Tuning:[0,0,0,0,0,0],ArrangementProperties:flags,...attrs
}}});
const rhythm=chart('Combo',{pathRhythm:1,represent:1},{SongAsset:'rhythm'});
const lead=chart('Combo',{pathLead:1,represent:1},{SongAsset:'lead'});
const bonus=chart('Lead',{pathLead:1,bonusArr:1,represent:0});
const alt=chart('Lead',{pathLead:1,represent:0});
const bass=chart('Bass',{pathBass:1});
const parts=[rhythm,bonus,alt,lead,bass];
const tape={key:'test',asset:'rhythm',tuning:'E standard'};
assert.equal(defaultArrangement(parts),3);
assert.equal(defaultArrangement(parts,'Lead',tape),3);
assert.equal(defaultArrangement(parts,'Rhythm',tape),0);
assert.equal(defaultArrangement(parts,'Bass',tape),4);
assert.equal(defaultArrangement([rhythm,bonus,alt],'Lead'),2);
assert.equal(defaultArrangement([rhythm,bonus],'Lead'),1);
assert.equal(defaultArrangement([rhythm,lead],'Bass'),1);
assert.equal(defaultArrangement([rhythm,bass],'Lead'),0);
assert.equal(defaultArrangement([bass],'Rhythm'),0);
assert.equal(defaultArrangement([]),-1);
assert.deepEqual(choiceLabels(parts),['Rhythm (Combo)','Lead · Bonus','Lead · Alternate','Lead (Combo)','Bass']);

// Some charts report a guitar role that disagrees with the display name.
const tagged=chart('Lead',{pathRhythm:'1',routeMask:1});
assert.equal(defaultArrangement([tagged,lead]),1);
assert.deepEqual(choiceLabels([tagged]),['Rhythm']);
for(const a of [chart('Combo',{routeMask:2}),chart('Combo',{}, {RouteMask:2}),
 chart('Rhythm'),chart('Combo',{}, {ArrangementType:1})]){
 assert.equal(defaultArrangement([lead,a],'Rhythm'),1);
}
assert.equal(defaultArrangement([chart('Other'),chart('Custom')],'Lead',{asset:'Custom'}),1);

// A tape specifies a tuning. A file specifies only a title.
const dropD=chart('Rhythm',{pathRhythm:1},{Tuning:{string0:-2,string1:0,string2:0,string3:0,string4:0,string5:0}});
const mixed=[dropD,lead,bass];
assert.equal(arrangementTuning(dropD),'Drop D');
assert.equal(defaultArrangement(mixed,'Rhythm'),0);
assert.equal(defaultArrangement(mixed,'Rhythm',tape),1);
assert.equal(defaultArrangement(mixed,'Bass',{...tape,tuning:'Drop D'}),0);
assert.equal(defaultArrangement(mixed,'Bass',{...tape,tuning:'Unknown tuning'}),2);
const other=chart('Lead',{}, {SongKey:'Other'});
assert.equal(defaultArrangement([rhythm,other],'Lead'),0);
assert.equal(defaultArrangement([rhythm,other],'Rhythm',{key:'other'}),1);

// Remounting simulates reloading a browser. A song fallback never edits storage.
const key='fretlab-preferred-arrangement',stored=new Map(),listeners=[];
const host={
 localStorage:{getItem:k=>stored.get(k),setItem:(k,v)=>stored.set(k,v)},
 addEventListener:(name,fn)=>{assert.equal(name,'storage');listeners.push(fn)}
};
function settings(target=host){
 const buttons=['Lead','Rhythm','Bass'].map(value=>({value}));
 const hint={textContent:'Saved'};
 const read=mountArrangementPreference({querySelectorAll:()=>buttons,querySelector:()=>hint},target);
 return {read,hint,select(i){buttons[i].checked=true;buttons[i].onchange()},
  checked:()=>buttons.filter(b=>b.checked).map(b=>b.value)};
}
const first=settings();
assert.deepEqual(first.checked(),['Lead']);
first.select(2);
assert.equal(stored.get(key),'Bass');
assert.equal(defaultArrangement([lead],first.read()),0);
const second=settings();
assert.deepEqual(second.checked(),['Bass']);
first.select(1);
listeners[1]({key,newValue:stored.get(key)});
assert.deepEqual(second.checked(),['Rhythm']);
listeners[1]({key:null,newValue:null});
assert.equal(second.read(),'Lead');
stored.set(key,'invalid');
assert.equal(settings().read(),'Lead');
const blocked=settings({get localStorage(){throw Error('Blocked')},addEventListener(){}});
blocked.select(1);
assert.equal(blocked.read(),'Rhythm');
assert.match(blocked.hint.textContent,/unavailable/);
console.log('PASS preferred arrangement, PSARC roles and variants, tuning, fallback and browser persistence.');
