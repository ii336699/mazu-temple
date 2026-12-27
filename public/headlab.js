/* 新頭型試裝（只有測試網址會載入，見 index.html 的 HEADLAB_ON）
   - head-v2.glb＝主委 12/27 20:46 給的 Tianhou-Head-V2-Lite（一個面都沒改），取代玩家自己的頭；也可以在面板換別的 .glb／.gltf／.obj／.stl。
     五官用同一張臉的貼圖，從正前方平平地投上去（跟模型自己的貼圖座標同一種做法），所以眼睛、嘴巴、腮紅、眼鏡、微調全部照用；
     後半邊的面固定用膚色。模型自己的耳朵、鼻子和深淺（COLOR_0）都留著。
   - 頭髮、頭飾掛在同一個 av.head 底下，另外給一組頭髮的大小和位置。
   - 模型留在這台裝置（IndexedDB），不會上傳。*/
window.HEADLAB_INIT=({T,HANDLERS,PF_R,relook,rerender,toast,skin})=>{
  const LS="mz.headlab2", W0=.538, H0=.533, ZF=.2496, EY=-.075; /* 原本的頭：寬、高、臉前面的 z；眼睛那一排在頭上的高度 */
  const HEAD0={s:1,w:1,h:1,d:1,y:0,z:0,ry:0,qx:0,qy:0}, FACE0={fs:1,fy:0}, HAIR0={hs:1,hw:1,hh:1,hd:1,hy:0,hz:0};
  const P=Object.assign({use:"v2",o:{v2:{ears:0,nose:0,back:0},mine:{ears:0,nose:0,back:0}}},HEAD0,FACE0,HAIR0); try{ Object.assign(P,JSON.parse(localStorage.getItem(LS)||"{}")); }catch(e){}
  const O=()=>P.o[P.use]||{}; let mine=null, built=null, builtKey="";
  const keep=()=>{ try{ localStorage.setItem(LS,JSON.stringify(P)); }catch(e){} };
  /* ---- 留在這台裝置 ---- */
  const db=fn=>new Promise((ok,no)=>{ const r=indexedDB.open("mz-headlab",1); r.onupgradeneeded=()=>r.result.createObjectStore("m"); r.onerror=()=>no(r.error); r.onsuccess=()=>{ const t=r.result.transaction("m","readwrite"), q=fn(t.objectStore("m")); t.oncomplete=()=>{ r.result.close(); ok(q.result); }; t.onerror=()=>no(t.error); }; });
  db(s=>s.get("head")).then(v=>{ if(v&&v.pos){ mine=v; relook(); rerender(); } else if(P.use==="mine"){ P.use="v2"; relook(); rerender(); } }).catch(()=>{ if(P.use==="mine"){ P.use="v2"; relook(); } });
  /* ---- 讀檔 ---- */
  function fromGLB(buf){ return new Promise((ok,no)=>{ const gl=new T.GLTFLoader(); if(window.MeshoptDecoder) gl.setMeshoptDecoder(window.MeshoptDecoder);
    gl.parse(buf,"",g=>{ try{ g.scene.updateMatrixWorld(true); const V=[], I=[], C=[]; let n=0; const v=new T.Vector3();
      g.scene.traverse(o=>{ if(!o.isMesh||!o.geometry.attributes.position) return; const a=o.geometry.attributes.position, ar=a.isInterleavedBufferAttribute?a.data.array:a.array, k=a.normalized?1/(ar instanceof Int16Array?32767:ar instanceof Uint16Array?65535:ar instanceof Int8Array?127:ar instanceof Uint8Array?255:1):1, c=a.count, out=new Float32Array(c*3);
        for(let i=0;i<c;i++){ v.set(a.getX(i)*k,a.getY(i)*k,a.getZ(i)*k).applyMatrix4(o.matrixWorld); out[i*3]=v.x; out[i*3+1]=v.y; out[i*3+2]=v.z; } V.push(out); const ca=o.geometry.attributes.color, co=new Float32Array(c*3).fill(1); if(ca){ const f=ca.array instanceof Uint8Array?1/255:ca.array instanceof Uint16Array?1/65535:1; for(let i=0;i<c;i++){ co[i*3]=ca.getX(i)*f; co[i*3+1]=ca.getY(i)*f; co[i*3+2]=ca.getZ(i)*f; } } C.push(co);
        const ix=o.geometry.index, m=ix?ix.count:c, J=new Uint32Array(m); for(let i=0;i<m;i++) J[i]=n+(ix?ix.getX(i):i); I.push(J); n+=c; });
      const J=join(V,I); J.col=join(C,[]).pos; ok(J); }catch(e){ no(e); } },no); }); }
  const join=(V,I)=>{ const pos=new Float32Array(V.reduce((s,a)=>s+a.length,0)), idx=new Uint32Array(I.reduce((s,a)=>s+a.length,0)); let o=0; for(const a of V){ pos.set(a,o); o+=a.length; } o=0; for(const a of I){ idx.set(a,o); o+=a.length; } return {pos,idx}; };
  function fromSTL(buf){ const d=new DataView(buf), n=d.getUint32(80,true); if(84+n*50!==buf.byteLength) throw new Error("stl"); const pos=new Float32Array(n*9), idx=new Uint32Array(n*3); for(let t=0;t<n;t++) for(let k=0;k<9;k++) pos[t*9+k]=d.getFloat32(84+t*50+12+k*4,true); for(let i=0;i<n*3;i++){ idx[i]=i; const y=pos[i*3+1], z=pos[i*3+2]; pos[i*3+1]=z; pos[i*3+2]=-y; } return {pos,idx}; } /* (STL 是 Z 朝上) */
  function fromOBJ(txt){ const V=[], I=[]; for(const ln of txt.split("\n")){ const p=ln.trim().split(/\s+/); if(p[0]==="v") V.push(+p[1],+p[2],+p[3]); else if(p[0]==="f"){ const f=p.slice(1).map(q=>{ const i=parseInt(q); return i<0?V.length/3+i:i-1; }); for(let k=2;k<f.length;k++) I.push(f[0],f[k-1],f[k]); } } return {pos:new Float32Array(V),idx:new Uint32Array(I)}; }
  /* 相近的點併成一點：大檔案（一百多萬面）變成兩三萬面，順便把裂開的邊接起來 */
  function thin({pos,idx}){ const n=pos.length/3; if(!n||idx.length<30) throw new Error("empty"); const lo=[1e9,1e9,1e9], hi=[-1e9,-1e9,-1e9]; for(let i=0;i<n*3;i++){ const a=i%3; if(pos[i]<lo[a]) lo[a]=pos[i]; if(pos[i]>hi[a]) hi[a]=pos[i]; }
    const big=Math.max(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2]); if(!(big>0)) throw new Error("flat");
    const run=R=>{ const c=big/R, M=new Map(), id=new Uint32Array(n), S=[], K=[]; for(let i=0;i<n;i++){ const k=(Math.floor((pos[i*3]-lo[0])/c)*4099+Math.floor((pos[i*3+1]-lo[1])/c))*4099+Math.floor((pos[i*3+2]-lo[2])/c); let j=M.get(k); if(j===undefined){ j=K.length; M.set(k,j); K.push(0); S.push(0,0,0); } id[i]=j; K[j]++; S[j*3]+=pos[i*3]; S[j*3+1]+=pos[i*3+1]; S[j*3+2]+=pos[i*3+2]; }
      const p=new Float32Array(S.length); for(let j=0;j<K.length;j++) for(let a=0;a<3;a++) p[j*3+a]=(S[j*3+a]/K[j]-(lo[a]+hi[a])/2)/big; const J=[], seen=new Set(); for(let t=0;t<idx.length;t+=3){ const a=id[idx[t]], b=id[idx[t+1]], d=id[idx[t+2]]; if(a===b||b===d||a===d) continue; if(R<2000){ const q=[a,b,d].sort((x,y)=>x-y), k=q[0]+"_"+q[1]+"_"+q[2]; if(seen.has(k)) continue; seen.add(k); } J.push(a,b,d); } return {pos:p,idx:new Uint32Array(J)}; };
    let r=run(4000); if(r.idx.length>45000*3) r=run(96); return r; }
  async function take(file){ toast("正在放上模型…",2500); try{ const nm=file.name||"模型", ext=(nm.split(".").pop()||"").toLowerCase(); let m; if(ext==="obj") m=fromOBJ(await file.text()); else { const buf=await file.arrayBuffer(); if(ext==="stl") m=fromSTL(buf); else if(ext==="glb"||ext==="gltf") m=await fromGLB(buf); else { toast("這個檔案打不開，請用 .glb 的模型檔",4000); return; } }
      const r=thin(m); mine={name:nm,pos:r.pos,idx:r.idx}; Object.assign(P,HEAD0,FACE0,HAIR0,{use:"mine"}); const b=box(mine.pos); P.o.mine={ears:0,nose:0,back:b[2]/b[0]<.62?1:0}; builtKey=""; keep(); db(s=>s.put(mine,"head")).catch(()=>{}); relook(); rerender(); toast("放上去了！前後左右不對的話，按「轉向」",3500); }catch(e){ console.warn("headlab",e); toast("這個模型讀不出來，請換 .glb 檔試試",4000); } }
  const box=p=>{ const lo=[1e9,1e9,1e9], hi=[-1e9,-1e9,-1e9]; for(let i=0;i<p.length;i++){ const a=i%3; if(p[i]<lo[a]) lo[a]=p[i]; if(p[i]>hi[a]) hi[a]=p[i]; } return [hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2],(hi[0]+lo[0])/2,(hi[1]+lo[1])/2,(hi[2]+lo[2])/2]; };
  let V2=null; fetch("head-v2.glb").then(r=>r.arrayBuffer()).then(b=>fromGLB(b)).then(m=>{ const w=weld(m); V2={name:"V2",pos:w.pos,idx:w.idx,col:w.col,c:[0,0,0]}; relook(); }).catch(e=>console.warn("head-v2",e));
  /* 只把同一個位置的點接起來（貼圖接縫），形狀完全不動 */
  function weld({pos,idx,col}){ const M=new Map(), n=pos.length/3, id=new Uint32Array(n), Q=[], C=[]; for(let i=0;i<n;i++){ const k=[0,1,2].map(a=>Math.round(pos[i*3+a]*1e5)).join(); let j=M.get(k); if(j===undefined){ j=Q.length/3; M.set(k,j); for(let a=0;a<3;a++){ Q.push(pos[i*3+a]); C.push(col?col[i*3+a]:1); } } id[i]=j; } return {pos:new Float32Array(Q),idx:Uint32Array.from(idx,q=>id[q]),col:new Float32Array(C)}; }
  /* ---- 套上大小、位置、五官貼圖的位置 ---- */
  const PX=303; /* 原本圓頭正中間，貼圖每一單位長度幾格 */
  function build(){ const M=P.use==="mine"?mine:V2; if(!M) return null; const key=[P.use,M.name,P.s,P.w,P.h,P.d,P.y,P.z,P.ry,P.qx,P.qy,P.fs,P.fy].join(); if(key===builtKey&&built) return built;
    const n=M.pos.length/3, p=new Float32Array(M.pos), m=new T.Matrix4().makeRotationY((P.qy*90+P.ry)*Math.PI/180).multiply(new T.Matrix4().makeRotationX(P.qx*Math.PI/2)), v=new T.Vector3(); for(let i=0;i<n;i++){ v.fromArray(p,i*3).applyMatrix4(m); v.toArray(p,i*3); }
    const b=box(p), c0=M.c||[b[3],b[4],b[5]]; let W=0; for(let i=0;i<n;i++) if(p[i*3+1]>b[4]+b[1]*.1) W=Math.max(W,Math.abs(p[i*3]-c0[0])*2); W=W||b[0]; /* 量頭寬不要量到耳朵 */
    const k=(W0/W+H0/b[1])/2*P.s, sx=k*P.w, sy=k*P.h, sz=k*P.d, flat=b[2]/W<.62, zo=(flat?ZF-b[2]*k/2:0)+P.z; for(let i=0;i<n;i++){ p[i*3]=(p[i*3]-c0[0])*sx; p[i*3+1]=(p[i*3+1]-c0[1])*sy; p[i*3+2]=(p[i*3+2]-c0[2])*sz+zo; }
    const g0=new T.BufferGeometry(); g0.setAttribute("position",new T.BufferAttribute(p,3)); g0.setIndex(new T.BufferAttribute(M.idx,1)); g0.computeVertexNormals(); const N=g0.attributes.normal.array;
    const Q=[...p], NN=[...N], C=M.col?[...M.col]:new Array(n*3).fill(1), U=[], cl=q=>Math.max(.004,Math.min(.996,q)), f=PX*P.s/P.fs, mid=(flat?ZF-b[2]*k*.98:0)+P.z; for(let i=0;i<n;i++) U.push(cl((128+p[i*3]*f)/512),cl(1-(140-(p[i*3+1]-EY*P.s-P.fy)*f)/256));
    const I=new Uint32Array(M.idx), dup=new Map(); let c=n; for(let t=0;t<I.length;t+=3){ if(p[I[t]*3+2]>mid&&p[I[t+1]*3+2]>mid&&p[I[t+2]*3+2]>mid) continue; for(let q=0;q<3;q++){ const i=I[t+q]; let j=dup.get(i); if(j===undefined){ j=c++; dup.set(i,j); for(let a=0;a<3;a++){ Q.push(p[i*3+a]); NN.push(N[i*3+a]); C.push(C[i*3+a]); } U.push(.75,.5); } I[t+q]=j; } } /* 後半邊固定膚色，臉才不會也印在後腦 */
    const ge=new T.BufferGeometry(); for(const [q,A,z] of [["position",Q,3],["normal",NN,3],["color",C,3],["uv",U,2]]) ge.setAttribute(q,new T.BufferAttribute(new Float32Array(A),z)); ge.setIndex(new T.BufferAttribute(I,1)); ge.computeBoundingSphere();
    let ex=0, nz=-1; for(let i=0;i<n;i++){ const x=Math.abs(p[i*3]), y=p[i*3+1], z=p[i*3+2]; if(Math.abs(y+.025)<.03&&Math.abs(z)<.05&&x>ex) ex=x; if(x<.02&&Math.abs(y+.05)<.02&&z>nz) nz=z; }
    let zf=-1, zb=1; for(let i=0;i<n;i++) if(p[i*3+1]>H0*.05){ zf=Math.max(zf,p[i*3+2]); zb=Math.min(zb,p[i*3+2]); } const q=v=>Math.max(.7,Math.min(1.6,v)), hw=W*sx/W0; /* 髮型是照圓頭做的：跟著這顆頭的寬、高、厚放大，頭頂和後腦才不會露出來 */
    if(built) built.ge.dispose(); builtKey=key; return built={ge,ex:ex||.269,nz:nz<0?ZF:nz,hair:flat?[q(hw),q(b[1]*sy/H0),1,P.y,0]:[q(hw>.92&&hw<1?1:hw),q(b[1]*sy/H0),q((zf-zb)/(ZF*2)),P.y,(zf+zb)/2]}; }
  const SG=new Map(); function skinGeo(g){ if(SG.has(g)) return SG.get(g); const q=g.clone(), n=q.attributes.position.count, u=new Float32Array(n*2); for(let i=0;i<n;i++){ u[i*2]=.75; u[i*2+1]=.5; } q.setAttribute("uv",new T.BufferAttribute(u,2)); q.setAttribute("color",new T.BufferAttribute(new Float32Array(n*3).fill(1),3)); SG.set(g,q); SG.set(q,q); return q; }
  let backGeo=null; const bk=()=>backGeo||(backGeo=skinGeo(new T.SphereGeometry(.258,32,22)));
  /* 人物每次重做完都會進來：n0＝耳朵（四片）和鼻子這幾塊從第幾個小孩開始 */
  function dress(av,n0){ let F=[1,1,1,0,0]; const h=av.head, hm=h.children[0], own=h.children.slice(n0,n0+5); const on=P.use!=="orig"; if(on){ const B=build(); if(B){ F=B.hair; hm.geometry=B.ge; hm.scale.set(1,1,1); hm.material.vertexColors=true; hm.material.needsUpdate=true; own.forEach((o,i)=>{ if(i!==1&&i!==3){ o.geometry=skinGeo(o.geometry); o.material=hm.material; } if(i<4){ o.visible=!!O().ears; o.position.x+=Math.sign(o.position.x)*(B.ex-.269); } else { o.visible=!!O().nose; o.position.z+=B.nz-ZF; } }); /* （耳朵、鼻子跟臉用同一種膚色） */
        if(O().back){ const m=new T.Mesh(bk(),hm.material); m.scale.set(P.s*P.w,P.s*P.h,.95*P.s); m.position.y=P.y; h.add(m); } hm.position.y=P.y; } }
    h.children.forEach(g=>{ if(!/^hair-/.test(g.name||"")) return; g.scale.set(P.hs*P.hw*F[0],P.hs*P.hh*F[1],P.hs*P.hd*F[2]); g.position.set(0,P.hy+F[3],P.hz+F[4]); }); }
  /* 頭飾也照同樣的比例放大（不然放大的頭髮會從帽子裡冒出來）*/
  function hat(g){ const B=P.use!=="orig"&&build(); if(!B) return; const F=B.hair; g.scale.set(g.scale.x*F[0],g.scale.y*F[1],g.scale.z*F[2]); g.position.set(g.position.x*F[0],g.position.y*F[1]+F[3],g.position.z*F[2]+F[4]); }
  /* ---- 微調的範圍放大（平常只有一點點，試新頭要大一點）---- */
  [[4,.5,1.8],[5,.5,1.7],[6,-.25,.25],[7,.5,2],[8,-.25,.25]].forEach(([i,a,b])=>{ PF_R[i][0]=a; PF_R[i][1]=b; });
  /* ---- 面板 ---- */
  const S={head:[["s","大小",.6,1.6],["w","左右寬",.6,1.5],["h","上下高",.6,1.5],["d","前後厚",.6,1.5],["y","上下位置",-.12,.12],["z","前後位置",-.12,.12],["ry","左右轉",-45,45]], face:[["fs","整張臉大小",.5,1.8],["fy","整張臉上下",-.2,.2]], hair:[["hs","大小",.7,1.5],["hw","左右寬",.7,1.5],["hh","上下高",.7,1.5],["hd","前後厚",.7,1.5],["hy","上下位置",-.15,.15],["hz","前後位置",-.15,.15]]}, D={head:HEAD0,face:FACE0,hair:HAIR0};
  const lbl=(k,v,b)=>D.head[k]===1||D.face[k]===1||D.hair[k]===1?Math.round(v*100)+"%":k==="ry"?Math.round(v)+"°":(v>0?"+":"")+Math.round(v/b*10);
  const rows=(t,k)=>`<div class="group"><span class="group-label">${t}</span><div class="hf-sl">${S[k].map(([q,n,a,b])=>`<label><span>${n}</span><input type="range" data-hl="${q}" min="${a}" max="${b}" step="${(b-a)/100}" value="${P[q]}"><b>${lbl(q,P[q],b)}</b></label>`).join("")}</div><div class="chips" style="margin-top:4px">${k==="head"?`<button class="chip" data-act="hlTurn" data-v="y">轉向 ⟳</button><button class="chip" data-act="hlTurn" data-v="x">往前翻</button>`:""}<button class="chip" data-act="hlReset" data-v="${k}">回到預設</button></div></div>`;
  const chip=(a,v,t,on)=>`<button class="chip" data-act="${a}" data-v="${v}" aria-pressed="${!!on}">${t}</button>`, esc=s=>String(s).replace(/[&<>"]/g,c=>"&#"+c.charCodeAt(0)+";");
  function html(){ return `<div class="group"><span class="group-label">用哪一個頭</span><div class="chips">${chip("hlUse","orig","原本的圓頭",P.use==="orig")}${chip("hlUse","v2","新的白模 V2",P.use==="v2")}${mine?chip("hlUse","mine","另外放的："+esc(mine.name),P.use==="mine"):""}</div>
    <label class="good wide" style="display:block;text-align:center;cursor:pointer;margin-top:8px;padding:12px;border-radius:12px"><span class="name">📂 換別的頭模型（.glb）</span><input type="file" id="hlFile" style="position:absolute;width:1px;height:1px;opacity:0"></label><p class="note">模型只留在這台裝置，下次打開還在。</p></div>
    ${P.use==="orig"?"":rows("頭的大小和位置","head")+`<div class="group"><span class="group-label">要不要加</span><div class="chips">${chip("hlTog","ears","耳朵",O().ears)}${chip("hlTog","nose","小鼻子",O().nose)}${chip("hlTog","back","後腦（白模只有前面一片時用）",O().back)}</div></div>`+rows("五官一起調","face")+`<p class="note">換眼睛、嘴巴的款式，和分開調大小間距，在上面的「眼睛」「嘴巴」。</p>`}
    ${rows("頭髮的大小和位置","hair")}<p class="note">換髮型和顏色在上面的「髮型」。</p>`; }
  let raf=0; const live=()=>{ if(raf) return; raf=requestAnimationFrame(()=>{ raf=0; relook(); }); };
  function wire(root){ const f=root.querySelector("#hlFile"); if(f) f.onchange=()=>{ if(f.files[0]) take(f.files[0]); }; root.querySelectorAll("input[data-hl]").forEach(i=>{ const k=i.dataset.hl, b=[...S.head,...S.face,...S.hair].find(q=>q[0]===k)[3]; i.oninput=()=>{ P[k]=Math.round(+i.value*1000)/1000; i.nextElementSibling.textContent=lbl(k,P[k],b); live(); }; i.onchange=keep; }); }
  const go=()=>{ keep(); relook(); rerender(); };
  HANDLERS.hlUse=v=>{ P.use=v; go(); }; HANDLERS.hlTog=v=>{ O()[v]=O()[v]?0:1; go(); }; HANDLERS.hlReset=k=>{ Object.assign(P,D[k]); go(); }; HANDLERS.hlTurn=v=>{ v==="y"?P.qy=(P.qy+1)%4:P.qx=(P.qx+1)%4; go(); };
  window.HEADLAB={dress,hat,html,wire,take,P}; relook(); rerender(); };
