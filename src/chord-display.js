import {MASK,has,techniques} from './techniques.js';

// Derive repeat strums from the actual event sequence. Some files export a
// chordNotes table (or STRUM on every event) even for ordinary repeated chords.
export function markChordRepeats(notes){
 let previous=null;
 for(let start=0;start<notes.length;){
  let end=start+1;while(end<notes.length&&Math.abs(notes[end].time-notes[start].time)<.0001)end++;
  const group=notes.slice(start,end),first=group[0];
  if(!first.chord||group.some(n=>!n.chord||n.chord!==first.chord)){previous=null;start=end;continue;}
  const shape=group.map(n=>`${n.string}:${n.fret}`).join(','),flags=group.map(n=>{
   const t=n.tech||techniques(n);return `${+t.palmMute}:${+t.fretMute}:${+t.accent}`;
  });
  const signature=flags.join(','),uniform=flags.every(f=>f===flags[0]);
  const expressive=group.some(n=>{const t=n.tech||techniques(n);return n.bend>0||n.slide>=0||n.slideUnpitchTo>=0||n.sustain>.45||t.hammer||t.pull||t.harmonic||t.pinch||t.tap||t.slap||t.pop||t.vibrato||t.tremolo||t.linked||has(n.chordMask,MASK.ARPEGGIO);});
  const repeat=!!previous&&previous.shape===shape&&previous.name===first.chord&&previous.signature===signature&&uniform&&!expressive&&(first.time-previous.time<=3||has(first.chordMask,MASK.DENSE));
  for(const note of group)note.chordRepeat=repeat;
  previous={shape,name:first.chord,signature,time:first.time};start=end;
 }
 return notes;
}
