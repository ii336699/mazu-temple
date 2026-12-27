// Apply the wardrobe to the current checkout. Fail closed on drift.
const fs=require('node:fs'),path=require('node:path')
if(process.env.CF_WORKERS_BRANCH && process.env.CF_WORKERS_BRANCH!=="main")process.exit(0)
const read=p=>fs.readFileSync(p,'utf8')
const client='public/index.html',server='src/worker.js'
let h=read(client),w=read(server)
const stamp='/* silk-v2:shop55 */'
if(h.includes(stamp)&&w.includes(stamp))process.exit(0)
function sub(src,key,value){
 const a=src.indexOf(key)
 if(a<0||src.indexOf(key,a+1)>=0)throw Error('Silk incompatible anchor: '+key.slice(0,55))
 return src.slice(0,a)+value+src.slice(a+key.length)
}
const H=(x,y)=>h=sub(h,x,y),W=(x,y)=>w=sub(w,x,y)
let styles=JSON.parse(h.match(/const STYLES=(\[.*?\]);/)[1])
if(styles.length!==51)throw Error('Silk IDs 51..75 no longer free')
H('const ROBE_STYLES=',stamp+'\n'+['color55.js','classic30.js','originals.js','game-addon.js'].map(f=>read(path.join(__dirname,f))).join('\n')+'\nSTYLES.push(...SilkV2.names);\nconst ROBE_STYLES=')
H('_setLook(l){ l=sanitizeLook(l,!!this.sp);','_setLook(l){ SilkV2.clear(this); l=sanitizeLook(l,!!this.sp);')
H('_setLook0(l){ const p=this.parts;',`_setLook0(l){ const silk=l[3], dye=l[14]; const original=Originals.ids.includes(silk); if(original||SilkV2.shopStyle(silk)){l=l.slice();l[3]=3;l[14]=0} const p=this.parts;`)
H('refineAvatar(this,l,out,acc);',`refineAvatar(this,l,out,acc);
    if(original)Originals.fit(this,silk,silk<16||silk===17?out:null,silk<16||silk===17?acc:null,silk>=18?dye:0);else if(SilkV2.shopStyle(silk)&&(!SilkV2.has(silk)||!this.isMe||this._shopTry||SilkV2.owned(silk)))SilkV2.fit(this,silk,dye);`)
H('this.incense.visible=!!this.hold&&this.root.visible;', 'if(this._silk)this._silk.pose();this.incense.visible=!!this.hold&&this.root.visible;')
H('dispose(){ try{ if(this.accHead&&window.TwinRavens)', 'dispose(){ SilkV2.clear(this); try{ if(this.accHead&&window.TwinRavens)')
H('if(l[3]>=18&&Math.random()<.65)','if(SilkV2.has(l[3]))l[3]=3;if(l[3]>=18&&Math.random()<.65)')
H('function styleOwned(v){ return','function styleOwned(v){ if(SilkV2.has(v))return SilkV2.owned(v);return')
H('(idx===3&&i===16&&!me.sp)?','(idx===3&&((i===16&&!me.sp)||(SilkV2.has(i)&&!styleOwned(i))))?')
H('isStyleX(draftLook[3]|0)?styxTintRow()', '(isStyleX(draftLook[3]|0)||SilkV2.has(draftLook[3]))?styxTintRow()')
H('const wasX=i===3&&isStyleX(draftLook[3]|0);','const wasX=i===3&&(isStyleX(draftLook[3]|0)||SilkV2.has(draftLook[3]));')
H('if(i===3&&wasX!==isStyleX(n))','if(i===3&&wasX!==(isStyleX(n)||SilkV2.has(n)))')
H('if(i===3&&!styleOwned(n)){ toast(', 'if(i===3&&SilkV2.has(n)&&!styleOwned(n)){toast("請到衣漾服飾購買");return}if(i===3&&!styleOwned(n)){ toast(')
H('me.look=sanitizeLook(draftLook,!!me.sp); meAv.setLook(me.look);','if(SilkV2.has(draftLook[3])&&!styleOwned(draftLook[3]))draftLook[3]=3;me.look=sanitizeLook(draftLook,!!me.sp); meAv.setLook(me.look);')
H('me.look=sanitizeLook(d.look,!!me.sp); const nm=cleanName(d.name); if(!me.sp) me.name=[SP_NAME,SP_OLD].includes(nm)?"":nm; if(d.no)', 'me.look=sanitizeLook(d.look,!!me.sp); if(SilkV2.has(me.look[3])&&!styleOwned(me.look[3]))me.look[3]=3; const nm=cleanName(d.name); if(!me.sp) me.name=[SP_NAME,SP_OLD].includes(nm)?"":nm; if(d.no)')
H('l:me.look,x:+PG[0]', 'l:SilkV2.has(me.look[3])&&!styleOwned(me.look[3])?me.look.map((x,j)=>j===3?3:x):me.look,x:+PG[0]')
H('c.push(["clo","👘 服裝"', 'c.push(["silk","🦋 幻蟲服裝・主委贈禮",()=>SilkV2.names.map((n,i)=>["silk"+i,n])]);c.push(["clo","👘 服裝"')
H('function giftXName(k){','function giftXName(k){ if(/^silk[0-4]$/.test(k))return SilkV2.names[+k[4]];')
H('function giftXApply(k,n){','function giftXApply(k,n){ if(/^silk[0-4]$/.test(k))return SilkV2.owned(51+(+k[4]));')
H('const j=await r.json(); let any=false;', 'const j=await r.json(); if(j.ok&&Number.isInteger(j.silk))SilkV2.sync(j.silk);let any=false;')
H('if(j.ok&&j.p&&applySnap(readCode(j.p.snap)))','if(j.ok&&j.p){SilkV2.sync(0);giftFetch()}if(j.ok&&j.p&&applySnap(readCode(j.p.snap)))')
H('async function giftGo(g){',`async function giftGo(g){
  const silk=g.kind==="x"&&/^silk[0-4]$/.test(g.k)
  if(silk){ if(!NET_ME()||GIFT_TO[0]==="all"){toast("幻蟲服裝請連線後指定一位收件人");return}g.n=1 }`)
