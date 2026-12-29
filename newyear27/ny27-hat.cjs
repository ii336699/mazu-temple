'use strict'
// Applied after the wardrobe builders. Server-owned inventory is registered by
// CoutureGift, never in the transferable ACC_IDS table or the capsule pool.
module.exports = function ny27Hat(h) {
  const mark='/* ny27:lamb-v4 */'
  if(h.includes(mark))return h
  function patch(key,source){
    const pos=h.indexOf(key)
    if(pos<0||pos!==h.lastIndexOf(key))throw Error('NY27 crown anchor changed: '+key)
    h=h.slice(0,pos)+source+h.slice(pos+key.length)
  }
  const fit='HAT_FIT0.shiming71={...HAT_FIT.shiming71};'
  patch(fit,fit+`
${mark}
HAT_FIT.hb_ny27={w:.67,x:0,y:0,z:0,hc:.6}
HAT_FIT0.hb_ny27={...HAT_FIT.hb_ny27}
`)
  const build='function buildAccHead(id){'
  patch(build,`// The V4 GLB origin is already at head centre. Keep the outer group
// exclusively for personal fit and the game's alternate head shape.
function ny27Crown(){
  const mount=new T.Group()
  mount.name="NY27_Lamb"
  mount.userData.noMerge=mount.userData.noBake=1
  const state=mount._ny27={fx:null,off:false,closed:false}
  mount.ready=Promise.resolve().then(()=>{
    if(!state.closed)return window.NY27.load('crown')
  }).then(item=>{
    if(state.closed||!mount.parent)return
    if(!item)throw Error('Missing NY27 crown')
    const f=HAT_FIT.hb_ny27, scale=f.w/.67
    item.position.set(f.x||0,f.y||0,f.z||0)
    item.rotation.set(f.rx||0,f.ry||0,f.rz||0)
    item.scale.set(scale*(f.xs||1),scale*(f.ys||1),scale*(f.zs||1))
    item.traverse(o=>{
      if(!o.isMesh)return
      o.userData.hatModel=o.userData.noMerge=o.userData.noBake=1
      o.castShadow=false
      for(const m of Array.isArray(o.material)?o.material:[o.material])if(m?.userData)m.userData.noSnow=1
    })
    mount.add(item)
    // Fit the label and hair against the solid crown, not billboard vertices.
    mount.userData.onReady?.()
    try{
      const sparks=new T.Group()
      sparks.userData.noMerge=sparks.userData.noBake=1
      sparks.position.set(f.ex||0,f.ey||0,f.ez||0)
      sparks.scale.setScalar(f.es||1)
      item.add(sparks)
      state.fx=window.NY27.createCrownFX(T,sparks)
      state.fx.update(.5,true)
    }catch(e){console.warn('星願小羊煙火',e)}
    return item
  }).catch(e=>{
    if(state.closed||!mount.parent)return
    console.warn('星願小羊',e)
    if(meAv?.accHead===mount)toast('小羊頭飾載入失敗，請從背包重新穿戴',3000)
  })
  return mount
}
function ny27CrownTick(av){
  const g=av.accHead,s=g._ny27
  if(!s.fx||s.closed)return
  const off=!av.root.visible||!g.visible||(av.real&&!av.isMe&&av.pos.distanceToSquared(meAv.pos)>625)
  if(off&&s.off)return
  s.off=off
  s.fx.update(av.t,!off)
}
function ny27CrownDrop(g){
  const s=g._ny27
  if(s.closed)return
  s.closed=true
  // Each mount owns just the particles. The GLB resources remain cached.
  s.fx?.dispose()
  s.fx=null
  g.userData.onReady=null
}
${build} if(id==="hb_ny27")return ny27Crown();`)
  // update() also runs on avatars in the home and alternate mini-game scenes.
  const tick='update(dt){ this.t+=dt; if(this.isMe&&dt>0)'
  patch(tick,'update(dt){ this.t+=dt; if(this.accHead?._ny27)ny27CrownTick(this); if(this.isMe&&dt>0)')
  for(const marker of ['try{ if(this.accHead&&window.TwinRavens)','try{ window.TwinRavens&&window.TwinRavens.dispose(this.accHead);']){
    patch(marker,'if(this.accHead?._ny27)ny27CrownDrop(this.accHead); '+marker)
  }
  return h
}
