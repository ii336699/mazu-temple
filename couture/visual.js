// Couture gift pieces, independent of legacy clothing and the Prism set.
const CoutureVisual=(()=>{
  const tones=[
    ['#ff6328','#ffe888'],['#41ebee','#ffc3ee'],['#ff3f62','#ffbeb4'],
    ['#769dff','#ffe28a'],['#70baff','#e9f9ff'],['#ffacc2','#fff0da'],
    ['#62ffae','#faff80'],['#ff8f3c','#ffe2aa'],['#ce83ff','#ffda64'],
    ['#7edbff','#fdf7ff'],['#12edec','#ffce53']
  ]
  const style=v=>Number.isInteger(v)&&v>=77&&v<=88
  const hatId=k=>k==='fortunecrown'||typeof k==='string'&&/^coutureh(0[0-9]|1[01])$/.test(k)
  const backId=k=>typeof k==='string'&&/^coutureb(0[0-9]|1[01])$/.test(k)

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
    const pattern=i===11?'cloth/11-feather.webp':slot==='cloth'?'cloth/'+i+'.webp':i===10?'regalia.webp':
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
    if(!hatId(eq[0])||av._coutureHat?.i!==(eq[0]==='fortunecrown'?eq[0]:Number(eq[0].slice(-2))))drop(av,'_coutureHat')
    const i=backId(eq[4])?Number(eq[4].slice(-2)):-1
    if(av._coutureBack?.i!==i){
      drop(av,'_coutureBack')
      if(i>=0&&window.TenLoom)av._coutureBack=make(av,i,'back')
    }
  }
  // Use a separate loader registry so legacy hb_twinravens keeps its own
  // ownership and per-avatar tick. The slot, not the loaded GLB, is reparented.
  function crown(av,mount){
    const R=window.CoutureRaven
    if(!R)throw Error('CoutureRaven loader missing')
    const trail=new T.Group()
    trail.name='CoutureRavenTrail'
    Object.assign(trail.userData,{noMerge:1,noBake:1,mapKeep:1,mzRC:'g'})
    const model=R.create(T,trail,R.defaults)
    mount.add(model)
    protect(mount)
    let fx=null,last=null,dead=false
    function reset(){
      if(last!==null)fx?.resetTrail()
      last=null
      trail.visible=false
    }
    const piece={
      reset,
      update(t,_step,walk){
        if(!fx||dead)return
        if(!mount.visible||!av.root.visible||!mount.parent){reset();return}
        let world=av.root
        while(world.parent&&!world.isScene)world=world.parent
        if(!world.isScene){reset();return}
        if(trail.parent!==world){reset();world.add(trail)}
        trail.visible=true
        if(last!==null&&(t<last||t-last>.4))fx.resetTrail()
        const dt=last===null?1/60:Math.min(.08,Math.max(0,t-last))
        last=t
        fx.update(dt,!!walk&&(av.flyCur||0)<.3&&(av.seat??-1)<0)
      },
      dispose(){
        dead=true
        R.dispose(model)
        mount.remove(model)
        trail.parent?.remove(trail)
        fx=null
      }
    }
    const obj={i:11,mount,piece}
    obj.ready=R.ready(model).then(loaded=>{
      if(!loaded||dead||av._coutureHat!==obj)return
      fx=loaded
      trGlow(fx.root)
      protect(mount)
      fx.setHalo(true)
      fx.setTrail(true)
      if(typeof accLiftFit==='function'&&av.accHead===mount)accLiftFit(av)
      return fx
    })
    av._coutureHat=obj
    return mount
  }
  // Load the crown only while worn, including in dressing rooms and portraits.
  function fortune(av,mount){
    protect(mount)
    let dead=false,live=null
    const piece={
      update(t,step,walking){live?.update(t,!!walking)},
      dispose(){dead=true;live?.dispose();live=null}
    }
    const obj=av._coutureHat={i:'fortunecrown',mount,piece}
    const current=()=>!dead&&av._coutureHat===obj&&av.accHead===mount&&mount.parent===av.head
    obj.ready=import('/fortune-v1/crown.mjs').then(async api=>{
      if(!current())return
      const result=await api.attach(T,renderer,scene,mount,current)
      if(!result)return
      if(!current()){result.dispose();return}
      live=result
      protect(mount)
      if(typeof accLiftFit==='function')accLiftFit(av)
      return live
    }).catch(error=>{
      if(current())console.warn('Fortune crown unavailable',error)
    })
    return mount
  }
  function head(av,id){
    if(av._coutureHat)return av._coutureHat.mount
    const mount=new T.Group()
    if(id==='fortunecrown')return fortune(av,mount)
    if(!window.TenLoom)return mount
    if(id==='coutureh11')return crown(av,mount)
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
    // Look 11 has its own halo, trail and mantle, so the particle atlas has no row for it.
    // Its black mist and red lightning live in storm.js.
    if(i===11){
      if(!window.RavenStorm)return
      obj.atlas=acquire('mist.webp')
      const storm=obj.fx=window.RavenStorm.create(T,av,obj.atlas.tex)
      protect(storm.group)
      storm.group.traverse(o=>{if(o.isMesh)o.onBeforeRender=(r,sc,cam)=>{obj.cam=cam}})
      storm.update(av.t,0,false,camera)
      return
    }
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
    if(!av.root.visible){av._coutureHat?.piece.reset?.();return}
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
      obj.fx?.update(t,step,moving,obj.cam||camera)
    }
    av._coutureBack?.piece.update(t,step,moving)
    if(av._coutureHat?.mount.visible)av._coutureHat.piece.update(t,step,moving)
    else av._coutureHat?.piece.reset?.()
  }
  return {style,hatId,head,outfit,sync,clear,tick}
})()
