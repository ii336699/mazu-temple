'use strict'
module.exports = function(h){
  function one(a,b){
    const p=h.split(a)
    if(p.length!==2)throw Error('NY27 client anchor '+(p.length-1)+' '+a.slice(0,80))
    h=p.join(b)
  }
  one("keys.push(fortune)",`keys.push(fortune)
  /* ny27:client-v1 */
  const bundle="ny27pack"
  const nyItems=[
    ["hb_ny27","星願小羊 2027","head","頭飾","crown"],
    ["ny27noir","霧銀黑貂大衣","style","服裝","noir"],
    ["ny27red","莓紅雪絨皮草大衣","style","服裝","red"],
    ["ny27lamp","火樹銀花煙火燈","lamp","家具","lamp"]
  ]
  const nyNames=new Map(nyItems.map(([id,n])=>[id,n]))
  for(const [id,name,slot,cat,file] of nyItems)items.set(id,{name,slot,cat,note:"主委贈禮",pic:"/ny27/"+file+".webp"})
  keys.push("hb_ny27")
  styles.set(89,"ny27noir");styles.set(90,"ny27red")
  items.set(bundle,{name:"2027 跨年禮包",slot:"bundle",cat:"跨年禮包",pic:"/ny27/crown.webp"})
  function nyCard(){
    return '<b>2027 跨年禮包</b><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:9px auto;max-width:325px">'+
      nyItems.map(([id,n])=>'<div style="font-size:13px;line-height:1.5"><img style="display:block;object-fit:contain;margin:auto" width="66" height="66" alt="" src="'+icon(id)+'">'+n+'</div>').join('')+
      '</div><small>小羊在背包的「頭飾」，大衣在換造型的「服裝」，桌燈在家中的「燈具」。</small>'
  }`)
  one('const icon=id=>id===fortune?', 'const icon=id=>items.get(id)?.pic||(id===fortune?')
  one(":'/prism-'+id.slice(5)+'.webp'\n  const slot",":'/prism-'+id.slice(5)+'.webp')\n  const slot")
  one("const has=id=>grants.has(id)",'const has=id=>id===bundle?nyItems.every(([k])=>grants.has(k)):grants.has(id)')
  one('if(has(id)&&slot(id)!=="style")a.owned[id]=1','if(has(id)&&["head","back"].includes(slot(id)))a.owned[id]=1')
  one('const cats=[\n    ["coutureh"',`const cats=[
    ["ny27","🎆 跨年禮包",()=>[...nyNames]],
    ["coutureh"`)
  one('const named=q=>!!q&&(q.startsWith("典藏")','const named=q=>!!q&&("2027 跨年禮包".includes(q)||nyItems.some(r=>r[1].includes(q))||q.startsWith("典藏")')
  one('return {names:rows.map(r=>r.name),named,cats,','return {names:rows.map(r=>r.name),named,cats,nyCard,nyNames,ny:id=>id===bundle||nyNames.has(id),')
  one('const what=g.kind==="x"&&PrismGift.known(g.k)?', 'const what=g.kind==="x"&&g.k==="ny27pack"?CoutureGift.nyCard():g.kind==="x"&&PrismGift.known(g.k)?')
  one(':"在背包的「背飾」穿上"}</small>',':g.k==="ny27lamp"?"在家中的「燈具」擺放":"在背包的「背飾」穿上"}</small>')
  one('F.map((f,i)=>(f.hk?"hearth":f.c)===ck','F.map((f,i)=>f.id==="ny27lamp"?(me.sp&&ck==="lamp"?[f.id,f.n]:null):(f.hk?"hearth":f.c)===ck')
  one('if(k==="fortunecrown"||isHairCGift(k))return;','if(CoutureGift.ny(k)||k==="fortunecrown"||isHairCGift(k))return;')
  one('典藏款一次只能送一個人：按最下面的「← 選別人」，選一位玩家或自己，就會出現。','<button class="chip" style="margin-top:8px" data-act="giftHunt" data-v="跨年禮包">🎆 跨年禮包</button><br>每次選一件跨年禮物，可送給多人。')
  one('是典藏款，一次只能送一個人。','一次只能送一個人。')
  one('el.style.maxHeight=q.startsWith("典藏")?', 'el.style.maxHeight=(q.includes("跨年")||q.startsWith("典藏"))?')
  // Keep the lamp in both menus. A search returns the same grant only once.
  one('add("x",k,n,c[1])','k==="ny27lamp"&&c[0]==="furn"?null:add("x",k,n,c[1])')
  one('e.cat.toLowerCase().includes(q)','e.cat.toLowerCase().includes(q)||(e.k==="ny27lamp"&&["火樹銀花桌燈","煙火桌燈","家具燈具"].some(s=>s.includes(q)))')
  one('c.unshift(...CoutureGift.cats);c.push(["silk"',`c.unshift(...CoutureGift.cats);
  if(me.sp&&["all","online"].includes(GIFT_TO?.[0]))c.unshift(CoutureGift.cats[0]);
  c.push(["silk"`)
  one('送給：<b>${esc(name)}</b>', '送給：<b>${ALL&&GIFT_ONLINE?(GSC.on?"排定時間在線的玩家":"目前在線的玩家"):esc(name)}</b>')
  one('async function giftGo(g){',`let ny27Sending=false;
async function ny27SendGroup(k,target){
  if(ny27Sending||!CoutureGift.nyNames.has(k))return false;
  if(!me.sp||!NET_ME()){toast("請由主委連線後贈送");return false;}
  const key=ck(), name=CoutureGift.name(k);
  if(!key){toast("請先在主委工具輸入密碼");return false;}
  ny27Sending=true;
  try{
    const r=await fetch("/gift",{method:"POST",headers:{...mzHead(),"x-key":key},
      body:JSON.stringify({...target,kind:"x",k,n:1})});
    const j=await r.json();
    if(!j.ok){
      if(j.nouser)toast("找不到玩家 "+(j.missing||"")+"，請修正 ID 後再送。這次未送出。",4300);
      else if(j.bound)toast("請確認贈送品項及收件人，這次未送出。");
      else{forgetKey(r,j);toast(j.locked?"主委驗證暫時鎖定":"無法送出，請確認主委身分。",3000);}
      return false;
    }
    save("mz.rk",key);
    if(target.to==="me")giftFetch();
    if(j.all)toast("「"+name+"」已開放全服領取，期限 14 天。",3600);
    else if(j.duplicate)toast("對方已擁有「"+name+"」，沒有重複發放。",3200);
    else if(j.added)toast("已送出「"+name+"」。",3200);
    else if(!j.recipients)toast("目前沒有在線的玩家，未送出。",3300);
    else toast("「"+name+"」已送給 "+j.sent+" 位玩家"+(j.recipients>j.sent?"，另有 "+(j.recipients-j.sent)+" 位已擁有。":"。"),3600);
    return true;
  }catch(e){toast("無法確認送禮結果，同一件重送不會重複取得。",3500);return false;}
  finally{ny27Sending=false;}
}
async function giftGo(g){
  if(g.k==="ny27pack")return toast("請先選一件跨年禮物");
  if(CoutureGift.nyNames.has(g.k)){
    if(g.kind!=="x"||!me.sp||!NET_ME()||!GIFT_TO?.[0])return toast("請由主委連線後選擇收件人");
    const [to,label]=GIFT_TO, online=to==="online"||to==="all"&&GIFT_ONLINE;
    if(to==="all"&&GSC.on)return gscAdd({...g,n:1});
    const who=online?"目前在線的所有玩家":to==="all"?"全服玩家（14 天內可領取）":label;
    if(!confirm("確定只送「"+CoutureGift.name(g.k)+"」給"+who+"？已擁有的人不會重複收到。"))return;
    return ny27SendGroup(g.k,{to,online});
  }`)
  return require('./ny-batch-ui.cjs')(h)
}
