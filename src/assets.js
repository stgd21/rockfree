// Match the workers, worklets and sounds to the entry script's build.
// Unbundled unit tests and direct script requests can use plain paths.
const src=globalThis.document?.currentScript?.src;
const root=src&&new URL('.',src);
const version=src&&new URL(src).searchParams.get('v');
export function assetURL(file){
 if(!root)return file;
 const url=new URL(file,root);
 if(version)url.searchParams.set('v',version);
 return url.href;
}

// Pages projects under one account share an origin. Use a stable per-project
// namespace, preserving the keys of previous installs at the domain root.
export function storageKey(name,path=root?.pathname||'/'){
 // Keep the original internal namespace so upgrades retain library handles and local preferences.
 return 'fretlab-'+name+(path==='/'?'':'@'+path);
}
