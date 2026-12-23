(()=>{ const T=THREE, M=MZ_MAPX, U=MZ_OPT35, W=480,H=480; gameAsleep=true;
 const users=new Map(); M.gw.traverse(o=>{ if(o.isMesh&&!o.userData.lodKid){ let g=o.geometry; if(g.userData.lodOf) g=g.userData.lodOf; (users.get(g)||users.set(g,[]).get(g)).push(o); } });
 M.gw.traverse(o=>{ if(!o.userData.lodSplit) o.layers.enable(0); });
 const byO=new Map(); for(const e of M.lod){ const k=e.parent||e.o; (byO.get(k)||byO.set(k,[]).get(k)).push(e); }
 const cam=new T.PerspectiveCamera(34.6,1,.08,600), rt=new T.WebGLRenderTarget(W,H,{samples:4,stencilBuffer:true}); rt.texture.encoding=renderer.outputEncoding; const F=770;
 const set=(g,on)=>{ const w=g.userData.mzWas,n=g.userData.mzNow; if(!w) return; const s=on?n:w; for(const k in s.a) g.setAttribute(k,s.a[k]); g.setIndex(s.i); for(const o of users.get(g)||[]){ const L=byO.get(o); if(!L) continue; const kids=!!L[0].parent; if(kids){ if(on) o.layers.disableAll(); else o.layers.enable(0); } for(const e of L){ if(kids) e.o.visible=!!on; if(!on){ if(!kids) o.geometry=g; continue; }
    const c=e.g0.boundingSphere.center.clone().applyMatrix4(o.matrixWorld), d=Math.max(.1,cam.position.distanceTo(c)-e.g0.boundingSphere.radius*o.matrixWorld.getMaxScaleOnAxis()); let lv=0; for(let k=e.L.length-1;k>=0;k--){ const l=e.L[k]; if(l&&l.err*F/d<.9){ lv=k+1; break; } } e.o.geometry=lv?e.L[lv-1].g:e.g0; e.lvT=lv; } } };
 const snap=()=>{ const p=renderer.getRenderTarget(); renderer.setRenderTarget(rt); renderer.render(scene,cam); const b=new Uint8Array(W*H*4); renderer.readRenderTargetPixels(rt,0,0,W,H,b); renderer.setRenderTarget(p); return b; };
 const cv=document.createElement("canvas"); cv.width=W; cv.height=H; const cx=cv.getContext("2d");
 const jpg=b=>{ const im=cx.createImageData(W,H); for(let y=0;y<H;y++) im.data.set(b.subarray((H-1-y)*W*4,(H-y)*W*4),y*W*4); for(let i=3;i<im.data.length;i+=4) im.data[i]=255; cx.putImageData(im,0,0); return cv.toDataURL("image/jpeg",.86).slice(23); };
 const diff=(a,b)=>{ let n=0,sum=0; for(let y=1;y<H-1;y++) for(let x=1;x<W-1;x++){ let m=0; for(let c=0;c<3;c++){ let s=0; for(let j=-1;j<2;j++) for(let i=-1;i<2;i++){ const k=((y+j)*W+x+i)*4+c; s+=a[k]-b[k]; } s=Math.abs(s)/9; if(s>m) m=s; } sum+=m; if(m>28) n++; } return [n/((W-2)*(H-2)),sum/((W-2)*(H-2))]; };
 const look=v=>{ cam.position.set(v[0],v[1],v[2]); cam.lookAt(v[3],v[4],v[5]); cam.updateMatrixWorld(); try{ M.zone.update(performance.now()/1000,.02,cam,renderer); }catch(e){ window.__zu=String(e); } };
 window.AB={set,look,snap,diff,jpg,cam,users,byO,geos:U.geos,
  one:(gi,V,img)=>{ const g=U.geos[gi]; if(!g||!g.userData.mzWas) return null; const R=[]; const shown=()=>(users.get(g)||[]).some(o=>{ let q=o; while(q){ if(!q.visible) return false; q=q.parent; } return true; }); for(const v of V){ look(v); const sh=shown(); set(g,0); const a=snap(); set(g,1); const b=snap(); const d=diff(a,b); const lv=(byO.get(users.get(g)[0])||[]).map(e=>e.lvT); R.push({sh,d,lv:lv.length?Math.min(...lv):0,a:img?jpg(a):0,b:img?jpg(b):0}); } return R; },
  all:on=>{ for(const g of U.geos) if(g.userData.mzWas) set(g,on); } };
 return U.geos.length; })()
