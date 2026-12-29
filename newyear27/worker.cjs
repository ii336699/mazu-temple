'use strict'
// Use the existing chair check, account gifts, and per-socket ownership bits.
// ny27pack is only a delivery instruction. Persist only the four real pieces.
module.exports = function(w) {
  function one(a,b){
    const p=w.split(a)
    if(p.length!==2)throw Error('NY27 server anchor '+(p.length-1)+' '+a.slice(0,60))
    w=p.join(b)
  }
  one("coutureSlots.set('fortunecrown',0);",`coutureSlots.set('fortunecrown',0);
/* ny27:server-v1 */
const NY27_KEYS=['hb_ny27','ny27noir','ny27red','ny27lamp'];
const ny27GiftKey=k=>k==="ny27pack"||NY27_KEYS.includes(k)||/^(?:clo0*(?:89|90)|furn0*506)$/.test(k);
coutureStyles.set(89,'ny27noir').set(90,'ny27red');
coutureSlots.set('hb_ny27',0).set('ny27noir',-1).set('ny27red',-1).set('ny27lamp',-1);
if(coutureSlots.size>52)throw Error("Too many collection flags");`)
  one('const coutureReserved=k=>coutureSlots.has(k)', 'const coutureReserved=k=>ny27GiftKey(k)||coutureSlots.has(k)')
  one('kind === "x" ? String(b.k || "").replace(/[^a-z0-9]/g, "").slice(0, 12)', 'kind === "x" ? b.k==="hb_ny27"?"hb_ny27":String(b.k || "").replace(/[^a-z0-9]/g, "").slice(0, 12)')
  one('if (!c || (c.kind === "x" && giftSolo(c.k)))', 'if (!c || ny27GiftKey(g.k) || ny27GiftKey(c.k) || (c.kind==="pk"&&couturePacket(c.it)) || (c.kind === "x" && giftSolo(c.k)))')
  one('if (!ICHI_T.includes(t) || k==="fortunecrown"', 'if (!ICHI_T.includes(t) || ny27GiftKey(k) || k==="fortunecrown"')
  one('delete b.couture;',`delete b.couture;
  const room=b.room;
  if(room&&typeof room==="object"){
    const granted=owned.includes("ny27lamp");
    if(room.inv&&typeof room.inv==="object"){
      if(granted)room.inv[506]=1;else delete room.inv[506];
    }
    for(const name of ["it","prev"]){
      let available=granted;
      if(Array.isArray(room[name]))room[name]=room[name].filter(row=>{
        if(Number(row?.[0])!==506)return true;
        if(!available||!Array.isArray(row))return false;
        row[0]=506;available=false;return true;
      });
    }
  }`)
  one('if(coutureReserved(k)||coutureReserved(b.k))return coutureGive(this,uid,b,k,to);',`if(k==="ny27pack"&&b.k===k)return ny27Give(this,uid,b,to);
        if(coutureReserved(k)||coutureReserved(b.k))return coutureGive(this,uid,b,k,to);`)
  one('async function coutureGive(lobby,uid,b,k,to){',`
async function ny27RecordHat(tx,owner){
  const profile=await tx.get("P:"+owner);
  if(!profile)return;
  const ga=profile.ga||{a:{},c:[]};
  profile.ga={...ga,a:{...ga.a,hb_ny27:Date.now()}};
  await tx.put("P:"+owner,profile);
}
async function ny27Give(lobby,uid,b,to){
  if(b.kind!=="x"||b.to!==to||b.n!==1||b.online||to==="all"||to==="online"||
    (to!=="me"&&!/^[a-z0-9]{6,16}$/.test(to)))return json({ok:false,bound:true});
  const owner=to==="me"?uid:await lobby.ownerOfPid(to);
  if(!owner)return json({ok:false,nouser:true});
  const added=await lobby.ctx.storage.transaction(async tx=>{
    const list=await coutureList(tx,owner),missing=NY27_KEYS.filter(id=>!list.includes(id));
    if(!missing.length)return 0;
    const gifts=await tx.get("G:"+owner)||[];
    gifts.push({g:crypto.randomUUID(),kind:"x",k:"ny27pack",n:1,from:"主委",at:Date.now()});
    if(missing.includes("hb_ny27"))await ny27RecordHat(tx,owner);
    await tx.put(coutureKey(owner),[...list,...missing]);
    await tx.put("G:"+owner,gifts.slice(-80));
    return missing.length;
  });
  if(added&&to!=="me")await lobby.hallsAll("/giftping",{to});
  return json({ok:true,added,duplicate:added===0});
}
async function coutureGive(lobby,uid,b,k,to){`)
  one('await tx.put(coutureKey(owner),[...list,k]);','if(k==="hb_ny27")await ny27RecordHat(tx,owner);\n    await tx.put(coutureKey(owner),[...list,k]);')
  if(w.indexOf('if(k==="ny27pack"&&b.k===k)')<w.indexOf('if (url.pathname === "/gift" && req.method === "POST") {\n        const auth = await this.checkKey(req);')||!w.includes('if (url.pathname === "/gift" && req.method === "POST") {\n        const auth = await this.checkKey(req); if (!auth.ok) return json(auth);'))throw Error('Chair gift check missing')
  return w
}
