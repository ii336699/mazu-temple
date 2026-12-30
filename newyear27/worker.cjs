'use strict'
// Use the existing chair check, account gifts, and per-socket ownership bits.
// New gifts name one piece. Honor old pack notices and already-saved alarms.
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
  one('if(coutureReserved(k)||coutureReserved(b.k))return coutureGive(this,uid,b,k,to);',`if(ny27GiftKey(k)||ny27GiftKey(b.k))return ny27Give(this,uid,b,k,to);
        if(coutureReserved(k)||coutureReserved(b.k))return coutureGive(this,uid,b,k,to);`)
  one('async function coutureGive(lobby,uid,b,k,to){',`
async function ny27RecordHat(tx,owner){
  const profile=await tx.get("P:"+owner);
  if(!profile)return;
  const ga=profile.ga||{a:{},c:[]};
  profile.ga={...ga,a:{...ga.a,hb_ny27:Date.now()}};
  await tx.put("P:"+owner,profile);
}
const ny27Global=k=>k==="ny27pack"?"ny27:all":"ny27:all:"+k;
function ny27Notice(k,msg=""){
  return {g:crypto.randomUUID(),kind:"x",k,n:1,from:"主委",at:Date.now(),...(msg?{msg}:{})};
}
// Claim overlapping offers in one transaction. A legacy pack fills only
// missing pieces, so a player never receives two notices for the same item.
async function ny27Grant(tx,owner,notices,queue=true){
  const list=await coutureList(tx,owner),received=[];
  for(const notice of notices){
    const ids=notice.k==="ny27pack"?NY27_KEYS:[notice.k];
    const missing=ids.filter(id=>NY27_KEYS.includes(id)&&!list.includes(id));
    if(!missing.length)continue;
    if(missing.includes("hb_ny27"))await ny27RecordHat(tx,owner);
    list.push(...missing);
    received.push(notice);
  }
  if(!received.length)return received;
  await tx.put(coutureKey(owner),list);
  if(queue){
    const gifts=await tx.get("G:"+owner)||[];
    await tx.put("G:"+owner,[...gifts,...received].slice(-80));
  }
  return received;
}
// Per-item 14-day windows, independent of the 30-entry generic feed.
// The first key is the original pack grant. Reissuing one item cannot
// replace another item, extend its deadline, or revive the old pack.
async function ny27Claim(lobby,uid){
  const storage=lobby.ctx.storage,keys=["ny27pack",...NY27_KEYS];
  const offers=await Promise.all(keys.map(k=>storage.get(ny27Global(k))));
  const now=Date.now(),active=offers.filter((g,i)=>g?.kind==="x"&&g.k===keys[i]&&g.n===1&&now-g.at<14*86400000);
  if(!active.length)return [];
  return storage.transaction(tx=>ny27Grant(tx,uid,active,false));
}
async function ny27Many(lobby,owners,k,msg,pids){
  const unique=[...new Set(owners)],storage=lobby.ctx.storage;
  let sent=0;
  for(let i=0;i<unique.length;i+=12){
    const group=unique.slice(i,i+12);
    sent+=await storage.transaction(async tx=>{
      let changed=0;
      for(const owner of group)if((await ny27Grant(tx,owner,[ny27Notice(k,msg)])).length)changed++;
      return changed;
    });
  }
  if(sent)await lobby.hallsAll("/giftping",pids?{ny27To:pids}:{all:1});
  return {ok:true,sent,recipients:unique.length};
}
async function ny27Broadcast(lobby,k,online,msg){
  if(online)return ny27Many(lobby,await lobby.danOnline(),k,msg);
  const notice=ny27Notice(k,msg);
  await lobby.ctx.storage.put(ny27Global(k),notice);
  await lobby.hallsAll("/giftping",{all:1});
  return {ok:true,all:true};
}
async function ny27Give(lobby,uid,b,k,to){
  const invalid={ok:false,bound:true};
  if(!NY27_KEYS.includes(k)||k!==b.k||b.kind!=="x"||b.to!==to||b.n!==1||
    (b.online!==undefined&&typeof b.online!=="boolean")||
    (b.pids!==undefined&&to!=="selected"))return json(invalid);
  if(to==="all"||to==="online")return json(await ny27Broadcast(lobby,k,to==="online"||b.online===true));
  if(b.online)return json(invalid);
  const valid=id=>typeof id==="string"&&/^[a-z0-9]{6,16}$/.test(id)&&id!=="online"&&id!=="selected";
  if(to==="selected"){
    if(!Array.isArray(b.pids)||!b.pids.length||!b.pids.every(valid))return json(invalid);
    const pids=[...new Set(b.pids)],owners=[];
    // Resolve all selected IDs before sending. No partial mail on a typo.
    for(const pid of pids){
      const owner=await lobby.ownerOfPid(pid);
      if(!owner)return json({ok:false,nouser:true,missing:pid});
      owners.push(owner);
    }
    return json(await ny27Many(lobby,owners,k,"",pids));
  }
  if(to!=="me"&&!valid(to))return json(invalid);
  const owner=to==="me"?uid:await lobby.ownerOfPid(to);
  if(!owner)return json({ok:false,nouser:true});
  const added=(await lobby.ctx.storage.transaction(tx=>ny27Grant(tx,owner,[ny27Notice(k)]))).length;
  if(added&&to!=="me")await lobby.hallsAll("/giftping",{to});
  return json({ok:true,added,duplicate:added===0});
}
async function coutureGive(lobby,uid,b,k,to){`)
  // A broadcast pings each hall once. A named list pings only its members.
  one('if (b.all) { const m = JSON.stringify(b.gift ?',`if(Array.isArray(b.ny27To)){
        const ids=new Set(b.ny27To);
        for(const w of this.ctx.getWebSockets()){
          try{const a=w.deserializeAttachment();if(!a?.gone&&!a?.race&&ids.has(a?.id))w.send(JSON.stringify({t:"gift"}));}catch{}
        }
        return new Response("ok");
      }
      if (b.all) { const m = JSON.stringify(b.gift ?`)
  one('if (url.pathname === "/gifts") { let G =','if (url.pathname === "/gifts") { const nyNotices=await ny27Claim(this,uid); let G =')
  one('gifts: G.concat(GA), dan,','gifts: G.concat(GA,nyNotices), dan,')
  one('if (dan) { const n = Math.floor(Number(g.n)','if (NY27_KEYS.includes(g.k)) { if(g.kind!=="x"||g.n!==1)return null; o.g={kind:"x",k:g.k,n:1}; } else if (dan) { const n = Math.floor(Number(g.n)')
  one('if (g.kind === "dan") { const rid = (id +', 'if(g.kind==="x"&&(NY27_KEYS.includes(g.k)||g.k==="ny27pack")&&g.n===1){ await ny27Broadcast(this,g.k,!!e.on,e.txt);return; }\n    if (g.kind === "dan") { const rid = (id +')
  if(w.indexOf('if(ny27GiftKey(k)||ny27GiftKey(b.k))return ny27Give')<w.indexOf('if (url.pathname === "/gift" && req.method === "POST") {\n        const auth = await this.checkKey(req);')||!w.includes('if (url.pathname === "/gift" && req.method === "POST") {\n        const auth = await this.checkKey(req); if (!auth.ok) return json(auth);'))throw Error('Chair gift check missing')
  return w
}
