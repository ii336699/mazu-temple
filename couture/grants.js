/* couture:gift-client-v1 */
const CoutureGift=(()=>{
  const rows=/* COUTURE_ITEMS */[]
  const items=new Map(), styles=new Map(), keys=[]
  for(const row of rows){
    const note=row.name+'・主委贈禮'
    items.set(row.h,{name:row.head,cat:"頭飾",slot:"head",note})
    items.set(row.b,{name:row.back,cat:"背飾",slot:"back",note})
    items.set(row.c,{name:row.name,cat:"服裝",slot:"style"})
    keys.push(row.h,row.b)
    styles.set(row.style,row.c)
  }
  // A standalone headpiece. Keep the 12 outfit/style indices stable.
  const fortune='fortunecrown', fortuneName='財源廣進・聚寶盆金冠'
  items.set(fortune,{name:fortuneName,cat:"頭飾",slot:"head",note:"主委贈禮"})
  keys.push(fortune)
  const known=id=>items.has(id)
  const style=v=>styles.has(v)
  const fixed=v=>v===76||style(v)
  const icon=id=>id===fortune?'/fortune-v1/icon.webp':known(id)?'/couture-v1/icons/'+id+'.webp':'/prism-'+id.slice(5)+'.webp'
  const slot=id=>items.get(id)?.slot
  const name=id=>items.get(id)?.name
  let grants=new Set()
  const has=id=>grants.has(id)
  const ownsStyle=v=>has(styles.get(v))
  // Only authenticated account responses populate this set. Never read rights
  // from a save, character code, inventory, chair flag, or notification.
  function receive(ids,accountChange=false){
    if(!Array.isArray(ids)&&!accountChange)return false
    const next=new Set(Array.isArray(ids)?ids.filter(known):[])
    if(!accountChange&&next.size===grants.size&&[...next].every(has))return false
    grants=next
    return true
  }
  function register(acc){
    for(const id of keys)Object.defineProperty(acc,id,{value:items.get(id)})
  }
  // Project server-owned accessories into the normal bag. Garments are styles.
  function own(a){
    for(const id of items.keys()){
      if(has(id)&&slot(id)!=="style")a.owned[id]=1
      else if(Object.hasOwn(a.owned,id))delete a.owned[id]
    }
    for(const key of ["head","back","hand","mouth","pet","charm","wrist"]){
      const id=a[key]
      if(Array.isArray(id)||known(id)&&(slot(id)!==key||!has(id)))a[key]=0
    }
    return a
  }
  function clear(a,l){
    if(known(a.head))a.head=0
    if(known(a.back))a.back=0
    if(style(l[3]))l[3]=3
  }
  function restore(a,l,pending){
    for(const key of ["head","back"]){
      const id=pending[key]
      if(!a[key]&&has(id)&&slot(id)===key)a[key]=id
    }
    if(l[3]===3&&ownsStyle(pending.style))l[3]=pending.style
  }
  const cats=[
    ["coutureh","👑 典藏頭飾",()=>[[fortune,fortuneName],...rows.map(r=>[r.h,r.name+'・'+r.head])]],
    ["couturec","👘 典藏服裝",()=>rows.map(r=>[r.c,r.name])],
    ["coutureb","🎐 典藏背飾",()=>rows.map(r=>[r.b,r.name+'・'+r.back])]
  ]
  // Does this text name a collection piece? For the search of a gift to everybody, which cannot hold one.
  const named=q=>!!q&&(q.startsWith("典藏")||fortuneName.includes(q)||rows.some(r=>(r.name+'・'+r.head+'・'+r.back).includes(q)))
  return {names:rows.map(r=>r.name),named,cats,keys,known,has,style,fixed,ownsStyle,slot,name,icon,receive,register,own,clear,restore}
})()
