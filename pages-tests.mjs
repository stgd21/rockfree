import assert from 'node:assert/strict';
import {readFileSync,existsSync,readdirSync} from 'node:fs';
import vm from 'node:vm';
import {siteRoot} from './site-root.mjs';

const read=file=>readFileSync(siteRoot+'/'+file,'utf8');
const html=read('index.html');
const entries=[...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(m=>m[1]);
const script=entries.find(url=>url.startsWith('app.js?'));
const version=new URL(script,'https://example.github.io/').searchParams.get('v');
assert.match(version,/^[0-9a-f]{12}$/);
const rootKeys=new Set();
for(const path of ['/','/rockfree/','/a-second-project/']){
 const base=new URL(path,'https://example.github.io');
 function check(url){
  const resolved=new URL(url,base);
  assert.equal(resolved.origin,base.origin);
  assert(resolved.pathname.startsWith(path),'Unexpected root-relative resource '+url);
  const file=resolved.pathname.slice(path.length);
  assert(existsSync(siteRoot+'/'+file),'Missing '+file);
  return resolved;
 }
 for(const url of entries){
  if(url.startsWith('https://github.com/'))continue; // credit links
  const ref=check(url);
  if(ref.pathname.endsWith('.css')){
   for(const match of read(ref.pathname.slice(path.length)).matchAll(/url\(['"]?([^'")]+)['"]?\)/g))check(new URL(match[1],ref));
  }
 }
 globalThis.document={currentScript:{src:new URL(script,base).href}};
 const {assetURL,storageKey}=await import('./src/assets.js?test='+encodeURIComponent(path));
 for(const name of ['pitch-worklet.js','rig-worklet.js','stretch.js','practice.css','tape-tick.wav','tape-latch.wav','song-worker.js','library-worker.js','decode-worker.js']){
  const ref=check(assetURL(name));
  assert.equal(ref.searchParams.get('v'),version);
 }
 rootKeys.add(storageKey('library'));
 assert.notEqual(storageKey('tone-overrides'),storageKey('library'));
 assert.equal(storageKey('tone-overrides'),storageKey('library').replace('library','tone-overrides'));
 if(path==='/')assert.equal(storageKey('preferred-arrangement'),'fretlab-preferred-arrangement');
 const context={URL,self:{location:new URL(assetURL('decode-worker.js'))},importScripts:url=>check(url)};
 vm.runInNewContext(read('decode-worker.js'),context);
 const wasm=check(context.Module.locateFile('vgmstream-cli.wasm'));
 assert.equal(wasm.searchParams.get('v'),version);
}
assert.equal(rootKeys.size,3);
assert(WebAssembly.validate(readFileSync(siteRoot+'/vendor/vgmstream-cli.wasm')));
const output=readdirSync(siteRoot,{recursive:true});
assert(!output.some(path=>/\.(psarc|mp3|wem|sng|flac|env|zip|pem|key|tar\.gz)$/i.test(path)));
assert(!output.some(path=>/\.(?:fretlab|rockfree)\.json$/i.test(path)),'keep private song overrides outside the published site');
assert(!output.some(path=>/\.wav$/i.test(path)&&!/^tape-(tick|latch)\.wav$/.test(path)));
for(const file of output.filter(f=>/\.(css|html|js)$/i.test(f))){
 assert.doesNotMatch(read(file),/localhost:4173|127\.0\.0\.1:4173|\.chatgpt\.site|fonts\.googleapis|fonts\.gstatic/i);
}
console.log('PASS static hosting at / and nested project URLs, workers, worklets, decoder, fonts, namespaces and publication contents.');