H('if(!NET_ME()||(GIFT_TO[0]==="me"&&!window.MZ_SIM))','if(!silk&&(!NET_ME()||(GIFT_TO[0]==="me"&&!window.MZ_SIM)))')
H('save("mz.rk",key); toast(GIFT_TO','save("mz.rk",key); if(silk&&GIFT_TO[0]==="me")giftFetch();toast(GIFT_TO')
H('${sw("衣服",4,OUTFIT)}${sw("配色",5,ACCENT)}','${SilkV2.shopStyle(l[3])?sw("染色",14,STYX_TINTS.map(t=>t[1]||"#ccc")):sw("衣服",4,OUTFIT)+sw("配色",5,ACCENT)}')
// Server-owned bits are intentionally separate from all client saves, codes and inventory.
W('const PROFILE_PATHS =',stamp+`
function silkUser(req){return (String(req.headers.get("cookie")||"").match(/(?:^|;\\s*)mzu=([a-f0-9]{24,40})/)||[])[1]||""}
async function silkCheck(hall,a,l){
 if(!Array.isArray(l))return
 const id=l[3]|0
 if(id<51||id>75)return
 if(!a.silkUid){l[3]=3;return}
 if(!(a.silkMask&(1<<(id-51)))&&Date.now()-(a.silkAt||0)>3000){
 a.silkAt=Date.now()
 try{const r=await hall.env.LOBBY.get(hall.env.LOBBY.idFromName("lobby")).fetch("https://lobby/silk-check",{headers:{"x-uid":a.silkUid}});a.silkMask=(await r.json()).mask|0}catch{a.silkMask=0}
 }
 if(!(a.silkMask&(1<<(id-51))))l[3]=3
}
const PROFILE_PATHS =`)
W('server.serializeAttachment({ id, h, p: null','server.serializeAttachment({ silkUid:silkUser(req), id, h, p: null')
W('server.serializeAttachment({ race: 1, id });','server.serializeAttachment({ silkUid:silkUser(req),race: 1, id });')
W('if (!a0.gone && m0 && typeof m0.t === "string")','if(m0&&m0.t==="rj")await silkCheck(this,a0,m0.l);if (!a0.gone && m0 && typeof m0.t === "string")')
W('const p = m.p; const u = p.u','const p = m.p; if(Array.isArray(p.l)&&(p.l[3]|0)>=51)await silkCheck(this,a,p.l);const u = p.u')
W('if (url.pathname === "/me" || url.pathname === "/me/claim"',`if(url.pathname==="/silk-check"){
 const id=req.headers.get("x-uid")
 return json({mask:/^[a-f0-9]{24,40}$/.test(id)?(await this.ctx.storage.get("silk:"+id))|0:0})
}
if (url.pathname === "/me" || url.pathname === "/me/claim"`)
W('const xt = it ? { it } : ct ? { cat: ct } : {};',`if(kind==="x"&&k.startsWith("silk")){
 if(to==="all"||!/^silk[0-4]$/.test(k)||k!==b.k||n!==1)return json({ok:false})
 const owner=to==="me"?uid:await this.ctx.storage.get("I:"+to)
 if(!owner)return json({ok:false,nouser:true})
 await this.ctx.storage.transaction(async tx=>{
 const key="silk:"+owner, bit=1<<Number(k[4])
 const mask=(await tx.get(key))|0
 if(mask&bit)return
 const gifts=await tx.get("G:"+owner)||[]
 gifts.push({g:crypto.randomUUID(),kind,k,n:1,from:"主委",at:Date.now()})
 await tx.put(key,mask|bit)
 await tx.put("G:"+owner,gifts.slice(-80))
 })
 if(to!=="me")await Promise.all(Array.from({length:HALLS},(_,h)=>this.env.HALL.get(this.env.HALL.idFromName("hall-"+h)).fetch("https://hall/giftping",{method:"POST",body:JSON.stringify({to})}).catch(()=>{})))
 return json({ok:true})
}
const xt = it ? { it } : ct ? { cat: ct } : {};`)
W('return json({ ok: true, gifts: G.concat(GA),','return json({ ok: true, silk:(await this.ctx.storage.get("silk:"+uid))|0, gifts: G.concat(GA),')
const prices=[8,10,8,8,10,5,5,7,5,6,5,8,6,5,7,6,6,7,8,10,6,7,7,8,10].map(n=>n*10000)
const start=h.indexOf('function clothStart(){'),end=h.indexOf('o.dispose=()=>{ D.R.remove(av.root); if(TH.av) D.R.remove(TH.av.root); }; }',start)
if(start<0||end<start)throw Error("clothStart changed")
const shop=h.slice(start,end)
let next=shop.replaceAll("STYX_SHOPK","keys").replaceAll("STYLEX[","stock[")
next=sub(next,'const D=buildCloth();',`const stock=STYLEX.concat(SilkV2.items(${JSON.stringify(prices)})),keys=STYX_SHOPK.concat(SilkV2.names.map((_,j)=>33+j)); const D=buildCloth();`)
next=sub(next,'if(isStyleX(me.look[3]))','if(SilkV2.shopStyle(me.look[3]))')
next=sub(next,'me.sp&&!cloHas(i)','me.sp&&!SilkV2.has(v)&&!cloHas(i)')
next=sub(next,'gap:6px;justify-content:center;margin-bottom:10px">${keys.map','gap:5px;flex-wrap:wrap;justify-content:center;margin-bottom:10px">${keys.map')
next=sub(next,'const buy=()=>{','const buy=async()=>{if(SAVE.silk||SAVE.checkout)return;')
next=sub(next,'bag.coins-=S.price; cloSet(i);',`if(SilkV2.has(v)){
 const ok=await SilkV2.buy(v,S.price)
 if(ok){statInc("clothBuy");chaChing();toast("買下「"+S.n+"」！",2200)}
 if(el.isConnected){if(ok&&v===STYLEX0+i)wear();else draw()}
 return
}
bag.coins-=S.price; cloSet(i);`)
// Leave the four preset bits intact for older clients. Only custom colours append RGB.
H('if(!allowChair&&out[3]===16)', 'if(SilkV2.shopStyle(out[3])&&Dye55.custom(l?.[14]))out[14]=l[14];if(!allowChair&&out[3]===16)')
// The reader takes 25+ remaining bits as "a custom colour may be here". Hair colour + newer eyes/mouths behind it are that long too (12/27: such a code
// lost the hair colour and turned the outfit a random colour), so a code that long without a custom colour now says so with a 0 in its place.
H('put(me.look[14]|0,4); put((bag.clo2||0)&65535,16);','put(Dye55.custom(me.look[14])?0:me.look[14]|0,4); put((bag.clo2||0)&65535,16); const at55=bits.length; if(Dye55.custom(me.look[14])){put(1,1);put(me.look[14]-16,24)}')
H('while(bits.length%8) bits.push(0); const bytes=[];','if(!Dye55.custom(me.look[14])&&Math.ceil(bits.length/8)*8-at55>=25) bits.splice(at55,0,0); while(bits.length%8) bits.push(0); const bytes=[];')
// Codes from before the fix: 37 bits (hair colour + eyes/mouths) and up to 6 of padding, no colour in front.
H('if(shop&&c2) shop.clo2=c2;', 'if(shop&&c2) shop.clo2=c2;const n55=bits.length-p, old55=bits[p]&&(n55>37&&n55<44||n55===37&&bits.slice(-7).some(b=>b)); if(n55>=25&&!old55&&get(1))look[14]=16+get(24);')
next=sub(next,'const look=()=>{ const l=me.look.slice();', 'let dyeTimer=0; const look=()=>{ const l=me.look.slice();')
next=sub(next,'id="cP"','id="cP" style="max-height:48dvh;overflow:auto;overscroll-behavior:contain"')
next=sub(next,'>全部款式</button>', '>全部款式（55）</button>')
const dots=next.split('\n').find(l=>l.includes('data-d='))
next=sub(next,dots,'      <div style="font-size:12px;color:#d6c6ab;margin:4px 0 6px">${keys.indexOf(i)+1} / ${keys.length}　${S.d}</div>')
const hint=next.split('\n').find(l=>l.includes('點上面的顏色先試穿'))
next=sub(next,hint,'      `;')
next=sub(next,'<div style="display:flex;gap:8px">${own?', '${Dye55.panel()}<div style="display:flex;gap:8px">${own?')
next=sub(next,'const b=$c("#cB"); if(b) b.onclick=buy;',`clearTimeout(dyeTimer);dyeTimer=0
    const b=$c("#cB"); if(b) b.onclick=buy;
    Dye55.bind($c("#cP"),SilkV2.base(v),tn,value=>{
      tn=value
      const wearBtn=$c("#cW")
      if(own&&wearBtn){wearBtn.disabled=on&&tn===(me.look[14]|0);wearBtn.textContent=wearBtn.disabled?"穿著中":"穿上這個顏色"}
      for(const chip of $c("#cP").querySelectorAll("[data-t]"))chip.style.boxShadow="0 0 0 1px #ffffff66"
      if(dyeTimer)return
      dyeTimer=setTimeout(()=>{dyeTimer=0;if(el.isConnected&&v===STYLEX0+i&&!SilkV2.recolor(av,v,tn))hiLook(av,look())},48)
    });`)
