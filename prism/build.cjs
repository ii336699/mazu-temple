'use strict';
// Final integration pass. Run after both append-only wardrobe & furniture builds.
const fs=require('node:fs'),path=require('node:path')
if(process.env.CF_WORKERS_BRANCH && process.env.CF_WORKERS_BRANCH!=='main')process.exit(0)
const read=file=>fs.readFileSync(file,'utf8')
const local=file=>read(path.join(__dirname,file))
const page='public/index.html', worker='src/worker.js', bundle='public/prism-v13.js'
let h=read(page), w=read(worker)
if(!h.includes('/* silk-v2:shop55 */')||!h.includes('// cozy-v1.'))throw Error('Build atelier-v2 and cozy before prism')
if(!h.includes('/* prism:gift-client-v13 */')){
 h=require('./avatar.cjs')(h)
 h=require('./client.cjs')(h)
}
w=require('./prism-worker.cjs')(w)
let code=local('Prism.js')
const lace=code.match(/^const lace=(.*);$/m)
if(!lace)throw Error('Prism lace source missing')
code=code.replace(lace[0],'const lace=createLace(T);')
 .replace('function create(T,head,{count=16}={}){',s=>'function createLace(T){return '+lace[1]+'}\n'+s)
 .replace('window.PrismButterfly={create}', 'window.PrismButterfly={create,createLace}')
if(!code.includes('function createLace(T)')||!code.includes('create,createLace'))throw Error('Prism API changed')
code=[code,local('FitHair.js'),local('Gown.js'),local('Pibo.js')].join('\n;\n')
new Function(code)
if(!w.includes('/* prism:chair-only-v1 */')||!h.includes('/* prism:gift-client-v13 */'))throw Error('Prism grant check missing')
fs.writeFileSync(bundle,code)
fs.writeFileSync(page,h)
fs.writeFileSync(worker,w)
for(const key of ['hat','gown','pibo']){
 fs.copyFileSync(path.join(__dirname,'icons','prism'+key+'.webp'),'public/prism-'+key+'.webp')
}
