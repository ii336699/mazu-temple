/* 手機版地圖減面 (12/24 主委「找出所有還可以優化 並且優化後外型不會有太大差異的東西」)
   phone.wasm (not a program — the name only makes Cloudflare compress it, 5.4 MB → 1.6 MB) holds, for each piece GPT's map code builds,
   which faces can never be seen (inside walls, under tiles, against the ground …), a tidier face list, and simpler copies for far away.
   Made by tools/opt/ from the map itself. A piece is only touched when its size and four of its points match; anything that changed since,
   or a missing file, simply stays as it was. If the map's town / temple files change, run tools/opt again. */
(()=>{ const U=window.MZ_OPT35={on:0,n:0,miss:0,t0:0,t1:0,lod:[],many:[],err:""}; let P=null;
  U.load=url=>P||(P=fetch(url).then(r=>{ if(!r.ok) throw Error("phone "+r.status); return r.arrayBuffer(); }).then(b=>{ const h=new Uint32Array(b,0,2); if(h[0]!==0x4f505431) throw Error("phone 格式"); const H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,8,h[1]))); U.H=H; U.base=8+h[1]+((4-h[1]%4)%4); U.buf=b; return H; }).catch(e=>{ U.err=String(e&&e.message||e); return null; }));
  /* the simpler far copies of a shape drawn many times (lanterns, bulbs …), found by its points; null when it is not one of ours */
  U.far=(T,g)=>{ const A=g&&g.attributes.position; if(!A||A.isInterleavedBufferAttribute) return null; const n=A.count, k=n+"_"+(g.index?g.index.count:0), at=[0,(n*.31)|0,(n*.67)|0,n-1]; const e=U.many.find(e=>e.k===k&&at.every((v,i)=>Math.abs(A.getX(v)-e.s[3*i])<.002&&Math.abs(A.getY(v)-e.s[3*i+1])<.002&&Math.abs(A.getZ(v)-e.s[3*i+2])<.002)); return e?e.l.map((a,i)=>a?{ix:e.b&&e.b[i]||((e.b||(e.b=[]))[i]=new T.BufferAttribute(n<65536?Uint16Array.from(a):a,1)),err:U_err[i]}:null):null; };
  const wait=ms=>new Promise(f=>setTimeout(f,ms));
  U.apply=async(T,gw,keep)=>{ const D=window.MeshoptDecoder; if(!P||!D||!D.supported) return false; await Promise.race([P,wait(9000)]); if(!U.H) return false; await D.ready;
    const dec=r=>{ const a=new Uint32Array(r[2]); D.decodeIndexBuffer(new Uint8Array(a.buffer),r[2],4,new Uint8Array(U.buf,U.base+r[0],r[1])); return a; };
    if(keep) U.geos=[]; const by=new Map(U.H.g.map(e=>[e.k,e])), seen=new Map(), occ=new Map(), use=new Map(); let last=performance.now();
    const all=[]; gw.traverse(o=>{ if(o.isMesh&&o.geometry&&o.geometry.attributes.position) all.push(o); });
    for(const o of all){ const g=o.geometry; let R=seen.get(g); if(R===undefined){ R=null; const A=g.attributes.position, k0=A.count+"_"+(g.index?g.index.count:0), c=occ.get(k0)||0; occ.set(k0,c+1); const e=by.get(k0+"_"+c);
        if(e&&!A.isInterleavedBufferAttribute&&!g.isInstancedBufferGeometry&&!Object.values(g.attributes).some(q=>q.isInstancedBufferAttribute)){ const n=A.count, at=[0,(n*.31)|0,(n*.67)|0,n-1]; let ok=true; for(let i=0;i<4&&ok;i++) ok=Math.abs(A.getX(at[i])-e.s[3*i])<.02&&Math.abs(A.getY(at[i])-e.s[3*i+1])<.02&&Math.abs(A.getZ(at[i])-e.s[3*i+2])<.02;
          if(ok) try{ R=one(g,e); }catch(x){ U.err=U.err||String(x&&x.message||x); R=null; } else U.miss++; }
        if(keep) U.geos.push(g); seen.set(g,R); if(performance.now()-last>12){ await wait(0); last=performance.now(); } }
      if(R&&R.lod) U.lod.push({o,R}); }
    for(const e of U.H.i||[]) try{ U.many.push({k:e.k,s:e.s,l:e.l.map(r=>r?dec(r):null)}); }catch(x){}
    U.on=1; U.buf=null; U.H=null; return true;
    function one(g,e){ const old=g.index?g.index.array:null, n=g.attributes.position.count, nt=(old?old.length:n)/3; let L0, cs=null;
      if(e.c[0].i){ if(e.c.length>1){ cs=e.c.map(c=>dec(c.i)); let m=0; for(const a of cs) m+=a.length; L0=new Uint32Array(m); m=0; for(const a of cs){ L0.set(a,m); m+=a.length; } } else L0=dec(e.c[0].i); }
      else if(e.b){ const bits=new Uint8Array(U.buf,U.base+e.b[0],e.b[1]); let m=0; for(let t=0;t<nt;t++) if(bits[t>>3]>>(t&7)&1) m++; L0=new Uint32Array(3*m); m=0; for(let t=0;t<nt;t++) if(bits[t>>3]>>(t&7)&1) for(let q=0;q<3;q++) L0[m++]=old?old[3*t+q]:3*t+q; }
      else { L0=new Uint32Array(3*nt); for(let i=0;i<3*nt;i++) L0[i]=old?old[i]:i; }
      /* only the points still used, in the order they are used */
      const map=new Int32Array(n).fill(-1), back=new Uint32Array(e.n); let m=0; for(let i=0;i<L0.length;i++){ const v=L0[i]; if(map[v]<0){ if(m>=e.n) throw Error("points"); map[v]=m; back[m++]=v; } L0[i]=map[v]; } if(m!==e.n) throw Error("points "+m+"/"+e.n);
      const IX=a=>new T.BufferAttribute(m<65536?Uint16Array.from(a):a,1), at={}; for(const k in g.attributes){ const A=g.attributes[k], z=A.itemSize, S=A.isInterleavedBufferAttribute?null:A.array, B=new (S?S.constructor:Float32Array)(m*z); for(let i=0;i<m;i++){ const v=back[i]; if(S) for(let q=0;q<z;q++) B[i*z+q]=S[v*z+q]; else { B[i*z]=A.getX(v); if(z>1) B[i*z+1]=A.getY(v); if(z>2) B[i*z+2]=A.getZ(v); if(z>3) B[i*z+3]=A.getW(v); } } at[k]=new T.BufferAttribute(B,z,A.normalized); }
      if(keep) g.userData.mzWas={a:{...g.attributes},i:g.index};
      U.n++; U.t0+=nt; U.t1+=L0.length/3; for(const k in at) g.setAttribute(k,at[k]); g.setIndex(IX(L0)); if(keep) g.userData.mzNow={a:at,i:g.index}; g.computeBoundingSphere(); g.computeBoundingBox();
      if(!e.c.some(c=>c.l)) return {}; const share=(ix,sph)=>{ const l=new T.BufferGeometry(); for(const k in at) l.setAttribute(k,at[k]); l.setIndex(ix); l.boundingSphere=sph; l.boundingBox=g.boundingBox; l.userData.lodOf=g; return l; };
      const ball=ix=>{ const b=new T.Box3(), v=new T.Vector3(), Q=at.position; for(let i=0;i<ix.length;i++) b.expandByPoint(v.fromBufferAttribute(Q,ix[i])); const s=new T.Sphere(); b.getCenter(s.center); let r=0; for(let i=0;i<ix.length;i++) r=Math.max(r,s.center.distanceToSquared(v.fromBufferAttribute(Q,ix[i]))); s.radius=Math.sqrt(r); return s; };
      const lv=(l,sph)=>{ const L=(l||[]).map((r,k)=>r?{g:share(IX(dec(r)),sph),err:U_err[k]}:null); return L; };
      if(cs){ let p=0; return {lod:1,kids:e.c.map((c,i)=>{ const a=L0.slice(p,p+=cs[i].length), s=ball(a); return {g0:share(IX(a),s),L:lv(c.l,s)}; })}; }
      return {lod:1,L:lv(e.c[0].l,g.boundingSphere)}; } };
  let U_err=[.012,.028,.06,.16]; })();
