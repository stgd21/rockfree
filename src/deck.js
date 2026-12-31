import {storageKey} from './assets.js';
import {insertTape} from './tape-motion.js';
import {orderTapes} from './tape-order.js';
import {library} from './library.js';
import {tapeKey} from './library-store.js';
import {mountLocalData} from './local-data.js';
import {arrangementRoles} from './arrangements.js';

export function mountArrangementPreference(field,host=window){
 const key=storageKey('preferred-arrangement');
 const inputs=field.querySelectorAll('input');
 const hint=field.querySelector('small'),help=hint.textContent;
 let preferred;
 function select(value){
  preferred=arrangementRoles.includes(value)?value:'Lead';
  for(const input of inputs)input.checked=input.value===preferred;
  hint.textContent=help;
 }
 try{select(host.localStorage.getItem(key))}catch{select(null)}
 for(const input of inputs)input.onchange=()=>{
  if(!input.checked)return;
  select(input.value);
  try{host.localStorage.setItem(key,preferred)}
  catch{hint.textContent='Storage unavailable. This choice lasts until you reload.'}
 };
 host.addEventListener('storage',e=>{
  if(e.key===key||e.key===null)select(e.newValue);
 });
 return ()=>preferred;
}

export function mountDeck($,actions){
 const panel=document.querySelector('.player-panel'),stage=$('highwayView');
 const bar=document.createElement('nav'),deck=document.createElement('section'),drawer=document.createElement('dialog');
 bar.className='deckNav';deck.id='deck';deck.setAttribute('aria-label','Tape library, tuner and amplifier');drawer.id='controls';
 bar.innerHTML=`<strong class="wordmark"><svg aria-hidden="true" viewBox="0 0 34 32"><path d="M2 16h5l4-10 5 20 5-17 4 7h7" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>Rockfree</strong>
  <button id="browse">▤ &nbsp; Tapes</button><span id="nowSong"></span>
  <span id="capoBadge" hidden></span>
  <div id="practiceScore">
   <span id="practiceTally" role="group" aria-label="Current pass"><i>✓</i><b id="hitTotal">0</b> <i>×</i><b id="missTotal">0</b></span>
   <span id="masteryBadge" role="group" tabindex="0"><span>Mastery</span> <b id="mastery">0%</b></span>
  </div>
  <button id="options">Settings</button>`;
 panel.prepend(bar);stage.append(deck);panel.append(drawer);
 bar.append($('fullscreenHighway'));
 drawer.innerHTML='<button class="quiet" id="done">Close ×</button><h2>Practice settings</h2><div class="panes"></div>';
 const panes=drawer.querySelector('.panes');
 const practice=document.createElement('section');
 practice.className='panel';
 practice.innerHTML=`<div class="panel-heading"><span class="eyebrow">01 / PRACTICE</span></div><h2>Highway</h2>
  <fieldset class="path-choice" aria-describedby="pathHint">
   <legend>Preferred arrangement</legend>
   <div>${arrangementRoles.map(path=>`<label><input type="radio" name="preferredArrangement" autocomplete="off" value="${path}"><span>${path}</span></label>`).join('')}</div>
   <small id="pathHint">Saved in this browser. Rockfree tries this part first when you load a song.</small>
  </fieldset>`;
 const preferredArrangement=mountArrangementPreference(practice.querySelector('.path-choice'));
 panes.append(practice,document.querySelector('.input-panel'),document.querySelector('.effects-panel'));
 practice.append(document.querySelector('.highway-toolbar'),document.querySelector('.practice-controls'),$('help'),$('about'));
 $('expandHighway').hidden=true;
 const effectsSound=document.createElement('label');
 effectsSound.className='monitor check';
 effectsSound.innerHTML='<input type="checkbox" id="deckSounds" checked> Tape sounds';
 practice.append(effectsSound);
 try{$('deckSounds').checked=localStorage.getItem(storageKey('deck-sounds'))!=='off'}catch{}
 $('deckSounds').onchange=()=>{try{localStorage.setItem(storageKey('deck-sounds'),$('deckSounds').checked?'on':'off')}catch{}};
 deck.innerHTML=`<div class="collection">
 <div class="deckHeading"><h1>Tapes</h1><button id="restoreFolder" hidden>Reconnect</button><button id="pickFolder">＋ Choose folder</button></div>
 <input type="file" webkitdirectory multiple id="folderFiles" hidden>
 <div class="searchRow"><input type="search" id="tapeSearch" placeholder="Search by artist or song" aria-label="Search songs"><button id="single">Open file</button></div>
 <div class="sortRow"><label for="sortTapes">Sort by</label><select id="sortTapes"><option value="title">Song name A–Z</option><option value="artist">Artist name A–Z</option></select><select aria-label="Filter by tuning" id="tapeTuning"><option value="">All tunings</option></select></div>
 <div id="libraryInfo" role="status">Choose your PSARC folder to fill the rack.</div>
 <div id="rack" aria-label="Song tapes"></div></div>
 <section class="console" aria-label="Cassette amplifier">
 <div class="chassis">
 <div class="hardware">
  <div class="machine">
   <div class="faceplate"><b>RF–01</b><span>STEREO CASSETTE</span><i></i></div>
   <div class="bay"><div id="mouth"><span id="loadedTape"></span></div></div>
   <button type="button" id="preview" aria-pressed="false"><span>Preview</span><time></time></button>
  </div>
  <div id="liveTuner"><div class="tunerTitle">TUNER <span id="tunerState"></span></div></div>
 </div>
 <div class="deckLine"></div>
 <div class="mix-strip" aria-label="Master volumes" role="group">
  <label for="output">Mic<input id="output" aria-label="Mic volume" type="range" min="0" max="100" value="100"><output id="outputValue" for="output">100%</output></label>
  <label for="backingVolume">Song<input id="backingVolume" aria-label="Song volume" type="range" min="0" max="1" step=".01" value=".6"><output id="backingVolumeValue" for="backingVolume">60%</output></label>
 </div>
 <div id="directNotice" hidden><strong>External rig</strong><span>Direct input · Rockfree effects bypassed</span></div>
 <div class="amp-panel">
  <div class="amp-heading"><button type="button" id="ampPower" aria-label="Amp power"></button>
   <label class="amp-select" for="amp">Amp</label>
   <div class="cab-select"><span>Cab</span><button type="button" id="cabinetFace"></button></div>
  </div>
 </div>
 <div class="fx-panel">
  <div class="effects-heading"><strong>Effects</strong></div>
  <div id="effectStrip"></div>
 </div>
 </div>
 <div id="deckInfo" role="status"></div>
 </section>
 <section class="song-tones" id="songTones" aria-label="Song tones">
  <div class="tone-heading"><h2>Song tones</h2><span id="toneCount"></span></div>
  <div class="tone-modes" role="group" aria-label="Tone source">
   <label><input type="radio" id="followTone" name="toneMode" checked autocomplete="off"><span>Follow song</span></label>
   <label><input type="radio" id="manualTone" name="toneMode" autocomplete="off"><span>Manual</span></label>
  </div>
  <div class="tone-list" id="toneList" aria-label="Tone changes"></div>
  <div id="toneTools">
   <div class="tone-summary"><span id="toneStatus" role="status"></span>
    <button type="button" id="exportToneFile" title="Download tone overrides for this PSARC" aria-label="Download tone overrides" hidden>
     <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2v10m-4-4 4 4 4-4M3 12v5h14v-5"/></svg></button>
   </div>
   <button id="editSongTone" type="button">Edit tone</button>
  </div>
 </section>`;
 deck.querySelector('.deckLine').append($('arrangement').closest('.arr-row'),$('deckKeys'));
 deck.querySelector('.amp-select').append($('amp'));
 deck.querySelector('.amp-panel').append($('ampControls'));
 deck.querySelector('.effects-heading').append($('showRig'));
 $('rigParts').remove();
 $('preview').onclick=()=>actions.audition();
 $('liveTuner').append(document.querySelector('.tuner-heading'),$('note'),document.querySelector('.tuner-scale'),$('cents'));
 const search=$('tapeSearch'),rack=$('rack');
 const browse=$('browse');
 browse.setAttribute('aria-controls','deck');
 browse.setAttribute('aria-keyshortcuts','Escape');
 let songs=[],selected=null,loading=false,hovered=null;
 // A new layout can trigger pointerenter under a stationary mouse.
 // Tick only on a real mouse movement or keyboard focus.
 rack.onpointermove=e=>{
  if(e.pointerType!=='mouse'||loading)return;
  const tape=e.target.closest('.cassette');
  if(tape&&tape!==hovered)actions.hover();
  hovered=tape;
 };
 rack.onpointerleave=()=>{hovered=null};
 for(const id of ['followTone','manualTone'])$(id).addEventListener('click',e=>{if(e.detail)e.currentTarget.blur()});
 const demo={tuning:'E standard',title:'First light',artist:'Rockfree • Warm-up',duration:17};
 const sort=$('sortTapes'),filter=$('tapeTuning');
 const tapeButtons=new Map();
 try{if(localStorage.getItem(storageKey('tape-order'))==='artist')sort.value='artist'}catch{}
 sort.onchange=()=>{try{localStorage.setItem(storageKey('tape-order'),sort.value)}catch{}render();rack.scrollTop=0};
 filter.onchange=()=>{render();rack.scrollTop=0};
 function render(){
  const query=search.value.trim().toLowerCase();
  const scroll=rack.scrollTop;
  rack.replaceChildren();
  tapeButtons.clear();
  const fragment=document.createDocumentFragment();
  const rows=orderTapes([...songs,demo],sort.value);
  const groups=[...new Set(rows.map(s=>s.tuning))];
  const prior=filter.value;
  filter.replaceChildren(new Option('All tunings',''),...groups.map(t=>new Option(t,t)));
  if(groups.includes(prior))filter.value=prior;
  let section;
  for(const [i,s] of rows.entries()){
   if(filter.value&&filter.value!==s.tuning)continue;
   if(!((s.artist+' '+s.title).toLowerCase().includes(query)))continue;
   if(section!==s.tuning){
    section=s.tuning;
    const h=document.createElement('h2');h.textContent=section;fragment.append(h);
   }
   const b=document.createElement('button');
   b.className='cassette';b.style.setProperty('--ink',['#c74425','#277872','#b17a1c','#974660','#335e82'][i%5]);
   b.innerHTML='<i></i><span><strong></strong><small></small></span><em></em><i></i>';
   b.querySelector('strong').textContent=s.title;b.querySelector('small').textContent=s.artist;
   b.querySelector('em').textContent=s.duration?Math.floor(s.duration/60)+':'+String(Math.floor(s.duration%60)).padStart(2,'0'):'▶';
   const linked=s===demo||!!s.file;
   b.title=(linked?'':'Reconnect to play · ')+s.artist+' — '+s.title;
   if(!linked){
    b.querySelector('em').textContent='Link';
    b.setAttribute('aria-label','Reconnect '+s.title+' by '+s.artist);
   }
   tapeButtons.set(s,b);
   b.onclick=async()=>{
    if(loading||actions.blocked())return;
    if(linked)return insert(s,b);
    const resolved=await catalog.resolveTape(s);
    if(resolved&&!deck.hidden){
     const current=tapeButtons.get(resolved);
     if(current)return insert(resolved,current);
    }
   };
   b.onfocus=()=>{if(b.matches(':focus-visible')&&!loading)actions.hover()};
   b.classList.toggle('current',selected===s);
   if(selected===s)b.setAttribute('aria-current','true');
   fragment.append(b);
  }
  rack.append(fragment);rack.scrollTop=scroll;
  if(!rack.childElementCount)rack.textContent='No matching tapes.';
 }
 function sync(){
  $('nowSong').textContent=$('songTitle').textContent;
  if(!loading){
   $('loadedTape').textContent=$('nowSong').textContent;
   $('mouth').title=$('nowSong').textContent;
  }
  $('tunerState').textContent=$('inputBadge').textContent;
 }
 function show(){
  if(loading||actions.blocked())return;
  actions.pause();sync();deck.hidden=false;panel.classList.add('browsing');
  actions.onShow?.();
  browse.setAttribute('aria-expanded','true');
  browse.title='Hide tapes (Esc)';
  browse.textContent='×  Tapes';
  document.activeElement?.blur();
 }
 function hide(){
  if(deck.hidden)return;
  actions.stopPreview();deck.hidden=true;panel.classList.remove('browsing');
  actions.onHide?.();
  browse.setAttribute('aria-expanded','false');
  browse.title='Pause and browse tapes';
  browse.textContent='▤  Tapes';
  if(document.activeElement===browse||deck.contains(document.activeElement))document.activeElement.blur();
 }
 function setLoading(active){
  loading=active;
  deck.classList.toggle('loading',active);
  if(active)deck.setAttribute('aria-busy','true');else deck.removeAttribute('aria-busy');
  // Keep the volume and stop-preview controls available if the short
  // clip is playing while the longer backing is still decoding.
  for(const node of deck.querySelectorAll('.collection,.deckLine,.song-tones'))node.inert=active;
  for(const node of deck.querySelectorAll('.amp-panel,.fx-panel'))node.inert=active||$('externalRig').checked;
  $('preview').disabled=active;
 }
 async function insert(s,b,handle){
  if(loading||actions.blocked())return;
  const origin=b?.getBoundingClientRect();
  setLoading(true);
  actions.stopPreview();
  $('deckInfo').textContent='Loading '+s.title+'…';
  $('loadedTape').textContent='Loading…';
  deck.querySelector('.chassis').scrollTop=0;
  deck.scrollTop=0;
  const mouth=$('mouth').getBoundingClientRect(),frame=deck.getBoundingClientRect();
  if(mouth.bottom>frame.bottom)deck.scrollTop=mouth.bottom-frame.bottom+12;
  let flight;
  try{
   // Start moving in this click handler. Updating this specific tape is
   // safe even if the cover arrives after it has already reached the deck.
   flight=insertTape(stage,s,b,$('mouth'),actions.latch,origin);
   const result=await actions.load(s,flight);
   if(!result)throw Error($('songStatus').textContent);
   await flight.finished;
   selected=s;
   if(!b){
    search.value='';filter.value='';
    await catalog.rememberFile(s,handle);
   }
   render();
   if(!b)rack.querySelector('.current')?.scrollIntoView({block:'nearest'});
   $('deckInfo').textContent='';
   if(!result.previewed)actions.startPreview();
  }catch(e){$('deckInfo').textContent=e.message}
  finally{
   flight?.cancel();
   setLoading(false);sync();
   if(document.activeElement===search)search.blur();
  }
 }
 browse.onclick=()=>{if(!loading&&!actions.blocked())deck.hidden?show():hide()};
 window.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||deck.hidden||loading||actions.blocked()||document.querySelector('dialog[open]'))return;
  if(e.target===search&&search.value)return;
  hide();
 });
 $('options').onclick=()=>{if(actions.counting())show();drawer.showModal()};
 $('done').onclick=()=>drawer.close();
 for(const b of practice.querySelectorAll('button:not(#spacingReset)'))b.addEventListener('click',()=>drawer.close(),true);
 for(const id of ['helpDialog','aboutDialog'])panel.append($(id));
 search.oninput=()=>{render();rack.scrollTop=0};
 rack.onkeydown=e=>{
  if(['ArrowDown','ArrowUp'].includes(e.key)){
   e.preventDefault();const items=[...rack.querySelectorAll('button')];items[items.indexOf(e.target)+(e.key==='ArrowDown'?1:-1)]?.focus();
  }
 };
 search.onkeydown=e=>{if(e.key==='Enter')rack.querySelector('button')?.click()};
 const observer=new MutationObserver(sync);
 observer.observe($('inputBadge'),{childList:true});observer.observe($('songTitle'),{childList:true});
 const manage=mountLocalData(practice,$);
 render();show();
 const catalog=library($,list=>{
  songs=list;
  if(selected&&selected!==demo)selected=songs.find(s=>tapeKey(s)===tapeKey(selected));
  render();
 },{
  manage,
  async openFile(file,handle){
   if(loading||actions.blocked())return;
   if(deck.hidden)show();
   const entry={file,fileHandle:handle,title:file.name.replace(/\.psarc$/i,''),artist:''};
   await insert(entry,null,handle);
  }
 });
 return {show,hide,preferredArrangement,loading:()=>loading,notice:text=>$('deckInfo').textContent=text,
  playing(active){
   if(deck.hidden){
    browse.textContent=active?'Ⅱ  Pause':'▤  Tapes';
    browse.title=active?'Pause and browse tapes (Space)':'Show tapes';
   }
  }
 };
}
