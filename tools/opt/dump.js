(async()=>{ // inventory + geometry dump of everything standing in the scene
 const T=THREE, gw=MZ_MAPX.gw, geos=new Map(), meshes=[], b=new T.Box3(), c=new T.Vector3(), z=new T.Vector3();
 scene.updateMatrixWorld(true);
 const walk=(o,path,inGw,av)=>{ if(o.userData&&o.userData.isAvatar) av=1; const nm=o.name||""; const pth=nm?path.concat(nm):path; if((o.isMesh)&&o.geometry&&o.geometry.attributes.position&&!o.userData.lodKid){ const g=o.geometry; let e=geos.get(g.uuid); if(!e){ e={i:geos.size,g,n:g.attributes.position.count,ix:g.index?g.index.count:0,users:0}; geos.set(g.uuid,e); } e.users++; const ms=[].concat(o.material), m=ms[0]||{}; let box=null; try{ b.setFromObject(o); b.getCenter(c); b.getSize(z); box=[...c.toArray(),...z.toArray()].map(v=>+v.toFixed(3)); }catch(_){}
   meshes.push({p:pth.join("/"),g:e.i,gw:inGw?1:0,av:av?1:0,inst:o.isInstancedMesh?o.count:0,sk:o.isSkinnedMesh?1:0,mw:o.matrixWorld.toArray(),im:o.isInstancedMesh&&o.count<=4000?Array.from(o.instanceMatrix.array.slice(0,o.count*16)).map(v=>+v.toFixed(4)):null,vis:(()=>{let q=o;while(q){if(!q.visible)return 0;q=q.parent;}return 1;})(),fc:o.frustumCulled?1:0,box,mt:{t:m.type,n:m.name||"",s:m.side,tr:m.transparent?1:0,at:m.alphaTest||0,op:m.opacity,map:m.map?1:0,vc:m.vertexColors?1:0,fs:m.flatShading?1:0,em:m.emissiveIntensity,nm:ms.length,dw:m.depthWrite?1:0},cs:o.castShadow?1:0,obr:o.onBeforeRender!==T.Object3D.prototype.onBeforeRender?1:0,ud:Object.keys(o.userData).slice(0,8).join(","),grp:g.groups?g.groups.length:0,dr:g.drawRange.count===Infinity?0:g.drawRange.count,act:(()=>{let q=o;while(q){if(q.userData&&q.userData.act)return String(q.userData.act);q=q.parent;}return "";})()}); }
  for(const k of o.children) walk(k,pth,inGw||o===gw,av); };
 walk(scene,[],false,0);
 const metas=[]; let parts=[], off=0, file=0; const flush=async()=>{ if(!parts.length) return; const bl=new Blob(parts); await fetch('/geo'+file+'.bin',{method:'POST',body:bl}); file++; parts=[]; off=0; };
 for(const e of geos.values()){ const g=e.g, m={i:e.i,n:e.n,ix:e.ix,u:e.users,f:file,a:{}}; const put=(k,arr)=>{ m.a[k]=[off,arr.length]; parts.push(arr.buffer.slice(arr.byteOffset,arr.byteOffset+arr.byteLength)); off+=arr.byteLength; };
  const F=(at,sz)=>{ const n=at.count, r=new Float32Array(n*sz); for(let i=0;i<n;i++){ r[i*sz]=at.getX(i); if(sz>1) r[i*sz+1]=at.getY(i); if(sz>2) r[i*sz+2]=at.getZ(i); } return r; };
  const A=g.attributes; m.names=Object.keys(A).map(k=>k+":"+A[k].itemSize+(A[k].isInterleavedBufferAttribute?"i":"")); 
  put('position',F(A.position,3)); if(A.normal) put('normal',F(A.normal,3)); if(A.color) put('color',F(A.color,3)); if(A.uv) put('uv',F(A.uv,2)); if(g.index) put('index',new Uint32Array(g.index.array));
  metas.push(m); if(off>6e7) await flush(); }
 await flush(); await fetch('/meta.json',{method:'POST',body:JSON.stringify({geos:metas,meshes})}); return meshes.length+" meshes "+geos.size+" geos "+file+" files";
})()
