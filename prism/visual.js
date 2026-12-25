// Prism V13. Keep effects on their own joints, outside the remote-avatar bake.
const PrismVisual=(()=>{
  function protect(node){
    node.userData.noBake=node.userData.noMerge=1
    node.traverse(o=>{if(o.material?.userData)o.material.userData.noSnow=1})
  }
  function removeHead(av){
    const fx=av._prismHat
    if(!fx)return
    if(av.accHead===fx.group)av.accHead=null
    av._prismHat=null
    fx.dispose()
  }
  function clear(av){
    removeHead(av)
    if(av._prismBack){av._prismBack.dispose();av._prismBack=null}
    if(av._prismGown){
      av._prismGown.dispose()
      av._prismGown=null
      av._prismLace?.dispose()
      av._prismLace=null
    }
  }
  function sync(av,eq){
    if(eq[0]!=='prismhat')removeHead(av)
    if(eq[4]==='prismpibo'&&window.PrismPibo){
      av._prismBack=window.PrismPibo.sync(T,av,window.PrismPibo.item.id)
      protect(av._prismBack.group)
    }else if(av._prismBack){av._prismBack.dispose();av._prismBack=null}
  }
  function head(av){
    if(av._prismHat)return av._prismHat.group
    if(!window.PrismButterfly)return new T.Group()
    const fx=av._prismHat=window.PrismButterfly.create(T,av.head,{count:!av.isMe&&Q.phone?8:16})
    fx.crown.userData.hatModel=1
    protect(fx.group)
    // Read the active camera, including interiors and portrait/close-up views.
    fx.spark.onBeforeRender=(r,sc,cam)=>{
      fx.spark.material.uniforms.px.value=r.domElement.height*cam.projectionMatrix.elements[5]*.5
    }
    window.fitPrismHair({head:av.head,hairId:av.look[1]},fx)
    return fx.group
  }
  function gown(av){
    if(!window.PrismGown||!window.PrismButterfly)return
    // The sleeve butterflies need the pattern even when the circlet is off.
    const lace=av._prismLace=window.PrismButterfly.createLace(T)
    av._prismGown=window.PrismGown.create(T,av,{lace})
    av._prismGown.groups.forEach(protect)
    for(const hand of av.hands)hand.userData.noBake=1
    av.thread.visible=!!av.hasThread
  }
  function tick(av,step,moving,action){
    if(!av.root.visible)return
    const t=av.t,fx=av._prismHat,dress=av._prismGown
    if(dress){
      // V13 animates the limbs too. Respect the game's prayer, seat, dance
      // and prop poses while keeping the cloth shader and cuffs alive.
      if(action){
        const a=av.arms[0].rotation,b=av.arms[1].rotation
        const ax=a.x,az=a.z,bx=b.x,bz=b.z
        const l=av.legs[0].rotation,r=av.legs[1].rotation
        const lx=l.x,rx=r.x,roll=av.torso.rotation.z
        dress.update(t,step,moving)
        a.x=ax;a.z=az;b.x=bx;b.z=bz;l.x=lx;r.x=rx;av.torso.rotation.z=roll
      }else dress.update(t,step,moving)
    }
    if(av._prismBack)av._prismBack.update(t,moving)
    if(fx&&fx.group.visible){
      const far=!av.isMe&&av.root.parent===scene&&camera.position.distanceToSquared(av.root.position)>22*22
      if(fx.wing.visible===far)fx.butterflies(!far)
      fx.update(t,fx.spark.material.uniforms.px.value,moving&&!far)
    }
  }
  return {head,sync,gown,tick,clear}
})()
