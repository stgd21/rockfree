// PSARC/SNG compatibility based on MIT-licensed psarcjs by Sandi Chakravarty.
import aesjs from 'aes-js';
import {unzlibSync} from 'fflate';
import {songMedia} from './backing.js';
import {coverFile} from './cover.js';
import {SNGDATA} from './sngparser.ts';
import {MASK,has,noteData} from './techniques.js';
import {markChordRepeats} from './chord-display.js';
const hex=aesjs.utils.hex.toBytes;
const ARC=hex('C53DB23870A1A2F71CAE64061FDD0E1157309DC85204D4C5BFDF25090DF2572C');
const IV=hex('E915AA018FEF71FC508132E4BB4CEB42');
const WIN=hex('CB648DF3D12A16BF71701414E69619EC171CCA5D2A142E3E59DE7ADDA18A3A30');
const MAC=hex('9821330E34B91F70D0A48CBD625993126970CEA09192C0E6CDA676CC9838289D');
const text=new TextDecoder();
const view=b=>new DataView(b.buffer,b.byteOffset,b.byteLength);
const pad=b=>{const p=new Uint8Array(Math.ceil(b.length/16)*16);p.set(b);return p;};
export class Archive{
 constructor(bytes){
  this.bytes=bytes;const h=view(bytes);
  if(bytes.length<32||text.decode(bytes.subarray(0,4))!=='PSAR')throw Error('This is not a PSARC song file. Choose a .psarc from your dlc folder.');
  if(text.decode(bytes.subarray(8,12))!=='zlib')throw Error('This PSARC compression is not supported.');
  const size=h.getUint32(12),entrySize=h.getUint32(16),count=h.getUint32(20);this.block=h.getUint32(24);
  if(size>bytes.length||entrySize!==30||count>100000||size<32+count*30||this.block!==65536)throw Error('Unsupported or damaged PSARC header.');
  const raw=bytes.subarray(32,size),bom=(h.getUint32(28)&4)?new aesjs.ModeOfOperation.cfb(ARC,IV,16).decrypt(pad(raw)).subarray(0,raw.length):raw;
  const d=view(bom),u40=o=>d.getUint8(o)*4294967296+d.getUint32(o+1);
  this.entries=Array.from({length:count},(_,i)=>{const o=i*30;return{z:d.getUint32(o+16),length:u40(o+20),offset:u40(o+25)}});
  this.z=[];for(let o=count*30;o+1<bom.length;o+=2)this.z.push(d.getUint16(o));
  this.names=text.decode(this.read(0)).replace(/\0+$/,'').split('\n').map(x=>x.replace(/\r$/,''));
 }
 read(i){
  const e=this.entries[i];if(!e||e.length>128*1024*1024||e.offset+1>this.bytes.length)throw Error('Song entry is invalid or too large.');
  const result=new Uint8Array(e.length);let filled=0,offset=e.offset,z=e.z;
  while(filled<e.length){if(z>=this.z.length)throw Error('Truncated PSARC block table.');const len=this.z[z++]||this.block;if(offset+len>this.bytes.length)throw Error('Truncated PSARC data.');let chunk=this.bytes.subarray(offset,offset+len);offset+=len;
   if(chunk.length>1&&chunk[0]===0x78&&((chunk[0]<<8)+chunk[1])%31===0){try{chunk=unzlibSync(chunk,{out:new Uint8Array(Math.min(this.block,e.length-filled))});}catch{ /* Some raw blocks can resemble zlib. */ }}
   if(chunk.length>e.length-filled)throw Error('Invalid PSARC block length.');result.set(chunk,filled);filled+=chunk.length;
  }return result;
 }
 file(name){const i=this.names.indexOf(name);if(i<0)throw Error('Missing song entry: '+name);return this.read(i+1);}
}
export function decodeSng(bytes,isMac=false){
 if(view(bytes).getUint32(0,true)!==0x4a)return SNGDATA.parse(bytes);
 const ctr=new aesjs.Counter(bytes.slice(8,24));
 const plain=new aesjs.ModeOfOperation.ctr(isMac?MAC:WIN,ctr).decrypt(pad(bytes.subarray(24,bytes.length-56)));
 const size=view(plain).getUint32(0,true);if(size>32*1024*1024)throw Error('Arrangement exceeds the supported size.');
 return SNGDATA.parse(unzlibSync(plain.subarray(4),{out:new Uint8Array(size)}));
}
export function normalize(sng,attr={}){
 const levels=new Map(sng.levels.map(l=>[l.difficulty,l]));const notes=[],anchors=[],handShapes=[];
 const phrases=sng.phraseIterations.map((it,i)=>({time:it.startTime??0,end:it.nextPhraseTime??sng.phraseIterations[i+1]?.startTime??sng.metadata.songLength,difficulty:sng.phrases[it.phraseId]?.maxDifficulty??Math.max(...levels.keys())}));
 // Each phrase has its own maximum difficulty; the final global level is not a full chart.
 for(const [difficulty,level] of levels){for(const a of level.anchors||[]){const it=sng.phraseIterations[a.phraseIterationId];if(difficulty===(sng.phrases[it?.phraseId]?.maxDifficulty??Math.max(...levels.keys())))anchors.push({time:a.time,end:a.endTime,fret:a.fret,width:a.width});}for(const [noteIndex,n] of level.notes.entries()){
  const it=sng.phraseIterations[n.phraseIterationId];const max=sng.phrases[it?.phraseId]?.maxDifficulty??Math.max(...levels.keys());if(difficulty!==max)continue;
  const base={sourceRef:{difficulty,noteIndex},anchorFret:n.anchorFret,anchorWidth:n.anchorWidth,time:n.time,...noteData(n)};
  if(n.chordId!==0xffffffff&&sng.chordTemplates?.[n.chordId]){
   const chord=sng.chordTemplates[n.chordId],detail=sng.chordNotes?.[n.chordNoteId];
   const shared=n.mask&(MASK.PALM_MUTE|MASK.FRET_MUTE|MASK.MUTE|MASK.ACCENT|MASK.IGNORE|MASK.PARENT|MASK.CHILD);
   chord.frets.forEach((fret,string)=>{if(fret<0)return;let individual={};
    if(detail){const mask=(detail.mask[string]|shared)>>>0,b=detail.bends?.[string];individual=noteData({mask,sustain:has(detail.mask[string],MASK.SUSTAIN)?n.sustain:0,slideTo:detail.slideTo?.[string],slideUnpitchTo:detail.slideUnpitchTo?.[string],bends:b?.bendValues?.slice(0,b.count)||[],vibrato:detail.vibrato?.[string],leftHand:chord.fingers?.[string]});}
    notes.push({...base,...individual,string,fret,chord:chord.name||'Chord',chordId:n.chordId,chordMask:n.mask>>>0,chordRepeat:has(n.mask,MASK.DENSE)&&!has(n.mask,MASK.STRUM)&&!detail,finger:chord.fingers?.[string]??-1});
   });
  }
  else if(n.string>=0&&n.string<6&&n.fret>=0)notes.push({...base,string:n.string,fret:n.fret});
 }
  for(const [kind,group] of (level.fingerprints||[]).entries())for(const fp of group.I0||[]){const chord=sng.chordTemplates?.[fp.chordId];if(!chord)continue;
   for(const phrase of phrases){if(phrase.difficulty!==difficulty)continue;const time=Math.max(fp.startTime,phrase.time),end=Math.min(fp.endTime,phrase.end);if(end>time)handShapes.push({time,end,chordId:fp.chordId,name:chord.name,frets:chord.frets,fingers:chord.fingers,arpeggio:kind===1||has(chord.mask,1)});}
  }
 }
 notes.sort((a,b)=>a.time-b.time||a.string-b.string);
 markChordRepeats(notes);
 return {source:{attributes:attr,sng},dynamicVisualDensity:attr.DynamicVisualDensity??null,name:attr.ArrangementName||'Guitar',title:attr.SongName||'Imported song',artist:attr.ArtistName||'',duration:sng.metadata.songLength,tuning:sng.metadata.tuning,capo:sng.metadata.capo,notes,phrases,handShapes:handShapes.sort((a,b)=>a.time-b.time),anchors:anchors.sort((a,b)=>a.time-b.time),beats:sng.beats.map(b=>({time:b.time,measure:b.measure,beat:b.beat})),sections:sng.sections.map(s=>({name:s.name,time:s.startTime})),toneCount:sng.tone?.length||0};
}
export function loadSong(bytes,{requireBacking=false,key}={}){
 const arc=new Archive(bytes),arrangements=[],warnings=[],manifests=[],charts={};
 if(requireBacking&&!arc.names.some(n=>/\.wem$/i.test(n)))throw Error('This file has no backing audio. Choose a song PSARC.');
 for(const path of arc.names.filter(n=>n.endsWith('.sng'))){try{charts[path]=decodeSng(arc.file(path),path.includes('/macos/'));}catch(e){warnings.push(path+': '+e.message);}}
 for(const name of arc.names.filter(n=>n.endsWith('.json'))){
  let json;try{json=JSON.parse(text.decode(arc.file(name)));manifests.push({path:name,data:json});}catch(e){warnings.push(name+': unreadable JSON ('+e.message+')');continue;}
  for(const entry of Object.values(json.Entries||{})){
   const a=entry.Attributes||{};if(!a.ArrangementName||/vocals|showlights/i.test(a.ArrangementName))continue;
   const tag=String(a.SongAsset||'').split(':').pop();
   const path=arc.names.find(n=>n.endsWith('/'+tag+'.sng'));
   if(!path){warnings.push('No arrangement data for '+a.ArrangementName);continue;}
   try{arrangements.push(normalize(charts[path]??decodeSng(arc.file(path),path.includes('/macos/')),a));}catch(e){warnings.push(a.ArrangementName+': '+e.message);}
  }
 }
 if(!arrangements.length)throw Error('No readable guitar/bass arrangement found. '+warnings.join(' '));
 const attr=(arrangements.find(a=>key&&String(a.source.attributes.SongKey).trim().toLowerCase()===key)||arrangements[0]).source.attributes;
 const {backing,preview}=songMedia(arc,attr);
 if(requireBacking&&!backing)throw Error('This file has no backing audio. Choose a song PSARC.');
 let previewWem=null;
 if(preview)try{previewWem=arc.file(preview)}catch{warnings.push('Preview unavailable.')}
 return {arrangements,warnings,previewWem,cover:coverFile(arc,attr),source:{manifests,charts,members:arc.names.map((path,i)=>({path,length:arc.entries[i+1]?.length??null}))},wem:backing?arc.file(backing):null};
}
