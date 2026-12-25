'use strict'
const fs=require('node:fs'),path=require('node:path')
module.exports=function install(h){
 function sub(key,value,n=1){
  const p=h.split(key)
  if(p.length!==n+1)throw Error('Prism UI anchor count '+(p.length-1)+' for '+key)
  h=p.join(value)
 }
 const before=(k,s)=>sub(k,s+k),after=(k,s)=>sub(k,k+s)
 after('<script src="./headwear/Headwear128.js"></script>','\n<script src="./prism-v13.js"></script>')
 const names=JSON.parse(h.match(/const STYLES=(\[.*?\]);/)[1])
 if(names.length!==51||!h.includes('const has=v=>Number.isInteger(v)&&v>=51&&v<76'))throw Error('Check style slot 76')
 after('STYLES.push(...SilkV2.names);','\n'+fs.readFileSync(path.join(__dirname,'grants.js'),'utf8')+'\nSTYLES.push("霜蝶流霞");\n')
 after('SilkV2.init(j.silk);','PrismGift.init(j.prism);')
 after('bag.items = bag.items||{}; bag.poems=bag.poems||[]; poemAlign();','PrismGift.start();')
 after('function styleOwned(v){',' if(v===76)return PrismGift.has("prismgown");')
 sub('if(SilkV2.has(l[3]))l[3]=3;', 'if(l[3]===76||SilkV2.has(l[3]))l[3]=3;')
 sub('SilkV2.has(i)&&!styleOwned(i)','(i===76||SilkV2.has(i))&&!styleOwned(i)')
 sub('l:SilkV2.has(me.look[3])&&!styleOwned(me.look[3])?', 'l:(me.look[3]===76||SilkV2.has(me.look[3]))&&!styleOwned(me.look[3])?')
 sub('me.look=sanitizeLook(d.look,!!me.sp);','me.look=PrismGift.outfit(sanitizeLook(d.look,!!me.sp));',2)
 sub('me.look=sanitizeLook(draftLook,!!me.sp);','me.look=PrismGift.outfit(sanitizeLook(draftLook,!!me.sp));')
 before('if(i===3&&n===16&&!me.sp)', 'if(i===3&&n===76&&!styleOwned(n))return;')
 // Fixed-colour silk has no dye controls, including in the house wardrobe.
 before('const wasX=i===3&&', 'const prismChange=i===3&&(draftLook[3]===76||n===76);')
 sub('if(i===3&&wasX!==','if(prismChange||i===3&&wasX!==')
 sub('if(lookTab==="wear") body+=((', 'if(lookTab==="wear") body+=(draftLook[3]===76?"":(')
 sub('SilkV2.shopStyle(l[3])?sw("染色"', 'l[3]===76?"":SilkV2.shopStyle(l[3])?sw("染色"')
 after('const ACC_IDS=Object.keys(ACC);','\nPrismGift.register(ACC);')
 sub('const listAcc61=()=>me.sp?ACC_IDS.concat(chairCaps61):ACC_IDS.concat(chairCaps61.filter(capFree72));',
   'const listAcc61=()=>ACC_IDS.concat(me.sp?chairCaps61:chairCaps61.filter(capFree72),PrismGift.keys.filter(PrismGift.has));')
 sub('const capAllowed61=id=>', 'const capAllowed61=id=>PrismGift.known(id)?PrismGift.has(id):')
 sub('/* the chair always has one of every accessory, new ones included */ return bag.acc;', 'return PrismGift.own(bag.acc);')
 sub('a.pet||0,a.back||0];','a.pet||0,capAllowed61(a.back)?a.back||0:0];')
 after('function giveAcc(id){', ' if(PrismGift.known(id))return false;')
 after('const bic=(k,cls="")=>{', 'if(PrismGift.known(k))return `<span class="bic ${cls}" style="background:#30243d url(/prism-${k.slice(5)}.webp) center/contain no-repeat"></span>`;')
 // Single-recipient delivery only. Use the authenticated channel even for the chair.
 before('c.push(["silk","🦋 幻蟲服裝・主委贈禮"', 'if(me.sp&&GIFT_TO&&GIFT_TO[0]!=="all")c.unshift(["prism","🦋 琉璃蝶影・三件",PrismGift.gifts]);')
 after('function giftXName(k){',' if(PrismGift.known(k))return PrismGift.name(k);')
 after('function giftXApply(k,n){',' if(PrismGift.known(k))return PrismGift.has(k);')
 after('function giftApply(g){',' if(PrismGift.known(g.k)&&(g.kind!=="x"||!PrismGift.has(g.k)))return;')
 sub('const what=g.kind==="dan"?', 'const what=g.kind==="x"&&PrismGift.known(g.k)?`<img style="background:#30243d;border-radius:16px" src="/prism-${g.k.slice(5)}.webp" width="92" height="92" alt=""><br>${esc(PrismGift.name(g.k))}<br><small>${g.k==="prismgown"?"在換造型的「服裝」或家中衣櫃穿上":g.k==="prismhat"?"在背包的「頭飾」戴上":"在背包的「背飾」穿上"}</small>`:g.kind==="dan"?')
 sub('/^(rod|clo|mt|rcp|sact)/.test(GIFT_S.k)', '(PrismGift.known(GIFT_S.k)||/^(rod|clo|mt|rcp|sact)/.test(GIFT_S.k))')
 after('HANDLERS.giftXItem=(v,b)=>{ GIFT_X=v;', ' const qi=$("#giftXQty");if(qi){qi.disabled=PrismGift.known(v);if(qi.disabled)qi.value="1"}')
 after('const c=giftXCats()[+v]; GIFT_X=null;', ' const qi=$("#giftXQty");if(qi)qi.disabled=false;')
 sub('const n=/^(rod|clo|mt|rcp|sact)/.test(GIFT_X)?1:', 'const n=PrismGift.known(GIFT_X)||/^(rod|clo|mt|rcp|sact)/.test(GIFT_X)?1:')
 after('async function giftGo(g){',`
  const prism=PrismGift.known(g.k)
  if(prism){
    if(g.kind!=="x"||!me.sp||!NET_ME()||!GIFT_TO||GIFT_TO[0]==="all")return toast("請由主委連線後指定一位收件人")
    g.n=1
  }
 `)
 sub('if(!cozy&&!silk&&(!NET_ME()', 'if(!prism&&!cozy&&!silk&&(!NET_ME()')
 sub('if((cozy||silk)&&GIFT_TO[0]==="me")giftFetch();','if((cozy||silk||prism)&&GIFT_TO[0]==="me")giftFetch();if(prism&&j.duplicate)return toast("這位收件人已經擁有「"+PrismGift.name(g.k)+"」");')
 after('async function giftFetch(){', 'const prismEpoch=PrismGift.epoch();')
 before('if(j.ok&&j.cozy)ROOMX.syncCozy(j.cozy);','if(prismEpoch!==PrismGift.epoch())return;if(j.ok)PrismGift.sync(j.prism);')
 sub('if(j.ok&&j.p){SilkV2.sync(0);giftFetch()}', 'if(j.ok&&j.p){PrismGift.sync(j.prism,true);SilkV2.sync(0);giftFetch()}')
 return h
}
