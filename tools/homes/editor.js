/* ===== 改造畫面：借遊戲的畫布，只畫自己這塊地和隔壁幾戶 ===== */
const CSS=/*CSS*/;
const HTML='<div id="hm_stage"><div id="hm_view" tabindex="0" aria-label="房子的 3D 畫面，方向鍵可以轉動"></div><div id="hm_top"><div id="hm_modes"><button data-k="view" data-v="house">房子</button><button data-k="view" data-v="yard">院子</button></div><p id="hm_stock"><span aria-label="剩下的木頭"><i class="hm-wd"></i><b id="hm_wd">0</b></span><span aria-label="剩下的石頭"><i class="hm-st"></i><b id="hm_st">0</b></span><span aria-label="平安幣"><i class="hm-cn"></i><b id="hm_cn">0</b></span></p><button id="hm_out" data-k="out">離開</button></div><button id="hm_undo" data-k="undo">上一步</button><div id="hm_cart" hidden></div><div id="hm_toast" role="status"></div></div><section id="hm_panel" aria-label="改造選單"><div id="hm_bar"><div id="hm_tabs" role="tablist"></div></div><div id="hm_body"></div></section><div id="hm_dlg" hidden></div>';
const css=h=>'#'+h.toString(16).padStart(6,'0'),FN=['一樓','二樓','三樓'],fmt=n=>Math.round(n).toLocaleString('en-US');
let EDENV=null,EDMN=null,EDMF=null,EDMT=null;const THUMBS=new Map();
let RW=[]; /* 拿到的任務獎勵設計 */
function Editor(h){ const R=h.renderer,root=h.el,me=AT.get(h.lot),P0=PLOTS[me],bk=h.bk,sp=!!h.sp;RW=h.rw||[];if(!EDENV){EDENV=ENV();EDENV.band.value.set(-2,-1);EDMN=patMat(false,EDENV);EDMF=patMat(true,EDENV);EDMT=GLYPH.mat(EDENV);}
  if(!document.getElementById('hmCss')){const s=document.createElement('style');s.id='hmCss';s.textContent=CSS;document.head.appendChild(s);}
  root.classList.add('hme');root.insertAdjacentHTML('beforeend',HTML);const $=s=>root.querySelector(s.replace('#','#hm_'));const cv=$('#view');
  let my=null,paid='',view='house',tab={house:'wall',yard:'tree'},cf=0,wside=0,tool=-1,sel=-1,dirty=true,shadowDue=1,still=0,off=false,saveT=0;const hist=[];
  { let o=null;try{o=h.code?decode(h.code,P0):null;}catch(e){}if(!o)o=basic(me,h.tier);o.s=h.tier;my=fit(o,P0);paid=encode(my);if(owe(my,bk)&&!h.code)grant(my,bk); }
  const scene=new T.Scene();scene.background=new T.Color(0xbfe3ec).convertSRGBToLinear();scene.fog=new T.Fog(0xbfe3ec,60,150);scene.fog.color.convertSRGBToLinear();scene.add(new T.HemisphereLight(0xffffff,0xa9a27c,.78));
  const sun=new T.DirectionalLight(0xffefd2,.62);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0012;sun.shadow.normalBias=.03;Object.assign(sun.shadow.camera,{near:1,far:90});scene.add(sun,sun.target);
  const cam=new T.PerspectiveCamera(38,1,.5,260),BK=Buckets(scene,true,EDMF),TS=TreeSet(scene,true,EDENV),mesh=tagM(new T.Mesh(new T.BufferGeometry(),EDMN));mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;mesh.position.set(P0.x,0,P0.z);mesh.rotation.y=P0.back?PI:0;scene.add(mesh);
  const NB=PLOTS.map((p,i)=>i).filter(i=>i!==me&&Math.hypot(PLOTS[i].x-P0.x,PLOTS[i].z-P0.z)<30&&h.state(PLOTS[i].lot)).map(i=>{const p=PLOTS[i],o=h.state(p.lot),[x,z]=worldOf(p,0,-p.d/2);return{far:farParts(p,o),tr:treeParts(p,o,i),c:new T.Vector3(x,3.5,z)};});
  const deco=[];{const add=(x,y,z,sx,sy,sz,c)=>{const q=lin(c);deco.push({k:'box',m:Float32Array.from(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion(),new T.Vector3(sx,sy,sz)).elements),c:Float32Array.of(q.r,q.g,q.b,0,1,1,1,1,1,1,1e7,1e7)});};add(P0.x,-.2,P0.z,240,.1,240,0xb4d07f);const s=P0.back?-1:1;add(P0.x,-.12,P0.z+s*3.1,90,.08,6.1,0xe3d3b4);}
  let mine=null,mtr=null;const rebuild=()=>{mesh.geometry.dispose();mesh.geometry=bake(P0,my);setText(mesh,TXT,EDMT);mtr=treeParts(P0,my,me);dirty=true;shadowDue=1;};
  const stock=()=>h.stock(),left2=()=>{const c=cost(my),s=stock();return[Math.max(0,s[0]-c[0]),Math.max(0,s[1]-c[1])];};
  let toastT=0;function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),2400);}
  const debt=()=>sp?0:owe(my,bk);
  function keep(){ if(debt())return;if(sp)grant(my,bk);paid=encode(my);clearTimeout(saveT);saveT=setTimeout(()=>{saveT=0;h.save(paid);},1200); }
  function change(fn){ const before=encode(my),o=JSON.parse(JSON.stringify(my)),msg=fn(o);if(msg){toast(msg);return false;}
    /* 任務獎勵的設計：還沒拿到的不能擺，貼別人的代碼也一樣（原本就在房子上的不管） */
    {const u0=uses(my),u1=uses(o);if(REWARD.some(([L,M])=>L.some(q=>q.rw&&!RW.includes(q.key)&&u1[q.key]&&u1[q.key][0]>(u0[q.key]?u0[q.key][0]:0)))){toast('裡面有任務獎勵的設計，拿到以後才能用');return false;}}
    clampH(P0,o);for(const t of o.it){const why=freeCell(P0,o,t[1],t[2],t[0]);if(why){toast(`${spec(t[0]).n}擋到了，先把它移開`);return false;}}
    if(!sp){const a=cost(o),c=cost(my),s=stock(),lack=[0,1].find(i=>a[i]>s[i]&&a[i]>c[i]);if(lack!==undefined){toast(`${SNAME[lack]}不夠，還差 ${a[lack]-s[lack]}。北岸森林的路邊每天都能撿`);return false;}}
    if(before===encode(o))return true;hist.push(before);if(hist.length>60)hist.shift();my=o;rebuild();keep();return true; }
  function undo(){ const c=hist.pop();if(!c)return;my=fit(decode(c,P0),P0);my.s=h.tier;cf=Math.min(cf,my.f-1);sel=-1;rebuild();keep();guides();ui(); }
  /* 鏡頭 */
  const O={th:.55,ph:1.08,r:17,t:new T.Vector3(),gth:.55,gph:1.08,gr:17,gt:new T.Vector3()},snap=()=>{O.th=O.gth;O.ph=O.gph;O.r=O.gr;O.t.copy(O.gt);},reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  function goHome(now){ const yd=view==='yard',[x,z]=worldOf(P0,yd?0:my.hx*.55,-P0.d*.5),pt=cam.aspect<.95;O.gt.set(x,yd?1.4:1.3+my.f*1.4,z);O.gth=(P0.back?PI:0)+.5;O.gph=yd?.86:1.14;O.gr=(yd?19:13+my.f*3.7)*(pt?1.12:1);if(now)snap(); }
  function step2(dt){ const k=reduce?1:1-Math.exp(-dt*13),e=Math.abs(O.gth-O.th)+Math.abs(O.gph-O.ph)+Math.abs(O.gr-O.r)*.05+O.t.distanceTo(O.gt)*.05;if(e<.0008){if(e>0)snap();else return false;}O.th+=(O.gth-O.th)*k;O.ph+=(O.gph-O.ph)*k;O.r+=(O.gr-O.r)*k;O.t.lerp(O.gt,k);return true; }
  function place(){ cam.position.set(O.t.x+O.r*Math.sin(O.ph)*Math.sin(O.th),O.t.y+O.r*Math.cos(O.ph),O.t.z+O.r*Math.sin(O.ph)*Math.cos(O.th));cam.lookAt(O.t);cam.updateMatrixWorld();EDENV.eye.value.copy(cam.position); }
  const _v=new T.Vector3(),_w=new T.Vector3();function blocks(c){_v.copy(O.t).sub(cam.position);const L=_v.length();_v.divideScalar(L);_w.copy(c).sub(cam.position);const t=_w.dot(_v);return t<L-6&&_w.addScaledVector(_v,-t).length()<9;}
  function fill(){ BK.begin();TS.begin();for(const r of deco)BK.add(r.k,r);for(const n of NB){if(blocks(n.c))continue;for(const r of n.far)BK.add(r.k,r);for(const t of n.tr)TS.add(t.q,1,99);}for(const t of mtr)TS.add(t.q,0,Math.max(4,O.r-6));BK.end();TS.end(); }
  function shadow(){ const s=Math.min(40,Math.max(14,O.r*.85));sun.target.position.copy(O.t);sun.position.set(O.t.x-22*(s/20),34*Math.max(1,s/24),O.t.z+(P0.back?-19:19)*(s/20));sun.target.updateMatrixWorld();const c=sun.shadow.camera;c.left=-s;c.right=s;c.top=s;c.bottom=-s;c.far=60+s*3;c.updateProjectionMatrix(); }
  const marks=new T.Group();scene.add(marks);const mk=(c,o)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false});
  const cellM=new T.InstancedMesh(new T.PlaneGeometry(.92,.92).rotateX(-PI/2),mk(0xffffff,.36),160),selM=new T.Mesh(new T.RingGeometry(.52,.64,28).rotateX(-PI/2),mk(0xffd23f,1));cellM.frustumCulled=false;selM.renderOrder=2;selM.material.depthTest=false;marks.add(cellM,selM);
  const planting=()=>view==='yard'&&(tab.yard==='tree'||tab.yard==='item');
  function guides(){ const g=planting();cellM.visible=g;let n=0;if(g){const G=grid(P0);for(let i=0;i<G.nx;i++)for(let j=0;j<G.nz;j++){if(freeCell(P0,my,i,j,tool<0?0:tool)||my.it.some(t=>t[1]===i&&t[2]===j))continue;const [x,z]=worldOf(P0,...cellPos(P0,i,j));_m.makeTranslation(x,.08,z);cellM.setMatrixAt(n++,_m);}cellM.count=n;cellM.instanceMatrix.needsUpdate=true;}
    selM.visible=g&&sel>=0&&!!my.it[sel];if(selM.visible){const t=my.it[sel],[x,z]=worldOf(P0,...cellPos(P0,t[1],t[2]));selM.position.set(x,.1,z);}dirty=true; }
  let box=null;function size(){ const b=$('#stage').getBoundingClientRect();if(!b.width||!b.height)return;box=b;cam.aspect=b.width/b.height;cam.updateProjectionMatrix();dirty=true;still=0; }
  /* 借畫布：畫完把設定還回去 */
  const vp=new T.Vector4(),sc=new T.Vector4();
  function withR(f){ const k={tm:R.toneMapping,se:R.shadowMap.enabled,st:R.shadowMap.type,sa:R.shadowMap.autoUpdate,ac:R.autoClear,ts:R.getScissorTest()};R.getViewport(vp);R.getScissor(sc);try{R.toneMapping=T.NoToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;R.autoClear=true;f();}finally{R.setViewport(vp);R.setScissor(sc);R.setScissorTest(k.ts);R.toneMapping=k.tm;R.shadowMap.enabled=k.se;R.shadowMap.type=k.st;R.shadowMap.autoUpdate=k.sa;R.autoClear=k.ac;} }
  function draw(){ withR(()=>{const y=h.height()-box.bottom;R.setViewport(box.left,y,box.width,box.height);R.setScissor(box.left,y,box.width,box.height);R.setScissorTest(true);if(shadowDue){shadowDue=0;shadow();R.shadowMap.needsUpdate=true;}R.render(scene,cam);}); }
  function render(dt){ if(off||!box)return;thumbWork();const mv=step2(Math.min(.1,dt||.016));if(!h.calm())dirty=true;if(!mv&&!dirty){if(still&&performance.now()>still){still=0;shadowDue=1;draw();}return;}dirty=false;place();fill();still=performance.now()+180;draw(); }
  /* 手勢 */
  const pts=new Map();let moved=0,pd=0,pc=null;const right=new T.Vector3(),fwd=new T.Vector3();
  function pan(dx,dy){ const k=O.gr*.0016;right.set(Math.cos(O.gth),0,-Math.sin(O.gth));fwd.set(-Math.sin(O.gth),0,-Math.cos(O.gth));O.gt.addScaledVector(right,-dx*k).addScaledVector(fwd,dy*k*1.2);O.gt.x=Math.max(P0.x-7,Math.min(P0.x+7,O.gt.x));O.gt.z=Math.max(P0.z-9,Math.min(P0.z+9,O.gt.z)); }
  const turn=(dx,dy)=>{O.gth-=dx*.007;O.gph=Math.max(.25,Math.min(1.5,O.gph-dy*.006));},zoom=k=>{O.gr=Math.max(5,Math.min(36,O.gr*k));};
  cv.addEventListener('pointerdown',e=>{try{cv.setPointerCapture(e.pointerId);}catch(_){}pts.set(e.pointerId,[e.clientX,e.clientY,e.button]);if(pts.size===1)moved=0;pd=0;});
  cv.addEventListener('pointermove',e=>{const a=pts.get(e.pointerId);if(!a)return;const dx=e.clientX-a[0],dy=e.clientY-a[1];a[0]=e.clientX;a[1]=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);if(moved<7)return;
    if(pts.size===1){a[2]===2||e.shiftKey?pan(dx,dy):turn(dx,dy);}else{const [p,q]=[...pts.values()],D0=Math.hypot(p[0]-q[0],p[1]-q[1]),c=[(p[0]+q[0])/2,(p[1]+q[1])/2];if(pd){zoom(pd/D0);pan(c[0]-pc[0],c[1]-pc[1]);}pd=D0;pc=c;}});
  const up=e=>{if(!pts.has(e.pointerId))return;pts.delete(e.pointerId);pd=0;if(e.type==='pointerup'&&moved<7&&!pts.size)tap(e);};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('contextmenu',e=>e.preventDefault());
  cv.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.0012));},{passive:false});
  cv.addEventListener('keydown',e=>{const k={ArrowLeft:[-24,0],ArrowRight:[24,0],ArrowUp:[0,-24],ArrowDown:[0,24]}[e.key];if(k){e.preventDefault();turn(...k);}else if(e.key==='+'||e.key==='=')zoom(.88);else if(e.key==='-')zoom(1.14);});
  const ray=new T.Raycaster(),ndc=new T.Vector2(),gp=new T.Vector3(),gpl=new T.Plane(new T.Vector3(0,1,0),0);
  function ground(e){ const b=cv.getBoundingClientRect();ndc.set((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2);ray.setFromCamera(ndc,cam);return ray.ray.intersectPlane(gpl,gp); }
  const inPlot=(p,v)=>{const x=p.back?p.x-v.x:v.x-p.x,z=p.back?p.z-v.z:v.z-p.z;return[x,z,Math.abs(x)<p.w/2&&z<0&&z>-p.d];};
  function hitItem(p){ let best=-1,bd=1e9;const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();my.it.forEach((t,i)=>{const [x,z]=worldOf(p,...cellPos(p,t[1],t[2])),H=(isTree(t[0])&&!TREE[t[0]].pl?2.4:.5)*[.72,1,1.3][t[4]];a.set(x,.1,z);b.set(x,H,z);const q=ray.ray.distanceSqToSegment(a,b,c);if(q<.2){const e=c.distanceTo(ray.ray.origin);if(e<bd){bd=e;best=i;}}});return best; }
  function tap(e){ const g=ground(e);if(!planting()||!g)return;const p=P0,[x,z,ok]=inPlot(p,g),G=grid(p),i=Math.floor(x+G.nx/2),j=Math.floor(-z-(p.d-G.nz)/2),inG=ok&&i>=0&&j>=0&&i<G.nx&&j<G.nz;
    if(!(tool>=0&&inG&&!freeCell(p,my,i,j,tool)&&!my.it.some(t=>t[1]===i&&t[2]===j))){const hit=hitItem(p);if(hit>=0&&hit!==sel){sel=hit;tool=-1;guides();ui();return;}}
    if(!inG){sel=-1;guides();ui();return;}
    const at0=my.it.findIndex(t=>t[1]===i&&t[2]===j);if(at0>=0){sel=at0;tool=-1;guides();ui();return;}
    if(tool>=0)change(o=>{if(o.it.length>=MAXI)return`一塊地最多放 ${MAXI} 樣`;if(big(tool)&&treesOf(o)>=MAXT)return`一塊地最多種 ${MAXT} 棵大樹`;const q=freeCell(p,o,i,j,tool);if(q)return q;o.it.push([tool,i,j,0,1,0]);});
    else if(sel>=0){const s=sel;change(o=>{const q=freeCell(p,o,i,j,o.it[s][0]);if(q)return q;o.it[s][1]=i;o.it[s][2]=j;});}
    guides();ui(); }
  /* 縮圖：用真的零件現場畫，一格一格補上 */
  const ts=new T.Scene();ts.background=new T.Color(0xf4e3c3).convertSRGBToLinear();ts.add(new T.HemisphereLight(0xffffff,0xb0a080,.85));{const l=new T.DirectionalLight(0xfff0d8,.6);l.position.set(-3,6,8);ts.add(l);}
  const tmesh=new T.Mesh(new T.BufferGeometry(),EDMN),TT=TreeSet(ts,false,EDENV),tc=new T.PerspectiveCamera(26,1,.1,60),queue=[],TP=132,rt=new T.WebGLRenderTarget(TP*2,TP*2,{encoding:T.sRGBEncoding}),buf=new Uint8Array(TP*TP*16),big2=document.createElement('canvas');big2.width=big2.height=TP*2;const bx2=big2.getContext('2d'),img=bx2.createImageData(TP*2,TP*2);tmesh.frustumCulled=false;ts.add(tmesh);
  const thumbWall=()=>{B(A,0,1.4,-1.2,3.4,2.85,2.4,0,0,0,0,-1);};
const VIEWS={
 wall:i=>[()=>{ctx.A=WALL[i].def;ctx.wl=WALL[i].l;B(A,0,1,-1,2,2,2,0,0,0,0,-1);B(Bc,-1.0,1,0,.12,2,.12);},0,1,-.4,6.6],
 win:i=>[()=>{thumbWall();at(0,1.5,0,0,WIN[i].f);},0,1.28,0,6.6],
 door:i=>[()=>{thumbWall();at(0,0,0,0,DOOR[i].f);},0,1.32,0,7.2],
 bal:i=>[()=>{setSize(0);B(A,0,.9,-1,w,2.6,2);WIN[5];if(i)BAL[i-1].f();},0,.85,.4,11.5],
 awn:i=>[()=>{setSize(0);B(A,0,1.4,-1,w,2.85,2);at(-1,1.5,0,0,WIN[4].f);if(i)AWN[i-1].f();},0,1.9,.3,10.2],
 roof:i=>[()=>{setSize(0);ctx.C=ROOF[i].def;B(A,0,-.7,-d/2,w,1.4,d);ROOF[i].f();},0,.5,-d*.5,15],
 dec:i=>[()=>{setSize(0);B(A,0,1.4,-1.5,w,2.85,3);at(-1,1.5,0,0,WIN[1].f);at(1.05,0,0,0,DOOR[0].f);at(0,0,0,0,()=>DEC[i].f({fl:0,win:[-1],dx:1.05,k:1}));},...DECV[i]||[-.1,1.5,0,9]],
 top:i=>[TOPDEC[i].f,...[[0,.6,0,6],[0,.75,0,4.6],[0,.85,0,5.6],[0,.95,0,6],[0,.5,0,6.4],[0,.9,0,5.4],[0,.95,0,6.4],[0,.3,0,4.4],[0,.85,0,6],[0,.8,0,4.6],[.0,.2,0,2.1]][i]],
 item:i=>[()=>{ctx.A=ITEM[i].col||0xffffff;ITEM[i].f();},0,i===14?.9:Math.min(1.25,ITEM[i].far[2]*.5),0,i===14?6.6:2.9+ITEM[i].far[2]*2.1],
 fence:i=>[()=>{if(i)for(const x of[-.5,.5])at(x,0,0,0,FENCE[i-1].f);},0,.45,0,5.4],
 gnd:i=>[()=>B(GND[i].def,0,-.1,0,2.4,.2,2.4,0,0,0,0,GND[i].l),0,0,0,7.4,1.15]};
const SV=[2.4,1.7,.4,6.6];const DECV={0:[.17,1.8,0,3.6],3:[1.05,1.9,0,6],4:[1.9,.7,.8,5],5:SV,7:[.17,2.3,0,3.4],8:[0,2.5,0,6.4],9:[2,1.6,.4,7],10:SV,13:SV,16:[0,2.3,0,7.5],17:[0,.8,0,8],18:[0,2.4,0,6.4],19:[1.9,1.4,0,7.5],20:[.17,2.4,0,3],21:[1.9,1.85,0,3],23:[-1.9,2,.2,4.4],25:[1.05,1.7,0,4.2],29:[-.95,.86,.2,2.7]};
  function thumb(id){ const [k,n]=id.split(':'),i=+n;ctx.A=0xffe3b2;ctx.B=0x874136;ctx.C=0x3c6971;ctx.D=wood;ctx.wl=0;TT.begin();
    let cx=0,cy=1.4,cz=0,D0=8,hi;if(k==='tree'){const K0=TREE[i];TT.add(treeRecs(growTree(i,K0.leaf,1,3),0,0,0,0),0,8);D0=K0.pl==='brush'?5.4:K0.pl?3.2:K0.hero||K0.gold?10.6:K0.s===.72?7:8.6;cy=K0.pl?.35:K0.hero||K0.gold?2:1.65;tmesh.visible=false;}else{const v=VIEWS[k](i);begin();v[0]();tmesh.geometry.dispose();tmesh.geometry=finishN();setText(tmesh,TXT,EDMT);[,cx,cy,cz,D0,hi]=v;tmesh.visible=W>0;}
    TT.end();const sx=.36,sy=hi||.24;tc.position.set(cx+D0*sx,cy+D0*sy,cz+D0*Math.sqrt(Math.max(.05,1-sx*sx-sy*sy*.5)));tc.lookAt(cx,cy,cz);tc.updateMatrixWorld();EDENV.eye.value.copy(tc.position);
    withR(()=>{const r0=R.getRenderTarget();R.shadowMap.enabled=false;R.setRenderTarget(rt);R.setScissorTest(false);try{R.render(ts,tc);R.readRenderTargetPixels(rt,0,0,TP*2,TP*2,buf);}finally{R.setRenderTarget(r0);}});
    const row=TP*8;for(let y=0;y<TP*2;y++)img.data.set(buf.subarray((TP*2-1-y)*row,(TP*2-y)*row),y*row);for(let q=3;q<img.data.length;q+=4)img.data[q]=255;bx2.putImageData(img,0,0);const c=document.createElement('canvas');c.width=c.height=TP;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(big2,0,0,TP,TP);THUMBS.set(id,c);EDENV.eye.value.copy(cam.position);return c; }
  const put2=(e,c)=>{const n=document.createElement('canvas');n.width=c.width;n.height=c.height;n.getContext('2d').drawImage(c,0,0);e.replaceChildren(n);};
  function thumbWork(){ if(!queue.length||pts.size)return;const t0=performance.now();while(queue.length&&performance.now()-t0<9){const e=queue.shift();if(!e.isConnected)continue;put2(e,THUMBS.get(e.dataset.pic)||thumb(e.dataset.pic));} }
  /* 介面 */
const TABS={house:[['size','整棟'],['wall','牆面'],['win','窗戶'],['door','大門'],['bal','陽台'],['awn','雨遮'],['roof','屋頂'],['dec','裝飾']],yard:[['tree','種樹'],['item','擺設'],['fence','圍籬'],['gnd','地面']]};
const price=(c,key)=>{const h=key&&bk[key];return c[2]?`<small>${h?`<span class="hm-own1">有 ${h}</span>`:''}<span><i class="hm-cn"></i>${fmt(c[2])}</span></small>`:c[0]||c[1]?`<small>${c[0]?`<span><i class="hm-wd"></i>${c[0]}</span>`:''}${c[1]?`<span><i class="hm-st"></i>${c[1]}</span>`:''}</small>`:'<small>免費</small>';};
const GO=[FT,TW,WS,OT];
function tiles(k,pic,list,cur,none){ const t=(q,i,p)=>`<button class="hm-tile" data-k="${k}" data-v="${i}" aria-pressed="${!!cur(i)}"><span class="hm-pic" ${p?`data-pic="${p}"`:''}></span><b>${q.n}</b>${price(q.c,q.key)}</button>`,o=none?1:0;
  return(none?`<div class="hm-tiles">${t({n:none,c:[0,0]},0,'')}</div>`:'')+GO.map(g=>{const l=list.map((q,i)=>[q,i]).filter(q=>q[0].g===g&&!q[0].del&&(!q[0].rw||RW.includes(q[0].key)));return l.length?`<h3>${g}<em>${l.length} 種</em></h3><div class="hm-tiles">${l.map(([q,i])=>t(q,i+o,`${pic}:${i+o}`)).join('')}</div>`:'';}).join(''); }
const swatch=(k,list,cur,name)=>`<h3>${name}</h3><div class="hm-sw"><label class="hm-own" style="--c:${css(cur)}">自己調<input type="color" id="hm_pick-${k}" data-k="${k}" value="${css(cur)}"></label>${list.map(c=>`<button data-k="${k}" data-v="${c}" aria-pressed="${c===cur}" aria-label="顏色 ${css(c)}" style="--c:${css(c)}"></button>`).join('')}</div>`;
const seg=(k,list,cur,name)=>`<div class="hm-seg">${name?`<h3>${name}</h3>`:''}<div>${list.map((n,i)=>`<button data-k="${k}" data-v="${i}" aria-pressed="${i===cur}">${n}</button>`).join('')}</div></div>`;
/* 選樓層＋「跟幾樓一樣」 */
function floors(c,roof){ const lo=c===2?1:0,L=[];for(let i=lo;i<my.f;i++)L.push(i);if(cf<lo||(cf>=my.f&&!(roof&&cf===3)))cf=lo;const btn=L.map(i=>`<button data-k="cf" data-v="${i}" aria-pressed="${cf===i}">${FN[i]}</button>`).join('')+(roof?`<button data-k="cf" data-v="3" aria-pressed="${cf===3}">屋頂</button>`:'');
  return`<div class="hm-floor"><div class="hm-seg"><div>${btn}</div></div>${cf<3?L.filter(i=>i!==cf).map(i=>`<label class="hm-chk"><input type="checkbox" id="hm_same-${c}-${cf}-${i}" data-k="same" data-c="${c}" data-v="${i}" ${my.fl[cf].sm[c]===i?'checked':''}><span>跟${FN[i]}一樣</span></label>`).join(''):''}</div>`; }
/* 匾額、招牌：掛上去以後，最上面就有打字的地方 */
const wordIn=(k,v,name)=>`<h3>${name}<em>最多 ${TXTN[k]} 個字</em></h3><div class="hm-code"><input class="hm-word" type="text" data-w="${k}" value="${v.replace(/&/g,'&amp;')}" placeholder="${TXT0[k]}" maxlength="24" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="${name}"></div>`;
const words=r=>(r.d>>8&1?`<div class="hm-words">${wordIn(0,r.q,FN[cf]+'匾額的字')}</div>`:'')+(r.d>>9&1?`<div class="hm-words">${wordIn(1,r.s,FN[cf]+'招牌的字')}${swatch('sf',FRAMEC,r.sf>=0?r.sf:gold,'邊框的顏色')}${swatch('sc',SIGNC,r.sc>=0?r.sc:my.cc,'中間的顏色')}${swatch('st',TXTC,r.st>=0?r.st:milk,'字的顏色')}</div>`:'');
const itemPanel=t=>{const q=spec(t[0]),tr=isTree(t[0]);return`<div class="hm-item"><h3>${q.n}</h3><div class="hm-acts"><button data-k="rot">轉方向</button><button data-k="big">大小：${['小','中','大'][t[4]]}</button><button data-k="del">收起來</button><button data-k="done">好了</button></div><p>點院子裡的空格，就會搬過去。</p>${tr?`<h3>葉子的顏色（森林裡有的）</h3><div class="hm-sw">${LEAF.map((l,i)=>`<button class="hm-leaf" data-k="ic" data-v="${i+1}" aria-pressed="${(t[5]||q.leaf+1)===i+1}" style="--a:${css(l[1][0])};--b:${css(l[1][3]||l[1][1])}">${l[0]}</button>`).join('')}</div>`:q.col?swatch('ic',ITC,itemCol(t),'顏色'):''}</div>`;};
const plant=(k,list,pic,off)=>{const t=my.it[sel];return t?itemPanel(t):`<h3>${tool<0?'先挑一樣，再點院子的格子':`點格子放下「${spec(tool).n}」`}<em>${k==='tree'?`大樹 ${treesOf(my)} / ${MAXT}・`:''}全部 ${my.it.length} / ${MAXI}</em></h3>`+(k==='tree'?`<div class="hm-tiles">${list.map((q,i)=>`<button class="hm-tile" data-k="tool" data-v="${i}" aria-pressed="${tool===i}"><span class="hm-pic" data-pic="tree:${i}"></span><b>${q.n}</b>${price(q.c,q.key)}</button>`).join('')}</div>`:tiles('tool2',pic,list,i=>tool===i+off));};
const body={
 size:()=>`<div class="hm-pair">${seg('f',['一層','兩層','三層'],my.f-1,'蓋幾層')}<div class="hm-seg"><h3>現在是${TIER[my.s].n}</h3><button class="hm-tobuy" data-k="sizes">換大小、看格局</button></div></div><p>每多蓋一層：木頭 ${UPW}、石頭 ${UPS}，再加上那一層的牆和窗。拆掉的材料會全部還你。</p><h3>恢復基礎外觀</h3><div class="hm-move"><button data-k="base">換回剛買時的樣子</button></div><p>只換房子，院子的東西不動。按上一步可以改回來。</p><h3>移動房子</h3><div class="hm-move"><button data-k="mv" data-v="-1,0">往左</button><button data-k="mv" data-v="1,0">往右</button><button data-k="mv" data-v="0,1">往前</button><button data-k="mv" data-v="0,-1">往後</button></div>${swatch('cb',TRIMC,my.cb,'柱子、門框、窗框的顏色')}<h3>外觀代碼</h3><div class="hm-code"><input id="hm_codeIn" type="text" autocomplete="off" spellcheck="false" aria-label="外觀代碼" placeholder="貼上朋友的代碼"><button data-k="paste">套用</button><button data-k="copy">複製我的</button></div>`,
 wall:()=>{const f=floors(0),r=res(my,cf,0);return f+swatch('ca',WALLC,r.ca,`${FN[cf]}牆的顏色`)+tiles('m','wall',WALL,i=>r.m===i);},
 win:()=>{const f=floors(1),r=res(my,cf,1);return f+seg('wside',['正面','兩側','後面'],wside,'換哪一面的窗戶')+(wside?tiles('w','win',WIN,i=>(wside===1?r.ws:r.wk)===i,'原本的小窗').replace(/data-pic="win:(\d+)"/g,(q,n)=>`data-pic="win:${n-1}"`):tiles('w','win',WIN,i=>r.w===i));},
 door:()=>seg('mir',['右邊','左邊'],my.mir,'門開在哪一邊')+swatch('cd',DOORC,my.cd,'門板的顏色')+tiles('door','door',DOOR,i=>my.door===i),
 bal:()=>{if(my.f<2)return'<p>蓋到兩層以上，就能裝陽台。</p><div class="hm-acts"><button data-k="f" data-v="1">加蓋二樓</button></div>';const f=floors(2),r=res(my,cf,2);return f+tiles('b','bal',BAL,i=>r.b===i,'不裝陽台');},
 awn:()=>{const f=floors(3),r=res(my,cf,3);return f+tiles('a','awn',AWN,i=>r.a===i,'不裝雨遮');},
 roof:()=>swatch('cc',ROOFC,my.cc,'屋頂的顏色')+tiles('roof','roof',ROOF,i=>my.roof===i),
 dec:()=>{const f=floors(4,true);if(cf===3)return f+tiles('top','top',TOPDEC,i=>my.top>>i&1);const r=res(my,cf,4);return f+words(r)+tiles('d','dec',DEC,i=>r.d>>i&1);},
 tree:()=>plant('tree',TREE,'tree',0),item:()=>plant('item',ITEM,'item',NT),
 fence:()=>tiles('fence','fence',FENCE,i=>my.fence===i,'不圍'),gnd:()=>tiles('gnd','gnd',GND,i=>my.gnd===i)};
  function ui(){ root.dataset.view=view;left2().forEach((v,i)=>{$(['#wd','#st'][i]).textContent=sp?'不限':fmt(v);});$('#cn').textContent=sp?'不限':fmt(h.coins());cart();$('#undo').disabled=!hist.length;$('#modes').querySelectorAll('button').forEach(e=>e.setAttribute('aria-pressed',e.dataset.v===view));
    const tl=$('#tabs').scrollLeft;$('#tabs').innerHTML=TABS[view].map(t=>`<button role="tab" data-k="tab" data-v="${t[0]}" aria-selected="${t[0]===tab[view]}">${t[1]}</button>`).join('');$('#tabs').scrollLeft=tl;
    const el=$('#body'),key=view+tab[view]+(view==='house'?cf:'')+(sel>=0),html=body[tab[view]](),same=el.dataset.is===key,top=el.scrollTop;queue.length=0;el.innerHTML=html;el.dataset.is=key;el.scrollTop=same?top:0;
    el.querySelectorAll('.hm-pic[data-pic]').forEach(e=>{const c=THUMBS.get(e.dataset.pic);if(c)put2(e,c);else queue.push(e);});dirty=true; }
  const setF=(c,fn)=>change(o=>{fn(own(o,cf,c));});
  function cart(){ const n=debt(),e=$('#cart');e.hidden=!n;if(!n)return;const lack=n-h.coins();e.innerHTML=`<p>試裝中，還沒買<b><i class="hm-cn"></i>${fmt(n)}</b></p><button data-k="revert">不要了</button><button class="hm-ok" data-k="pay" ${lack>0?'disabled':''}>${lack>0?`還差 ${fmt(lack)}`:'買下'}</button>`; }
  function ask(title,html,btns){ $('#dlg').innerHTML=`<div role="dialog" aria-modal="true" aria-label="${title}"><h2>${title}</h2>${html}<div class="hm-acts">${btns.map(([t,k,c])=>`<button data-k="${k}" class="${c||''}">${t}</button>`).join('')}</div></div>`;$('#dlg').hidden=false;$('#dlg button').focus({preventScroll:true}); }
  const shut=()=>{$('#dlg').hidden=true;$('#dlg').innerHTML='';};
  const revert=()=>{my=fit(decode(paid,P0),P0);my.s=h.tier;sel=tool=-1;hist.length=0;cf=Math.min(cf,my.f-1);rebuild();guides();ui();};
  const bye=then=>{if(debt()){const n=debt(),can=h.coins()>=n;ask('還有試裝沒買',`<p>現在這個樣子還要 <b>${fmt(n)}</b> 平安幣。${can?'':'身上的平安幣不夠，'}不買的話，會換回原本買過的樣子。</p>`,[['再改一下','shut'],['不要了，離開','drop'],...(can?[['買下再離開','payout','hm-ok']]:[])]);bye.then=then;return;}off=true;if(saveT){clearTimeout(saveT);saveT=0;}h.save(paid,true);h.close(then);};
  function pay(){ const n=debt();if(!n)return true;if(!h.pay(n))return false;grant(my,bk);keep();return true; }
  /* 掛上匾額或招牌時，鏡頭轉過去看得到字的那一面 */
  let close9=0;const lookAt9=n=>{const k0=my.mir?-1:1,k=n===9?signK({fl:cf,k:k0,F:res(my,cf,4)}):k0,[x,z]=worldOf(P0,my.hx+(n===8?0:k*SIZES[my.s][0]*.42),my.hz+.4);close9=1;O.gt.set(x,(cf?GH+FH*(cf-1):0)+(n===8?1.9:1.05),z);O.gth=(P0.back?PI:0)+(n===8?.12*k:k*.95);O.gph=1.38;O.gr=n===8?8.5:7.5;};
  /* 邊打邊換：注音還在選字的時候先不動 */
  function word(e){ const t=e.target;if(!t.dataset||t.dataset.w===undefined)return;const k=+t.dataset.w,end=e.type==='change',f=['q','s'][k],now=()=>res(my,cf,4)[f];if(e.type==='input'&&e.isComposing)return;const s=cleanT(t.value,TXTN[k]);
    if(badT(s)){toast('這幾個字不能用，換別的字');if(end)t.value=now();return;}
    if(s!==now()){change(o=>{own(o,cf,4)[f]=s;});cart();$('#undo').disabled=!hist.length;}
    if((end||e.type==='compositionend')&&t.value!==s)t.value=s; }
  function act(k,v,el){ const n=+v;
    if(k==='out'){bye();return;}if(k==='sizes'){bye('sizes');return;}if(k==='shut'){shut();return;}if(k==='drop'){shut();revert();bye(bye.then);return;}if(k==='payout'){shut();if(pay())bye(bye.then);return;}if(k==='undo'){undo();return;}if(k==='base'){if(change(o=>{const b=basic(me,o.s);for(const q of['f','fl','roof','cc','door','cd','cb','top'])o[q]=b[q];cf=0;})){sel=-1;goHome();guides();ui();toast('換回基礎外觀了');}return;}
    if(k==='pay'){if(pay()){ui();toast('買好了！以後收起來再裝都不用錢');}return;}if(k==='revert'){revert();return;}
    if(k==='tab'||k==='cf'||k==='view')if(close9){close9=0;goHome();}
    if(k==='tab'){if(wside&&v!=='win'){wside=0;O.gth=(P0.back?PI:0)+.5;}tab[view]=v;sel=tool=-1;ui();$('#tabs').querySelector('[aria-selected=true]')?.scrollIntoView({inline:'center',block:'nearest'});guides();return;}
    if(k==='view'){view=v;sel=tool=-1;goHome();}
  else if(k==='cf')cf=n;
  else if(k==='same'){const c=+el.dataset.c,on=el.checked;change(o=>{on?link(o,cf,c,n):own(o,cf,c);});}
  else if(k==='mir')change(o=>{o.mir=n;});
  else if(k==='f'){if(change(o=>{o.f=n+1;})){if(tab.house==='bal')cf=1;cf=Math.min(cf,n);goHome();}}
  else if(k==='m')setF(0,F=>{F.m=n;F.ca=WALL[n].def;});
  else if(k==='ca')setF(0,F=>{F.ca=n;});
  else if(k==='w')setF(1,F=>{if(wside===1)F.ws=n;else if(wside)F.wk=n;else F.w=n;});
  else if(k==='wside'){wside=n;O.gth=(P0.back?PI:0)+[.5,1.2,PI-.5][n];}
  else if(k==='b')setF(2,F=>{F.b=n;});
  else if(k==='a')setF(3,F=>{F.a=n;});
  else if(k==='d'){if(n===4&&cf)toast('信箱只能放一樓');else if(setF(4,F=>{F.d^=1<<n;})&&(n===8||n===9)&&res(my,cf,4).d>>n&1){lookAt9(n);ui();$('#body').scrollTop=0;guides();return;}}
  else if(k==='sc'||k==='st'||k==='sf')setF(4,F=>{F[k]=n;});
  else if(k==='top')TOPDEC[n].flat&&!FLAT(my.roof)&&!(my.top>>n&1)?toast('這個要放在平屋頂上'):change(o=>{o.top^=1<<n;});
  else if(k==='roof')change(o=>{o.roof=n;o.cc=ROOF[n].def;if(!FLAT(n))TOPDEC.forEach((q,i)=>{if(q.flat)o.top&=~(1<<i);});});
  else if(k==='tool')tool=tool===n?-1:n;
  else if(k==='tool2')tool=tool===n+NT?-1:n+NT;
  else if(k==='ic'){const s=sel;change(o=>{o.it[s][5]=n;});}
  else if(k==='rot'){const s=sel;change(o=>{o.it[s][3]=(o.it[s][3]+1)%8;});}
  else if(k==='big'){const s=sel;change(o=>{o.it[s][4]=(o.it[s][4]+1)%3;});}
  else if(k==='del'){const s=sel;change(o=>{o.it.splice(s,1);});sel=-1;}
  else if(k==='done')sel=-1;
  else if(k==='mv'){const [x,z]=v.split(',').map(Number),b=[my.hx,my.hz],ok=change(o=>{o.hx+=x*.5;o.hz+=z*.5;});if(ok&&b[0]===my.hx&&b[1]===my.hz)toast('已經到地的邊邊了');}
  else if(k==='copy'){const c=encode(my);$('#codeIn').value=c;const f=()=>{$('#codeIn').select();toast('請長按代碼來複製');};navigator.clipboard?navigator.clipboard.writeText(c).then(()=>toast('代碼複製好了')).catch(f):f();return;}
  else if(k==='paste'){const o=decode($('#codeIn').value,P0);if(!o){toast('代碼不對，請整串貼上');return;}if(change(q=>{Object.assign(q,{...o,s:h.tier});}))toast('換好了');}
  else if(['cb','cc','cd','door','fence','gnd'].includes(k))change(o=>{o[k]=n;});
    guides();ui(); }
  const onC=e=>{const b=e.target.closest('button[data-k]');if(b&&root.contains(b)){e.stopPropagation();act(b.dataset.k,b.dataset.v,b);}},onX=e=>{const t=e.target;if(t.type==='color')act(t.dataset.k,parseInt(t.value.slice(1),16),t);else if(t.type==='checkbox')act(t.dataset.k,t.dataset.v,t);};
  root.addEventListener('click',onC);root.addEventListener('change',onX);for(const q of['input','compositionend','change'])root.addEventListener(q,word);root.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&e.target.dataset.w!==undefined)e.target.blur();});
  GLYPH.on=()=>{dirty=true;for(const id of['dec:8','dec:9'])THUMBS.delete(id);if(!off)root.querySelectorAll('.hm-pic[data-pic="dec:8"],.hm-pic[data-pic="dec:9"]').forEach(e=>queue.push(e));};addEventListener('resize',size);
  rebuild();size();goHome(true);guides();ui();
  function dispose(){ off=true;GLYPH.on=()=>{};setText(mesh,null);setText(tmesh,null);removeEventListener('resize',size);if(saveT){clearTimeout(saveT);h.save(paid,true);}root.classList.remove('hme');mesh.geometry.dispose();tmesh.geometry.dispose();rt.dispose();sun.shadow.map&&sun.shadow.map.dispose();for(const b of BK.map.values()){b.mesh.geometry.dispose();b.mesh.dispose();}for(const S0 of [TS,TT]){for(const b of S0.map.values()){b.mesh.geometry.dispose();b.mesh.dispose();}for(const l of S0.leaves){l.g.dispose();l.mat.dispose();}}cellM.geometry.dispose();cellM.dispose();selM.geometry.dispose(); }
  return{render,dispose,out:()=>bye(),act,scenes:[scene,ts],get my(){return my;},get queue(){return queue.length;},O,snap,code:()=>encode(my),debt}; }
