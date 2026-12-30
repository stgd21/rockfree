// A Wwise bank's DIDX is a list of media IDs, offsets and lengths.
// Select by the manifest's bank references. File sizes are only a fallback.
function bankMedia(arc,bank,media){
 if(!bank||!arc.file)return null;
 const base=bank.split(/[\\/]/).pop().toLowerCase();
 const path=arc.names.find(n=>n.split('/').pop().toLowerCase()===base);
 if(!path)return null;
 try{
  const bytes=arc.file(path),view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  for(let p=0;p+8<=bytes.length;){
   const end=p+8+view.getUint32(p+4,true);
   if(end>bytes.length)break;
   if(view.getUint32(p)===0x44494458){
    for(let i=p+8;i+12<=end;i+=12){
     const id=view.getUint32(i,true);
     const found=media.find(m=>m.path.split('/').pop().toLowerCase()===id+'.wem');
     if(found)return found.path;
    }
   }
   p=end;
  }
 }catch{}
 return null;
}

export function songMedia(arc,attr={}){
 const media=[];
 arc.names.forEach((path,i)=>{
  const size=arc.entries[i+1]?.length;
  if(/\.wem$/i.test(path)&&size>0)media.push({path,size});
 });
 media.sort((a,b)=>b.size-a.size);
 const previewBank=attr.PreviewBankPath||arc.names.find(n=>/_preview\.bnk$/i.test(n));
 const preview=bankMedia(arc,previewBank,media)||media.find(m=>/preview\.wem$/i.test(m.path))?.path;
 const backing=bankMedia(arc,attr.SongBank,media)||media.find(m=>m.path!==preview)?.path||null;
 return {backing,preview:preview&&preview!==backing?preview:null};
}
export const backingPath=arc=>songMedia(arc).backing;