next=sub(next,'o.render=dt=>{ if(TH.q.length','o.cancelDye=()=>clearTimeout(dyeTimer);o.render=dt=>{ if(TH.q.length')
next=sub(next,'z-index:3"><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(92px','z-index:3"><input id="cSearch" type="search" aria-label="搜尋服裝" placeholder="搜尋全部 55 套" style="position:sticky;top:0;width:100%;margin-bottom:10px;padding:9px 12px;font-size:16px;border-radius:10px;background:#fff9ef;color:#432715"><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(92px')
next=sub(next,'const gridDraw=()=>{ $c("#cGi").innerHTML=keys.map(k=>','const gridDraw=()=>{ const q=($c("#cSearch").value||"").trim(); $c("#cGi").innerHTML=keys.filter(k=>stock[k].n.includes(q)).map(k=>')
next=sub(next,'const thumbOne=()=>{ const k=TH.q.shift();','$c("#cSearch").oninput=()=>{gridDraw();$c("#cG").scrollTop=0};const thumbOne=()=>{ const k=TH.q.shift();')
next=sub(next,'if(!G.hidden){ if(!TH.q.length)','if(!G.hidden){ $c("#cSearch").value="";if(!TH.q.length)')

H(shop,next)
H('function hiLook(a,l){ a.isMe=true; try{ a.setLook(l); } finally{ a.isMe=false; } }','function hiLook(a,l){ a._shopTry=true;a.isMe=true; try{ a.setLook(l); } finally{ a.isMe=false;a._shopTry=false; } }')
H('o.dispose=()=>{ D.R.remove(av.root); if(TH.av) D.R.remove(TH.av.root); }; }','o.dispose=()=>{ o.cancelDye();SilkV2.clear(av);D.R.remove(av.root); if(TH.av){SilkV2.clear(TH.av);D.R.remove(TH.av.root)} }; }')
H('SAVE.on=true; SAVE.sid=j.sid;', 'SilkV2.init(j.silk);SAVE.on=true; SAVE.sid=j.sid;')
H('async function fullSave(beacon){','async function fullSave(beacon){if(SAVE.silk)return;')
W('ok: true, sid, full: F ?', 'ok: true, sid, silk:(await this.ctx.storage.get("silk:"+uid))|0, full: F ?')
W('const full = b.full; if (!full ||',`if(b.silkBuy!==undefined&&url.pathname==="/save"){
 const v=b.silkBuy,price=${JSON.stringify(prices)}[v-51]
 if(!Number.isInteger(v)||!price||!Number.isSafeInteger(b.expected))return json({ok:false})
 const bit=1<<(v-51),key="silk:"+uid
 return json(await this.ctx.storage.transaction(async tx=>{
 const profile=await tx.get("P:"+uid)
 if(!profile||profile.sid!==b.sid)return {ok:false,other:true}
 const silk=(await tx.get(key))|0
 if(silk&bit)return {ok:true,silk,paid:0}
 const saved=await tx.get("F:"+uid),full=saved?.full
 if(full?.bag?.coins!==b.expected||b.expected<price)return {ok:false}
 const bag={...full.bag,coins:full.bag.coins-price}
 await tx.put("F:"+uid,{full:{...full,bag},at:now,play:now})
 await tx.put(key,silk|bit)
 return {ok:true,silk:silk|bit,paid:price}
 }))
}
const full = b.full; if (!full ||`)
fs.writeFileSync(client,h)
fs.writeFileSync(server,w)
