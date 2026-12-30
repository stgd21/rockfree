// Keep only the compressed cover while browsing. Decode its BC1 blocks
// when the cassette is picked up. No images leave the user's browser.
export function coverFile(arc,attributes){
 const tag=String(attributes?.AlbumArt||'').split(':').pop().toLowerCase();
 const files=arc.names.filter(n=>/\/album_art\/.*\.dds$/i.test(n));
 const names=files.filter(n=>!tag||n.toLowerCase().includes('/'+tag+'_'));
 const size=n=>Number(n.match(/_(\d+)\.dds$/i)?.[1]||0);
 const name=(names.length?names:files).filter(n=>size(n)<=1024).sort((a,b)=>size(b)-size(a))[0];
 if(!name||arc.entries[arc.names.indexOf(name)+1]?.length>2**20)return null;
 try{return arc.file(name)}catch{return null}
}

function rgb565(c){
 return [(c>>11)*255/31,((c>>5)&63)*255/63,(c&31)*255/31,255];
}
export function decodeCover(data){
 if(!data||data.length<128)return;
 const v=new DataView(data.buffer,data.byteOffset,data.byteLength);
 if(v.getUint32(0)!==0x44445320||v.getUint32(84)!==0x44585431)return;
 const width=v.getUint32(16,true),height=v.getUint32(12,true);
 if(!width||!height||width>1024||height>1024||width%4||height%4||128+width*height/2>data.length)return;
 const pixels=new Uint8ClampedArray(width*height*4);
 let p=128;
 for(let y=0;y<height;y+=4)for(let x=0;x<width;x+=4,p+=8){
  const a=v.getUint16(p,true),b=v.getUint16(p+2,true);
  const hi=rgb565(a),lo=rgb565(b);
  const mix=t=>hi.map((c,i)=>c*(1-t)+lo[i]*t);
  const palette=[hi,lo,a>b?mix(1/3):mix(.5),a>b?mix(2/3):[0,0,0,0]];
  let indices=v.getUint32(p+4,true);
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){
   pixels.set(palette[indices&3],4*((y+j)*width+x+i));indices>>>=2;
  }
 }
 return {width,height,pixels};
}

export function putCover(canvas,bytes){
 const art=decodeCover(bytes);
 canvas.hidden=!art;
 if(!art)return;
 canvas.width=art.width;canvas.height=art.height;
 canvas.getContext('2d').putImageData(new ImageData(art.pixels,art.width,art.height),0,0);
}
