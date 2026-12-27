// audio-fix only. Reuse the fit page mesh so preview and gameplay cannot drift.
module.exports = function headV2(H) {
  // Same slot as the live head selector. Leave slots 15–17 reserved for hair dye.
  H('const LOOK_RANGE=[', 'const HEADS=["圓頭","新頭型"];\nconst LOOK_RANGE=[')
  H('GEAR.length,NOSES.length,12];','GEAR.length,NOSES.length,12,1,1,1,HEADS.length];')
  H('LOOK_RANGE.map((n,i)=>','LOOK_RANGE.map((n,i)=>i>14?0:')
  H('draftLook=randomLook(!!me.sp);','const hd=draftLook?draftLook[18]|0:0; draftLook=randomLook(!!me.sp); draftLook[18]=hd;')
  H('if(lookTab==="face") body+=swRow("膚色"', 'if(lookTab==="face") body+=chipRow("頭型",18,HEADS)+swRow("膚色"')

  // Round-head codes stay byte-identical. This branch has an optional 24-bit clothing
  // dye. Terminate it before the reserved eye unlock flag and optional 2-bit head ID.
  const dye='if(Dye55.custom(me.look[14])){put(1,1);put(me.look[14]-16,24)}'
  H(dye,dye+'else if(me.look[18]) put(0,1); if(me.look[18]){ put(0,1); put(1,1); put(me.look[18],2); }')
  H('if(bits.length-p>=25&&get(1))look[14]=16+get(24);',
    'if(p<bits.length&&get(1)&&bits.length-p>=24) look[14]=16+get(24); if(bits.length-p>=4&&!get(1)&&get(1)) look[18]=Math.min(HEADS.length-1,get(2));')

  H('function refineAvatar(av,l,out,acc){',String.raw`
const HeadV2=(()=>{
  const fit={size:0.94,widthX:0.995,heightY:1,depthZ:1,offsetX:0,offsetY:0.006,offsetZ:-0.025,pitchXDeg:2};
  const wait=new Set(), shellScale=new T.Vector3(1,1.0515,1.087);
  let meshes=null, loading=false;
  function failed(){
    loading=false;
    const local=[...wait].some(a=>a.isMe&&a.look[18]===1);
    wait.clear();
    if(local) toast("新頭型未載入，請重新選取一次",2500);
  }
  function load(){
    if(loading) return;
    if(!T.GLTFLoader) return failed();
    loading=true;
    new T.GLTFLoader().load("head-fit/head-v2.glb",({scene})=>{
      const pair={};
      for(const name of ["hi","lo"]){
        const g=scene.getObjectByName(name)?.geometry,c=g?.attributes.color;
        if(!c||!g.attributes.uv) return failed();
        // Convert the GLB's normalized RGBA bytes to the same linear RGB used by the fitter.
        const rgb=new Float32Array(c.count*3);
        for(let i=0;i<c.count;i++) for(let j=0;j<3;j++) rgb[3*i+j]=c.array[c.itemSize*i+j]/255;
        g.setAttribute("color",new T.BufferAttribute(rgb,3));
        pair[name]=g;
      }
      meshes=pair; loading=false;
      const pending=[...wait]; wait.clear();
      for(const a of pending){
        if(!a.root.parent||a.look[18]!==1||a._h2) continue;
        try{ a.setLook(a.look); }catch(e){ console.warn("head-v2",e); }
      }
    },undefined,failed);
  }
  function shell(g,extraZ=0){
    g.scale.multiply(shellScale);
    g.position.multiply(shellScale);
    g.position.z+=.002+extraZ;
  }
  function dress(av,first){
    if(!meshes){ wait.add(av); load(); return; }
    const h=av.head, face=h.children[0];
    // Keep the shoe details from refineAvatar, remove only the original ears and nose.
    h.children.slice(first).forEach(o=>h.remove(o));
    face.geometry=av.isMe?meshes.hi:meshes.lo;
    face.scale.set(1,1,1);
    face.material.vertexColors=true;
    av._h2=true;
    for(const g of h.children){
      if(g.name.startsWith("hair-")) shell(g,({29:-.012,31:-.016})[av.look[1]]||0);
      if(g.name.startsWith("hat-")) shell(g);
    }
    // Poses overwrite av.head.rotation every frame. Keep the fitted rest angle on
    // the parent and width in the head's local axes, including future attachments.
    const mount=new T.Group();
    mount.name="head-v2-mount";
    mount.position.copy(h.position);
    mount.position.x+=fit.offsetX; mount.position.y+=fit.offsetY; mount.position.z+=fit.offsetZ;
    mount.rotation.x=T.MathUtils.degToRad(fit.pitchXDeg);
    h.parent.add(mount); mount.add(h);
    h.position.set(0,0,0);
    h.scale.set(fit.size*fit.widthX,fit.size*fit.heightY,fit.size*fit.depthZ);
  }
  return {dress,shell};
})();
function refineAvatar(av,l,out,acc){`)
  H('refineAvatar(this,l,out,acc);',
    'this._h2=false; const firstDetail=this.head.children.length; refineAvatar(this,l,out,acc); if(l[18]===1) HeadV2.dress(this,firstDetail);')
  // pfHat resets the group's scale and position each time, including fine tuning.
  H('(p?p[3]:0)-(s-1)*(F.z||0)); }','(p?p[3]:0)-(s-1)*(F.z||0)); if(av._h2) HeadV2.shell(g); }')
  // Both detail levels have the lip surface at z=.286 in V2 model space.
  H('this.accMouth.position.set(0,-.15,.215);','this.accMouth.position.set(0,-.15,this._h2 ? .286 : .215);')
}
