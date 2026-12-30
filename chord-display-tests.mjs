import assert from 'node:assert/strict';
import {markChordRepeats} from './src/chord-display.js';
import {MASK,noteData} from './src/techniques.js';
const chord=(time,frets=[3,5,5],mask=0,extra={})=>frets.map((fret,string)=>({time,string,fret,chord:'G5',chordMask:MASK.STRUM|MASK.CHORD_NOTES,...noteData({mask,sustain:.15,...extra})}));
let notes=markChordRepeats([...chord(1),...chord(2),...chord(3)]);assert(notes.slice(0,3).every(n=>!n.chordRepeat));assert(notes.slice(3).every(n=>n.chordRepeat));
notes=markChordRepeats([...chord(1),...chord(2,[5,7,7]),...chord(3,[5,7,7]),{time:4,string:1,fret:7},...chord(5,[5,7,7])]);assert(!notes[3].chordRepeat);assert(notes[6].chordRepeat);assert(!notes[10].chordRepeat);
notes=markChordRepeats([...chord(1),...chord(2,[3,5,5],MASK.PALM_MUTE),...chord(3,[3,5,5],MASK.PALM_MUTE)]);assert(!notes[3].chordRepeat);assert(notes[6].chordRepeat);
for(const extra of [{slideTo:7},{maxBend:2},{sustain:2},{mask:MASK.HAMMER},{mask:MASK.ARPEGGIO|MASK.TREMOLO}]){notes=markChordRepeats([...chord(1,[3,5,5],0,extra),...chord(2,[3,5,5],0,extra)]);assert(notes.every(n=>!n.chordRepeat));}
const partial=chord(2);partial[0].tech.palmMute=true;notes=markChordRepeats([...chord(1),...partial]);assert(!notes[3].chordRepeat);
notes=markChordRepeats([...chord(1),...chord(10)]);assert(!notes[3].chordRepeat);
console.log('PASS: repeated chords with detail tables/STRUM flags, shape changes, single-note interruption, shared and partial muting, expressive techniques, long rests');
