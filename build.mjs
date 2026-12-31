import {build} from 'esbuild';
import {createHash} from 'node:crypto';
import {readFile,readdir,writeFile} from 'node:fs/promises';
import {siteRoot} from './site-root.mjs';
const outdir=siteRoot;
// Load the same local ES module from the page and the AudioWorklet.
// This keeps the time stretcher optional for standard-speed playback.
const stretch=await readFile('node_modules/signalsmith-stretch/SignalsmithStretch.mjs','utf8');
await writeFile(outdir+'/stretch.js',stretch.replaceAll('\r\n','\n').replace(/[ \t]+$/gm,''));
await build({entryPoints:['src/app.js','src/library-worker.js','src/song-worker.js','src/rig-worklet.js','src/pitch-worklet.js'],bundle:true,outdir,format:'iife',platform:'browser',target:'es2022',legalComments:'eof'});
await build({entryPoints:['src/psarc.js'],bundle:true,outfile:'parser-test.mjs',format:'esm',platform:'node',target:'node22'});

// A deployment can otherwise pair new HTML with stale cached JavaScript.
// Include companion workers, styles and sounds so a change to any of them
// also refreshes the entry script. Normalize Windows checkout line endings.
const revision=createHash('sha256');
for(const file of (await readdir(outdir,{recursive:true})).sort()){
 const path=file.replaceAll('\\','/');
 if(!/\.(css|js|wav|woff2|wasm)$/.test(path))continue;
 const contents=await readFile(outdir+'/'+file);
 revision.update(path).update(/\.(css|js)$/.test(path)?contents.toString('utf8').replaceAll('\r\n','\n'):contents);
}
const version=revision.digest('hex').slice(0,12);
const html=await readFile(outdir+'/index.html','utf8');
const stamped=html.replace(/((?:href|src)="[\w.-]+\.(?:css|js))(?:\?v=[\da-f]+)?"/g,'$1?v='+version+'"');
if(stamped!==html)await writeFile(outdir+'/index.html',stamped);
