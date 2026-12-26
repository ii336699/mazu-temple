'use strict';
// Extend the existing chair channel after Prism. Grants live beside the save,
// never in it. 36 independently bound items do not fit into a JS bit mask.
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
// Keep the per-socket attachment small even for a full wardrobe. 36 flags
// fit exactly in a JS Number. Never truncate them with 32-bit operators.
const coutureBits=new Map(Array.from(coutureSlots.keys(),(id,i)=>[id,2**i]));
const coutureKey=uid=>"couture:"+uid;
// The chair role has virtual ownership. Never persist the role in a player save
// or a per-account grant list. Absence or invalid configuration grants nothing.
function coutureChair(env,uid){
  const bound=env?.COUTURE_CHAIR_UID;
  return typeof bound==="string" && /^[a-f0-9]{24,40}$/.test(bound) && uid===bound;
}
// Optional second way to know the chair, OFF unless the Worker variable
// COUTURE_CHAIR_BY_KEY is exactly "1": a browser that passed checkKey (chair password or
// trusted device) on /me or /gifts holds a seat. The chair's page has no server save, so
// each of the chair's devices has a UID of its own and one bound UID covers a single
// browser. A wrong key, a removed device or starting the game as an ordinary character
// gives the seat up. Names, public IDs and client flags are never read.
const COUTURE_SEATS="coutureSeats",COUTURE_SEAT_MS=30*864e5;
const coutureByKey=env=>env?.COUTURE_CHAIR_BY_KEY==="1";
async function coutureSeated(storage,uid,env){
  if(!coutureByKey(env))return false;
  const seats=await storage.get(COUTURE_SEATS),at=seats&&Object.hasOwn(seats,uid)?seats[uid]:0;
  return typeof at==="number"&&at>0&&Date.now()-at<COUTURE_SEAT_MS;
}
async function coutureSeat(storage,uid,env,passed){
  if(passed===null||!coutureByKey(env)||!/^[a-f0-9]{24,40}$/.test(uid||""))return;
  const seats=await storage.get(COUTURE_SEATS)||{},at=Object.hasOwn(seats,uid)?seats[uid]:0,now=Date.now();
  if(passed?now-at<36e5:!at)return; // At most one write an hour for each device.
  if(passed)seats[uid]=now;else delete seats[uid];
  await storage.put(COUTURE_SEATS,Object.fromEntries(Object.entries(seats).sort((a,b)=>b[1]-a[1]).slice(0,24)));
}
// A server that cannot read its own password right now (unset) or a locked connection says
// nothing about who this is: leave the seat as it was.
const couturePassed=auth=>auth?.ok===true?true:auth?.unset||auth?.locked?null:false;
const coutureOwnsAll=async(storage,uid,env)=>coutureChair(env,uid)||await coutureSeated(storage,uid,env);
const coutureList=async(storage,uid,env)=>{
  if(await coutureOwnsAll(storage,uid,env))return Array.from(coutureSlots.keys());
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
async function coutureGive(lobby,uid,b,k,to,auth){
  if(auth?.ok!==true||!(coutureChair(lobby.env,uid)||coutureByKey(lobby.env)))return json({ok:false,bound:true,chair:false});
  if(b.kind!=="x"||k!==b.k||!coutureSlots.has(k)||b.n!==1||b.to!==to||b.online||
     to==="all"||to==="online"||(to!=="me"&&!/^[a-z0-9]{6,16}$/.test(to)))return json({ok:false,bound:true});
  const owner=to==="me"?uid:await lobby.ownerOfPid(to);
  if(!owner)return json({ok:false,nouser:true});
  await coutureSeat(lobby.ctx.storage,uid,lobby.env,true);
  if(await coutureOwnsAll(lobby.ctx.storage,owner,lobby.env))return json({ok:true,duplicate:true});
  const duplicate=await lobby.ctx.storage.transaction(async tx=>{
    const prior=await tx.get(coutureKey(owner));
    const list=Array.isArray(prior)?prior:[];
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
    if(!source.includes('function coutureChair(')||!source.includes('"couturec11"'))throw Error('Stale Couture worker. Rebuild from clean game sources.');
    return source;
  }
  function one(before,after,n=1){
    const parts=source.split(before);
    if(parts.length!==n+1)throw Error('Couture worker anchor count '+(parts.length-1)+' for '+before);
    source=parts.join(after);
  }
  const prefix=(a,s)=>one(a,s+a),suffix=(a,s)=>one(a,a+s);
  prefix('const PRISM_GIFTS = Object.freeze(',stamp+'\n'+runtime+'\n');
  // Leave 76, malformed style IDs and future unknown values under Prism's
  // existing filter. Only the twelve exact integers have their own gate.
  one('const prismStyle = l => Array.isArray(l) && (l[3]|0)>=76;', 'const prismStyle = l => Array.isArray(l) && (l[3]|0)>=76 && !coutureStyles.has(l[3]);');
  suffix('async function prismPresence(hall,a,p) {','\n  await couturePresence(hall,a,p);');
  prefix('if(url.pathname==="/prism-check"){',`
    if(url.pathname==="/couture-check"){
      const uid=req.headers.get("x-uid");
      return json({couture:/^[a-f0-9]{24,40}$/.test(uid||"")?await coutureList(this.ctx.storage,uid,this.env):[]});
    }
    `);
  // Sanitize before writes, reads and migration conflict responses.
  one('const prism=await prismMask(this.ctx.storage,uid);','const prism=await prismMask(this.ctx.storage,uid),couture=await coutureList(this.ctx.storage,uid,this.env);',2);
  one('prismSave(F?.full,prism);','prismSave(F?.full,prism);coutureSave(F?.full,couture);',2);
  suffix('prismSave(full,prism);','coutureSave(full,couture);');
  suffix('at: F ? F.at : 0, prism,',' couture,');
  one('prism:await prismMask(this.ctx.storage,uid)','prism:await prismMask(this.ctx.storage,uid), couture:await coutureList(this.ctx.storage,uid,this.env)',2);
  suffix('prism:await prismMask(this.ctx.storage,owner),',' couture:await coutureList(this.ctx.storage,owner,this.env),');
  // The seat follows the key check of the chair page's own /me and /gifts requests (a password
  // typed at the door is not remembered by the page, so later requests may carry none), and an
  // ordinary character's first /save gives it up. No-ops while COUTURE_CHAIR_BY_KEY is off.
  if(source.includes('if (pp && req.headers.get("x-key")) {')){
    one('if (pp && req.headers.get("x-key")) { const auth = await this.checkKey(req); if (auth.ok) {',
        'if (pp && req.headers.get("x-key")) { const auth = await this.checkKey(req); await coutureSeat(this.ctx.storage,uid,this.env,couturePassed(auth)); if (auth.ok) {');
    one('if (url.pathname === "/me" && req.method === "GET") {',
        'if (url.pathname === "/me" && req.method === "GET") { if (coutureByKey(this.env) && req.headers.get("x-key")) await coutureSeat(this.ctx.storage,uid,this.env,couturePassed(await this.checkKey(req)));');
    one('if (req.method === "GET") { const sid = crypto.randomUUID().slice(0, 12); P.sid = sid;',
        'if (req.method === "GET") { await coutureSeat(this.ctx.storage,uid,this.env,false); const sid = crypto.randomUUID().slice(0, 12); P.sid = sid;');
  }else if(source.includes('export class Lobby'))throw Error('Couture seat anchor missing in /gifts');
  const chair='if (url.pathname === "/gift" && req.method === "POST") {\n        const auth = await this.checkKey(req); if (!auth.ok) return json(auth);';
  const grant='if (prismId(k)||prismId(b.k))return prismGive(this,uid,b,k,to);';
  if(!source.includes(chair)||source.indexOf(grant)<source.indexOf(chair))throw Error('Couture requires the authenticated chair gift handler');
  prefix(grant,`if(coutureReserved(k)||coutureReserved(b.k))return coutureGive(this,uid,b,k,to,auth);
        if(kind==="pk"&&couturePacket(b.it))return json({ok:false,bound:true});
        `);
  prefix('if(prismId(b.k)||prismInPacket(b.it))', 'if(coutureReserved(b.k)||couturePacket(b.it))return json({ok:false,bound:true});\n        ');
  return source;
};
