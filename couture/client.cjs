'use strict'
const fs=require('node:fs'),path=require('node:path')
const rows=require('./items.json')
const stamp='/* couture:gift-client-v1 */'
module.exports=function install(h){
  if(h.includes(stamp)){
    if(!h.includes('"couturec11"'))throw Error('Stale Couture UI. Rebuild from clean game sources.')
    return h
  }
  function sub(key,value,n=1){
    const parts=h.split(key)
    if(parts.length!==n+1)throw Error('Couture UI anchor count '+(parts.length-1)+' for '+key)
    h=parts.join(value)
  }
  const before=(k,s)=>sub(k,s+k),after=(k,s)=>sub(k,k+s)
  if(rows.length!==12||rows.some((r,i)=>r.style!==77+i||['h','c','b'].some(k=>r[k]!=='couture'+k+String(i).padStart(2,'0'))))
    throw Error('Confirm couture style slots and item IDs')
  if(!h.includes('/* prism:gift-client-v13 */')||!h.includes('const has=v=>Number.isInteger(v)&&v>=51&&v<76')||
     (h.match(/\bSTYLES\.push\(/g)||[]).length!==2)
    throw Error('Check style list before appending the couture catalog')
  const moduleText=fs.readFileSync(path.join(__dirname,'grants.js'),'utf8')
    .replace('/* COUTURE_ITEMS */[]',()=>JSON.stringify(rows))
  before('const PrismGift=(()=>{',moduleText+'\n')
  after('STYLES.push("霜蝶流霞");','\nSTYLES.push(...CoutureGift.names);')
  // Reuse the authenticated gift workflow, including one-copy quantities,
  // gift search, duplicate handling and the self-gift round trip.
  sub('const has=id=>items.has(id)&&!!(mask&items.get(id).bit)',
      'const has=id=>CoutureGift.has(id)||items.has(id)&&!!(mask&items.get(id).bit)')
  sub('has,keys,epoch:()=>epoch,known:id=>items.has(id),',
      'has,keys:keys.concat(CoutureGift.keys),epoch:()=>epoch,known:id=>items.has(id)||CoutureGift.known(id),')
  sub('name:id=>items.get(id)?.name,','name:id=>items.get(id)?.name||CoutureGift.name(id),')
  after('PrismGift.register(ACC);','CoutureGift.register(ACC);')
  after('PrismGift.init(j.prism);','CoutureGift.receive(j.couture,true);')
  sub('if(a.owned.prismgown)delete a.owned.prismgown\n    return a',
      'if(a.owned.prismgown)delete a.owned.prismgown\n    return CoutureGift.own(a)')
  after('function outfit(l){',"if(CoutureGift.style(l[3])&&!CoutureGift.ownsStyle(l[3]))l[3]=3;")
  sub('function sync(bits,accountChange=false){','function sync(bits,accountChange=false,couture){')
  sub('if(!Number.isInteger(bits)&&!accountChange)return\n    const before=mask\n    init(bits)\n    if(before===mask&&!accountChange&&!pending)return',
      'const changed=CoutureGift.receive(couture,accountChange)\n    const before=mask\n    if(Number.isInteger(bits))init(bits)\n    if(!changed&&before===mask&&!accountChange&&(!pending||!Number.isInteger(bits)))return')
  after('if(me.look[3]===76)me.look[3]=3','\n      CoutureGift.clear(a,me.look)')
  after("if(me.look[3]===3&&pending.style===76&&has('prismgown'))me.look[3]=76",'\n      CoutureGift.restore(a,me.look,pending)')
  sub('PrismGift.sync(j.prism,true);','PrismGift.sync(j.prism,true,j.couture);')
  sub('PrismGift.sync(j.prism);','PrismGift.sync(j.prism,false,j.couture);')
  // Targeted chair gifts only. Clear a stale selection when opening another recipient.
  after('if(me.sp&&GIFT_TO&&GIFT_TO[0]!=="all")c.unshift(["prism","🦋 琉璃蝶影・三件",PrismGift.gifts]);',
      'if(me.sp&&GIFT_TO&&GIFT_TO[0]&&GIFT_TO[0]!=="all"&&GIFT_TO[0]!=="online")c.unshift(...CoutureGift.cats);')
  after('GIFT_TO=[id,name]; GIFT_D=null;', 'if(CoutureGift.known(GIFT_X))GIFT_X=null;if(CoutureGift.known(GIFT_S?.k))GIFT_S=null;')
  after('async function giftGo(g){','\n  if(CoutureGift.known(g.k)&&(!GIFT_TO?.[0]||GIFT_TO[0]==="all"||GIFT_TO[0]==="online"))return toast("請指定一位收件人")')
  // The chair has every piece, as with every other accessory. The password is checked at the door
  // and not kept, so ask for them there. Never tie the request to the door's ten second limit: while
  // the page is loading it can wait longer than that behind the downloads, and a lost request leaves
  // the chair without the newest set. Ask again until the server has noted it, then fetch them.
  before('async function verifyChair(){',`async function coutureOwn(key){
    for(let i=0;i<12;i++){
      try{
        const u=localStorage.getItem("mz.u");
        const r=await fetch("/gift",{method:"POST",headers:{"content-type":"application/json","x-key":key,...(u?{"x-mzu":u}:{})},body:JSON.stringify({to:"me",kind:"x",k:"couture",n:1,own:1}),redirect:"error",mode:"same-origin",cache:"no-store"});
        const j=await r.json();
        if(j?.ok){window.dispatchEvent(new Event("mz-couture"));return;}
        if(r.ok&&!j?.unset)return;
      }catch(_){}
      await new Promise(done=>setTimeout(done,3000*Math.min(i+1,6)));
    }
  }
  `)
  sub('return res.ok&&(await res.json()).ok===true;','const passed=res.ok&&(await res.json()).ok===true;if(passed)coutureOwn(key);return passed;')
  before('async function giftFetch(){','addEventListener("mz-couture",()=>giftFetch());\n')
  // The chair could not find the newest set in the gift page (主委 12/26 20:34「我在送禮清單裡面也沒看到
  // 這套衣服阿」): the categories sit far down, the last names were below the edge of a 180 px box, a gift to
  // everybody hides them without a word, and one wrong character in the search found nothing.
  after('placeholder="例如：便當、金牌、雪橇、鍬形蟲、鮪魚" autocomplete="off">',
      '${ALL?`<p class="note">典藏款一次只能送一個人：按最下面的「← 選別人」，選一位玩家或自己，就會出現。</p>`:`<div class="chips" style="margin-top:8px">${CoutureGift.cats.map(c=>`<button class="chip" data-act="giftHunt" data-v="${c[1].split(" ")[1]}">${c[1]}</button>`).join("")}</div>`}')
  before('function giftSearch(){',`HANDLERS.giftHunt=v=>{const i=$("#giftQ");if(i){i.value=v;giftSearch();}};
/* No exact match: offer the names that share the rarest of the typed characters, so 「夜鴉」 still leads to 銀鴉. */
function giftNear(q){ const cs=[...new Set(q.replace(/\\s/g,""))], S=GIFT_IX.map(()=>[0,0]);
  for(const c of cs){ const w=[]; GIFT_IX.forEach((e,i)=>{ if(e.n.toLowerCase().includes(c)) w.push(i); }); for(const i of w){ S[i][0]+=1/w.length; S[i][1]++; } }
  return S.map((s,i)=>[GIFT_IX[i],i,s]).filter(x=>x[2][1]&&x[2][1]*2>=cs.length).sort((a,b)=>b[2][0]-a[2][0]||a[1]-b[1]).slice(0,9); }
`)
  sub('const q=(($("#giftQ")||{}).value||"").trim().toLowerCase(), el=$("#giftQR"); if(!el) return; GIFT_S=null;',
      'const q=(($("#giftQ")||{}).value||"").trim().toLowerCase().replace("衣服","服裝"), el=$("#giftQR"); if(!el) return; GIFT_S=null;')
  sub('GIFT_IX=giftIndex(); const hit=GIFT_IX.map((e,i)=>[e,i]).filter(([e])=>e.n.toLowerCase().includes(q)||e.cat.toLowerCase().includes(q));',
      'GIFT_IX=giftIndex(); let hit=GIFT_IX.map((e,i)=>[e,i]).filter(([e])=>e.n.toLowerCase().includes(q)||e.cat.toLowerCase().includes(q)); const near=!hit.length; if(near&&!CoutureGift.named(q))hit=giftNear(q); el.style.maxHeight=q.startsWith("典藏")?"none":"210px";')
  sub('el.innerHTML=hit.length?hit.slice(0,60)','el.innerHTML=(near&&hit.length?`<p class="note" style="flex-basis:100%">沒有「${esc(q)}」，名字比較像的有：</p>`:"")+(hit.length?hit.slice(0,60)')
  sub('`<p class="note">找不到「${esc(q)}」。</p>`;','`<p class="note">${CoutureGift.named(q)?`「${esc(q)}」是典藏款，一次只能送一個人。請按最下面的「← 選別人」，選一位玩家或自己。`:`找不到「${esc(q)}」。`}</p>`);')
  after('if(el&&c) el.innerHTML=c[2]().map(([k,n])=>`<button class="chip" data-act="giftXItem" data-v="${k}" aria-pressed="false">${esc(n)}</button>`).join("");',
      'if(el&&c)el.style.maxHeight=/^couture/.test(c[0])?"none":"180px";')
  // The raffle picker reuses giftXCats. This particular crown is direct-gift only.
  before('const px=k.replace(/\\d+$/,""),F=px==="furn"&&ROOMX.FURN[+k.slice(4)]', 'if(k==="fortunecrown")return; ')
  // A refused collection gift is not a wrong password: say why, and keep the remembered key.
  after('online:GIFT_TO[0]==="all"&&GIFT_ONLINE})}); const j=await r.json().catch(()=>({}));',
      ' if(j.bound)return toast("典藏款一次只能送一件給一位玩家，沒有送出",4200);')
  sub('/prism-${g.k.slice(5)}.webp','${CoutureGift.icon(g.k)}')
  sub('/prism-${k.slice(5)}.webp','${CoutureGift.icon(k)}')
  sub('g.k==="prismgown"?"在換造型','(g.k==="prismgown"||CoutureGift.slot(g.k)==="style")?"在換造型')
  sub('g.k==="prismhat"?"在背包','(g.k==="prismhat"||CoutureGift.slot(g.k)==="head")?"在背包')
  // The style list is shared for rendering other players. Local selectors,
  // home wardrobe, recovery and presence each check the account grant.
  after('function styleOwned(v){',' if(CoutureGift.style(v))return CoutureGift.ownsStyle(v);')
  sub('if(l[3]===76||SilkV2.has(l[3]))l[3]=3;', 'if(CoutureGift.fixed(l[3])||SilkV2.has(l[3]))l[3]=3;')
  sub('(i===76||SilkV2.has(i))&&!styleOwned(i)', '(CoutureGift.fixed(i)||SilkV2.has(i))&&!styleOwned(i)')
  sub('(me.look[3]===76||SilkV2.has(me.look[3]))&&!styleOwned(me.look[3])', '(CoutureGift.fixed(me.look[3])||SilkV2.has(me.look[3]))&&!styleOwned(me.look[3])')
  sub('if(i===3&&n===76&&!styleOwned(n))return;','if(i===3&&CoutureGift.fixed(n)&&!styleOwned(n))return;')
  sub('const prismChange=i===3&&(draftLook[3]===76||n===76);','const prismChange=i===3&&(CoutureGift.fixed(draftLook[3])||CoutureGift.fixed(n));')
  sub('body+=(draftLook[3]===76?"":','body+=(CoutureGift.fixed(draftLook[3])?"":')
  sub('l[3]===76?"":SilkV2.shopStyle(l[3])','CoutureGift.fixed(l[3])?"":SilkV2.shopStyle(l[3])')
  // Never let chair-owned accessories leak into a read-only lookup of another bag.
  after('bagTab="all"; me.sp=0; list=bagEntries0(false);',
      'list=list.filter(e=>!CoutureGift.known(e.ic));for(const id of CoutureGift.keys)if(B.acc?.owned?.[id])list.push({id:"a:"+id,name:ACC[id].name});')
  return h
}
