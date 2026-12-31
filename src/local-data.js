import {exportPreferences,importPreferences} from './preferences.js';

export function mountLocalData(panel,$){
 const details=document.createElement('details');
 details.className='local-data';
 details.innerHTML='<summary>Library &amp; settings</summary>'+
  '<p>Your tapes and settings stay in this browser profile. Reconnect if your browser asks for access again.</p>'+
  '<div id="localSources"></div><p id="localStatus" role="status"></p>'+
  '<h3>Move settings</h3><p>Transfer manual tones, preferred arrangement, sort order and tape sounds. Import keeps existing tones with the same name. Keep each song’s .rockfree.json file with its PSARC and choose the folder on the new site.</p>'+
  '<div class="data-actions"><button type="button" id="exportSettings">Export settings</button><button type="button" id="importSettings">Import settings</button></div>'+
  '<input id="settingsFile" type="file" accept=".json,application/json" hidden><p id="transferStatus" role="status"></p>';
 panel.append(details);
 const list=$('localSources'),status=$('localStatus'),message=$('transferStatus'),file=$('settingsFile');
 $('exportSettings').onclick=()=>{
  try{
   const json=JSON.stringify(exportPreferences(localStorage),null,2);
   const url=URL.createObjectURL(new Blob([json],{type:'application/json'}));
   const a=document.createElement('a');
   a.href=url;a.download='Rockfree-settings.json';a.click();
   setTimeout(()=>URL.revokeObjectURL(url),30000);
   message.textContent='Exported settings and tones. Song files and device details stay here.';
  }catch{message.textContent='Could not read settings. Check browser storage.'}
 };
 $('importSettings').onclick=()=>file.click();
 file.onchange=async()=>{
  const selected=file.files[0];file.value='';
  if(!selected)return;
  try{
   if(selected.size>8*1024*1024)throw Error();
   const count=importPreferences(JSON.parse(await selected.text()),localStorage);
   message.textContent='Imported settings and '+count+(count===1?' new tone.':' new tones.')+' Reload Rockfree when ready to apply them.';
  }catch{message.textContent='Could not import. Choose a Rockfree settings export and make sure browser storage is available.'}
 };
 return (sources,{busy,storageOK,reconnect,forget})=>{
  list.replaceChildren();
  status.textContent=!storageOK?'Browser storage is unavailable. New links may only last for this session.':
   sources.length?'Forget removes the link here. Your original files stay on disk.':'No saved files or folders yet.';
  for(const source of sources){
   const line=document.createElement('div'),label=document.createElement('div');
   const name=document.createElement('strong'),meta=document.createElement('small');
   name.textContent=source.name;name.title=source.name;
   const kind=source.kind==='file'?'File':'Folder';
   const state=!source.ready?'Needs access':(!source.handle||source.labelsOnly)?'Choose again after reload':'Connected';
   meta.textContent=kind+' · '+state;
   label.append(name,meta);
   line.append(label);
   if(!source.ready||source.handle){
    const link=document.createElement('button');
    link.type='button';link.textContent=source.ready?'Rescan':'Reconnect';link.disabled=busy;
    link.setAttribute('aria-label',link.textContent+' '+source.name);
    link.onclick=()=>reconnect(source);
    line.append(link);
   }
   const remove=document.createElement('button');
   remove.type='button';remove.textContent='Forget';remove.disabled=busy;
   remove.setAttribute('aria-label','Forget '+source.name);
   remove.onclick=()=>forget(source);
   line.append(remove);list.append(line);
  }
 };
}
