/* 新地圖遠景簡化（背景執行緒）：收到一件的點和面，回傳誤差 2 cm／8 cm 的簡化面表；大件的先切成一塊一塊（各自有自己的簡化）。
   另外「空殼」：一件縮成誤差約半公尺、只剩外型的小網格（自己的點，不跟原件共用）。用 meshoptimizer（MIT）。 */
importScripts("meshopt_simplifier.js?v=1");
const weld=(pos,nrm)=>{ const n=pos.length/3, key=new Map(), w=new Uint32Array(n); for(let i=0;i<n;i++){ const k=Math.round(pos[3*i]*1e4)+","+Math.round(pos[3*i+1]*1e4)+","+Math.round(pos[3*i+2]*1e4)+(nrm?","+Math.round(nrm[3*i]*50)+","+Math.round(nrm[3*i+1]*50)+","+Math.round(nrm[3*i+2]*50):""); const j=key.get(k); if(j==null){ key.set(k,i); w[i]=i; } else w[i]=j; } return w; };
const simp=(idx,pos,errs)=>errs.map(err=>{ const [ix]=MeshoptSimplifier.simplify(idx,pos,3,0,err,["LockBorder","ErrorAbsolute"]); return ix.length>idx.length*.8||ix.length<3?null:ix; });
const sphere=(ix,pos)=>{ let x0=1e9,y0=1e9,z0=1e9,x1=-1e9,y1=-1e9,z1=-1e9; for(let i=0;i<ix.length;i++){ const v=ix[i]*3, x=pos[v], y=pos[v+1], z=pos[v+2]; if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; if(z<z0)z0=z; if(z>z1)z1=z; } const c=[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2]; let r=0; for(let i=0;i<ix.length;i++){ const v=ix[i]*3, d=Math.hypot(pos[v]-c[0],pos[v+1]-c[1],pos[v+2]-c[2]); if(d>r) r=d; } return [c,r]; };
onmessage=async e=>{ const {id,pos,idx0,nrm,errs,cell,shell}=e.data; try{ await MeshoptSimplifier.ready; const n=pos.length/3;
  if(shell){ /* 空殼: weld by position only, simplify hard, keep only the points still used */
    const w=weld(pos,null); const idx=idx0?Uint32Array.from(idx0,v=>w[v]):(()=>{ const a=new Uint32Array(n); for(let i=0;i<n;i++) a[i]=w[i]; return a; })();
    let [ix]=MeshoptSimplifier.simplify(idx,pos,3,0,shell,["ErrorAbsolute"]); if(ix.length>idx.length*.6) [ix]=MeshoptSimplifier.simplify(idx,pos,3,Math.max(3,Math.floor(idx.length*.15/3)*3),1e9,[]);
    const map=new Int32Array(n).fill(-1); let m=0; for(let i=0;i<ix.length;i++){ if(map[ix[i]]<0) map[ix[i]]=m++; } const sp=new Float32Array(m*3), si=new Uint32Array(ix.length);
    for(let i=0;i<n;i++){ const j=map[i]; if(j>=0){ sp[3*j]=pos[3*i]; sp[3*j+1]=pos[3*i+1]; sp[3*j+2]=pos[3*i+2]; } } for(let i=0;i<ix.length;i++) si[i]=map[ix[i]];
    postMessage({id,sp,si},[sp.buffer,si.buffer]); return; }
  const base=idx0||(()=>{ const a=new Uint32Array(n); for(let i=0;i<n;i++) a[i]=i; return a; })();
  const wi=idx0?idx0:(()=>{ const w=weld(pos,nrm), a=new Uint32Array(n); for(let i=0;i<n;i++) a[i]=w[i]; return a; })();
  if(!cell){ const out=simp(wi,pos,errs); postMessage({id,out},out.filter(Boolean).map(a=>a.buffer)); return; }
  const T=base.length/3, cellOf=new Int32Array(T), cnt=new Map();
  for(let t=0;t<T;t++){ let x=0,z=0; for(let k=0;k<3;k++){ const v=base[3*t+k]*3; x+=pos[v]; z+=pos[v+2]; } const key=Math.floor(x/3/cell)*65536+Math.floor(z/3/cell); cellOf[t]=key; cnt.set(key,(cnt.get(key)||0)+1); }
  const minT=Math.max(2000,T/24); const groupOf=new Map(); let gid=0, rest=-1; for(const [k,c] of cnt){ if(c>=minT) groupOf.set(k,gid++); else { if(rest<0) rest=gid++; groupOf.set(k,rest); } }
  const G=gid, sizes=new Uint32Array(G); for(let t=0;t<T;t++) sizes[groupOf.get(cellOf[t])]++;
  const bA=[...sizes].map(s=>new Uint32Array(s*3)), wA=[...sizes].map(s=>new Uint32Array(s*3)), fill=new Uint32Array(G);
  for(let t=0;t<T;t++){ const g=groupOf.get(cellOf[t]), f=fill[g]++; for(let k=0;k<3;k++){ bA[g][3*f+k]=base[3*t+k]; wA[g][3*f+k]=wi[3*t+k]; } }
  const chunks=[], tr=[]; for(let g=0;g<G;g++){ const l=simp(wA[g],pos,errs), [c,r]=sphere(bA[g],pos); chunks.push({base:bA[g],l,c,r}); tr.push(bA[g].buffer); l.forEach(a=>a&&tr.push(a.buffer)); }
  postMessage({id,chunks},tr);
}catch(x){ postMessage({id,out:[null,null],err:String(x&&x.message||x)}); } };
