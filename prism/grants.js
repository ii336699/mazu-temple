/* prism:gift-client-v13 */
const PrismGift=(()=>{
  const catalog=[
    ['prismhat','琉璃蝶影','頭飾','head',1],
    ['prismgown','霜蝶流霞','仙衣','style',2],
    ['prismpibo','天衣披帛','背飾','back',4]
  ]
  const items=new Map(catalog.map(([id,name,cat,slot,bit])=>[id,{name,cat,slot,bit}]))
  const keys=['prismhat','prismpibo']
  let mask=0, epoch=0, pending=null
  const has=id=>items.has(id)&&!!(mask&items.get(id).bit)
  function init(bits){mask=Number.isInteger(bits)?bits&7:0}
  // Register only for wearing. Leave the generic gift, shop, gacha and code lists untouched.
  function register(acc){
    for(const id of keys){
      const {cat,name,slot}=items.get(id)
      Object.defineProperty(acc,id,{value:{name,cat,slot,note:"主委贈禮"}})
    }
  }
  function own(a){
    if(!a.owned||typeof a.owned!=='object'||Array.isArray(a.owned))a.owned={}
    if(has('prismhat'))a.owned.prismhat=1
    else {if(a.owned.prismhat)delete a.owned.prismhat;if(a.head==='prismhat')a.head=0}
    if(has('prismpibo'))a.owned.prismpibo=1
    else {if(a.owned.prismpibo)delete a.owned.prismpibo;if(a.back==='prismpibo')a.back=0}
    if(a.owned.prismgown)delete a.owned.prismgown
    return a
  }
  function outfit(l){if(l[3]===76&&!has('prismgown'))l[3]=3;return l}
  function start(){
    // Chair devices skip the ordinary /save boot and receive rights via /gifts.
    if(me.sp)pending={style:me.look[3],head:bag.acc?.head,back:bag.acc?.back}
    outfit(me.look)
    if(bag.acc&&typeof bag.acc==='object')own(bag.acc)
  }
  function sync(bits,accountChange=false){
    if(accountChange){pending=null;epoch++;mask=0}
    if(!Number.isInteger(bits)&&!accountChange)return
    const before=mask
    init(bits)
    if(before===mask&&!accountChange&&!pending)return
    const a=bag.acc||(bag.acc={})
    if(accountChange){
      if(a.head==='prismhat')a.head=0
      if(a.back==='prismpibo')a.back=0
      if(me.look[3]===76)me.look[3]=3
    }
    own(a)
    if(pending){
      if(!a.head&&pending.head==='prismhat'&&has('prismhat'))a.head='prismhat'
      if(!a.back&&pending.back==='prismpibo'&&has('prismpibo'))a.back='prismpibo'
      if(me.look[3]===3&&pending.style===76&&has('prismgown'))me.look[3]=76
      pending=null
    }
    outfit(me.look)
    if(typeof draftLook!=='undefined'&&draftLook)outfit(draftLook)
    if(typeof meAv!=='undefined'&&meAv){
      if(meAv.look?.[3]!==me.look[3]&&!customizing)meAv.setLook(me.look)
      meAv.setAcc(myEq())
      markDirty()
    }
  }
  return {init,start,register,own,outfit,sync,has,keys,epoch:()=>epoch,known:id=>items.has(id),
    name:id=>items.get(id)?.name,
    gifts:()=>catalog.map(([id,name,cat])=>[id,name+'（'+cat+'）'])}
})()
