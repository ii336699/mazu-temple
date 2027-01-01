'use strict'
// Appends server-owned grants to Couture and sends each whole set as one authenticated letter.
// Single, selected, online, all and scheduled deliveries share the same grant and duplicate checks.
const sets=[
  ['ftwealth','財源廣進',91,[
    ['ftwh','財源廣進・紫晶元寶冠','head'],['ftwc','財源廣進','style'],['ftwb','財源廣進・聚寶金輪','back']]],
  ['ftpeace','平安順遂',92,[
    ['ftph','平安順遂・櫻花牡丹金冠','head'],['ftpc','平安順遂','style'],['ftpb','平安順遂・櫻花牡丹月輪','back']]],
  ['ftstatic','靜電怕怕',93,[
    ['ftsh01','靜電怕怕・圓頂帽','head'],['ftsh04','靜電怕怕・歪頭髮夾','head'],
    ['ftsh05','靜電怕怕・漁夫帽','head'],['ftsh09','靜電怕怕・包臉帽兜','head'],
    ['ftsc','靜電怕怕','style'],['ftsb','靜電怕怕・長頸鹿','back']]]
]
const ids=sets.flatMap(([key,,,pieces])=>[key,...pieces.map(([k])=>k)])
if(ids.length!==15||new Set(ids).size!==15)throw Error('Fortune ID collision')
const stamp='/* fortune16:gifts-v1 */'
module.exports=function gifts(h,w){
  if(h.includes(stamp)&&w.includes(stamp))return {h,w}
  if(!h.includes('/* ny27:multi-v1 */')||!w.includes('/* ny27:server-v1 */'))throw Error('Run the original game builders first')
  function edit(s,a,b,n=1){
    const p=s.split(a)
    if(p.length!==n+1)throw Error('Fortune gift anchor '+(p.length-1)+'/'+n+' '+a.slice(0,90))
    return p.join(b)
  }
  function C(...args){h=edit(h,...args)}
  function W(...args){w=edit(w,...args)}
  // Keep the first 41 socket bits unchanged. Twelve more use the remaining exact integer bits.
  W('if(coutureSlots.size>52)throw Error("Too many collection flags");',stamp+`
const FT_SETS=new Map(${JSON.stringify(sets.map(([k,,,pieces])=>[k,pieces.map(([id])=>id)]))});
const FT_PIECES=new Map(${JSON.stringify(sets.flatMap(([,,,pieces])=>pieces.map(([id,,s])=>[id,{head:0,back:4,style:-1}[s]])))});
for(const [id,slot] of FT_PIECES)coutureSlots.set(id,slot);
for(const [i,k] of ${JSON.stringify(sets.map(([,,i,pieces])=>[i,pieces.find(p=>p[2]==='style')[0]]))})coutureStyles.set(i,k);
if(coutureSlots.size>53)throw Error("Too many collection flags");
const nyDeliverable=k=>FT_SETS.has(k)||NY27_KEYS.includes(k);
`)
  // Reject standalone pieces and aliases in every route, including prizes, packets, and generic gifts.
  W('const ny27GiftKey=k=>','const ny27GiftKey=k=>FT_SETS.has(k)||FT_PIECES.has(k)||/^clo0*9[123]$/.test(k)||')
  W('if(!NY27_KEYS.includes(k)||k!==b.k','if(!nyDeliverable(k)||k!==b.k')
  W('if (NY27_KEYS.includes(g.k)||hairIndex.has(g.k))','if (nyDeliverable(g.k)||hairIndex.has(g.k))')
  W('(NY27_KEYS.includes(g.k)||g.k==="ny27pack")','(nyDeliverable(g.k)||g.k==="ny27pack")')
  W('const ny27Global=k=>','const ny27Global=k=>FT_SETS.has(k)?"fortune16:all:"+k:')
  W('keys=["ny27pack",...NY27_KEYS];','keys=["ny27pack",...NY27_KEYS,...FT_SETS.keys()];')
  W('const ids=notice.k==="ny27pack"?NY27_KEYS:[notice.k];','const ids=FT_SETS.get(notice.k)||(notice.k==="ny27pack"?NY27_KEYS:[notice.k]);')
  W('ids.filter(id=>(NY27_KEYS.includes(id)||hairIndex.has(id))&&!list.includes(id))','ids.filter(id=>(NY27_KEYS.includes(id)||hairIndex.has(id)||FT_PIECES.has(id))&&!list.includes(id))')
  // Only piece IDs are persisted in the grant list. A pack's name cannot make an accessory.
  W('  delete b.couture;','  delete b.couture;\n  for(const id of FT_SETS.keys()){ if(b.items&&typeof b.items==="object")delete b.items[id];if(b.acc?.owned&&typeof b.acc.owned==="object")delete b.acc.owned[id]; }')
  const auth='if (url.pathname === "/gift" && req.method === "POST") {\n        const auth = await this.checkKey(req); if (!auth.ok) return json(auth);'
  if(!w.includes(auth)||w.indexOf('return ny27Give(this,uid,b,k,to)')<w.indexOf(auth))throw Error('Missing authenticated gift handler')
  // Client. Register all slots through the existing bound-accessory and style selectors, not ACC_IDS.
  const styleEnd="STYLES.push('霧銀黑貂大衣','莓紅雪絨皮草大衣');"
  C(styleEnd,styleEnd+'\nSTYLES.push(...'+JSON.stringify(sets.map(s=>s[1]))+');')
  C('  const bundle="ny27pack"',stamp+`
  const ftSets=new Map()
  for(const [id,name,style,parts] of ${JSON.stringify(sets)}){
    const pic=k=>'/fortune16/'+k+'.webp'+(['ftph','ftpc','ftpb','ftpeace'].includes(k)?'?v=peony-a5eaf02a':['ftwh','ftwealth'].includes(k)?'?v=goldwings3':'')
    ftSets.set(id,parts)
    items.set(id,{name:name+'組合包',slot:"bundle",cat:"套裝組合包",pic:pic(id)})
    for(const [k,n,slot] of parts){
      const cat={head:"頭飾",style:"服裝",back:"背飾"}[slot]
      const note=slot==="head"?"主委贈禮・移速等同雪橇，加速不疊加":"主委贈禮"
      items.set(k,{name:n,cat,slot,pic:pic(k),note})
      if(slot==="style")styles.set(style,k)
      else keys.push(k)
    }
  }
  const ftPacks=[...ftSets.keys()]
  function ftCard(id){
    const parts=ftSets.get(id)
    return '<b>'+name(id)+'</b><div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:8px auto;max-width:348px">'+
      parts.map(([k,n,s])=>'<div style="font-size:12px;line-height:1.45"><img alt="" width="60" height="60" style="display:block;max-width:100%;object-fit:contain;margin:auto" src="'+icon(k)+'">'+(s==="style"?"服裝":n.split('・').pop())+'</div>').join('')+
      '</div><small>頭飾與背飾已放進背包，服裝可在「換造型」穿上。<br>戴上頭飾可加速至雪橇速度，加速不疊加。</small>'
  }
  const bundle="ny27pack"`)
  C('const has=id=>id===bundle?', 'const has=id=>ftSets.has(id)?ftSets.get(id).every(([k])=>grants.has(k)):id===bundle?')
  C('ids.filter(known)','ids.filter(id=>known(id)&&!ftSets.has(id))')
  C('const cats=[\n    ["ny27"', 'const cats=[\n    ["ftpack","🎁 套裝組合包",()=>ftPacks.map(k=>[k,name(k)])],\n    ["ny27"')
  C('c.unshift(CoutureGift.cats[0]);','c.unshift(...CoutureGift.cats.slice(0,2));')
  C('named,cats,nyCard,nyNames,ny:id=>id===bundle||nyNames.has(id),','named,cats,nyCard,nyNames,ftCard,ftPacks,sendable:k=>nyNames.has(k)||ftSets.has(k),ny:id=>id===bundle||nyNames.has(id)||ftSets.has(id),')
  C('g.kind==="x"&&g.k==="ny27pack"?','g.kind==="x"&&CoutureGift.ftPacks.includes(g.k)?CoutureGift.ftCard(g.k):g.kind==="x"&&g.k==="ny27pack"?')
  C('CoutureGift.nyNames.has(k)','CoutureGift.sendable(k)')
  C('CoutureGift.nyNames.has(g.k)','CoutureGift.sendable(g.k)')
  C('CoutureGift.nyNames.has(item)','CoutureGift.sendable(item)')
  C('<button class="chip" style="margin-top:8px" data-act="giftHunt" data-v="跨年禮包">','<button class="chip" style="margin-top:8px" data-act="giftHunt" data-v="套裝組合包">🎁 套裝組合包</button><button class="chip" style="margin-top:8px" data-act="giftHunt" data-v="跨年禮包">')
  // Separate top-level path, same recipient picker and exact authenticated delivery logic.
  const shortcut='<button type="button" class="good" data-act="ny27BatchOpen"'
  C(shortcut,'<button type="button" class="good" data-act="ftBatchOpen" style="grid-column:1/-1;display:flex;flex-direction:row;align-items:center;gap:10px;background:linear-gradient(110deg,#752540,#42172a);border-color:var(--gold);color:#fff3da"><img src="/fortune16/ftwealth.webp" width="52" height="56" alt="" style="object-fit:contain"><span style="flex:1"><b style="font-size:17px;display:block">套裝組合包</b><small>財源廣進、平安順遂、靜電怕怕</small></span><span aria-hidden="true" style="font-size:24px">›</span></button>'+shortcut)
  C('HANDLERS.ny27BatchOpen=()=>{',`HANDLERS.ny27BatchOpen=()=>openPackages(false)
  HANDLERS.ftBatchOpen=()=>openPackages(true)
  function openPackages(sets){`)
  C("if(sending)return toast('跨年禮物正在送出，請稍候。')","if(sending)return toast('禮物正在送出，請稍候。')")
  C("const choices=['ny27lamp','hb_ny27','ny27noir','ny27red'].map(id=>","const choices=(sets?CoutureGift.ftPacks:['ny27lamp','hb_ny27','ny27noir','ny27red']).map(id=>")
  C("openSheet('gift','跨年禮包・單件贈送',","openSheet('gift',sets?'套裝組合包':'跨年禮包・單件贈送',")
  C('<b>選一件跨年禮物</b><div class="ny27group" style="margin-top:7px">','<b>${sets?"選一套贈送":"選一件跨年禮物"}</b>${sets?\'<div class="ny27small">每包含頭飾、服裝與背飾。靜電怕怕含四款頭飾和長頸鹿。</div>\':""}<div class="ny27group" style="margin-top:7px;${sets?"grid-template-columns:1fr":""}">')
  C("'？每人一件，已擁有的人不會重複收到。'", "(sets?'？每人一包，已擁有的部件不會重複發放。':'？每人一件，已擁有的人不會重複收到。')")
  return {h,w}
}
module.exports.ids=ids
