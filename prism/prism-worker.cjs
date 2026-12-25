'use strict';
// Build step for the three bound items. All state that grants ownership is in
// the Lobby Durable Object, independent of save restores, codes and inventory.
const stamp = '/* prism:chair-only-v1 */';
const server = String.raw`
const PRISM_GIFTS = Object.freeze({prismhat:1, prismgown:2, prismpibo:4});
const prismId = v => typeof v==="string" && Object.hasOwn(PRISM_GIFTS,v);
// Match the game's fish / insect / dig packet encoding without reserving
// unrelated item names that happen to start with the same letters.
const prismInPacket = rows => Array.isArray(rows) && rows.slice(0,20).some(row=>
  Array.isArray(row) && prismId(String(row[1]||"").replace(/[^a-z0-9_]/g,"").slice(0,24))
);
const prismKey = uid => "prism:"+uid;
const prismMask = async (storage,uid) => (await storage.get(prismKey(uid))) & 7;
const prismStyle = l => Array.isArray(l) && (l[3]|0)>=76;
const prismSlot = (v,i,mask) => {
  if(typeof v!=="string" || !Object.hasOwn(PRISM_GIFTS,v))return v;
  return ((i===0 && v==="prismhat" && (mask&1)) || (i===4 && v==="prismpibo" && (mask&4)))?v:0;
};
function prismSave(full,mask) {
  if(!full || typeof full!=="object")return;
  delete full.prism;
  const b=full.bag, l=full.me?.look;
  if(prismStyle(l) && (l[3]!==76 || !(mask&2)))l[3]=3;
  if(!b || typeof b!=="object")return;
  delete b.prism;
  const acc=b.acc;
  if(!acc && !(mask&5))return;
  const a=acc && typeof acc==="object" && !Array.isArray(acc)?acc:(b.acc={});
  const owned=a.owned && typeof a.owned==="object" && !Array.isArray(a.owned)?a.owned:(a.owned={});
  for(const id of Object.keys(PRISM_GIFTS)){
    if(id!=="prismgown" && (mask&PRISM_GIFTS[id]))owned[id]=1;
    else delete owned[id];
  }
  for(const slot of ["head","hand","mouth","pet","back","wrist","charm"]){
    if(a[slot]!==undefined)a[slot]=prismSlot(a[slot],slot==="head"?0:slot==="back"?4:-1,mask);
  }
}
async function prismPresence(hall,a,p) {
  const eq=Array.isArray(p.eq)?p.eq:null;
  let wanted=prismStyle(p.l)?2:0;
  if(eq)for(let i=0;i<eq.length;i++){
    const id=eq[i];
    if(typeof id!=="string")eq[i]=0;
    else if(Object.hasOwn(PRISM_GIFTS,id)){
      if(!prismSlot(id,i,7))eq[i]=0;
      else wanted|=PRISM_GIFTS[id];
    }
  }
  if(!wanted)return;
  const uid=a.silkUid||a.prismUid;
  // A socket can only use its own server-bound cookie. Positive grants are
  // permanent. Retry a missing bit after 3 s to pick up newly delivered gifts.
  if((a.prismMask&wanted)!==wanted && uid && Date.now()-(a.prismAt||0)>3000){
    a.prismAt=Date.now();
    try{
      const lobby=hall.env.LOBBY.get(hall.env.LOBBY.idFromName("lobby"));
      const r=await lobby.fetch("https://lobby/prism-check",{headers:{"x-uid":uid}});
      if(r.ok)a.prismMask=(await r.json()).mask&7;
    }catch{}
  }
  if(prismStyle(p.l) && (p.l[3]!==76 || !(a.prismMask&2)))p.l[3]=3;
  if(eq)for(let i=0;i<eq.length;i++)eq[i]=prismSlot(eq[i],i,a.prismMask);
}
async function prismGive(lobby,uid,b,k,to) {
  if(b.kind!=="x" || b.k!==k || !Object.hasOwn(PRISM_GIFTS,k) || b.n!==1 ||
     to!==b.to || b.online || to==="all" || to==="online" || (to!=="me" && !/^[a-z0-9]{6,16}$/.test(to)))
    return json({ok:false,bound:true});
  const owner=to==="me"?uid:await lobby.ownerOfPid(to);
  if(!owner)return json({ok:false,nouser:true});
  const bit=PRISM_GIFTS[k];
  const duplicate=await lobby.ctx.storage.transaction(async tx=>{
    const mask=await prismMask(tx,owner);
    if(mask&bit)return true;
    const gifts=await tx.get("G:"+owner)||[];
    gifts.push({g:crypto.randomUUID(),kind:"x",k,n:1,from:"主委",at:Date.now()});
    await tx.put(prismKey(owner),mask|bit);
    await tx.put("G:"+owner,gifts.slice(-80));
    return false;
  });
  if(to!=="me")await lobby.hallsAll("/giftping",{to});
  return json({ok:true,duplicate});
}
`;
module.exports=function patchWorker(source) {
  if(source.includes(stamp))return source;
  function one(anchor,replacement) {
    const at=source.indexOf(anchor);
    if(at===-1 || at!==source.lastIndexOf(anchor))throw Error('Prism server anchor mismatch '+anchor);
    source=source.slice(0,at)+replacement+source.slice(at+anchor.length);
  }
  const before=(a,b)=>one(a,b+a), after=(a,b)=>one(a,a+b);
  before("export class Hall extends DurableObject",stamp+'\n'+server+'\n');
  // Raw worker tests can run independently. Production already has Silk's
  // authenticated account attachment when this final build step executes.
  if(!source.includes("silkUid:silkUser(req)")){
    const bind=String.raw`server.serializeAttachment({...server.deserializeAttachment(),prismUid:(String(req.headers.get("cookie")||"").match(/(?:^|;\s*)mzu=([a-f0-9]{24,40})(?:;|$)/)||[])[1]||""});`;
    after('server.serializeAttachment({ race: 1, id });',' '+bind);
    after('server.serializeAttachment({ id, h, p: null, u: 1, at: Date.now() });',' '+bind);
  }
  before('const u = p.u === 0 ? 0 : 1; const was = a.u;', 'await prismPresence(this,a,p); ');
  before('if (m.t === "rj") { if (R.rs[a.id])', 'if (m.t === "rj")await prismPresence(this,a,m);\n    ');
  one('m.eq.slice(0, 4).map','m.eq.slice(0, 5).map');
  before('try { await this.schedSeed(); } catch {}',`
    if(url.pathname==="/prism-check"){
      const uid=req.headers.get("x-uid");
      return json({mask:/^[a-f0-9]{24,40}$/.test(uid||"")?await prismMask(this.ctx.storage,uid):0});
    }
    `);
  const getSave='const F = await this.ctx.storage.get("F:" + uid); return json({ ok: true, sid,';
  one(getSave,'const F = await this.ctx.storage.get("F:" + uid); const prism=await prismMask(this.ctx.storage,uid); prismSave(F?.full,prism); return json({ ok: true, sid,');
  after('full: F ? F.full : null, at: F ? F.at : 0,',' prism,');
  before('const F = await this.ctx.storage.get("F:" + uid);\n      try { /* (11/30',`const prism=await prismMask(this.ctx.storage,uid);
      prismSave(full,prism);
      `);
  before('try { /* (11/30 玩家「扭蛋幣', 'prismSave(F?.full,prism);\n      ');
  // Only this authenticated branch can call prismGive. Keep the grant and
  // gift notice atomic. Reject alternate kinds and non-canonical item keys.
  const chair='if (url.pathname === "/gift" && req.method === "POST") {\n        const auth = await this.checkKey(req); if (!auth.ok) return json(auth);';
  if(!source.includes(chair))throw Error("Missing authenticated gift handler");
  const gift='if (!to || ((kind === "item" || kind === "acc" || kind === "x") && !k))';
  if(source.indexOf(gift)<source.indexOf(chair))throw Error('Prism gift authentication order');
  before(gift,'if (prismId(k)||prismId(b.k))return prismGive(this,uid,b,k,to);\n        if(kind==="pk" && prismInPacket(b.it))return json({ok:false,bound:true});\n        ');
  after('return json({ ok: true, switchTo: owner,',' prism:await prismMask(this.ctx.storage,owner),');
  before('p: P ? { code: P.code, snap: P.snap, at: P.at', 'prism:await prismMask(this.ctx.storage,uid), ');
  after('gifts: G.concat(GA), dan',', prism:await prismMask(this.ctx.storage,uid)');
  before('this.pgLast = this.pgLast || new Map();',`if(prismId(b.k)||prismInPacket(b.it))return json({ok:false,bound:true});
        `);
  return source;
};
