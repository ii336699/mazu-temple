'use strict'
// Keep the hair grants independent of the couture socket flags. Bits 22/23
// stay unused. Use arithmetic so slots 32–35 never alias slots 0–3.
module.exports=function worker(w,names){
  const count=names.length, empty=names.map((n,i)=>n?0:64+i).filter(Boolean)
  if(count>53||!empty.includes(86)||!empty.includes(87))throw Error("Invalid hair grant width")
  function sub(a,b){
    if(w.split(a).length!==2)throw Error('Hair worker anchor: '+a.slice(0,90))
    w=w.replace(a,()=>b)
  }
  const gate='if (url.pathname === "/gift" && req.method === "POST") {\n        const auth = await this.checkKey(req); if (!auth.ok) return json(auth);'
  if(!w.includes(gate)||w.indexOf('if(coutureOwnAsk(b))')<w.indexOf(gate))throw Error('Require chair check')
  sub('const coutureKey=uid=>',`/* hair-extra:server-1 */
const retiredHair=v=>v===49||v===56||${JSON.stringify(empty)}.includes(v);
const hairKeys=Array.from({length:${count}},(_,i)=>retiredHair(64+i)?null:"hst"+(39+i));
const hairIndex=new Map(hairKeys.map((k,i)=>[k,i]).filter(([k])=>k!==null));
for(const key of hairIndex.keys())coutureSlots.set(key,-1);
const hairHigh=v=>Number.isInteger(v)&&v>=64&&v<64+hairKeys.length&&!retiredHair(v);
const blockedHairKey=k=>typeof k==="string"&&k.startsWith("hst")&&
  (!/^hst(?:0|[1-9][0-9]*)$/.test(k)||retiredHair(25+Number(k.slice(3)))||Number(k.slice(3))>=39+hairKeys.length);
function hairSave(full,owned){
  if(!full?.bag||!full?.me)return;
  const l=full.me.look, b=full.bag;
  if(Array.isArray(l)){
    if(l.length>19)l.length=19;
    if(!Number.isInteger(l[1])||l[1]<0||retiredHair(l[1])||(l[1]>=64&&(!hairHigh(l[1])||!owned.includes(hairKeys[l[1]-64]))))l[1]=1;
  }
  const ids=owned.filter(k=>hairIndex.has(k));
  if(!ids.length&&!b.lf?.own)return;
  if(!b.lf||typeof b.lf!=="object"||Array.isArray(b.lf))b.lf={};
  if(!b.lf.own||typeof b.lf.own!=="object"||Array.isArray(b.lf.own))b.lf.own={};
  const o=b.lf.own;
  if('h' in o)o.h&=~(1<<24);
  if('h1' in o)o.h1&=509;
  delete o.h2;
  for(const k of ids){
    const i=39+hairIndex.get(k),key='h'+Math.floor(i/30);
    o[key]=(o[key]|0)|(1<<(i%30));
  }
}
function hairLegacy(full,prev){
  if(!full?.bag||!full?.me||!prev)return;
  const old=prev.me?.look?.[1];
  if(full.me.look?.[1]===1&&hairHigh(old))full.me.look[1]=old;
  for(const [id,q] of Object.entries(prev.bag?.pfit?.r||{})){
    if(!hairHigh(+id))continue;
    const b=full.bag;
    if(!b.pfit||typeof b.pfit!=="object")b.pfit={};
    if(!b.pfit.r||typeof b.pfit.r!=="object")b.pfit.r={};
    b.pfit.r[id]=q;
  }
}
function hairView(full,modern){
  if(!modern&&hairHigh(full?.me?.look?.[1])){
    const look=full.me.look.slice();look[1]=1;
    return {...full,me:{...full.me,look}};
  }
  return full;
}
const coutureKey=uid=>`)
  sub('delete full.couture;', 'delete full.couture; hairSave(full,owned);')
  sub('full: F ? F.full : null, at: F ? F.at : 0, prism, couture,','full: hairView(F?.full||null,url.searchParams.get("hair")==="256"), at: F ? F.at : 0, prism, couture,')
  sub('coutureSave(F?.full,couture);\n      try { /* (11/30','coutureSave(F?.full,couture);\n      if(b.hair256!==1)hairLegacy(full,F?.full);\n      try { /* (11/30')
  sub('used: "server", full: F.full,','used: "server", full: hairView(F.full,b.hair256===1),')
  // The normal authenticated coutureGive handles one recipient. For an
  // online send, record the same grants before sending notifications.
  sub('if (kind !== "pk") return { kind, k, n, it: null };',
      'if(kind==="x"&&k.startsWith("hst")&&(k!==b.k||blockedHairKey(k)))return null; if (kind !== "pk") return { kind, k, n, it: null };')
  sub('if(coutureOwnAsk(b))',String.raw`if(kind==="x"&&k.startsWith("hst")){
          if(hairIndex.has(k)){
            if(b.n!==1||b.to!==to)return json({ok:false,bound:true});
            if(to==="all"){await this.giftAll({kind:"x",k,n:1,from:"主委"},!!b.online);return json({ok:true});}
          }
        }
        if(coutureOwnAsk(b))`)
  sub('if (!ICHI_T.includes(t) || ny27GiftKey(k)','if (!ICHI_T.includes(t) || blockedHairKey(k) || hairIndex.has(k) || ny27GiftKey(k)')
  sub('if (NY27_KEYS.includes(g.k)) { if(g.kind','if (NY27_KEYS.includes(g.k)||hairIndex.has(g.k)) { if(g.kind')
  sub('const missing=ids.filter(id=>NY27_KEYS.includes(id)&&!list.includes(id));',
    'const missing=ids.filter(id=>(NY27_KEYS.includes(id)||hairIndex.has(id))&&!list.includes(id));')
  sub('async giftAll(g, online, id) {',`async giftAll(g, online, id) {
    if(g.kind==="x"&&blockedHairKey(g.k))return;
    if(online&&g.kind==="x"&&hairIndex.has(g.k))return ny27Many(this,await this.danOnline(),g.k,g.msg);`)
  sub('gifts: G.concat(GA,nyNotices)', 'gifts: G.concat(GA,nyNotices).filter(g=>g?.kind!=="x"||!blockedHairKey(g.k))')
  sub('return json({ ok: true, cozy:',`const activeHair=GA.filter(g=>g.kind==="x"&&hairIndex.has(g.k)&&g.n===1);
        if(activeHair.length)await this.ctx.storage.transaction(tx=>ny27Grant(tx,uid,activeHair,false));
        return json({ ok: true, cozy:`)
  sub('let missing=style&&!owns(style);',`const l=Array.isArray(p.l)?p.l:null;
  if(l&&l.length>20)l.length=20;
  const id=l&&l[1]===1&&l.length===20?l[19]:l?.[1];
  const hairAllowed=()=>hairHigh(id)&&Math.floor((a.hairBits||0)/2**(id-64))%2===1;
  let missing=(style&&!owns(style))||(hairHigh(id)&&!hairAllowed());`)
  sub('a.coutureBits=0;',`a.coutureBits=0;a.hairBits=0;
          for(const k of ids)if(hairIndex.has(k))a.hairBits+=2**hairIndex.get(k);`)
  sub('if(style&&!owns(style))p.l[3]=3;',`if(style&&!owns(style))p.l[3]=3;
  if(l&&l.length>1){
    if(hairAllowed()){l[1]=1;l[19]=id;}
    else{
      if(!Number.isInteger(l[1])||l[1]<0||l[1]>=64||retiredHair(l[1]))l[1]=1;
      if(l.length>19)l.length=19;
    }
  }`)
  return w
}
