ROCKFREE — browser guitar practice, early build


Local start: run node serve.mjs from this folder, then open http://127.0.0.1:4173 in Chrome or Edge.

Or double-click Start Rockfree.cmd (Node.js must be installed).


1. Connect a Real Tone cable or audio interface and plug in your guitar.

2. Allow automatic connection or click Connect guitar. Choose the device and channel.

3. Monitoring starts at 100%. Start with your headphone volume low.

4. Choose a folder to fill the rack or use Open file for one song PSARC.

5. Select a tape, choose your arrangement on the deck and press Space to play.


For EVO 4, use the instrument input and select the channel that shows signal.

For a mono Real Tone cable, use channel 1. Choose your output through Windows sound settings.

Browser audio uses Windows audio, not ASIO. Actual round-trip latency needs hardware testing.


PRACTICE

Pause to open the tape library and live tuner over the highway. Click Tapes
to hide or reopen them while paused. Choose folder scans song PSARCs in the
selected folder and its subfolders. Add more folders or individual songs
to the same rack. Only songs with backing audio appear. Search by artist
or title, then click a tape or press
Enter in search to load the first result. The rack groups by tuning. Sort by
song or artist within groups, or choose one tuning to filter the rack.

Under Settings > Highway, choose Lead (default), Rhythm or Bass as your
preferred arrangement. This browser remembers your choice. When you load
a tape, Rockfree looks for that part in the selected tuning. Open file
searches all tunings for the song. Main parts take priority over alternates
and bonus parts. If the preferred part is missing, Rockfree tries Lead,
Rhythm and Bass in that order. The deck's Arrangement selector changes
only the current song.

The tape starts moving while the song loads. Album art appears when ready.
Once the tape lands and the clip is ready, the preview plays once, leaving
the highway paused. Press Preview to replay it or Stop
preview to silence it. Rockfree uses the embedded preview when available, with
a short excerpt from the track as a fallback. Space starts the song or pauses
it and opens the deck. Use the play key on touchscreens. Typing in search
or editing settings keeps your keyboard input in the field.
Use Mic and Song below Arrangement to balance your guitar and backing track.
The levels apply to all songs, including previews, and persist on this device.
Settings includes tape sounds, guitar input, spacing, loop and tab timing.
If the browser blocks audio at first, click the page to enable sound.

The clock to the left of the purple strip shows elapsed time and song length.
Drag inside the strip to seek, including while browsing tapes. Double-click a phrase
to loop it. The loop start and end appear in blue below the clock. Drag
either blue edge to adjust the range. The opposite edge stays fixed, even
at the shortest length. Playback stays between the two handles. Escape
cancels a drag. Focus an edge and use the arrow keys to move it by 0.1 s
or Shift plus arrows to move it by 1 s. Resuming counts down for three
seconds. Press Space again to cancel the countdown. With the strip focused, use the arrows to seek by one second,
Page Up or Page Down to jump between phrases, and L to toggle looping.
Gold diamonds show tone changes. Green diamonds mark saved edits.
Changing the part in the pause menu keeps your place.
The note spacing slider has a gold tick at the arrangement default.
Each blue lane shift resets the fret numbers. Within a position, numbers wait three seconds before repeating, or five for a fret
played in the last three attacks within 1.5 seconds. The foreground neck stays upright.

NOTES, SPEED AND MASTERY

Drag the top of one purple bar up or down to choose how many notes appear.
The bar fills in proportion to the attacks shown. A chord counts once.
Linked notes stay with the attack that starts them. At zero, the backing
continues. Songs with difficulty levels favor the notes introduced first.
For songs without those levels, Rockfree spreads attacks across the phrase.

For short sections, open Notes and use the left and right buttons to pick
a phrase. Drag the slider for a precise count. Full phrase restores that
section. Reset all restores every phrase in this arrangement. On a focused
bar edge, Up and Down adjust one attack and Left and Right switch phrases.
Home hides the phrase, End restores it and Escape cancels a drag.

Open Speed for presets, a slider and 5% adjustments between 5% and 200%.
At 100% the original audio plays directly. Slower playback can introduce
artifacts, especially near 5%. Previews and guitar monitoring stay at
normal speed. Speed and phrase changes reset when the page reloads.

If the part requires a capo, place it behind the fret shown in the header.
A silver clamp marks it on the neck when that fret is in view. An open
string is played against the capo. Numbered frets are absolute positions.

Connect an instrument to score your playing. Rockfree compares input
timing and pitch to the visible notes before adding its effects. On-time
hits flash. A correct pick more than 155 ms and up to 280 ms after the
target shows “late” and earns the same credit as an on-time hit. These
windows stay the same in real time at all practice speeds. Follow any
remaining tail. A wrong or unplayed note shows “miss”. Both labels use
the string’s color. Hover over the counters to see late hits. The counters
reset on seeks, loop repeats, and part changes. Chords and muted
notes are estimates. The app does not score a technique's entire motion.

Mastery is local to this browser, song and arrangement. It sums the best
score for each phrase and divides by the full chart's scorable attacks.
A chord earns credit for the fraction of its strings played. At 50% speed
a hit earns half credit. Speeds above 100% earn no additional credit.
Skipped and hidden notes earn nothing. Playing one phrase over and over
cannot award credit for the rest of the song. Clearing site data removes
mastery, and exporting settings excludes it.

TONE CHAIN

