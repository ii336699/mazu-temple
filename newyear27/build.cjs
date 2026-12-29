'use strict'
// Run last, after the production catalog, wardrobe, and room builders.
const fs=require('node:fs'),path=require('node:path')
if(process.env.CF_WORKERS_BRANCH&&process.env.CF_WORKERS_BRANCH!=='main')process.exit(0)
const page='public/index.html',server='src/worker.js'
let h=fs.readFileSync(page,'utf8'),w=fs.readFileSync(server,'utf8')
if(h.includes('/* ny27:client-v1 */')&&w.includes('/* ny27:server-v1 */'))process.exit(0)
if(!h.includes('/* hearth-v2.')||!w.includes('/* couture:chair-only-v1 */'))throw Error('Run production builds first')
for(const n of ['crown','noir','red','lamp']){
 const p='public/ny27/'+n,file=fs.readFileSync(p+'.glb')
 if(file.toString('ascii',0,4)!=='glTF'||file.readUInt32LE(8)!==file.length||fs.readFileSync(p+'.webp').toString('ascii',8,12)!=='WEBP')throw Error('Missing gift '+n)
}
const runtime=fs.readFileSync(path.join(__dirname,'runtime.js'),'utf8')
if(h.split('const T = window.THREE;').length!==2)throw Error('THREE initialization changed')
h=h.replace('const T = window.THREE;',s=>s+'\n'+runtime+'\n')
for(const part of ['ny27-coats','ny27-hat','ny27-lamp','client'])h=require('./'+part+'.cjs')(h)
w=require('./worker.cjs')(w)
for(const [,s] of h.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(s)
fs.writeFileSync(page,h)
fs.writeFileSync(server,w)
