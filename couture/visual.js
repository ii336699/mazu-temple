// Couture gift pieces, independent of legacy clothing and the Prism set.
const CoutureVisual=(()=>{
  const tones=[
    ['#ff6328','#ffe888'],['#41ebee','#ffc3ee'],['#ff6084','#ce99ff'],
    ['#769dff','#ffe28a'],['#39ddc8','#a7eaff'],['#ffacc2','#fff0da'],
    ['#62ffae','#faff80'],['#ffa842','#fff1b7'],['#c37bff','#ffd976'],
    ['#f0bbff','#85edff'],['#12edec','#ffce53']
  ]
  const style=v=>Number.isInteger(v)&&v>=77&&v<=87
  const hatId=k=>typeof k==='string'&&/^coutureh(0[0-9]|10)$/.test(k)
  const backId=k=>typeof k==='string'&&/^coutureb(0[0-9]|10)$/.test(k)

  // Load only the images used by equipped pieces. No asynchronous attachment to
  // a character. An image that finishes late can only fill its original texture.
  const images=new Map()
  function acquire(path){
    if(!path)return null
    let ref=images.get(path)
    if(!ref){
      const tex=new T.TextureLoader().load('/couture-v1/'+path,undefined,undefined,()=>{
        if(images.get(path)===ref)images.delete(path)
        console.warn('Couture texture unavailable',path)
      })
      tex.anisotropy=4
      ref={path,tex,refs:0}
      images.set(path,ref)
    }
    ref.refs++
    return ref
  }
  function release(ref){
    if(!ref||--ref.refs||ref.queued)return
    ref.queued=true
    // Hair changes rebuild the avatar synchronously. Share its assets with
    // the new rig rather than issuing the same requests a second time.
    queueMicrotask(()=>{
      ref.queued=false
      if(ref.refs)return
      if(images.get(ref.path)===ref)images.delete(ref.path)
      ref.tex.dispose()
    })
  }
  function protect(group){
    group.userData.noBake=group.userData.noMerge=1
    group.traverse(o=>{
      if(o.material?.userData)o.material.userData.noSnow=1
    })
  }
  function make(av,i,slot){
    const pattern=slot==='cloth'?'cloth/'+i+'.webp':i===10?'regalia.webp':
      (slot==='hat'?[7,9]:[3,4,7]).includes(i)?'cloth/'+i+'.webp':null
    const image=acquire(pattern)
    const piece=TenLoom.create(T,av,i,image?.tex||null,slot)
    piece.groups.forEach(protect)
    return {i,piece,image}
  }
  function drop(av,key){
    const obj=av[key]
    if(!obj)return
    av[key]=null
    if(obj.mount){
      if(av.accHead===obj.mount)av.accHead=null
      obj.mount.parent?.remove(obj.mount)
    }
    if(obj.fx){obj.fx.dispose();release(obj.atlas)}
    obj.piece.dispose()
    release(obj.image)
  }
  function clear(av){
    drop(av,'_coutureHat')
    drop(av,'_coutureBack')
    drop(av,'_coutureCloth')
  }
  function sync(av,eq){
    if(!hatId(eq[0])||av._coutureHat?.i!==Number(eq[0].slice(-2)))drop(av,'_coutureHat')
    const i=backId(eq[4])?Number(eq[4].slice(-2)):-1
    if(av._coutureBack?.i!==i){
      drop(av,'_coutureBack')
      if(i>=0&&window.TenLoom)av._coutureBack=make(av,i,'back')
    }
  }
  function head(av,id){
    if(av._coutureHat)return av._coutureHat.mount
    const mount=new T.Group()
    if(!window.TenLoom)return mount
    // Keep nested pivots (including the tilted watchmaker hat) inside the
    // game's single accessory root so personal fitting and hiding work.
    const rig=Object.create(av)
    rig.head=mount
    av.head.add(mount)
    const cap=av._coutureHat=make(rig,Number(id.slice(-2)),'hat')
    cap.mount=mount
    protect(mount)
    mount.traverse(o=>{if(o.isMesh&&!o.material.transparent)o.userData.hatModel=1})
    return mount
  }
  function outfit(av,v){
    if(!window.TenLoom||!window.AtelierFX)return
    const i=v-77,obj=av._coutureCloth=make(av,i,'cloth')
    for(const hand of av.hands)hand.userData.noBake=1
    av.thread.visible=!!av.hasThread
    obj.atlas=acquire(i===10?'glyphs.webp':'embers.webp')
    const fx=obj.fx=AtelierFX.create(T,av,i,obj.atlas.tex,tones[i])
    protect(fx.group)
    // The world and portrait viewer may render with different cameras.
    // Chain the preview's pixel-size callback, which is needed by all sparkles.
    fx.group.traverse(o=>{
      if(!o.isPoints)return
      const scale=o.onBeforeRender
      o.onBeforeRender=function(r,sc,cam,...rest){
        obj.cam=cam
        scale.call(this,r,sc,cam,...rest)
      }
    })
    fx.update(av.t,0,false,camera)
  }
  function tick(av,step,moving,action){
    if(!av.root.visible)return
    const t=av.t,obj=av._coutureCloth
    if(obj){
      // Let incense, sitting, dancing and props keep the game's hand poses.
      if(action||av.seat>=0){
        const a=av.arms[0].rotation,b=av.arms[1].rotation
        const ax=a.x,az=a.z,bx=b.x,bz=b.z
        const l=av.legs[0].rotation,r=av.legs[1].rotation
        const lx=l.x,rx=r.x,roll=av.torso.rotation.z
        obj.piece.update(t,step,moving)
        a.x=ax;a.z=az;b.x=bx;b.z=bz;l.x=lx;r.x=rx;av.torso.rotation.z=roll
      }else obj.piece.update(t,step,moving)
      obj.fx.update(t,step,moving,obj.cam||camera)
    }
    av._coutureBack?.piece.update(t,step,moving)
    if(av._coutureHat?.mount.visible)av._coutureHat.piece.update(t,step,moving)
  }
  return {style,hatId,head,outfit,sync,clear,tick}
})()
