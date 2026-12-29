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
    ["ny27lamp","火樹銀花桌燈","lamp","家具","lamp"]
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
    ["ny27","🎆 跨年禮包",()=>[[bundle,"2027 跨年禮包（四件）"],...nyNames]],
    ["coutureh"`)
  one('const named=q=>!!q&&(q.startsWith("典藏")','const named=q=>!!q&&("2027 跨年禮包".includes(q)||nyItems.some(r=>r[1].includes(q))||q.startsWith("典藏")')
  one('return {names:rows.map(r=>r.name),named,cats,','return {names:rows.map(r=>r.name),named,cats,nyCard,ny:id=>id===bundle||nyNames.has(id),')
  one('const what=g.kind==="x"&&PrismGift.known(g.k)?', 'const what=g.kind==="x"&&g.k==="ny27pack"?CoutureGift.nyCard():g.kind==="x"&&PrismGift.known(g.k)?')
  one(':"在背包的「背飾」穿上"}</small>',':g.k==="ny27lamp"?"在家中的「燈具」擺放":"在背包的「背飾」穿上"}</small>')
  one('F.map((f,i)=>(f.hk?"hearth":f.c)===ck','F.map((f,i)=>f.id!=="ny27lamp"&&(f.hk?"hearth":f.c)===ck')
  one('if(k==="fortunecrown"||isHairCGift(k))return;','if(CoutureGift.ny(k)||k==="fortunecrown"||isHairCGift(k))return;')
  one('典藏款一次只能送一個人：按最下面的「← 選別人」，選一位玩家或自己，就會出現。','跨年禮包和典藏款限送一位玩家。按最下面的「← 選別人」指定收件人。')
  one('是典藏款，一次只能送一個人。','一次只能送一個人。')
  one('el.style.maxHeight=q.startsWith("典藏")?', 'el.style.maxHeight=(q.includes("跨年")||q.startsWith("典藏"))?')
  one('if(prism&&j.duplicate)return toast(', 'if(g.k==="ny27pack"&&j.added>0)return toast("🎁 已送出跨年禮包，"+GIFT_TO[1]+" 新增 "+j.added+" 件",3200);if(prism&&j.duplicate)return toast(')
  return h
}
