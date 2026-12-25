'use strict'
// Build after atelier-v2, cozy and prism. Never replace the game's source
// with a previously generated index or worker.
const fs=require('node:fs'), path=require('node:path')
if(process.env.CF_WORKERS_BRANCH && process.env.CF_WORKERS_BRANCH!=='main')process.exit(0)
const items=require('./items.json')
const page='public/index.html', worker='src/worker.js', out='public/couture-v1'
const read=p=>fs.readFileSync(p,'utf8')
const ids=items.flatMap(({h,c,b})=>[h,c,b])
if(items.length!==11||new Set(ids).size!==33)throw Error('Invalid gift catalog')
let h=read(page),w=read(worker)
if(!h.includes('/* prism:gift-client-v13 */')||!w.includes('/* prism:chair-only-v1 */'))throw Error('Build Prism before Couture')
if(!h.includes('/* couture:gift-client-v1 */')){
 h=require('./avatar.cjs')(h)
 h=require('./client.cjs')(h)
}
w=require('./worker.cjs')(w)
if(!h.includes('/* couture:gift-client-v1 */')||!h.includes('CoutureVisual.tick(this,')||
   !w.includes('/* couture:chair-only-v1 */')||!w.includes('return coutureGive('))
 throw Error('Couture renderer or grant guard is missing')
const models=['loom',...items.map((_,i)=>'look'+i),...items.map((_,i)=>'extra'+i),'effects']
const js='(function(){\n'+models.map(name=>read(path.join(__dirname,name+'.js'))).join('\n;\n')+'\n})();\n'
new Function(js)
for(const s of h.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(s[1])
const files=[...ids.map(id=>'icons/'+id+'.webp'),...items.map((_,i)=>'cloth/'+i+'.webp'),'glyphs.webp','regalia.webp','embers.webp']
for(const name of files){
 const f=path.join(__dirname,'assets',name),buf=fs.readFileSync(f)
 if(buf.toString('ascii',0,4)!=='RIFF'||buf.toString('ascii',8,12)!=='WEBP')throw Error('Missing WebP '+name)
 const target=path.join(out,name)
 fs.mkdirSync(path.dirname(target),{recursive:true})
 fs.copyFileSync(f,target)
}
fs.writeFileSync(out+'/set.js',js)
fs.writeFileSync(page,h)
fs.writeFileSync(worker,w)
