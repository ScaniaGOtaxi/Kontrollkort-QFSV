import {readdir,readFile,writeFile,mkdir,cp,rm} from 'node:fs/promises';
import {resolve,relative} from 'node:path';
const root=resolve(import.meta.dirname,'..'),out=resolve(root,'build/worker');
await rm(out,{recursive:true,force:true});await mkdir(out,{recursive:true});
for(const name of ['cloudflare-worker.js','cloudflare-auth.js','supabase-auth.js','backend','public'])await cp(resolve(root,name),resolve(out,name),{recursive:true});
await cp(resolve(root,'worker-modules'),out,{recursive:true});
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.md':'text/markdown; charset=utf-8','.webmanifest':'application/manifest+json; charset=utf-8','.webp':'image/webp','.png':'image/png'};
const assets={};async function walk(dir){for(const entry of (await readdir(dir,{withFileTypes:true})).sort((a,b)=>a.name.localeCompare(b.name))){const path=resolve(dir,entry.name);if(entry.isDirectory())await walk(path);else{const ext=entry.name.slice(entry.name.lastIndexOf('.')),key='/'+relative(resolve(root,'public'),path).split('\\').join('/');if(!types[ext])throw Error('Unknown asset MIME type '+key);assets[key]={type:types[ext],data:(await readFile(path)).toString('base64')}}}}
await walk(resolve(root,'public'));await writeFile(resolve(out,'cloudflare-assets.js'),'export default '+JSON.stringify(assets)+';');console.log('Built Worker with '+Object.keys(assets).length+' embedded public assets. No upload or deployment performed.');
