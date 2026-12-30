export function mountSongData(){
 let loaded=null;
 const button=document.createElement('button');button.className='quiet';button.id='showSongData';button.textContent='Song data';button.disabled=true;
 document.querySelector('.highway-toolbar').append(button);
 const dialog=document.createElement('dialog');dialog.className='song-data-dialog';
 const title=document.createElement('h2');title.textContent='Song data';
 const summary=document.createElement('p'),coverage=document.createElement('p'),warnings=document.createElement('p');
 coverage.textContent='The full-difficulty highway uses the notes, techniques, hand shapes, anchors, phrases, beat timing and scroll density. Song presets switch the simulated amp, cabinet, microphone, pedals and rack effects. Other difficulties, lyrics, events and additional metadata remain in the song data.';
 const original=document.createElement('button');original.textContent='Download original PSARC';
 const decoded=document.createElement('button');decoded.textContent='Export decoded song data';decoded.className='secondary';
 const close=document.createElement('button');close.className='close';close.textContent='×';close.setAttribute('aria-label','Close song data');close.onclick=()=>dialog.close();
 dialog.append(close,title,summary,coverage,warnings,original,decoded);document.querySelector('.player-panel').append(dialog);
 const save=(blob,name)=>{const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
 original.onclick=()=>save(loaded.file,loaded.file.name);
 decoded.onclick=()=>save(new Blob([JSON.stringify({file:loaded.file.name,source:loaded.source,warnings:loaded.warnings},null,2)],{type:'application/json'}),loaded.file.name.replace(/\.psarc$/i,'')+'-song-data.json');
 button.onclick=()=>{const s=loaded.source;summary.textContent=`${loaded.file.name}: ${s.members.length} archive members, ${s.manifests.length} JSON documents, ${Object.keys(s.charts).length} decoded charts. The original archive is retained unchanged in this browser session, including assets and unrecognized data.`;warnings.textContent=loaded.warnings.length?'Import warnings: '+loaded.warnings.join(' · '):'All discovered JSON documents and SNG charts decoded successfully.';dialog.showModal();};
 return (file,song)=>{loaded={file,source:song.source,warnings:song.warnings};button.disabled=false;};
}
