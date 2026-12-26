'use strict'
// node couture/test-storm.cjs tools/test/sim/lib/three.min.js
// Two minutes of the Silver Raven's mist and lightning, without a screen: every strike must be one
// soft swell (no flicker), stay outside the coat and above the floor, follow the figure when it sits,
// hops or lies down, and leave nothing behind.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const T=require(path.resolve(process.argv[2]))
const source=fs.readFileSync(path.join(__dirname,'storm.js'),'utf8')
function storm(phone){
  const window={MZ_PHONE:phone}
  new Function('window',source)(window)
  return window.RavenStorm
}
for(const phone of [false,true]){
  const make=storm(phone).create,root=new T.Group(),parts=new T.Group(),atlas=new T.Texture()
  root.add(parts)
  const av={root,parts},camera=new T.PerspectiveCamera(40,1,.1,200)
  camera.position.set(0,1.5,5)
  const fx=make(T,av,atlas),[cloud,lines]=fx.group.children
  assert.equal(fx.group.parent,root)
  assert.equal(fx.group.children.length,2,'two draw calls')
  const pulse=lines.material.uniforms.pulse.value,at=lines.geometry.attributes.position.array
  const glow=cloud.material.uniforms.bolts.value,SPAN=27*2
  const rate=1/30,old=pulse.map(()=>0),slope=pulse.map(()=>0),peaks=pulse.map(()=>0),strikes=pulse.map(()=>0),top=pulse.map(()=>0)
  let busy=0,steps=0
  const pose=[[0,0],[-.27,0],[.26,0],[.16,-1.5]]
  for(let t=3;t<123;t+=rate){
    const [y,tip]=pose[Math.floor(t/30)%4]
    parts.position.y=y;parts.rotation.x=tip
    camera.position.set(5*Math.sin(t*.1),1.5,5*Math.cos(t*.1))
    root.updateMatrixWorld(true);camera.updateMatrixWorld(true)
    fx.update(t,rate,t%8<4,camera)
    assert.equal(fx.group.position.y,0,'the mist stays on the ground')
    if(tip)assert(fx.group.position.z<-.3,'the mist lies under the body')
    let now=0
    pulse.forEach((p,i)=>{
      assert(p.y>=0&&p.y<=1)
      const d=p.y-old[i]
      // One rise, one fall. Never up again inside a strike, never a jump.
      assert(Math.abs(d)<.42,'a strike must swell, not snap')
      if(old[i]===0&&p.y>0){strikes[i]++;peaks[i]=0}
      if(slope[i]>0&&d<0)peaks[i]++
      assert(peaks[i]<=1,'a strike must not flicker')
      if(d)slope[i]=d
      if(p.y===0)slope[i]=0
      old[i]=p.y;top[i]=Math.max(top[i],p.y)
      if(p.y>.3)now++
      assert.equal(glow[i].w,p.y,'the mist glows with its own strike')
      if(p.y>0)for(let k=i*SPAN;k<(i+1)*SPAN;k++){
        const x=at[k*3],h=at[k*3+1],z=at[k*3+2]
        assert(Number.isFinite(x+h+z))
        assert(h>=.02&&h<1.3,'height '+h)
        assert(Math.hypot(x,z)<1.15,'reach')
      }
    })
    busy+=now;steps++
  }
  assert(strikes.every(n=>n>15&&n<90),'strikes '+strikes)
  assert(top.every(v=>v>.9))
  assert(busy/steps>.25&&busy/steps<3,'busy '+busy/steps)
  // The clock of a returning character jumps by minutes. No storm to catch up.
  fx.update(999,rate,false,camera)
  assert(pulse.every(p=>p.y===0||p.y<=1))
  const before=lines.geometry.attributes.position.version
  fx.update(999.03,rate,false,camera)
  assert(lines.geometry.attributes.position.version-before<=1)
  // Hidden means idle.
  fx.group.visible=false
  const still=cloud.material.uniforms.time.value
  fx.update(1000,rate,false,camera)
  assert.equal(cloud.material.uniforms.time.value,still)
  // Nothing stays behind.
  let gone=0
  for(const m of [cloud,lines]){m.geometry.addEventListener('dispose',()=>gone++);m.material.addEventListener('dispose',()=>gone++)}
  fx.dispose()
  assert.equal(gone,4)
  assert.equal(root.children.length,1)
}
console.log('storm ok')
