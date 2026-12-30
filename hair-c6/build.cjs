'use strict'
// Final wardrobe stage of this preview branch.
const fs = require('node:fs')
if (process.env.CF_WORKERS_BRANCH && process.env.CF_WORKERS_BRANCH !== 'main') process.exit(0)
const page = 'public/index.html', mark = '/* hair-c6:gift-only */'
let h = fs.readFileSync(page,'utf8')
// Final client build stage. The isolated wardrobe fixture in tools/test/chk.sh
// includes neither the room module nor the kitchen and bathroom assets.
function buildHearth() {
  if (fs.existsSync('hearth') || fs.existsSync('public/v35/town/homes.js')) require('../hearth/build.cjs')
}
function buildAnnie(){
  const {client,worker}=require('./annie.cjs')
  h=client(h)
  for (const [,s] of h.matchAll(/<script>([\s\S]*?)<\/script>/g)) new Function(s)
  const server='src/worker.js'
  if(fs.existsSync(server))fs.writeFileSync(server,worker(fs.readFileSync(server,'utf8')))
  fs.writeFileSync(page,h)
}
if (h.includes(mark)) {
  buildAnnie()
  buildHearth()
  process.exit(0)
}
function patch(a,b,n=1) {
  if (h.split(a).length !== n+1) throw Error('Hair C anchor changed: '+a.slice(0,60))
  h = h.split(a).join(b)
}

// Six slots left in the 6-bit hair ID. A and B and their item IDs stay intact.
const names = ['C1 栗棕碎髮','C2 奶茶中分','C3 靛藍銀挑染','C4 蜜金低馬尾','C5 霧紫層次長髮','C6 櫻粉短捲']
const avg = ['#2a161a','#805e5f','#1f203b','#905535','#241420','#843647']
const fit = {
  hr58:{w:0.92,ex:1.18,ey:1.13,ez:1.075,y:-0.022},
  hr59:{w:1.07,ex:1.075,ey:0.98,ez:1.035,y:-0.034,z:0.01,x:-0.022,rx:-0.06},
  hr60:{ex:1.075,y:-0.006},
  hr61:{w:1.035,ex:1.115,y:-0.012,z:-0.002},
  hr62:{ex:1.105,y:-0.022,z:-0.014},
  hr63:{ex:1.135,x:-0.006}
}
const list = JSON.parse(h.match(/const HAIRS=(\[.*?\]);/)[1])
if (list.length!==58 || list[57]!=='✂️ B6') throw Error('Hair IDs 58–63 unavailable')
const glb = fs.readFileSync('public/hair3-tianhou6.glb')
const doc = JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)))
if (glb.readUInt32LE(8)!==glb.length || names.some((_,i)=>!doc.nodes.some(n=>n.name==='h'+i))) throw Error('Invalid C hair pack')
patch('"✂️ B6"];','"✂️ B6",'+JSON.stringify(names).slice(1)+';')
patch('HAIR3_N=12;', 'HAIR3_N=HAIRS.length-HAIR3_AT;\n'+mark+`
const isHairC=v=>v>=58&&v<64, isHairCGift=k=>/^hst3[3-8]$/.test(k);
function canWearHairC(v){ return !isHairC(v)||me.sp||!!((bag.lf?.own?.h1|0)&(1<<(v-55))); }
function localHairC(l){ if(!canWearHairC(l[1])) l[1]=1; return l; }
`)
patch('"#a2532e"], HAIR8_AVG=', '"#a2532e",'+JSON.stringify(avg).slice(1)+', HAIR8_AVG=')
patch('GLB_FILE={hats8:"hats8b"}','GLB_FILE={hats8:"hats8b","hair3-2":"hair3-tianhou6"}')
patch('for(let i=25;i<46+12;i++) FIT2["hr"+i]={};','for(let i=25;i<HAIRS.length;i++) FIT2["hr"+i]={}; Object.assign(FIT2,'+JSON.stringify(fit)+');')
patch('length:21+12},(_,i)=>25+i','length:HAIRS.length-25},(_,i)=>25+i')
patch('if(i===1&&n>0){ draftLook[2]=HAIR_PRESET_COLOR[n];','if(i===1&&n>0&&!isHairC(n)){ draftLook[2]=HAIR_PRESET_COLOR[n];')
patch('if(i===1&&n>0) l[2]=HAIR_PRESET_COLOR[n];','if(i===1&&n>0&&!isHairC(n)) l[2]=HAIR_PRESET_COLOR[n];')

// GXL already enumerates all HAIRS for chair gifts. hst33..38 use h1 bits 3..8
// in the full inventory. Don't add those bits to transferable outfit codes.
// Preserve other players' hair when rendering them, only check the local wearer.
if (!h.includes('for(let v=25;v<HAIRS.length;v++) o.push([v-25,') || !h.includes('["h",33]')) throw Error('Hair gift inventory changed')
patch('let bag = load("mz.bag", {coins:300, day:today, items:{}, poems:[]});',
      'let bag = load("mz.bag", {coins:300, day:today, items:{}, poems:[]}); localHairC(me.look);')
patch('sanitizeLook(d.look,!!me.sp)','localHairC(sanitizeLook(d.look,!!me.sp))',2)
patch('me.look=PrismGift.outfit(sanitizeLook(draftLook,!!me.sp))','me.look=PrismGift.outfit(localHairC(sanitizeLook(draftLook,!!me.sp)))')
patch('names.map((n,i)=>(idx===7&&EYE_DROP(i))','names.map((n,i)=>(idx===1&&!canWearHairC(i))||(idx===7&&EYE_DROP(i))')
patch('if(!premOwned(i,n)){ toast(i===1?', 'if(i===1&&!canWearHairC(n)) return; if(!premOwned(i,n)){ toast(i===1?')
patch('chips("髮型",1,all(HAIRS),HAIRS)','chips("髮型",1,all(HAIRS).filter(canWearHairC),HAIRS)')
patch('const wear=(i,n)=>{ if(i===3&&','const wear=(i,n)=>{ if(i===1&&!canWearHairC(n))return; if(i===3&&')
patch('function tryOn(i,n){ if(!PV)','function tryOn(i,n){ if(i===1&&!canWearHairC(n))return; if(!PV)')
patch('function wearNow(i,n){ const l=me.look.slice();','function wearNow(i,n){ if(i===1&&!canWearHairC(n))return; const l=me.look.slice();')
patch('if(j<0||owned2(k,j)) return;', 'if((i===1&&isHairC(n))||j<0||owned2(k,j)) return;')
// The prize editor reuses the chair gift catalog, so exclude only C there.
patch('if(k==="fortunecrown")return;', 'if(k==="fortunecrown"||isHairCGift(k))return;')
patch('if(has)return dup(); return giftXApply(k,n)?1:0;', 'if(isHairCGift(k))return 0; if(has)return dup(); return giftXApply(k,n)?1:0;')
patch('A、B 系列是主委送的','A、B、C 系列是主委送的')
buildAnnie()
buildHearth()