The warm-up starts with the clean AT-20. The deck shows the controls for
the selected amp. Drag a dial up or down or use the arrow keys. Hold Shift
while dragging for finer control. Double-click to reset one dial. The 0–10
scale maps to the model's control range. Click a pedal light to bypass it,
or its name to edit it. Click Tone chain to add, remove or move effects.
The route runs through four pre slots, amp, cabinet and microphone, four
post slots and four rack slots.

Follow song uses the selected arrangement's tones in time order. Pause
and click a diamond or a Song tones row to audition that sound on your
guitar. The playhead stays put. Choose Edit tone and adjust your rig.
Save tone override changes just this occurrence. Check the box to change
all matching sections of this arrangement. Restore original removes the
edit. Closing without saving discards the draft. Resume to hear the tone
at your playing position. For a single rig throughout the song, choose
Manual. Save tone stores a named manual rig in this browser.

Choose folder lets Rockfree read existing edits and save new ones beside
the song, for example MySong.psarc.rockfree.json beside MySong.psarc.
Rockfree also reads older Fretlab tone files and settings exports.
The original PSARC is never modified. Approve folder access when saving.
If you used Open file, select the folder containing that file when asked.
If writing is unavailable, browser storage can keep the edits. Use the
download button in Song tones to keep a JSON copy. To share those edits,
keep the JSON with the PSARC and open their folder on the other device.

For a hardware pedalboard or amp simulator, turn on Use external rig
in Settings. The selected input goes straight to the mic volume with
Rockfree gain, effects and tone changes bypassed. The tuner stays active.
This choice persists across reloads. Turn off Hear direct input if you
already monitor through your interface.

The 63 amp and preamp models, 83 pedals and 17 rack effects use per-device
processing stages and parameter curves. Some bindings are inferred, and
16 controls use Rockfree's own response. Imported studio delay settings are
shown in real milliseconds. Saved manual times keep their original units.
Rockfree uses fitted filters for 444 cabinet and mic combinations. The six
special playback devices use separate EQ models. The processing algorithms
are independent approximations. Two rigs can sound different from the
original even with the same knob settings.

Rockfree saves the tape list and library links in this browser profile.
Chrome and Edge can reopen the folder or file when permission is still
granted. Unchanged files reuse the saved tape index. Use Reconnect if
prompted. In browsers without persistent file
links, reselect the file or folder to play its saved tapes. Use Rescan
to refresh connected locations. Settings > Library & settings lets you
forget a location without deleting anything from disk. People sharing a
PC should use separate browser profiles for separate libraries.

Sites on different hosts have separate storage. To move to another site
or PC, use Export settings and then Import settings in that same panel.
Reload after import. The export contains manual tones, preferred arrangement,
sort order and tape sounds. It excludes audio, song overrides, song data,
permissions and device settings. Choose your music again on the new site. Clearing site
data or closing a private session can remove saved links and settings.

Song files stay in memory for playback. Song data provides the original
package and decoded metadata. Use individual PSARCs up to 160 MB.
Start at full difficulty. Adjust any purple bar for the current session.

BUILD AND TEST

Use Node 22, pnpm install --frozen-lockfile, node build.mjs and npm test.
The GitHub Pages build is served from docs. The private build uses dist.
Third-party notices are in the site's vendor folder.

TECHNIQUE AND CAMERA UPDATE
Decodes SNG technique masks and separate chordNotes per string, including counted
bend curves, slide destinations, unpitched slides, vibrato, hammer-ons/pull-offs,
palm/fret-hand muting, harmonic/pinch harmonic, tapping, slap/pop, accents and
tremolo. Shared chord mute flags combine with each string's own techniques.
Renders original vector symbols and shaped tails using Ubisoft's RS2014 guide:
https://static2.cdn.ubi.com/ncsa/rocksmith/website/guides/Notehead-tail%20guide.pdf
SNG field/mask reference: https://github.com/sandiz/psarcjs (MIT).
Repeated chord panels and arpeggio hand-shapes use authored chart data.
Technique performance is not scored. SNG stores a shared maximum chord sustain;
per-string sustain flags are honored, but different exact chord-string end times
cannot be reconstructed from that shared duration alone.
Camera framing uses complete phrases, keeps nearby passages at the same center,
widens ahead of larger changes, and eases back gradually. The foreground plane stays vertical. This is an independent approximation;
Rocksmith's proprietary camera implementation was not recovered.
Notation guide and true fullscreen are available above the highway.
Validation: node tests.mjs; node technique-tests.mjs; browser fixture screenshots
for symbols/tails/chords; real PSARC playback, seeking/looping, fullscreen and
responsive layout. Local audit: 623 SNG arrangements, 802,571 normalized notes;
finite technique paths and continuous camera transitions at phrase boundaries.

SCREEN POSITION AND REPEATED CHORD UPDATE
The foreground label row stays at 92% of the canvas height during zooms.
Reduced string spacing and a higher viewpoint leave room above the fretboard
for approaching notes. Projection clamps its left edge just before fret 1;
there is no fret-0 column. Open-string bars retain their separate appearance.
Small phrase-range contractions retain the wider view to reduce camera motion.
Consecutive identical ordinary chords render as empty strum boxes after the
first occurrence, independent of STRUM/chordNotes export flags. Duplicate note
heads, short tails, receivers and labels are suppressed on these repeats.
New shapes, intervening single notes, changed techniques, mixed-string muting,
long rests and expressive chord techniques restore detailed note rendering.
Validation: view-tests.mjs (48 projection combinations), chord-display-tests.mjs,
technique-tests.mjs, browser playback/fullscreen/mobile checks, real-song visuals.
