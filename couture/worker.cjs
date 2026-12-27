'use strict';
// Extend the existing chair channel after Prism. Grants live beside the save,
// never in it. 37 independently bound items do not fit into a JS bit mask.
const items=require('./items.json');
if(items.length!==12 || items.some(({style,h,c,b},i)=>{
 const n=String(i).padStart(2,'0');
 return style!==77+i || h!=='coutureh'+n || c!=='couturec'+n || b!=='coutureb'+n;
}))throw Error('Check the couture style and accessory slots');
const stamp='/* couture:chair-only-v1 */';
const runtime=String.raw`
const COUTURE_ROWS=${JSON.stringify(items.map(({style,h,c,b})=>[style,h,c,b]))};
const coutureStyles=new Map(COUTURE_ROWS.map(([i,h,c])=>[i,c]));
const coutureSlots=new Map(COUTURE_ROWS.flatMap(([,h,c,b])=>[[h,0],[c,-1],[b,4]]));
// Standalone slot, after the existing 36 bits (never reindex old grants).
coutureSlots.set('fortunecrown',0);
// Keep the per-socket attachment small even for a full wardrobe. 37 flags
// fit exactly in a JS Number. Never truncate them with 32-bit operators.
const coutureBits=new Map(Array.from(coutureSlots.keys(),(id,i)=>[id,2**i]));
const coutureKey=uid=>"couture:"+uid;
// The chair has every piece, as with every other accessory, for as long as this browser is in
// the game as the chair. The mark is set at the door by the same checkKey as any chair gift and
// cleared when the browser comes in as an ordinary character. It is never written as gifts.
const coutureBoss=uid=>"coutureBoss:"+uid;
const coutureList=async(storage,uid)=>{
  if(await storage.get(coutureBoss(uid))===1)return Array.from(coutureSlots.keys());
  const list=await storage.get(coutureKey(uid));
  return Array.isArray(list)?list.filter(k=>coutureSlots.has(k)):[];
};
const coutureReserved=k=>coutureSlots.has(k) || typeof k==="string" && /^clo0*(?:7[7-9]|8[0-8])$/.test(k);
const couturePacket=it=>Array.isArray(it)&&it.slice(0,10).some(
  q=>Array.isArray(q)&&coutureReserved(String(q[1]||"").replace(/[^a-z0-9_]/g,"").slice(0,24))
);
function coutureSave(full,owned){
  if(!full||typeof full!=="object")return;
  delete full.couture;
  const l=full.me?.look,b=full.bag;
  if(Array.isArray(l)&&coutureStyles.has(l[3])&&!owned.includes(coutureStyles.get(l[3])))l[3]=3;
  if(!b||typeof b!=="object")return;
  delete b.couture;
  const acc=b.acc;
  if(!acc&&!owned.length&&!b.items)return;
  const a=acc&&typeof acc==="object"&&!Array.isArray(acc)?acc:(owned.length?b.acc={}:null);
  if(a && (!a.owned||typeof a.owned!=="object"||Array.isArray(a.owned)))a.owned={};
  for(const [id,slot] of coutureSlots){
    if(b.items&&typeof b.items==="object")delete b.items[id];
    if(!a)continue;
    if(slot!==-1&&owned.includes(id))a.owned[id]=1;
    else delete a.owned[id];
  }
  if(a)for(const key of ["head","back","hand","mouth","pet","charm","wrist"]){
    const id=a[key],slot=key==="head"?0:key==="back"?4:-2;
    if((Array.isArray(id)&&coutureSlots.has(String(id)))||
       (coutureSlots.has(id)&&(coutureSlots.get(id)!==slot||!owned.includes(id))))a[key]=0;
  }
}
async function couturePresence(hall,a,p){
  const style=Array.isArray(p.l)&&coutureStyles.get(p.l[3]);
  const eq=Array.isArray(p.eq)?p.eq:null;
  // Never use the appearance packet, player ID or a client role as proof.
  // Attachment data is populated by Hall on socket creation.
  const owns=id=>Math.floor((a.coutureBits||0)/coutureBits.get(id))%2===1;
  let missing=style&&!owns(style);
  if(eq)for(let i=0;i<eq.length;i++){
    const key=eq[i];
    if(!coutureSlots.has(key))continue;
    if(coutureSlots.get(key)!==i)eq[i]=0;
    else if(!owns(key))missing=true;
  }
  const uid=a.silkUid||a.prismUid;
  if(missing && uid && Date.now()-(a.coutureAt||0)>3000){
    a.coutureAt=Date.now();
    try{
      const lobby=hall.env.LOBBY.get(hall.env.LOBBY.idFromName("lobby"));
      const res=await lobby.fetch("https://lobby/couture-check",{headers:{"x-uid":uid}});
      if(res.ok){
        const list=(await res.json()).couture;
        if(Array.isArray(list)){
          const ids=new Set(list);
          a.coutureBits=0;
          for(const id of ids)if(coutureBits.has(id))a.coutureBits+=coutureBits.get(id);
        }
      }
    }catch{} // Unverified requests are stripped. Retry on the next presence window.
  }
  if(style&&!owns(style))p.l[3]=3;
  if(eq)for(let i=0;i<eq.length;i++)if(coutureSlots.has(eq[i])&&!owns(eq[i]))eq[i]=0;
}
// The chair's page asks once, when the chair password or a trusted device is accepted at the
// door. It can only ask for itself, and no letters pile up in the gift box.
const coutureOwnAsk=b=>b?.own===1&&b.kind==="x"&&b.k==="couture"&&b.to==="me";
async function coutureOwn(lobby,uid){
  if(await lobby.ctx.storage.get(coutureBoss(uid))!==1)await lobby.ctx.storage.put(coutureBoss(uid),1);
  return json({ok:true,couture:await coutureList(lobby.ctx.storage,uid)});
}
async function coutureLeave(storage,uid){
  if(await storage.get(coutureBoss(uid))!==undefined)await storage.delete(coutureBoss(uid));
}
async function coutureGive(lobby,uid,b,k,to){
  if(b.kind!=="x"||k!==b.k||!coutureSlots.has(k)||b.n!==1||b.to!==to||b.online||
     to==="all"||to==="online"||(to!=="me"&&!/^[a-z0-9]{6,16}$/.test(to)))return json({ok:false,bound:true});
  const owner=to==="me"?uid:await lobby.ownerOfPid(to);
  if(!owner)return json({ok:false,nouser:true});
  const duplicate=await lobby.ctx.storage.transaction(async tx=>{
    const list=await coutureList(tx,owner);
    if(list.includes(k))return true;
    const gifts=await tx.get("G:"+owner)||[];
    gifts.push({g:crypto.randomUUID(),kind:"x",k,n:1,from:"主委",at:Date.now()});
    await tx.put(coutureKey(owner),[...list,k]);
    await tx.put("G:"+owner,gifts.slice(-80));
    return false;
  });
  if(to!=="me")await lobby.hallsAll("/giftping",{to});
  return json({ok:true,duplicate});
}
`;
module.exports=function patch(source){
  if(source.includes(stamp)){
    if(!source.includes('"couturec11"'))throw Error('Stale Couture worker. Rebuild from clean game sources.');
    return source;
  }
  function one(before,after,n=1){
    const parts=source.split(before);
    if(parts.length!==n+1)throw Error('Couture worker anchor count '+(parts.length-1)+' for '+before);
    source=parts.join(after);
  }
  const prefix=(a,s)=>one(a,s+a),suffix=(a,s)=>one(a,a+s);
  prefix('const PRISM_GIFTS = Object.freeze(',stamp+'\n'+runtime+'\n');
  // Block raffle prizes as well as player transfers. Chair delivery is a single /gift.
  suffix('if (!ICHI_T.includes(t) || ', 'k==="fortunecrown" || ');
  // Leave 76, malformed style IDs and future unknown values under Prism's
  // existing filter. Only the twelve exact integers have their own gate.
  one('const prismStyle = l => Array.isArray(l) && (l[3]|0)>=76;', 'const prismStyle = l => Array.isArray(l) && (l[3]|0)>=76 && !coutureStyles.has(l[3]);');
  suffix('async function prismPresence(hall,a,p) {','\n  await couturePresence(hall,a,p);');
  prefix('if(url.pathname==="/prism-check"){',`
    if(url.pathname==="/couture-check"){
      const uid=req.headers.get("x-uid");
      return json({couture:/^[a-f0-9]{24,40}$/.test(uid||"")?await coutureList(this.ctx.storage,uid):[]});
    }
    `);
  // Only an ordinary character's page starts with GET /save. The chair's page never does.
  one('if (req.method === "GET") { const sid = crypto.randomUUID().slice(0, 12); P.sid = sid;',
      'if (req.method === "GET") { await coutureLeave(this.ctx.storage,uid); const sid = crypto.randomUUID().slice(0, 12); P.sid = sid;');
  // Sanitize before writes, reads and migration conflict responses.
  one('const prism=await prismMask(this.ctx.storage,uid);','const prism=await prismMask(this.ctx.storage,uid),couture=await coutureList(this.ctx.storage,uid);',2);
  one('prismSave(F?.full,prism);','prismSave(F?.full,prism);coutureSave(F?.full,couture);',2);
  suffix('prismSave(full,prism);','coutureSave(full,couture);');
  suffix('at: F ? F.at : 0, prism,',' couture,');
  one('prism:await prismMask(this.ctx.storage,uid)','prism:await prismMask(this.ctx.storage,uid), couture:await coutureList(this.ctx.storage,uid)',2);
  suffix('prism:await prismMask(this.ctx.storage,owner),',' couture:await coutureList(this.ctx.storage,owner),');
  const chair='if (url.pathname === "/gift" && req.method === "POST") {\n        const auth = await this.checkKey(req); if (!auth.ok) return json(auth);';
  const grant='if (prismId(k)||prismId(b.k))return prismGive(this,uid,b,k,to);';
  if(!source.includes(chair)||source.indexOf(grant)<source.indexOf(chair))throw Error('Couture requires the authenticated chair gift handler');
  prefix(grant,`if(coutureOwnAsk(b))return coutureOwn(this,uid);
        if(k==="couture")return json({ok:false,bound:true});
        if(coutureReserved(k)||coutureReserved(b.k))return coutureGive(this,uid,b,k,to);
        if(kind==="pk"&&couturePacket(b.it))return json({ok:false,bound:true});
        `);
  prefix('if(prismId(b.k)||prismInPacket(b.it))', 'if(coutureReserved(b.k)||couturePacket(b.it))return json({ok:false,bound:true});\n        ');
  return source;
};
