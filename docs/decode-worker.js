var logs='';
function decoderAsset(name){
 const url=new URL('vendor/'+name,self.location.href);
 url.search=self.location.search;
 return url.href;
}
var Module={noInitialRun:true,locateFile:decoderAsset,print:s=>{logs+=s+'\n';},printErr:s=>{logs+=s+'\n';},onRuntimeInitialized:()=>postMessage({ready:true}),onAbort:e=>postMessage({error:'Audio decoder could not start: '+e})};
importScripts(decoderAsset('vgmstream-cli.js'));
self.onmessage=({data})=>{try{FS.writeFile('/song.wem',new Uint8Array(data));const code=callMain(['-i','-o','/song.wav','/song.wem']);if(code)throw Error(logs.slice(-500));const wav=FS.readFile('/song.wav');postMessage({wav:wav.buffer},[wav.buffer]);}catch(e){postMessage({error:'Backing audio could not be decoded. '+e.message});}};
