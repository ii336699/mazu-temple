/* 雲湖人物。主委的模型在 models/<代號>.glb；還沒下載完的時候那個位置是空的，不再放舊的小人（主委 12/26「有時候一進去還會出現舊版NPC」） */
window.LakeFolk=(()=>{
const T=THREE,cache=new Map();
/* 有模型檔的（不在 SKIN 裡的那兩種動物） */const GLB=['dragonfish','goat'];
/* 下載：斷線、太久沒回應、拿到手機裡存的舊版，都會再抓一次。同一個檔案只抓一次，大家共用 */
const files=new Map(),pause=ms=>new Promise(r=>setTimeout(r,ms));
async function grab(url){let err;for(const w of [0,400,1200,3000]){if(w)await pause(w);const c=window.AbortController&&new AbortController(),k=c&&setTimeout(()=>c.abort(),25000);try{const r=await fetch(url,c?{signal:c.signal}:{});if(!r.ok)throw Error(r.status+' '+url);const q=r.headers.get('x-mz-q');if(q!=null&&q!==new URL(url,document.baseURI).search)throw Error('舊版 '+url);return await r.arrayBuffer()}catch(e){err=e}finally{clearTimeout(k)}}throw err}
const bytes=url=>{let p=files.get(url);if(!p){files.set(url,p=grab(url));p.catch(()=>files.delete(url))}return p};
const picture=url=>bytes(url).then(b=>new Promise((ok,no)=>{const u=URL.createObjectURL(new Blob([b],{type:'image/webp'})),done=()=>{URL.revokeObjectURL(u);files.delete(url)};new T.TextureLoader().load(u,t=>{done();ok(t)},undefined,()=>{done();no(Error('圖片打不開 '+url))})}));
const model=url=>bytes(url).then(b=>new Promise((ok,no)=>new T.GLTFLoader().parse(b,'models/',ok,no)));
/* 沒抓到就隔一陣子再試，直到這個人被收走為止 */
const insist=(G,fn,n=0)=>fn().catch(e=>{console.warn('模型載入失敗，等一下再試',G.userData.id,e&&e.message||e);setTimeout(()=>{let p=G;while(p.parent)p=p.parent;if(p.isScene||n<2)insist(G,fn,n+1)},Math.min(15000,2500*(n+1)))});
const M=(c,o={})=>{const k=c+JSON.stringify(o);if(!cache.has(k))cache.set(k,new T.MeshStandardMaterial({color:c,roughness:.82,metalness:0,...o}));return cache.get(k)};
const add=(G,g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;G.add(o);return o};
const LOOK={ // [身高, 衣, 髮, 其他]
 xiaozhan:{name:'小盞',h:1.12,robe:'#5f9a8c',trim:'#f0e2bd',hair:'#2d2320',buns:1,cheek:1},
 yeye:{name:'爺爺',h:1.42,robe:'#8b8f98',trim:'#e8e2d0',hair:'#efeae0',beard:'#f4f0e6',brush:1},
 moxiansheng:{name:'墨先生',h:1.5,robe:'#3b3d45',trim:'#c9b98c',hair:'#1b1b1e',hat:'#1b1b1e',beard:'#1b1b1e'},
 mei:{name:'梅花仙',h:1.25,robe:'#e58ca0',trim:'#fff1ef',hair:'#4a2630',flower:'#ff9fb5'},
 lan:{name:'蘭花仙',h:1.25,robe:'#8f8bd0',trim:'#eef0ff',hair:'#2f2c4c',flower:'#c3bdf5'},
 ju:{name:'菊花仙',h:1.2,robe:'#e9b84c',trim:'#fff6da',hair:'#5a3a1c',flower:'#ffd95c'},
 zhu:{name:'竹仙',h:1.35,robe:'#5f9c5b',trim:'#e4f1cf',hair:'#24382a',leaf:1},
 heshang:{name:'撞鐘和尚',h:1.45,robe:'#b9793c',trim:'#6b3d22',bald:1},
 xingjiao:{name:'行腳僧',h:1.42,robe:'#7a7568',trim:'#cbbf9d',bald:1,hat:'#b59a63',wide:1},
 popo:{name:'茶婆婆',h:1.2,robe:'#7c5b6e',trim:'#ead9c7',hair:'#d9d4cc',buns:.6},
 dizi:{name:'吹笛人',h:1.45,robe:'#6f8fae',trim:'#e9eef2',hair:'#23242b',flute:1},
 chuanjia:{name:'船家',h:1.45,robe:'#8a6f4c',trim:'#d9c9a5',hair:'#2c241e',hat:'#c7a765',wide:1},
 xiangke:{name:'香客',h:1.4,robe:'#a65d4f',trim:'#f1dcc0',hair:'#2a2220'},
 yuweng:{name:'老漁翁',h:1.35,robe:'#55707a',trim:'#cdbf98',hair:'#d8d3c8',beard:'#e7e2d6',hat:'#a98d57',wide:1}};
function person(o){const G=new T.Group(),h=o.h||1.4,hr=h*.205,bh=h-hr*1.85,W=h*.235;
 const robe=M(o.robe),trim=M(o.trim||'#eee'),skin=M(o.skin||'#f3cfae'),hair=M(o.hair||'#2a2220');
 const prof=[[W,0],[W*1.02,bh*.08],[W*.82,bh*.45],[W*.68,bh*.72],[W*.74,bh*.9],[W*.3,bh]].map(p=>new T.Vector2(...p));
 const B=add(G,new T.LatheGeometry(prof,24),robe);B.scale.z=.88;add(G,new T.TorusGeometry(W*.75,W*.09,8,26),trim,0,bh*.62,0).rotation.x=Math.PI/2;add(G,new T.TorusGeometry(W*1.0,W*.07,8,28),trim,0,bh*.05,0).rotation.x=Math.PI/2;
 const c=add(G,new T.TorusGeometry(W*.36,W*.09,8,18),trim,0,bh*.965,0);c.rotation.x=Math.PI/2;
 const H=new T.Group();H.position.y=bh+hr*.86;G.add(H);const hd=add(H,new T.SphereGeometry(hr,26,20),skin);hd.scale.set(1,.96,.95);
 for(const s of [-1,1]){const e=add(H,new T.SphereGeometry(hr*.105,10,8),M('#241d1c',{roughness:.25}),s*hr*.36,hr*.02,hr*.9);e.scale.set(.85,1.35,.5);if(o.cheek||o.flower){const k=add(H,new T.SphereGeometry(hr*.15,10,8),M('#f0a08e'),s*hr*.6,-hr*.25,hr*.76);k.scale.z=.25}add(H,new T.SphereGeometry(hr*.16,8,8),skin,s*hr*.98,0,0)}
 const mouth=add(H,new T.TorusGeometry(hr*.13,hr*.026,6,12,Math.PI),M('#8c4038'),0,-hr*.27,hr*.92);mouth.rotation.z=Math.PI;
 if(!o.bald){const k=add(H,new T.SphereGeometry(hr*1.07,26,14,0,Math.PI*2,0,1.5),hair,0,hr*.05,-hr*.07);k.rotation.x=-.42;for(let i=-2;i<=2;i++){const f=add(H,new T.SphereGeometry(hr*.24,10,8),hair,i*hr*.3,hr*(.66-.05*Math.abs(i)),hr*.72);f.scale.set(1,.75,.55)}}
 if(o.buns)for(const s of [-1,1]){add(H,new T.SphereGeometry(hr*.38*o.buns,14,12),hair,s*hr*.66,hr*.95,-hr*.1);add(H,new T.TorusGeometry(hr*.2*o.buns,hr*.055,6,14),M('#c9503f'),s*hr*.6,hr*.74,-hr*.08).rotation.x=Math.PI/2}
 if(o.hat){if(o.wide)add(H,new T.ConeGeometry(hr*1.65,hr*.8,28),M(o.hat),0,hr*.98,0);else{add(H,new T.CylinderGeometry(hr*.72,hr*.9,hr*.75,20),M(o.hat),0,hr*.98,-hr*.05)}}
 if(o.flower){for(let j=0;j<5;j++){const a=j*1.2566;add(H,new T.SphereGeometry(hr*.17,10,8),M(o.flower),hr*.62+Math.cos(a)*hr*.2,hr*.72+Math.sin(a)*hr*.2,hr*.42)}add(H,new T.SphereGeometry(hr*.11,8,8),M('#ffe08a'),hr*.64,hr*.72,hr*.55)}
 if(o.leaf)for(let j=-1;j<=1;j++){const l=add(H,new T.ConeGeometry(hr*.14,hr*.95,6),M('#7cbb66'),j*hr*.28,hr*1.3,0);l.rotation.z=-j*.55;l.scale.z=.3}
 if(o.beard){const b=add(H,new T.ConeGeometry(hr*.42,hr*1.15,14),M(o.beard),0,-hr*.86,hr*.55);b.rotation.x=Math.PI-.15;b.scale.z=.5}
 const arms=[];for(const s of [-1,1]){const A=new T.Group();A.position.set(s*W*.72,bh*.84,0);G.add(A);const g=new T.CylinderGeometry(W*.2,W*.36,bh*.44,12);g.translate(0,-bh*.2,0);add(A,g,robe);add(A,new T.SphereGeometry(W*.19,12,10),skin,0,-bh*.45,0);A.rotation.set(-.35,0,s*.34);arms.push(A)}
 if(o.brush){const b=add(arms[1],new T.CylinderGeometry(.012,.016,.42,8),M('#7c5636'),0,-bh*.45,.08);b.rotation.x=1.2;add(arms[1],new T.ConeGeometry(.024,.09,8),M('#1c1c1f'),0,-bh*.53,.28).rotation.x=1.9}
 if(o.ear){const b=add(H,new T.CylinderGeometry(hr*.05,hr*.06,hr*1.8,8),M('#8a5a34'),hr*1.05,hr*.2,0);b.rotation.x=1.15;add(H,new T.ConeGeometry(hr*.1,hr*.34,8),M('#18181a'),hr*1.05,hr*.62,hr*.95).rotation.x=1.15}
 if(o.flute){const b=add(G,new T.CylinderGeometry(.018,.018,.62,8),M('#6f9a52'),.16,bh+hr*.55,hr*1.02);b.rotation.z=1.5;arms.forEach(a=>a.rotation.x=-1.9)}
 if(o.umbrella){add(G,new T.CylinderGeometry(.014,.014,h*1.1,8),M('#7c5636'),W*1.25,h*.78,.1);add(G,new T.ConeGeometry(.55,.26,18,1,true),M(o.umbrella,{side:T.DoubleSide}),W*1.25,h*1.36,.1)}
 G.userData={H,arms,B,h,bh,ph:Math.random()*6,wave:0,nod:0,vy:0};return G}
function duck(c='#f5ead0',crest){const G=new T.Group(),m=M(c);const b=add(G,new T.SphereGeometry(.26,18,14),m,0,.2,0);b.scale.set(.82,.72,1.18);add(G,new T.ConeGeometry(.12,.24,10),m,0,.34,-.33).rotation.x=-2.2;add(G,new T.CylinderGeometry(.075,.1,.26,10),m,0,.42,.2);add(G,new T.SphereGeometry(.145,16,12),m,0,.6,.24);const k=add(G,new T.SphereGeometry(.08,10,8),M('#ec9a38'),0,.57,.4);k.scale.set(.85,.34,1.2);for(const s of [-1,1]){add(G,new T.SphereGeometry(.022,8,8),M('#1d1a1a'),s*.085,.64,.345);const w=add(G,new T.SphereGeometry(.17,12,10),M(crest||'#e2d3b0'),s*.18,.25,-.03);w.scale.set(.35,.6,1.1)}if(crest)add(G,new T.ConeGeometry(.05,.16,8),M(crest),0,.76,.2);G.userData={};return G}
function goat(){const G=new T.Group(),m=M('#efe8da');const b=add(G,new T.SphereGeometry(.36,18,14),m,0,.62,0);b.scale.set(.75,.8,1.25);for(const x of [-.17,.17])for(const z of [-.26,.26])add(G,new T.CylinderGeometry(.05,.045,.44,8),m,x,.22,z);const h=add(G,new T.SphereGeometry(.19,16,12),m,0,1.02,.44);h.scale.set(.8,.9,1.25);for(const s of [-1,1]){const k=add(G,new T.ConeGeometry(.045,.3,8),M('#8d7a5c'),s*.09,1.27,.36);k.rotation.x=-.7;add(G,new T.SphereGeometry(.024,8,8),M('#1d1a1a'),s*.12,1.07,.58)}add(G,new T.ConeGeometry(.06,.24,8),M('#d8cdb8'),0,.8,.58).rotation.x=Math.PI;G.userData={};return G}
/* 石頭朋友（12/25 重做）：稜面石頭、頂上有青苔、兩個毛筆畫的眼睛。形狀和貼圖由 tools/folk/stone.py 算好 */
let stoneD=null,stoneM=null;const STK=1.28;
function stone(){const G=new T.Group(),m=stoneM||(stoneM=new T.MeshStandardMaterial({color:'#8d938c',roughness:.93}));G.userData={h:.62};(stoneD||(stoneD=bytes('models/stone.json?v=1').then(b=>JSON.parse(new TextDecoder().decode(b))).then(j=>{picture('models/stone.webp?v=1').then(t=>{t.encoding=T.sRGBEncoding;t.anisotropy=8;t.wrapS=T.RepeatWrapping;m.map=t;m.color.set('#ffffff');m.needsUpdate=true},()=>{});return j}))).then(j=>{const P=[],U=[],I=[],{w,h,r}=j;for(let y=0;y<=h;y++)for(let x=0;x<=w;x++){const a=x/w*2*Math.PI-Math.PI,b=Math.PI/2-y/h*Math.PI,q=r[y*(w+1)+x]*STK;P.push(Math.sin(a)*Math.cos(b)*q,Math.sin(b)*q+.255,Math.cos(a)*Math.cos(b)*q);U.push(x/w,1-y/h);if(x<w&&y<h){const o=y*(w+1)+x;I.push(o,o+w+1,o+1,o+1,o+w+1,o+w+2)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;G.add(o);
 /* 任何方向的表面位置：花環要貼著石頭放 */G.userData.surf=(a,b)=>{const x=(a+Math.PI)/(2*Math.PI)*w,y=(Math.PI/2-b)/Math.PI*h,i=((Math.floor(x)%w)+w)%w,k=Math.min(h-1,Math.max(0,Math.floor(y))),u=x-Math.floor(x),v=y-k,R=(e,f)=>r[f*(w+1)+e],q=((R(i,k)*(1-u)+R(i+1,k)*u)*(1-v)+(R(i,k+1)*(1-u)+R(i+1,k+1)*u)*v)*STK;return new T.Vector3(Math.sin(a)*Math.cos(b)*q,Math.sin(b)*q+.255,Math.cos(a)*Math.cos(b)*q)};G.userData.ready=1;(G.userData.wait||[]).forEach(f=>f())});return G}
/* 夕陽下的長影子：把同一個身體壓平在地上，跟著他一起走。d＝影子往哪邊倒、多長 */
function longShadow(G){const U={g:{value:new THREE.Vector3()},d:{value:new THREE.Vector2(-.75,1.95)},s:{value:new THREE.Vector2()},o:{value:.62}},made=[];const mat=new THREE.MeshBasicMaterial({color:'#2b2a2c',transparent:true,skinning:true,depthWrite:false,stencilWrite:true,stencilRef:7,stencilFunc:THREE.NotEqualStencilFunc,stencilZPass:THREE.ReplaceStencilOp,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-6});mat.onBeforeCompile=s=>{Object.assign(s.uniforms,{uG:U.g,uD:U.d,uS:U.s,uO:U.o});s.vertexShader='uniform vec3 uG;uniform vec2 uD,uS;varying float vH;\n'+s.vertexShader.replace('#include <project_vertex>','vec4 wp=modelMatrix*vec4(transformed,1.);float hh=max(0.,wp.y-uG.y);vH=hh;wp.xz+=uD*hh;wp.y=uG.y+.045+dot(wp.xz-uG.xz,uS);vec4 mvPosition=viewMatrix*wp;gl_Position=projectionMatrix*mvPosition;');s.fragmentShader='uniform float uO;varying float vH;\n'+s.fragmentShader.replace('#include <dithering_fragment>','gl_FragColor.a=uO*(1.-.45*smoothstep(0.,1.3,vH));')};
 const sleeveShadow=mat.clone();sleeveShadow.skinning=false;sleeveShadow.onBeforeCompile=mat.onBeforeCompile;return {U,update(ground,x,z){if(!made.length)G.traverse(o=>{if((o.isSkinnedMesh||o.name.startsWith('Silk_')||o.name.startsWith('prop_'))&&!o.userData.flat){const m=o.isSkinnedMesh?new THREE.SkinnedMesh(o.geometry,mat):new THREE.Mesh(o.geometry,sleeveShadow);m.userData.flat=1;if(o.isSkinnedMesh)m.bind(o.skeleton,o.bindMatrix);m.frustumCulled=false;m.renderOrder=2;m.castShadow=false;made.push([o.parent,m])}});made.forEach(([p,m])=>{if(!m.parent)p.add(m)});const y=ground(x,z);U.g.value.set(x,y,z);U.s.value.set((ground(x+1,z)-ground(x-1,z))/2,(ground(x,z+1.4)-y)/1.4)},off(){made.forEach(([,m])=>m.parent?.remove(m));made.length=0}}}
function dragonfish(){const G=new T.Group(),N=16,seg=[],gold=M('#d9682f',{metalness:.35,roughness:.32,emissive:'#5a1a06',emissiveIntensity:.6}),pale=M('#ffd47a',{metalness:.3,roughness:.35,emissive:'#6b3a08',emissiveIntensity:.5});for(let i=0;i<N;i++){const t=i/(N-1),q=.62*Math.sin(Math.PI*(.16+.8*t))+.1;const s=add(G,new T.SphereGeometry(q,16,12),i%2?gold:pale,0,0,-i*.46);s.scale.set(.72,1,.9);const f=add(s,new T.ConeGeometry(q*.3,q*.95,6),pale,0,q*1.05,-.05);f.scale.x=.25;seg.push(s)}
 const tail=add(seg[N-1],new T.ConeGeometry(.62,1.5,10),pale,0,0,-.75);tail.rotation.x=Math.PI/2;tail.scale.z=.2;for(const s of [-1,1]){const w=add(seg[0],new T.CylinderGeometry(.018,.035,1.7,6),pale,s*.42,-.1,.75);w.rotation.set(1.1,0,s*.6);add(seg[0],new T.SphereGeometry(.085,10,10),M('#141010',{roughness:.2}),s*.33,.18,.32);const p=add(seg[3],new T.ConeGeometry(.3,1.1,8),pale,s*.62,-.2,0);p.rotation.z=s*1.9;p.scale.z=.2}G.userData={seg};return G}
function crowd(rand){const pick=a=>a[Math.floor(rand()*a.length)];return {h:1.3+rand()*.25,robe:pick(['#a65d4f','#5e7f8e','#8a7a4c','#6f5e86','#4f7a5c','#b08a4a','#7d4a4a','#4c5566']),trim:pick(['#efe2c4','#d8c08a','#e6eef0','#332b28']),hair:pick(['#231d1b','#3d2a20','#c9c3b8']),skin:pick(['#f3cfae','#e6b991','#dba67c']),hat:rand()<.45?pick(['#2a2624','#b59a63','#7d4a4a']):0,wide:rand()<.4,beard:rand()<.4?pick(['#231d1b','#d8d3c8']):0,buns:rand()<.25?.8:0}}
const SPECIAL={duck,goat,stone,dragonfish};
/* ================= 主委的 14 個人物（12/25 新版）：有骨頭，會走路、揮手、摀臉 =================
   models/<代號>.glb 只有形狀和骨頭，貼圖四張共用（folk1..4.webp）。做法見 tools/folk/rig.py */
const SKIN={xiaozhan:'cup',yeye:'brush',moxiansheng:'back',mei:'plum',lan:'fan',ju:'bouquet',zhu:'bamboo',popo:'teapot',heshang:'rest',xingjiao:'staff',dizi:'flute',chuanjia:'oar',xiangke:'incense',yuweng:'rod',xia:'rest'},FILE={xia:'xiangke'},ATL={};
const lite=window.MZ_YUNHU_TEXTURES==='mobile'||(window.MZ_YUNHU_TEXTURES!=='hd'&&window.matchMedia?.('(pointer: coarse)')?.matches);
const atlas=n=>ATL[n]||((ATL[n]=new Promise((ok,no)=>picture((lite?'models/lite/folk':'models/folk')+n+'.webp?v=yunhu33').then(t=>{t.flipY=false;t.encoding=T.sRGBEncoding;t.anisotropy=4;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;ok(new T.MeshStandardMaterial({map:t,roughness:.78,metalness:0,skinning:true}))},no))).catch(()=>{delete ATL[n]}),ATL[n]);
const stick=(r0,r1,l,c)=>new T.Mesh(new T.CylinderGeometry(r0,r1,l,10),M(c)),AX=new T.Vector3(0,1,0),aim=(o,d)=>{o.quaternion.setFromUnitVectors(AX,new T.Vector3(...d).normalize());return o};
/* 手上的東西。右手＝-x 那一側（人面向 +z），前臂往 -x 伸 */
/* 雲湖衣袖與手掌。每臂一個網格，袖子從肩頭連到袖裡，袖緣隨前臂轉向。 */
const silkStyles={
 // 衣料、衣袖漸層、滾邊、細線、內襯、袖口半徑、下垂量
 xiaozhan:[0x659b91,0x7fafa1,0xe9c49f,0xa25c38,0xffe8bf,.058,.010],
 yeye:[0xc2b5ad,0xd2c4bb,0x676a78,0xc59c67,0xf7e2c8,.074,.045],
 moxiansheng:[0x807c7a,0xc0b6ac,0x373642,0xcaa365,0xe3d2b8,.071,.040],
 mei:[0xf6959c,0xfad2c4,0xba565e,0xe8ae60,0xffefd7,.065,.032],
 lan:[0xc3a4c5,0xe3c5d6,0x8f6f99,0xe6b665,0xffecd7,.069,.036],
 ju:[0xeaaa56,0xffdfa3,0xc27a32,0xffcf65,0xfff0d0,.066,.030],
 zhu:[0xc4c38c,0xebe2bd,0x566342,0xc49754,0xf7eac5,.065,.032],
 heshang:[0xe98330,0xeaa14e,0xa23f25,0xf2b850,0xffdc93,.082,.026],
 xingjiao:[0x897263,0xbda590,0x645042,0xc9a06c,0xf2dbb9,.073,.031],
 popo:[0x855c64,0xa97b7d,0x5e4042,0xdeac74,0xffdfb7,.063,.020],
 dizi:[0xc9c4bf,0xf6eee0,0x506784,0xac8852,0xecdfcd,.066,.036],
 chuanjia:[0x78533d,0x91654a,0xe5b585,0x5a372a,0xffe0b7,.058,.010],
 xiangke:[0xad4c35,0xd87e55,0xeabb87,0x773421,0xffdfac,.059,.012],
 yuweng:[0x68717a,0x868c8b,0x413d41,0xba8f60,0xf3dcc0,.060,.014]
};
function buildSleeve(id,e,sign,root){
 const V=T.Vector3,Q=T.Quaternion,h=e.h,style=silkStyles[id]||silkStyles.xiangke;
 const col=c=>new T.Color(c).convertSRGBToLinear();
 const [silk,edge,border,pipe,lining]=style.slice(0,5).map(col);
 const tan=['chuanjia','yuweng','xingjiao'].includes(id),kid=id==='xiaozhan';
 const flesh=col(tan?0xffb284:kid?0xffc49c:0xffcca6),palmR=(id==='heshang'?.050:kid?.038:.034)*h;
 const shade=(c,k)=>c.clone().multiplyScalar(k),blend=(a,b,f)=>a.clone().lerp(b,f);
 // 17 圈衣袖，手腕、掌心和拇指分開塑形。
 const skin=blend(flesh,col(0xe97651),.24);
 const profiles=[
  [10,[shade(silk,.76),silk,shade(silk,1.06),silk,shade(silk,.9),blend(silk,edge,.3),
       blend(silk,edge,.57),edge,edge,pipe,border,shade(border,1.14),
       lining,shade(lining,.94),blend(lining,border,.64),shade(blend(lining,border,.77),.51),shade(blend(border,silk,.25),.30)]],
  [9,[shade(skin,.64),skin,flesh,shade(flesh,1.04),flesh,skin]],
  [8,[skin,flesh,shade(flesh,1.03),skin]]
 ];
 const colors=[],indices=[],trig={},facet=col(0xffefd3);
 for(const [n,arr] of profiles){
  if(id==='dizi'&&n===8)continue;
  const first=colors.length/3;
  trig[n]=Array.from({length:n},(_,j)=>[Math.cos(j*Math.PI*2/n),Math.sin(j*Math.PI*2/n)]);
  for(let z=0;z<arr.length;z++)for(let j=0;j<n;j++){
   const q=arr[z].clone(),j0=sign<0?(n-j)%n:j;
   if(n===10){
    if(z===3||z===4||z===5){
     const accent=[.06,.18,.26,.08,.0][(j0+z)%5];
     q.lerp(border,accent).multiplyScalar(.82+.19*Math.pow(Math.cos((j0*.9+z*.19)*2),2));
    }
    if(z===6)q.lerp(lining,(j%2?.12:.29));
    if(z===7)q.lerp(border,j%2?.07:.27);
    if(z===8)q.lerp(pipe,j%2?.19:.55);
    if(z===9)q.lerp(facet,.12);
    if(z===10)q.lerp(pipe,j%2?.0:.34);
    if(z===11)q.lerp(lining,j%2?.03:.19);
   }
   const k=n===10?1+(z<9?.08:.035)*Math.sin(j0*Math.PI*.8+.37*z):1;
   colors.push(q.r*k,q.g*k,q.b*k);
   if(z){
    const i=first+(z-1)*n+j,t=first+(z-1)*n+(j+1)%n;
    indices.push(i,t,i+n,i+n,t,t+n);
   }
  }
  const end=first+n*(arr.length-1);
  for(let j=1;j<n-1;j++)indices.push(first,first+j+1,first+j,end,end+j,end+j+1);
 }
 const gg=new T.BufferGeometry(),p=new T.BufferAttribute(new Float32Array(colors.length),3);
 p.setUsage(T.DynamicDrawUsage);
 gg.setAttribute('position',p);gg.setAttribute('color',new T.Float32BufferAttribute(colors,3));gg.setIndex(indices);
 gg.boundingSphere=new T.Sphere(new V(0,0,0),h*.95);
 const sleeve=new T.Mesh(gg,M(0xffffff,{vertexColors:true,roughness:.84,side:T.DoubleSide}));
 sleeve.name='Silk_'+(sign>0?'L':'R');sleeve.castShadow=true;sleeve.receiveShadow=true;root.add(sleeve);
 const upper=new V(),d=new V(),axis=new V(),restBasis=new V(),coverBasis=kid?new V():null,inward=new V(),joint=new V(),turn=new Q(),
       origin=new V(),normal=new V(),a=new V(),b=new V(),v=new V(),r=new V(),s=new V(),
       palmAxis=new V(),thumb=new V(),shortAxis=new V(),thumbAxis=new V(),thumbBase=new V();
 const cuff=style[5]*h,drop=style[6]*h,cap=(id==='heshang'?.077:kid?.066:.065)*h;
 
 const [seam,amt,tip]={
    xiaozhan:[.045,.025,.047],yeye:[.055,.022,.045],moxiansheng:[.062,.022,.044],
    mei:[.044,.017,.038],lan:[.046,.018,.038],ju:[.045,.027,.046],zhu:[.044,.022,.043],
    heshang:[.135,.023,.045],xingjiao:[.066,.019,.048],popo:[.065,.028,.060],
    dizi:[.051,.015,.032],chuanjia:[.071,.016,.044],xiangke:[.046,.027,.048],yuweng:[.060,.024,.046]
 }[id]
 const sh=shoulderData[id];const easeOut=[1,1,1,.93,.68,.23];
 const [edgeY,slope]={
  xiaozhan:[.601,.414],yeye:[.543,.44],moxiansheng:[.544,.44],
  mei:[.552,.45],lan:[.552,.43],ju:[.57,.46],zhu:[.541,.44],
  heshang:[.616,.35],xingjiao:[.579,.51],popo:[.584,.425],
  dizi:[.559,.46],chuanjia:[.548,.43],xiangke:[.552,.47],yuweng:[.546,.43]
 }[id];
 let start=0,lastHolding=null;
 const lastShoulder=new V(),lastElbow=new V(),lastPalm=new V(),lastAxis=new V();
 const tol=1e-9*h*h;
 // 軸向連續的袖筒。手肘內側縮到彎曲半徑以內，袖底往下多留一些布。
 function band(radius,fold,tight){
  const n=10;
  b.crossVectors(normal,a);
  for(let j=0;j<n;j++){
   const [co,si]=trig[n][j];
   r.copy(a).multiplyScalar(co).addScaledVector(b,si);
   const ridge=1+(j%2?.037:-.032)*fold;
   const sag=drop*fold*Math.max(0,.18-.82*r.y);
   const len=radius*ridge+sag;
   r.multiplyScalar(len);
   if(tight>0){
    const dx=r.dot(inward);
    if(dx>tight)r.addScaledVector(inward,tight-dx);
   }
   // Cut the inner drape to the curved side seam. Keep the shoulder cap tucked in.
   let x=(origin.x+r.x)*sign/h,y=(origin.y+r.y)/h,z=(origin.z+r.z)/h;
   const bandNum=Math.floor(start/10);
   
   if(bandNum<6){
    // Ease the top of the sleeve into the collar. Keep the cuff and forearm untouched.
    const dropAtX=x<sh[0]?amt*Math.max(0,(x-seam)/(sh[0]-seam)):amt+(tip-amt)*Math.min(1,(x-sh[0])/.059);
    const falloff=Math.max(0,Math.min(1,(y-sh[1]+.099)/.135));
    const ridgeY=edgeY-slope*(x-seam);
    const ease=(1.-Math.min(1,Math.abs(ridgeY-y)/.029));
    const coatTop=Math.min(ridgeY,y)-.00725*ease*ease;
    y+=((coatTop-y)*.63-dropAtX*falloff*.37)*easeOut[bandNum];
   }
   if(bandNum>=3 && y<.46){
    let fade=Math.min(1,Math.max(0,(bandNum-3)/3),Math.max(0,(.45-y)/.062));
    if(id==='heshang'&&y<.436){
      // 寬袖邊緣跟著袍身收放。
      const edge=.263+(.28-y)*.207-Math.pow((z-.025)/.23,2)*.066;
      x+=Math.max(0,edge-x)*fade;
    }else if(id==='moxiansheng'||(sign===1&&['yeye','xingjiao','yuweng'].includes(id))){
      const r0=id==='moxiansheng'?.205:id==='yeye'?.174:id==='yuweng'?.197:.17;
      const side=r0+(.28-y)*.41;
      const bound=side-Math.pow((z-(id==='yuweng'?.09:.03))/.20,2)*.104+.009;
      x+=Math.max(0,bound-x)*fade
    }else if(id==='mei'||(id==='lan'&&sign===1)||id==='zhu'||id==='popo'){
      const rz=id==='lan'?.159:id==='zhu'?.139:.145;
      const line=rz+(.34-y)*.34-Math.pow((x-.037)/.17,2)*.096;
      z+=Math.max(0,line-z)*fade;
    }
   }
   p.setXYZ(start++,x*sign*h,y*h,z*h);
  }
 }
 function ell(n,o,tangent,vertical,horizontal,z,rx,ry,curve=0){
  origin.copy(o).addScaledVector(tangent,z).addScaledVector(vertical,curve);
  for(let j=0;j<n;j++){
   const [co,si]=trig[n][j];
   r.copy(origin).addScaledVector(vertical,co*ry).addScaledVector(horizontal,si*rx);
   p.setXYZ(start++,r.x,r.y,r.z);
  }
 }
 function perpendicular(dir,x,y,z,out){
  out.set(x,y,z);out.addScaledVector(dir,-out.dot(dir));
  if(out.lengthSq()<.001){out.set(dir.y,-dir.x,0);if(out.lengthSq()<.01)out.set(1,0,0)}
  return out.normalize()
 }
 return (shoulder,elbow,palm,gripAxis,holding)=>{
  if(holding===lastHolding&&lastPalm.distanceToSquared(palm)<tol&&lastElbow.distanceToSquared(elbow)<tol&&
     lastShoulder.distanceToSquared(shoulder)<tol&&(!holding||!gripAxis||lastAxis.distanceToSquared(gripAxis)<tol))return;
  lastShoulder.copy(shoulder);lastElbow.copy(elbow);lastPalm.copy(palm);
  if(gripAxis)lastAxis.copy(gripAxis);
  lastHolding=holding;
  start=0;
  // 摀眼和捧杯各自維持袖口方向，連續倒數時不累積扭轉。
  const basis=kid&&!gripAxis?coverBasis:restBasis;
  const upperLen=upper.subVectors(elbow,shoulder).length(),foreLen=d.subVectors(palm,elbow).length();
  if(upperLen<1e-7||foreLen<1e-7)return;
  upper.multiplyScalar(1/upperLen);d.multiplyScalar(1/foreLen);
  const exposed=Math.min(h*(id==='heshang'?.049:.051),foreLen*.43),L=foreLen-exposed;
  const cos=Math.max(-.99999,Math.min(1,upper.dot(d))),theta=Math.acos(cos);
  const bend=Math.min(L*.62,upperLen*.59),R=bend/Math.max(.00001,Math.tan(theta*.5));
  axis.crossVectors(upper,d);
  if(axis.lengthSq()<1e-10)perpendicular(upper,0,0,1,axis);
  else axis.normalize();
  // 平行移動紋理方向，抬手時袖緣不會突然翻面。
  if(basis.lengthSq()<.1)perpendicular(upper,0,0,1,basis);
  else{
   basis.addScaledVector(upper,-basis.dot(upper));
   if(basis.lengthSq()<.005)perpendicular(upper,0,0,1,basis);else basis.normalize();
  }
  normal.copy(upper);a.copy(basis);
  origin.copy(shoulder).addScaledVector(upper,-cap*.86);band(cap*.35,0,0);
  origin.copy(shoulder).addScaledVector(upper,-cap*.53);band(cap*.85,0,0);
  origin.copy(shoulder);band(cap,.06,0);
  origin.copy(shoulder).addScaledVector(upper,(upperLen-bend)*.48);band(cap*.92,.22,0);
  inward.crossVectors(axis,upper);
  origin.copy(elbow).addScaledVector(upper,-bend);band(cap*.86,.32,.90*R);
  turn.setFromAxisAngle(axis,theta*.5);
  normal.copy(upper).applyQuaternion(turn);a.copy(basis).applyQuaternion(turn);inward.crossVectors(axis,normal);
  joint.subVectors(d,upper).multiplyScalar(bend/(2*(1+Math.cos(theta*.5)))).add(elbow);
  origin.copy(joint);band(cap*.89,.47,.90*R);
  normal.copy(d);a.applyQuaternion(turn);inward.crossVectors(axis,d);
  origin.copy(elbow).addScaledVector(d,bend);band(cuff*.86,.79,.90*R);
  const step=Math.min(.034*h,(L-bend)*.90);
  origin.copy(palm).addScaledVector(d,-exposed-step);band(cuff*.89,.93,0);
  origin.addScaledVector(d,step*.17);band(cuff*.92,.95,0);
  origin.addScaledVector(d,step*.11);band(cuff*.97,.965,0);
  origin.addScaledVector(d,step*.12);band(cuff*.978,.98,0);
  origin.addScaledVector(d,step*.28);band(cuff*.984,1,0);
  origin.addScaledVector(d,step*.19);band(cuff*.98,1,0);
  origin.addScaledVector(d,step*.13);band(cuff*.9,.89,0);
  origin.addScaledVector(d,-step*.08);band(cuff*.81,.81,0);
  origin.addScaledVector(d,-step*.47);band(cuff*.69,.48,0);
  origin.addScaledVector(d,-step*.49);band(cuff*.51,.17,0);
  // 手腕從內襯伸出，四指收攏的弧線和拇指繞過握點。
  palmAxis.copy(d);
  if(holding&&gripAxis){
   const align=d.dot(gripAxis);
   palmAxis.addScaledVector(gripAxis,-.48*align).normalize();
  }
  if(holding&&gripAxis){
   thumb.copy(gripAxis);
   if(thumb.y<-.45)thumb.negate();
   if(id==='dizi'){thumb.set(-sign*.16,.88,.52)}
   else{thumb.x=thumb.x*.48-sign*.35;thumb.y=thumb.y*.65+.38;thumb.z=thumb.z*.6+.27}
   perpendicular(palmAxis,thumb.x,thumb.y,thumb.z,thumb);
  }else perpendicular(palmAxis,-.47*sign,.78,.6,thumb);
  shortAxis.crossVectors(palmAxis,thumb);
  v.copy(palm).addScaledVector(d,-exposed-.029*h);
  const wrist=(id==='heshang'?.033:.022)*h;
  ell(9,v,palmAxis,thumb,shortAxis,0,wrist,wrist);
  v.copy(palm).addScaledVector(d,-exposed*.78);
  ell(9,v,palmAxis,thumb,shortAxis,0,wrist,wrist*(.026/.022));
  const w=palmR*(holding?.99:id==='heshang'?.98:.88),f=palmR*(holding?1:id==='heshang'?1.02:1.12);
  ell(9,palm,palmAxis,thumb,shortAxis,-.50*f,w*.85,palmR*.88);
  ell(9,palm,palmAxis,thumb,shortAxis,.13*f,w,palmR*.99);
  ell(9,palm,palmAxis,thumb,shortAxis,.76*f,w*.77,palmR*.76);
  ell(9,palm,palmAxis,thumb,shortAxis,1.03*f,w*.34,palmR*.38,-f*.07);
  if(id!=='dizi'){
  thumbAxis.copy(palmAxis).addScaledVector(shortAxis,-sign*(holding?.66:.44)).normalize();
  s.crossVectors(thumbAxis,thumb);
  thumbBase.copy(palm).addScaledVector(thumb,palmR*.88).addScaledVector(palmAxis,-palmR*.08);
  const m=palmR*.47;
  ell(8,thumbBase,thumbAxis,thumb,s,-m*1.24,m*.56,m*.43,-m*.55);
  ell(8,thumbBase,thumbAxis,thumb,s,-m*.5,m*.96,m*.91,-m*.06);
  ell(8,thumbBase,thumbAxis,thumb,s,m*.6,m*.92,m*.84,m*.02);
  ell(8,thumbBase,thumbAxis,thumb,s,m*1.23,m*.49,m*.46,-m*.19);
  }
  p.needsUpdate=true;gg.computeVertexNormals();
 };
}

/* 雲湖手持物。單一頂點色網格，手掌握點為原點。 */
function buildHandProp(kind){
 const root=new T.Group(),V=T.Vector3,Q=T.Quaternion,Y=new V(0,1,0),P=[],C=[],I=[],colors=new Map(),pi=Math.PI,cos=Math.cos,sin=Math.sin;
 const pos=(x,y,z)=>new V(x,y,z);
 const wood=0x996038,amber=0xc68644,dark=0x5c392b,gold=0xeec071,brass=0xab6833,pearl=0xffe2a2,leaf=0x5f8350,red=0xbc422a,ruby=0x84272a,teal=0x407873;
 function put(v,c,k=1){
   if(!colors.has(c))colors.set(c,new T.Color(c).convertSRGBToLinear());
   const col=colors.get(c);P.push(v.x*.001,v.y*.001,v.z*.001);C.push(col.r*k,col.g*k,col.b*k);return P.length/3-1
 }
 const tri=(a,b,c)=>{I.push(a,b,c)};
 const quad=(a,b,c,d)=>{tri(a,b,c);tri(a,c,d)};
 // 每圈可變色、變徑及縮放厚度。原始資料以千分之一身高為單位。
 function lathe(o,dir,profile,n=10,grain=0){
   const q=new Q().setFromUnitVectors(Y,dir.clone().normalize());
   let prev=-1,wasTip=false;
   for(const [y,r,c,h=r,dx=0,dz=0] of profile){
     let start=P.length/3;
     for(let j=0;j<(r?n:1);j++){
       let t=2*pi*j/n;
       put(pos(r*cos(t)+dx,y,h*sin(t)+dz).applyQuaternion(q).add(o),Array.isArray(c)?c[j%c.length]:c,1-grain*(.5+.5*cos(3*t+.09*y)));
     }
     if(prev>=0)for(let j=0;j<n;j++){
       let f=(j+1)%n;
       if(wasTip)tri(prev,start+j,start+f);
       else if(!r)tri(prev+j,start,prev+f);
       else quad(prev+j,start+j,start+f,prev+f);
     }
     prev=start;wasTip=!r
   }
 }
 function axis(a,b,r,h,c,d=c,n=7){
   let D=b.clone().sub(a);
   lathe(a,D,[[0,0,c],[0,r,c],[D.length(),h,d],[D.length(),0,d]],n)
 }
 function disc(o,d,r,c,n=9){
   lathe(o,d,[[0,r,c],[.18,0,c]],n)
 }
 function ring(o,r,w,c,n=16,m=6,angle=0){
   let base=P.length/3;
   const f=(i,j)=>base+((i+n)%n)*m+(j+m)%m;
   for(let i=0;i<n;i++){
     let a=2*pi*i/n;
     for(let j=0;j<m;j++){
       let t=2*pi*j/m,x=(r+w*cos(t))*cos(a),z=w*sin(t);
       put(pos(x*cos(angle)-z*sin(angle),(r+w*cos(t))*sin(a),x*sin(angle)+z*cos(angle)).add(o),c,.80+.17*sin(t)+.03*cos(a));
       quad(f(i,j),f(i+1,j),f(i+1,j+1),f(i,j+1));
     }
   }
 }
 function petal(o,dir,side,l,w,c1,c2,curve=0,compact=false){
   let v=dir.clone().normalize().multiplyScalar(l),u=side.clone().normalize().multiplyScalar(w),z=u.clone().cross(v).normalize().multiplyScalar(curve);
   const a=put(o,c1),b=put(o.clone().addScaledVector(v,.59).add(u),c2),d=put(o.clone().addScaledVector(v,.59).sub(u),c2);
   if(compact){
     let e=put(o.clone().addScaledVector(v,.94).addScaledVector(u,.48).add(z),c2),f=put(o.clone().addScaledVector(v,.94).addScaledVector(u,-.48).add(z),c2);
     tri(a,b,e);tri(a,e,f);tri(a,f,d);return
   }
   const m=put(o.clone().addScaledVector(v,.63).add(z),c1),e=put(o.clone().addScaledVector(v,.92).addScaledVector(u,.59),c2),f=put(o.clone().addScaledVector(v,.92).addScaledVector(u,-.59),c2),g=put(o.clone().add(v),c2);
   tri(a,b,m);tri(a,m,d);quad(b,e,g,m);quad(m,g,f,d)
 }
 function bloom(o,r,count,c1,c2,tilt=.15,phase=.15,depth=1){
   const side=pos(1,0,0),up=pos(0,cos(tilt),-sin(tilt)),face=pos(0,sin(tilt),cos(tilt));
   for(let j=0;j<count;j++){
     let t=j*2*pi/count+phase,u=side.clone().multiplyScalar(cos(t)).addScaledVector(up,sin(t));
     let v=side.clone().multiplyScalar(sin(t)).addScaledVector(up,-cos(t));
     petal(o,u.addScaledVector(face,depth*(j%2?.18:.09)),v,r*(j%2?.94:1),r*2.52/count,c1,c2,-1.35*depth,count>5);
   }
   if(count>=10)return;
   lathe(o,face,[[-.13*r*depth,.17*r,0xbc6f24],[.065*r*depth,.31*r,0xf9b445],[.21*r*depth,.20*r,0xffd863],[.24*r*depth,0,0xffed9c]],6)
 }
 const rod=(profile,n,grain)=>lathe(pos(0,0,0),Y,profile,n,grain);
 const knot=(o,length,c)=>{
   lathe(o,Y,[[-length,0,ruby],[-length,5.8,c],[-length*.78,5.4,[c,red]],[-14,2.6,ruby],[-13,4.1,gold],[-10,4.1,pearl],[-9,3,ruby],[-6,5,c],[-3,3,ruby],[0,1.2,ruby]],7)
 };
 switch(kind){
 case 'bamboo':{
   // 摺扇以手心為原點，竹骨從扇釘展開，扇面每個褶子都有前後深度。
   const ink=0x245743,deep=0x183f33,moss=0x618550,light=0xc7dba5,bone=0xe4b169,
         honey=0xb07135,green=0x397464,tinge=0xfbf4c8,turn=.94,n=18,pivot=16;
   const crease=i=>-turn+2*turn*i/n;
   const point=(i,r,z=0)=>pos(r*sin(crease(i)),pivot+r*cos(crease(i)),z);
   const radius=200;
   const st=point(0,0);
   // 夾片、骨釘和手柄尾端的繫繩孔
   rod([[-59,0,ink],[-58,7,honey],[-55,10,bone],[-49,10,gold],[-46,9,deep],[-42,9,green],[-39,10,pearl],[-36,9,brass],[14,11,bone],[26,8,honey],[27,0,bone]],6,.08);
   for(let i=0;i<=n;i+=2){
     const outer=i===0||i===n;
     const a=point(i,0,i===0?7:i===n?-6:0),b=point(i,outer?radius+1:88,outer?0:4);
     axis(a,b,outer?5.7:3.55,outer?4.1:2.4,outer?0x9f6036:brass,outer?bone:0xf7d89a,outer?6:4)
   }
   const lower=85;
   const bands=[[lower,0x8f6d30],[90,ink],[99,gold],[102,0xbdd193],[151,0xe5e9ae],[184,tinge],[187,gold],[191,ink],[196,green],[radius,amber]];
   const foldDepth=(i,r)=>(i%2?-1:1)*(3.3+(r-lower)*.028);
   let last=0;
   for(let [r,color] of bands){
     const base=P.length/3;
     for(let i=0;i<=n;i++){
       const peak=(i%2?.76:1.05)+.03*cos(crease(i)*3.);
       put(point(i,r,foldDepth(i,r)),color,peak);
       if(r>lower&&i)quad(last+i-1,last+i,base+i,base+i-1);
     }
     last=base
   }
   // 墨竹圖案在每個摺面上分片，旋轉時不會變成浮在前方的圖卡。
   function paint(poly,color,shade=1){
     for(let i=0;i<n;i++){
       const l=crease(i),r=crease(i+1),dl=[cos(l),-sin(l)],dr=[-cos(r),sin(r)];
       let q=poly;
       for(const [dx,dy] of [dl,dr]){
         let clipped=[];
         for(let m=0;m<q.length;m++){
           const a=q[m],b=q[(m+1)%q.length],v=a[0]*dx+a[1]*dy,w=b[0]*dx+b[1]*dy;
           if(v>=0)clipped.push(a);
           if((v>=0)!=(w>=0))clipped.push([a[0]+(b[0]-a[0])*v/(v-w),a[1]+(b[1]-a[1])*v/(v-w)]);
         }
         q=clipped;if(q.length<3)break
       }
       if(q.length<3)continue;
       const a=point(i,lower,foldDepth(i,lower)),b=point(i,radius,foldDepth(i,radius)),c=point(i+1,radius,foldDepth(i+1,radius));
       const N=b.sub(a).cross(c.sub(a));
       const first=P.length/3;
       for(const [x,y] of q){
         const z=a.z-((x-a.x)*N.x+(y+pivot-a.y)*N.y)/N.z;
         put(pos(x,y+pivot,z+1.22),color,shade*(i%2?.96:.89))
       }
       for(let j=2;j<q.length;j++)tri(first,first+j-1,first+j)
     }
   }
   function twig(x,y,X,Y,w,c=ink){
     let dx=X-x,dy=Y-y,s=w/Math.hypot(dx,dy),a=dy*s,b=-dx*s;
     paint([[x-a,y-b],[x+a,y+b],[X+a*.72,Y+b*.72],[X-a*.72,Y-b*.72]],c)
   }
   function blade(x,y,X,Y,w,c=green,bend=1){
     const dx=X-x,dy=Y-y,s=w/Math.hypot(dx,dy),a=dy*s,b=-dx*s;
     paint([[x,y],[x+.32*dx+a*(1+.23*bend),y+.32*dy+b*(1+.23*bend)],[X,Y],[x+.43*dx-a*(.6-.17*bend),y+.43*dy-b*(.6-.17*bend)]],c)
   }
   twig(-63,84,-54,113,4.4);
   twig(-54,115,-43,146,3.5);
   twig(-43,148,-31,178,2.7);
   twig(-61,114,-49,110,1.8,deep);
   twig(-48,148,-39,145,1.45,deep);
   twig(-54,111,-33,131,1.8);
   twig(-33,131,16,149,1.25);
   twig(-42,147,-75,144,1.35);
   twig(-74,144,-95,134,1.15);
   blade(-67,145,-109,118,6.1,deep); blade(-61,145,-86,110,6.4);
   blade(-56,145,-82,159,5.65,moss); blade(-89,137,-122,110,5.3,ink);
   blade(-39,158,-16,181,4.6,moss);
   blade(-17,137,-3,172,6.8);blade(-14,139,27,171,6.2,ink);
   blade(-10,138,16,105,7.0);blade(-4,140,45,125,6.0,deep);
   blade(14,148,51,155,5.65,moss);blade(12,147,49,140,4.5);
   blade(-36,128,-24,104,4.6,moss);
   twig(83,72,88,107,3.5,moss);twig(88,109,94,147,2.6,moss);
   twig(88,108,67,125,1.65,green);
   blade(68,125,39,106,4.9,ink);blade(73,121,68,149,5.6,green);
   blade(88,110,111,137,6.5,ink);blade(89,111,126,101,6,green);
   blade(77,118,68,92,5.6,moss);
   // 扇釘與垂穗。垂穗的局部方向抵銷握扇的傾角。
   lathe(st,pos(0,0,1),[[-12,0,honey],[-11,9,bone],[9,9,gold],[11,8,pearl],[12,5,ink],[14,4,green],[15,0,light]],6);
   const hang=pos(-sin(.556),-cos(.556),.035),cord=pos(0,-56,1);
   lathe(cord,hang,[[0,1.8,brass],[22,1.7,amber],[23,4.2,pearl],[31,9.0,green],[37,7.3,0x83b386],[40,4.0,gold],[43,4.2,deep],[49,6,green],[52,6,gold],[54,5.8,bone],[55,5,green],[85,9.5,[ink,0x397f65]],[87,0,deep]],5);
   break;
 }

 case 'plum':
 case 'teapot':{
   // 以連續的截面塑出枝節、壺嘴與壺把，圓管不在轉折處斷開。
   const front=pos(0,0,1);
   function tube(path,n){
     let first=-1,base=-1;
     for(let i=0;i<path.length;i++){
       let [x,y,z,r,c]=path[i],o=pos(x,y,z),a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)];
       let d=pos(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
       let u=pos(d.y,-d.x,0).normalize(),v=u.clone().cross(d);
       let k=P.length/3;
       for(let j=0;j<n;j++){
         let t=j*2*pi/n,shade=1-.105*(1+cos(t*3+.8));
         put(o.clone().addScaledVector(u,r*cos(t)).addScaledVector(v,r*sin(t)),c,shade);
       }
       if(base<0)first=k;
       else for(let j=0;j<n;j++){let f=(j+1)%n;quad(base+j,k+j,k+f,base+f)}
       base=k
     }
     for(let j=1;j<n-1;j++){
       tri(first,first+j,first+j+1);tri(base,base+j+1,base+j)
     }
   }
   if(kind==='plum'){
     const plumStart=P.length;
     const bark=0x623730,light=0x96513e,twig=0x76372d;
     // 梅枝以花苞取代密葉，讓分叉與五瓣輪廓都能被看見。
     tube([[79,-46,-4,4.2,light],[66,-38,-4,5,bark],[38,-21,0,6,light],[-33,18.5,0,6,bark],[-59,30,2,6.3,light],[-83,67,1,5,bark],[-128,87,5,4.5,twig],[-150,122,2,3.9,bark],[-192,141,-5,3,twig],[-218,168,-10,1.6,light]],6);
     tube([[-82,66,1,3.5,bark],[-75,93,2,3.2,light],[-86,123,2,2.5,bark],[-79,144,8,1.5,twig]],5);
     tube([[-124,85,4,3,bark],[-150,85,7,3.5,twig],[-171,70,14,2.3,bark],[-208,73,10,1.4,light]],5);
     tube([[-148,121,1,3,bark],[-149,155,5,2.5,light],[-168,184,9,1.4,bark]],5);
     tube([[-190,141,-7,2.6,bark],[-216,132,3,2.2,light],[-237,139,6,1.2,bark]],5);
     const leaves=[[-193,141,-6,-5,26,-.10],[-171,71,13,-13,-23,-.38],[-82,66,1,-30,-14,.2],[-149,155,5,22,14,-.3],[-86,122,1,-24,8,.4],[-60,31,2,7,23,-.1]];
     for(const [x,y,z,dx,dy,h] of leaves){
       const p=pos(x,y,z),d=pos(dx,dy,h*34),v=pos(dy,-dx,0).normalize();
       let a=put(p,0x374e43),b=put(p.clone().addScaledVector(d,.48).addScaledVector(v,6.2),0x769264),
       c=put(p.clone().addScaledVector(d,.51).addScaledVector(front,4),0xc2c682),
       e=put(p.clone().addScaledVector(d,.48).addScaledVector(v,-6.2),0x5a7252),f=put(p.clone().add(d),0x92aa6f);
       tri(a,b,c);tri(b,f,c);tri(c,f,e);tri(a,c,e)
     }
     const flowers=[[-84,68,4,25,.26,.12],[-88,119,3,20,-.15,.22],[-132,88,6,31,.12,.2],[-171,70,16,19,.44,-.22],[-150,145,7,24,.43,.36],[-192,141,-1,24,-.54,.20],[-218,166,-9,15,.32,.63]];
     for(let i=0;i<flowers.length;i++){
       const [x,y,z,r,tilt,yaw]=flowers[i],o=pos(x,y,z),face=pos(sin(yaw)*cos(tilt),sin(tilt),cos(yaw)*cos(tilt)),u=pos(cos(yaw),0,-sin(yaw)),v=face.clone().cross(u),
       tip=[0xffc2cf,0xff97b0,0xffe2dd,0xff889c,0xffb8c4,0xffd0cd,0xff92ab][i],mid=i%3?0xf35b81:0xe6486b;
       const at=(a,b,c,col)=>put(o.clone().addScaledVector(u,a*r).addScaledVector(v,b*r).addScaledVector(face,c*r),col);
       for(let j=0;j<5;j++){
         let t=.37+i*.76+j*2*pi/5;
         const pt=(dx,dy,dz,c)=>at(dx*cos(t)+dy*sin(t),dx*sin(t)-dy*cos(t),dz,c);
         let a=pt(.04,0,.11,0xa6284e),b=pt(.53,.39,.23,tip),c=pt(.64,0,.12,mid),d=pt(.53,-.39,.23,tip),
             e=pt(.86,.31,.27,tip),f=pt(.86,-.31,.27,tip),g=pt(1,0,.32,tip);
         tri(a,b,c);tri(a,c,d);quad(b,e,g,c);quad(c,g,f,d);
         if(r>=20){
           let h=pt(.12,-.04,.27,0xffbe58),k=pt(.12,.04,.27,0xffbe58),l=pt(.42,0,.30,0xffed9f);
           tri(h,k,l)
         }
       }
       lathe(o,face,[[0,r*.19,0xb72943],[r*.21,r*.225,0xf39228],[r*.31,0,0xfff7b5]],7)
     }
     for(const [x,y,z,d] of [[-79,144,8,.55],[-168,184,9,-.68],[-237,139,6,-1.18],[-208,73,10,-1.48],[-148,120,3,-.3],[-59,30,2,-.8]]){
       lathe(pos(x,y,z),pos(sin(d),cos(d),.42),[[-2,1,twig],[2,5.6,0x8c2534],[9,7,0xe63663],[14,4,0xff9da6],[16,0,0xffcdcc]],5)
     }
     for(let k=plumStart;k<P.length;k+=3){
       P[k]=P[k]*1.135+.005;P[k+1]=P[k+1]*1.135-.0028;P[k+2]*=1.135;
     }
   }else{
     const shadow=0x3b736e,blue=0x56948c,jade=0x92c9bb,frost=0xc8e8d8,glint=0xf3f4d7;
     // 青瓷提壺。右耳握把，左掌托住圈足。
     rod([[-53,0,shadow],[-53,36,shadow],[-52,38,brass],[-49,38,pearl],[-48,36,teal],[-44,37,blue],[-37,53,jade],[-23,65,frost],[-4,70,0xb6e1cf],[14,68,jade],[28,60,0xb3dec7],[37,49,frost],[39,47,teal],[41,47,gold],[43,48,pearl],[45,48,shadow],[46,49,brass],[48,48,pearl],[52,41,jade],[57,28,frost],[60,11,blue],[61,10,teal],[63,9,gold],[66,12,brass],[71,12,gold],[75,8,0xffeabc],[76,0,pearl]],14);
     tube([[54,17,0,11,shadow],[65,28,0,10,jade],[76,39,0,9.5,frost],[95,44,0,9.3,jade],[110,38,0,9,blue],[118,26,0,9,gold],[120,21,0,9.5,pearl],[120,6,0,10,wood],[116,-10,0,10,dark],[109,-20,0,9.3,gold],[104,-24,0,9,pearl],[86,-32,0,8,jade],[51,-27,0,10,shadow]],7);
     tube([[-48,-14,0,21,shadow],[-64,-6,0,19,blue],[-77,4,0,15,jade],[-85,21,0,12.5,frost],[-94,36,0,11,jade],[-103,42,0,11.6,jade],[-111,45,0,13.7,teal],[-113,46,0,14,gold],[-116,47,0,14,pearl]],9);
     disc(pos(-116.7,47.27,0),pos(-1,.36,0),9.9,0x254d46,9);
     // 壺身雙面茶葉紋，沿壺腹收放。
     for(let sign of [-1,1]){
       function paint(x,y,c){
         const r=y< -4?70+(y+4)*5/19:y<14?70-(y+4)*2/18:68-(y-14)*8/14;
         const a=Math.asin(x/r),step=2*pi/14;
         const length=r*cos(step/2)/cos((a+pi/2+step*3)%step-step/2)+1.55;
         return put(pos(sin(a)*length,y,sign*cos(a)*length),c)
       }
       for(let j=-2;j<=2;j++){
         let t=Math.abs(j),base=paint(j*1.7,-13+t*1.53,shadow),end=paint(j*13,[16,13,1][t],blue);
         let x=j*7.3,y=[2,.4,-5][t];
         let l=paint(x-4.4,y+1.8*j,0x346963),r=paint(x+4.4,y-1.8*j,0x83ab88),m=paint(x,y,0x4c8b73);
         tri(base,r,m);tri(m,r,end);tri(m,end,l);tri(base,m,l)
       }
     }
   }
   break;
 }

 case 'cup':{
   const glaze=0x9fd5c9,milk=0xd8f2de;
   rod([[-37,0,0x4b8780],[-37,28,0x5b9a91],[-35,29,gold],[-33,29,0xf3d696],[-31,28,teal],[-25,35,0x87bfb2],[-17,43,glaze],[-3,51,milk],[19,56,[0x96cabe,0xa3d5c7]],[22,56,teal],[26,57,milk],[33,58,milk],[36,58,gold],[37,54,pearl],[35,53,milk],[29,52,0xa1c7aa],[28,52,0x9a5226],[28,43,0xd4933e],[28,0,0x9f4a22]],14);
   // 青瓷杯腹的蓮葉紋依弧面展開。
   function petalPoint(x,y,col){
     let r=51+5*(y+3)/22,a=x/54,step=pi*2/14;
     let radial=r*cos(step/2)/cos((a+pi/2+step*3)%step-step/2)+.66;
     return put(pos(sin(a)*radial,y,cos(a)*radial),col)
   }
   for(let j=-1;j<=1;j++){
     let q=Math.abs(j),a=petalPoint(1.8*j,1-.72*q,0x528980),b=petalPoint(6.7*j-3,6.8-q,0x618f82),d=petalPoint(6.7*j+3,6.8-q,0x669c8e),e=petalPoint(10.8*j,16-4*q,0x709c8a);
     tri(a,d,e);tri(a,e,b)
   }break;
 }
 case 'brush':{
   rod([[-156,0,0x171421,0,2],[-141,8,0x282128],[-127,11.5,0x534341],[-111,10.5,0xb2a28d],[-100,10,0xeddcc0],[-98,11,brass],[-94,11,gold],[-92,11,dark],[-68,10.5,0x422728],[-66,10,gold],[-62,9,pearl],[-60,8,wood],[98,7,amber],[100,8,dark],[106,8,brass],[109,8,gold],[110,7,dark],[135,7,0x552622],[138,7,gold],[142,4,pearl],[144,0,amber]],7,.07);
   ring(pos(0,146,0),5.8,1.7,brass,8,4);
   break;
 }
 case 'fan':{
   rod([[-72,0,brass],[-70,6,brass],[-65,7,pearl],[-61,6,wood],[-54,6,red],[-50,6,0xed9774],[-48,6,gold],[54,6,0x864e3f],[56,7,gold],[59,7,pearl],[65,9,0x846488],[75,10,0xaa88a8],[86,0,gold]],8);
   const o=pos(0,154,0);
   lathe(o,pos(0,0,1),[[-3.7,0,0xfff8e5],[-3,77,0xe8d4d5],[-3,79,gold],[-3,83,0xb993ad],[-2,87,0x846083],[2,87,0x90709d],[3,84,0xb58fb6],[3,80,0xa983a0],[3,79,0xf5d69b],[3,77,0xffe8bb],[3,76,0xf1dddd],[3.7,0,0xfffce7]],18);
   for(let s of [-1,1]){
     for(let i=0;i<4;i++){
       let t=[-.4,.13,.59,.97][i];let v=pos(sin(t),cos(t),0);
       petal(pos(-22,104,4.2*s),v,pos(-v.y,v.x,0),[57,92,65,78][i],i==0?5:4.5,0x607663,0x9fac79,0)
     }
     bloom(pos(7,171,5*s),26,5,0x87578f,0xd49bcb,s==1?0:pi,.32,.19);
     bloom(pos(35,147,5*s),14,5,0xb2739d,0xdda8bc,s==1?0:pi,.62,.22);
   }
   knot(pos(0,-70,0),46,0xb8678e);break;
 }
 case 'bouquet':{
   let flowers=[[0,105,4,31],[-29,114,-15,32],[29,116,-14,32],[55,88,9,29],[-55,88,9,29],[-21,81,27,27],[21,82,27,27]];
   for(let i=0;i<flowers.length;i++){
     let [x,y,z,r]=flowers[i],o=pos(x,y,z);
     const t=2*pi*i/flowers.length;
     let base=pos(7*cos(t),0,7*sin(t));
     axis(pos(10*cos(t),-60,10*sin(t)),base,3.5,3.5,leaf,0x84955a,5);
     axis(base,o,3.5,3,0x7e9653,leaf,5);
     bloom(o,r,12,i%3?0xf8c154:0xe99527,i%2?0xfff8ca:0xffed94,i<3?.61:.26,t);
     bloom(o.clone().add(pos(0,3,6)),r*.68,9,0xdc7c1f,0xffdd6a,i<3?.61:.26,t+.26);
   }
   for(let i=0;i<7;i++){
     let a=i*2*pi/7;
     petal(pos(0,23,0),pos(cos(a),.80,sin(a)),pos(-sin(a),0,cos(a)),76,12,0x52682c,0x96ad50,5)
   }
   rod([[-30,12,brass],[-26,13.5,pearl],[-23,13,ruby],[20,13,red],[23,13.5,gold],[26,13.5,pearl]],8);
   break;
 }
 case 'staff':{
   rod([[-505,0,brass],[-503,12,brass],[-481,12,gold],[-476,12,dark],[-470,11,wood],[354,11,wood],[360,12,gold],[364,12,brass],[368,11,dark],[453,11,0x673924],[457,14,brass],[464,14,gold],[473,19,amber],[483,21,gold],[490,18,brass],[495,14,pearl],[503,11,brass],[513,0,brass]],7,.14);
   ring(pos(0,561,0),55,7.5,gold,14,5);
   lathe(pos(0,561,0),Y,[[-52,2,brass],[-28,2,gold],[-11,14,0x538078],[1,16,0x82bc9b],[15,12,0xd4dcaf],[32,2,pearl],[52,2,brass]],7);
   for(const s of [-1,1])for(let j=0;j<2;j++)ring(pos(s*(48-j*12),533-j*14,0),16,3,0xdda24c,8,4,s*(.96+j*.22));
   break;
 }
 case 'oar':{
   rod([[-482,0,dark],[-480,12,dark],[-465,13,amber],[-461,11,brass],[-455,10,wood],[224,11,amber],[230,13,dark],[242,13,wood],[246,12,brass],[251,12,gold],[255,12,wood],[269,22,0xa65d2b,12],[299,49,amber,12],[317,56,[wood,amber,0xb5783c,0xd19355],13],[493,59,[wood,amber,0xb5783c,0xc37d43],12],[527,55,0xb3753d,10],[539,46,0x8f4b2a,9],[548,24,wood,8],[550,0,dark]],10,.13);
   for (const s of [-1,1])petal(pos(0,277,12.7*s),Y,pos(-1,0,0),232,9,0x824d2c,0xb06833,-.8);
   break;
 }
 case 'incense':{
   for(let j=-1;j<=1;j++){
     let o=pos(j*5,0,j===0?4:0);
     lathe(o,pos(j*.046,1,0),[[-80,0,ruby],[-79,1.95,red],[25,1.95,red],[26,2.4,0x7a3720],[150,2.4,0xbb7544],[151,2.5,0xf47431],[154,2.5,0xffbc61],[155,2.4,0x635044],[158,2.2,0xb3a094],[158,0,0xd3c1b9]],5);
   }break;
 }
 case 'flute':{
   const reed=0x839858,jade=0xb9c780,binding=0x55331b;
   const profile=[[-305,0,0x392824],[-305,7,0x453124],[-305,11,pearl],[-296,11.3,gold],[-285,11.4,binding],[-283,11,brass],[-281,11,gold],[-279,11,reed]];
   for(let x of [-240,-138,37])profile.push([x-3,11,jade],[x-2,11.5,binding],[x,11.5,brass],[x+2,11.5,binding],[x+3,11,reed]);
   profile.push([113,11,reed],[115,11,gold],[119,11.4,dark],[128,11.4,binding],[129,11,gold],[135,11,pearl],[135,0,brass]);
   lathe(pos(0,0,0),pos(1,0,0),profile,8,.10);
   for(let j=0;j<6;j++)disc(pos(-210+29*j,8.65,7.45),pos(0,.77,.62),4.1,0x292725,8);
   disc(pos(0,0,-10.95),pos(0,0,-1),4,0x292725,9);
   ring(pos(-288,-15,0),6.8,1.5,gold,8,4);knot(pos(-288,-21,0),51,0xc44e39);break;
 }
 case 'rod':{
   let p=[[-85,0,dark],[-84,10,brass],[-78,10,gold],[-75,9,dark],[-69,9,0x703726],[64,9,0x813e24],[65,10,brass],[70,10,gold],[73,8,wood]];
   for(let j=0;j<5;j++){
     let y=160+j*150,r=7.5-1.05*j;
     p.push([y-4,r,0xb6b55a],[y-2,r+.6,0x696d34],[y+3,r+.6,0xbc9950],[y+4,r,0x818745]);
   }
   p.push([897,2.3,0xbdc273],[904,2.3,dark],[910,2.3,red],[910,0,red]);
   rod(p,6,.13);
   break;
 }
 }
 if(I.length){
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(P,3));
  geom.setAttribute('color',new T.Float32BufferAttribute(C,3));
  geom.setIndex(I);geom.computeVertexNormals();geom.computeBoundingSphere();
  const mesh=new T.Mesh(geom,M(0xffffff,{vertexColors:true,side:T.DoubleSide,roughness:.65}));
  mesh.name='prop_'+kind;mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh)
 }
 return root
}

/* 依每一位角色在原模型的肩位和實際手持物的軸線，從掌心反推兩段袖子。 */
const shoulderData={
 xiaozhan:[.107,.546,-.012],yeye:[.124,.493,.018],moxiansheng:[.132,.486,.018],mei:[.097,.497,.016],lan:[.10,.501,.006],ju:[.097,.526,-.025],zhu:[.095,.487,.022],heshang:[.199,.549,.041],xingjiao:[.126,.531,-.029],popo:[.132,.53,-.019],dizi:[.105,.509,-.025],chuanjia:[.124,.502,-.027],xiangke:[.104,.503,-.031],yuweng:[.129,.496,-.044]
};
function fitCostume(id,kind,b,e){
 const h=e.h,V=T.Vector3,root=new T.Group(),cfg=shoulderData[id],chest=b.chest;
 root.position.y=-chest.position.y-b.hips.position.y;
 root.name='Garments';chest.add(root);
 const make=k=>{const g=buildHandProp(k);root.add(g);g.scale.setScalar(h);return g};
 const prop=['bamboo','plum','teapot','cup','flute','bouquet','brush','fan','rod','incense','staff','oar'].includes(kind)?make(kind):null;
 const arms=[-1,1].map(s=>({s,draw:buildSleeve(id,e,s,root),shoulder:new V(s*cfg[0]*h,cfg[1]*h,cfg[2]*h),elbow:new V(),palm:new V(),axis:new V(),target:new V(),wave:0}));
 let lower=0,rod;
 const axis=new V(),center=new V(),pt=new V(),turn=new T.Euler();
 function solve(u,d,t,dt){
  const w=u.mv||0,st=Math.sin(u.step||0)*w,br=Math.sin(1.9*t+u.ph),talk=d.speak>0||d.laugh>0;
  const cast=d.fish>0,k=cast?'rod':kind;
  if(cast&&!rod&&kind!=='rod'){rod=make('rod');rod.traverse(o=>{o.layers.mask=chest.layers.mask;o.castShadow=!!prop?.children[0]?.castShadow})}
  if(rod)rod.visible=cast;if(prop)prop.visible=!cast||kind==='rod';
  const tool=cast&&rod?rod:prop;
  const lift=.003*br+.007*st;
  if(tool){
   turn.set(0,0,0);
   switch(k){
    case 'bamboo':center.set(-.121,.340+lift,.235);turn.set(.09+.025*st,-.12+.05*br,.556+.045*br+.027*st);break;
    case 'plum':center.set(0,.386+lift,.225);turn.set(.09,-.04,.141+.025*br);break;
    case 'teapot':center.set(-.020,.434+lift,.231);turn.x=.095;break;
    case 'cup':center.set(0,.451+lift,.209);turn.x=.085;break;
    case 'bouquet':center.set(0,.403+lift,.187);turn.x=.18;turn.z=.035*br;break;
    case 'incense':center.set(0,.422+lift,.208);turn.x=.31;break;
    case 'brush':if(d.paint){/* 在桌上畫畫：筆尖跟著紙上那一點走 */const P=d.paint;turn.set(-.42,-.12,.16+.03*br);axis.set(0,-.156,0).applyEuler(turn);center.set(P.x/h-axis.x,.337+.050*P.up-axis.y,P.z/h-axis.z);break}center.set(-.168,.455+lift,.214);turn.set(-.56,-.25,.24+.07*br);break;
    case 'fan':center.set(-.148,.399+lift,.216);turn.set(.12,-.18,.16+.07*br);break;
    case 'staff':center.set(-.264,.511+.024*w+.024*st,.202);turn.set(.034+.08*st,0,.157);break;
    case 'oar':center.set(-.267,.487+.018*w+.015*st,.203);turn.set(.186+.06*st,-.10,.168);break;
    case 'rod':center.set(-.196,.457+lift,.171);turn.set(cast?.7+.68*Math.sin(5*t):.68+.04*br,0,.36);break;
    case 'flute':{
     const go=+(talk||d.cover>0||!!d.sad);
     lower+=(go-lower)*(dt?Math.min(1,dt*13):1);
     // 嘴唇以原頭部骨骼為準。笛孔朝嘴，左右掌心同時由笛身取點。
     center.set(.004,.625-.002-lower*.125,.108+lower*.057).multiplyScalar(h);
     center.y+=root.position.y-b.head.position.y;
     center.applyQuaternion(b.head.quaternion).add(b.head.position).sub(root.position).divideScalar(h);
     turn.set(0,0,.026+.067*lower);break;
    }
   }
   tool.position.copy(center).multiplyScalar(h);
   tool.quaternion.setFromEuler(turn);
   if(k==='flute')tool.quaternion.premultiply(b.head.quaternion);
   axis.set(k==='flute'?1:0,k==='flute'?0:1,0).applyQuaternion(tool.quaternion);
  }
  for(const a of arms){
   const {s,palm:p,elbow:j,shoulder:q}=a;
   let holding=false;
   a.axis.set(0,1,0);
   const grip=(x=0,y=0,z=0)=>{
    p.set(x,y,z).multiplyScalar(h).applyQuaternion(tool.quaternion).add(tool.position);
    holding=true;a.axis.copy(axis)
   };
   const pose=(x,y,z,ex,ey,ez)=>{p.set(x*s,y,z).multiplyScalar(h);j.set(ex*s,ey,ez).multiplyScalar(h)};
   switch(k){
    case 'bamboo':
      if(s<0){pose(0,0,0,.185,.337,.103);grip(0,.000,.001)}
      else pose(.057,.325+lift,.210,.171,.352,.115);
      break;
    case 'plum':
      pose(0,0,0,.176,.356,.128);
      grip(.029*s,-.0163*s,0);
      a.axis.set(-.87,.49,0).normalize().applyQuaternion(tool.quaternion);break;
    case 'teapot':
      pose(0,0,0,.182,.362,.118);
      if(s>0)grip(.120,.002,0);
      else{grip(-.033,-.066,.013);a.axis.set(0,0,1).applyQuaternion(tool.quaternion)}break;
    case 'cup':
      // 木頭人倒數時暫收茶杯，雙掌跟著眼睛轉向。回頭時恢復捧杯。
      if(d.cover>0){
       tool.visible=false;
       p.set(s*.061,.719,.160).multiplyScalar(h);
       p.y+=root.position.y-b.head.position.y;
       p.applyQuaternion(b.head.quaternion).add(b.head.position).sub(root.position);
       j.set(s*.150,.484,.193).multiplyScalar(h);
       a.draw(q,j,p,null,false);continue
      }
      pose(0,0,0,.176,.417,.115);grip(.078*s,-.002,.010);break;
    case 'incense':pose(0,0,0,.165,.390,.105);grip(.026*s,.008*s,.002);break;
    case 'bouquet':pose(0,0,0,.166,.386,.095);grip(.035*s,.004*s,.005);break;
    case 'flute':pose(0,0,0,s<0?.217:.174,.47-lower*.058,.12);grip(s<0?-.174:.079,-.008,.003);break;
    case 'rest':
     if(id==='heshang'){
       // 手掌放鬆，沿袈裟兩側擺動。
       const sway=s*st;
       pose(.302-.012*sway,.256+.003*br+.021*w+.009*sway*sway,.13+.092*sway,.290,.398,.089+.040*sway);
     }else pose(.209,.252+lift+.024*w,.103+st*s*.086,.208,.365,.046+st*s*.038);
     break;
    case 'pray':pose(.028,.490+lift,.363,.275,.404,.228);break;
    case 'clasp':
     if(id==='popo')pose(.031,.422+lift+s*.007,.220,.176,.400,.109);
     else pose(.029,.395+lift+s*.012,.213,.177,.362,.13);
     break;
    case 'back':pose(.258,.239-.014*s+.02*w,.128+st*s*.052,.224,.357,.073+st*s*.032);break;
    case 'fan':
     if(s>0){pose(.058,.359+lift,.232,.181,.357,.126);break}
    default:
     if(tool&&s<0){
      pose(0,0,0,k==='staff'||k==='oar'?.229:.189,k==='brush'?.366:.365,k==='fan'?.102:.083);
      grip()
     }else pose(k==='rest'?.209:id==='chuanjia'?.226:.244,.252+lift+.024*w,.103+st*s*.086,.208,.365,.046+st*s*.038);
   }
   if(!holding){
    a.wave+=(((d.wave>0&&s===(tool?1:-1))||d.hop>0||d.fly?1:0)-a.wave)*Math.min(1,dt*15);
    const reach=a.wave;
    if(reach>.001){
     p.lerp(pt.set(s*(d.fly?.38:.29+.04*Math.sin(t*14)),d.fly?.46:.69,.15).multiplyScalar(h),reach);
     j.lerp(pt.set(s*.248,.505,.10).multiplyScalar(h),reach)
    }
    if(d.cover>0||d.shy>0){
     p.set(s*.074,.633,.204).multiplyScalar(h);j.set(s*.181,.454,.136).multiplyScalar(h)
    }else if(talk&&k!=='pray'&&k!=='clasp'&&id!=='heshang'){
     p.z+=.038*h;p.y+=.043*h*(1+.75*Math.sin(t*4+s));j.z+=.018*h
    }
   }
   a.draw(q,j,p,a.axis,holding);
  }
 }
 return {solve,prop,arms,root}
}

/* 姿勢：[左手放下,往前,往內,手肘, 右手放下,往前,往內,手肘] */
const POSE={bamboo:[1.16,.41,.75,.90,1.16,.34,.98,.95],plum:[1.16,.34,.98,.95,1.16,.34,.98,.95],teapot:[1.10,.44,.92,1.02,1.10,.44,.92,1.02],rest:[1.16,.05,.10,.30,1.16,.05,.10,.30],clasp:[1.16,.34,.98,.95,1.16,.34,.98,.95],cup:[1.10,.44,.92,1.02,1.10,.44,.92,1.02],bouquet:[1.12,.46,.98,1.00,1.12,.46,.98,1.00],incense:[1.08,.56,1.02,1.06,1.08,.56,1.02,1.06],pray:[1.06,.60,1.16,1.02,1.06,.60,1.16,1.02],
 back:[1.24,-.30,.30,.50,1.12,.36,.78,.92],brush:[1.16,.05,.10,.35,1.02,.62,.20,1.00],fan:[1.12,.30,.80,.90,1.00,.72,.55,1.20],flute:[.72,1.06,1.26,.62,.66,1.12,.16,1.42],rod:[1.16,.05,.10,.35,1.02,.55,.10,.95],oar:[1.16,.05,.10,.30,.90,.50,-.10,.55],staff:[1.14,.08,.10,.35,.90,.50,-.10,.55],
 shy:[.72,1.32,.20,1.60,.72,1.32,.20,1.60],cover:[.42,1.52,.22,1.60,.42,1.52,.22,1.60],laugh:[1.14,.36,.95,.95,.62,1.36,.22,1.58],cheer:[-.85,.30,-.20,.30,-.85,.30,-.20,.30],wave:[0,0,0,0,-.62,.34,-.60,.45],talk:[1.05,.36,.35,.80,1.0,.46,.35,.90],fly:[.42,-.62,0,.12,.42,-.62,0,.12],cast:[1.12,.30,.60,.70,.34,.4,0,.5]};
/* 雲湖表情。用綁定前的臉部座標定位，頭部轉動和彎腰不會讓五官滑動。 */
const marks={"xiaozhan":[0,288,59,0,345,0,0,0,0,218,141,94,0.4],"yeye":[0,314,70,0,389,512,0,1,1,0,300,150,0],"moxiansheng":[0,307,52,1,374,1024,0,0,1,236,200,95,0],"mei":[-5,343,54,-5,394,1536,0,0,0,273,185,63,0.7],"lan":[-1,331,56,-2,392,0,384,0,0,257,175,72,0.5],"ju":[3,310,57,3,370,512,384,0,0,241,152,85,0.3],"zhu":[1,336,54,1,392,1024,384,0,0,265,182,70,0.45],"heshang":[0,207,68,0,258,1536,384,0,0,126,220,130,0],"xingjiao":[2,261,68,0,321,0,768,1,1,0,300,150,0],"popo":[3,293,66,4,361,512,768,1,0,0,300,150,0],"dizi":[4,319,52,4,375,1024,768,0,0,258,101,73,0.35],"chuanjia":[6,268,64,6,346,1536,768,1,1,210,111,116,0],"xiangke":[-2,327,54,-2,393,0,1152,0,0,267,121,92,0.3],"yuweng":[-2,277,72,-2,366,512,1152,1,1,0,300,150,0]};
const faceVS=`
  vLakeP = position * uEye.w;
  vLakeP.y = 1000.0 - vLakeP.y;
  // Compress the actual tooth and lip geometry for the fisherman.
  if (uLip.z==512.0 && uLip.w==1152.0 && uMove.y>0.5) {
    float closeness=uMove.y>5.5?.81:uMove.y<1.5?.93:uMove.y<2.5?.66:uMove.y<3.5?.37:.04;
    vec2 q = vLakeP.xy - vec2(-2.,364.);
    float w = closeness*(1.-smoothstep(46.,98.,abs(q.x)))*(1.-smoothstep(36.,81.,abs(q.y)))*smoothstep(15.,46.,vLakeP.z);
    transformed.y += q.y*w/uEye.w;
    transformed.z += max(0.,113.-vLakeP.z)*w/uEye.w;
    if(uMove.y==3.) transformed.x -= q.x*w*0.65/uEye.w;
  } else if(uMove.z>0.0){
    vec2 m=(vLakeP.xy-uLip.xy);
    float jaw = (1.0-smoothstep(24.0,102.0,abs(m.x))) * smoothstep(-30.0,32.0,m.y) * (1.0-smoothstep(95.0,175.0,m.y)) * smoothstep(14.0,65.0,vLakeP.z);
    transformed.y -= jaw * uMove.z / uEye.w;
    transformed.z += jaw * uMove.z * 0.24 / uEye.w;
  }
`;
const faceFS=`
  if(vLakeP.z>0.0 && vLakeP.y<452.0){
    vec2 eye=vec2(abs(vLakeP.x-uEye.x)-uEye.z,vLakeP.y-uEye.y);
    vec2 lip=vLakeP.xy-uLip.xy;
    float mood=floor(uMove.x/4.);
    float blink=mod(uMove.x,4.);
    float slot=(blink==0. && mood>0.)?mood+3.:blink;
    vec2 dim=vec2(2048.,1536.);
    if (abs(eye.y)<52.0 && eye.x>-48.0 && eye.x<65.0) {
      vec2 v=(uLip.zw+vec2(55.+128.*mod(slot,4.),62.+126.*floor(slot/4.))+eye*1.07)/dim;
      vec4 layer=mapTexelToLinear(texture2D(uFolkExpr,v));
      diffuseColor.rgb=mix(diffuseColor.rgb,layer.rgb,layer.a);
    }
    vec2 brow=vec2(eye.x,vLakeP.y-uBrow.x);
    if(uBrow.x>0. && abs(brow.y)<43. && brow.x> -38. && brow.x<45. && vLakeP.z<uBrow.y && abs(vLakeP.x-uEye.x)<uBrow.z+brow.y*uBrow.w){
      vec2 v=(uLip.zw+vec2(295.+mood*85.,186.)+brow)/dim;
      vec4 layer=mapTexelToLinear(texture2D(uFolkExpr,v));
      diffuseColor.rgb=mix(diffuseColor.rgb,layer.rgb,layer.a);
    }
    if (abs(lip.x)<35. && abs(lip.y)<39.) {
      vec2 v=(uLip.zw+vec2(36.+73.*uMove.y,317.)+lip)/dim;
      vec4 layer=mapTexelToLinear(texture2D(uFolkExpr,v));
      diffuseColor.rgb=mix(diffuseColor.rgb,layer.rgb,layer.a);
    }
  }
`;
let exprShared;
function expressions(){
 return exprShared||(exprShared=new Promise(ok=>picture('models/expressions.webp?v=3').then(t=>{
   t.flipY=false;t.encoding=T.sRGBEncoding;t.minFilter=T.LinearFilter;t.generateMipmaps=false;
   t.magFilter=T.LinearFilter;ok(t);
 },()=>{exprShared=null;ok(null)})));
}
function installFace(id,sk,e,tex){
 const c=marks[id];if(!tex||!c)throw Error('角色表情貼圖無法載入');
 const mat=sk.material=sk.material.clone();mat.skinning=true;
 const values=new T.Vector3(),uv0=new T.Vector4(c[0],c[1],c[2],1000/e.h),uv1=new T.Vector4(c[3],c[4],c[5],c[6]);
 mat.customProgramCacheKey=()=>'lake-expr-3';
 mat.onBeforeCompile=sh=>{
   sh.uniforms.uBrow={value:new T.Vector4(...c.slice(9,13))};sh.uniforms.uEye={value:uv0};sh.uniforms.uLip={value:uv1};sh.uniforms.uMove={value:values};sh.uniforms.uFolkExpr={value:tex};
   const prefix='varying vec3 vLakeP; uniform vec4 uBrow; uniform vec4 uEye; uniform vec4 uLip; uniform vec3 uMove;\n';
   sh.vertexShader=prefix+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+faceVS);
   sh.fragmentShader=prefix+'uniform sampler2D uFolkExpr;\n'+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+faceFS);
 };
 return {v:values,teaChild:id==='xiaozhan',smile:c[7],beard:c[8],age:-1,next:1.05+2.45*Math.random(),phrase:0,reblink:0,slot:0,wait:0,seed:Math.floor(Math.random()*16)};
}
const vowels=[2,4,2,3,1,2,3,4,2,1,2,4,3,2,1,3,2,4,1,2,3,1];
function updateFace(r,d,dt){
 if(!r)return;
 if(d.blink>0){r.next=0;d.blink=0;r.reblink=0;}
 if(r.age<0&&(r.next-=dt)<=0)r.age=0;
 let eye=0;
 if(r.age>=0){
  const age=r.age;
  if(r.smile){
   // 笑眼短暫露出瞳仁，再收回原本的笑弧。
   eye=age<.064?2:age<.29?1:age<.34?2:age<.44?3:age<.49?2:age<.62?1:age<.69?2:0;
  }else eye=age<.038?1:age<.078?2:age<.157?3:age<.202?2:age<.244?1:0;
  r.age+=dt;
  if(r.age>=(r.smile?.70:.25)){
   r.age=-1;
   if(!r.smile&&!r.reblink&&Math.random()<.12){r.reblink=1;r.next=.135}
   else{r.next=2.05+3.6*Math.random();r.reblink=0}
  }
 }
 let mouth=0;
 if(d.speak>0||d.laugh>0){
  if(r.wait<=0){r.slot=(r.slot+1)%vowels.length;r.wait=.085+.017*((r.slot+r.seed)%4)}
  mouth=d.laugh>0?(r.slot%2?4:2):vowels[(r.slot+r.seed)%vowels.length];
  r.wait-=dt;
 }else r.wait=0;
 const mood=d.sad||d.shy>0?2:d.laugh>0?1:(d.mood===1||d.mood===2?d.mood:r.teaChild&&d.mood!==3?2:0);
 if(!mouth&&mood)mouth=mood===1?5:6;
 if(r.teaChild&&d.cover>0||d.sleep)eye=3;/* 睡著了，眼睛閉起來 */
 eye+=4*mood;
 const jaw=(r.beard?6:1.4)*(mouth===4?1:mouth===3?.70:mouth===2?.46:0);
 r.v.set(eye,mouth,r.v.z+(jaw-r.v.z)*Math.min(1,dt*18));
}

function loadSkin(id,G,sub){const f=FILE[id]||id;return model('models/'+f+'.glb?v=yunhu33').then(async g=>{const e=g.parser.json.extras,[mat,expressionMap]=await Promise.all([atlas(e.atlas),expressions()]),b={},S=g.scene;let sk;S.traverse(o=>{if(o.isBone)b[o.name]=o;if(o.isSkinnedMesh)sk=o});sk.material=mat;sk.castShadow=sub.children[0]?.castShadow!==false;sk.geometry.computeBoundingSphere();sk.geometry.boundingSphere.radius*=1.55;const kind=G.userData.hold||SKIN[id],costume=fitCostume(f,kind,b,e),prop=costume.prop;S.traverse(o=>{if(o.isMesh)o.castShadow=sk.castShadow;o.layers.mask=sub.layers.mask});const a=POSE[kind].slice();S.userData={costume,face:installFace(f,sk,e,expressionMap),skin:b,h:e.h,e,ph:Math.random()*9,kind,prop,a,vel:0,step:0,y0:0,lx:null,mv:0,sd:0};G.remove(sub);sub.traverse(o=>o.geometry&&o.geometry.dispose());G.add(S);G.userData.body=S;G.userData.real=1;pose(S.userData,0);costume.solve(S.userData,G.userData,0,0);return G})}
const setArm=(b,f,s,d,w,i,k)=>{b.rotation.set(-w,0,-s*d);f.rotation.set(0,-s*k,-s*i)};
function pose(u,tw){const a=u.a,b=u.skin;setArm(b.armL,b.foreL,1,a[0],a[1],a[2],a[3]);setArm(b.armR,b.foreR,-1,a[4],a[5],a[6],a[7])}
function liveSkin(G,u,t,dt){const d=G.userData,b=u.skin,p=u.ph,S=Math.sin,C=Math.min;dt=C(dt,.1);updateFace(u.face,d,dt);
 /* 走多快腳就動多快 */const x=G.position.x,z=G.position.z;if(u.lx!==null&&dt>0){const v=Math.hypot(x-u.lx,z-u.lz)/dt;u.vel+=((v>14?0:v)-u.vel)*C(1,dt*8)}u.lx=x;u.lz=z;const go=d.moving||u.vel>.35?1:0;u.mv+=(go-u.mv)*C(1,dt*9);u.sd+=((d.sad||d.sleep?1:0)-u.sd)*C(1,dt*3);const w=u.mv;u.step+=dt*C(15,Math.max(6.2,u.vel*3.1));const st=S(u.step),amp=C(.86,.42+u.vel*.085)*w;
 const br=S(t*1.9+p);let hx=.04*S(t*.9+p)*(1-w)+.32*u.sd+.03*w,hy=.11*S(t*.53+p*2)*(1-u.sd)*(1-w*.6),hz=.04*S(t*1.1+p),up=Math.abs(st)*.040*w,lean=.07*w+C(.10,u.vel*.012)*w,twist=.10*st*w,roll=.022*S(u.step)*w,q=u.kind,sh=0,shz=0,fast=10,tail=0;
 let A=POSE[q];const twoHands=['bamboo','plum','teapot','cup','clasp','bouquet','incense','pray','flute'].includes(q);
 if(w>.05){const s=st*(twoHands?.10:.52)*w,r=POSE[twoHands?q:q==='rest'||q==='back'?'rest':q];A=r.slice();A[1]+=-s;A[5]+=(['oar','staff','fan','rod','brush'].includes(q)?.2:1)*s;A[3]+=.12*w;A[7]+=.12*w}
 if(u.sd>.3&&q!=='cup')A=POSE.rest;
 if(d.speak>0){d.speak-=dt;hx+=.05*S(t*7.3)-.02;hz+=.035*S(t*4.1);if(!twoHands&&w<.1){A=A.slice();A[1]+=.18+.20*S(t*3.7);A[3]+=.22*S(t*5.1);if(q==='rest'||q==='back'){A[5]+=.25+.2*S(t*4.3+1);A[7]+=.3}}else up+=.004*Math.abs(S(t*7))}
 if(d.wave>0){d.wave-=dt;const h=POSE.wave;A=A.slice();if(q==='flute'||q==='oar'||q==='staff'||q==='rod'){for(let i=0;i<4;i++)A[i]=h[4+i];A[3]+=.38*S(t*13)}else{for(let i=4;i<8;i++)A[i]=h[i];A[7]+=.38*S(t*13)}hz+=.08*S(t*9);fast=16}
 if(d.hop>0){d.hop-=dt;up+=Math.abs(S(t*7.5))*.20;if(q!=='oar'&&q!=='staff'&&q!=='rod')A=q==='cup'||q==='bouquet'?A:POSE.cheer;fast=14}
 if(d.cover>0){A=POSE.cover;hx+=.24}
 if(d.bow>0){d.bow-=dt;const k=S(C(1,d.bow/2.4)*Math.PI);lean+=.62*k;hx+=.30*k}
 if(d.nope>0){d.nope-=dt;hy=.62*S(t*13);hx=.04}
 if(d.shy>0){d.shy-=dt;if(q!=='bouquet')A=POSE.shy;hx+=.20;hz+=.02*S(t*31);sh=.004*S(t*47);lean+=.05}
 if(d.laugh>0){d.laugh-=dt;A=POSE.laugh;up+=.016*Math.abs(S(t*17));hx+=.10+.07*S(t*17);lean+=.05*S(t*17);fast=14}
 if(d.fish>0){d.fish-=dt;lean+=.1*S(t*5);hx-=.14*S(t*5)}
 if(d.paint){const P=d.paint;lean+=.13;hx=P.look?.16+.05*S(t*2.1):.34+.03*S(t*1.1);hy=P.look?.22*S(t*.8):-P.x*.55;hz=P.look?.10*S(t*.6):.03}
 if(d.fly){A=POSE.fly.slice();A[1]+=d.fly.vy*.035;A[5]+=d.fly.vy*.035;A[0]+=.05*S(t*5);A[4]-=.05*S(t*5);hx-=d.fly.pit*.55;lean=0;up=0;fast=8}
 for(let i=0;i<8;i++)u.a[i]+=(A[i]-u.a[i])*C(1,dt*fast);pose(u);
 const l=d.fly?0:st*amp;b.legL.rotation.x=d.fly?.55+.06*S(t*4):l;b.legR.rotation.x=d.fly?.30-.06*S(t*4):-l;
 b.hips.rotation.set(0,-twist*.7,roll);b.chest.rotation.set(lean,twist*1.5,-roll*1.4+sh);b.chest.scale.set(1+.004*br,1+.010*br,1+.006*br);b.head.rotation.set(hx-lean*.7,hy-twist*.7,hz);u.up=up;d.body.position.y=up;d.body.position.x=sh;
 u.costume.solve(u,d,t,dt)}
/* 模型還沒到之前的空位：什麼都看不到，只記住圖層和要不要影子 */
function blank(h){const G=new T.Group(),o=new T.Mesh(new T.BufferGeometry(),M('#888888'));o.visible=false;o.castShadow=true;G.add(o);G.userData={h};return G}
/* 進地圖以前先把這張地圖的人都下載好（walker.js 的 enter 會等，最多等 ms） */
const CREW={cloudlake:['xiaozhan','yeye','heshang','xingjiao','popo','lan','ju','mei','dizi','chuanjia','xiangke','yuweng'],shuge:['xiaozhan','moxiansheng']};
const crewP={};
function prepare(zone,ms=15000){const l=CREW[zone];if(!l)return Promise.resolve();return crewP[zone]||(crewP[zone]=Promise.race([Promise.all([expressions(),...l.map(id=>bytes('models/'+(FILE[id]||id)+'.glb?v=yunhu33').then(b=>{const n=new DataView(b).getUint32(12,true);return atlas(JSON.parse(new TextDecoder().decode(new Uint8Array(b,20,n))).extras.atlas)}))]).catch(e=>console.warn('人物還沒到齊',e&&e.message||e)),pause(ms)]))}
/* 一打開網頁就開始下載，不等地圖蓋好 */{const z=new URLSearchParams(location.search).get('zone');if(z)prepare(z)}
function make(id,opt){const G=new T.Group();const sub=SKIN[id]?blank(LOOK[id]?.h):SPECIAL[id]?SPECIAL[id](opt):person({...(LOOK[id]||{}),...(opt||{})});if(GLB.includes(id))sub.children.forEach(o=>o.visible=false);G.add(sub);G.userData={id,body:sub,name:LOOK[id]?.name||'',hold:opt?.hold};
 if(SKIN[id])insist(G,()=>loadSkin(id,G,sub));else if(GLB.includes(id))insist(G,()=>model('models/'+id+'.glb?v=2').then(({scene})=>{const b=new T.Box3().setFromObject(scene),h=b.max.y-b.min.y,rig={};scene.traverse(o=>{if(['body','arms','head','eyes','mouth'].includes(o.name))rig[o.name]=o});const seg=[];for(let i=0;i<8;i++){const q=scene.getObjectByName('seg'+i);if(q)seg.push(q)}const k=id==='dragonfish'?1.45:id==='goat'?1.12:rig.head?(LOOK[id]?.h||1.3)/1.02:(LOOK[id]?.h||(id==='dragonfish'?2:id==='stone'?.6:.8))/Math.max(.001,h);scene.scale.setScalar(k);scene.position.y=id==='dragonfish'?0:-b.min.y*k;scene.traverse(o=>{if(o.isMesh)o.castShadow=sub.children[0]?.castShadow!==false;o.layers.mask=sub.layers.mask});G.remove(sub);sub.traverse(o=>o.geometry&&o.geometry.dispose());G.add(scene);G.userData.body=scene;if(rig.head)scene.userData={rig,ph:Math.random()*9,h:LOOK[id]?.h||1.3,wink:1+Math.random()*3,y0:scene.position.y};if(seg.length)scene.userData={seg,real:1};if(id==='goat')scene.userData={goat:rig.head||scene.getObjectByName('head'),h:1.1};G.userData.real=1}));return G}
/* 真模型：身體、手、頭、眼睛、嘴巴五個部分，讓他們呼吸、眨眼、講話、點頭、甩竿 */
function rodFor(R){const g=new T.Group(),m=M('#8fae5a');const a=new T.Mesh(new T.CylinderGeometry(.004,.013,1.25,8),m);a.position.set(0,.55,.42);a.rotation.x=.72;g.add(a);const pts=[];for(let i=0;i<=14;i++)pts.push(new T.Vector3());const l=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:'#ffffff'}));l.frustumCulled=false;g.add(l);const b=new T.Mesh(new T.SphereGeometry(.03,12,10),M('#c9503f'));g.add(b);g.userData={l,b};g.position.set(0,-.12,.26);R.arms.add(g);return g}
function live(G,u,t,dt){const d=G.userData,R=u.rig,p=u.ph,sad=d.sad?1:0,mv=d.moving?1:0;u.mv=(u.mv||0)+(mv-(u.mv||0))*Math.min(1,dt*9);u.sd=(u.sd||0)+(sad-(u.sd||0))*Math.min(1,dt*3);const w=u.mv,st=Math.sin(t*10+p);
 const br=Math.sin(t*1.9+p);R.body.scale.set(1-.006*br,1+.012*br,1-.006*br);R.body.rotation.z=.055*st*w;R.body.rotation.x=.05*w;
 let hx=.05*Math.sin(t*.9+p)*(1-w)+.30*u.sd,hy=.10*Math.sin(t*.53+p*2)*(1-u.sd),hz=.045*Math.sin(t*1.1+p)-.05*st*w,ax=.02*br-.05*st*w,ay=0,az=0,up=Math.abs(st)*.055*w;
 if(d.speak>0){d.speak-=dt;hx+=.045*Math.sin(t*7.3);hz+=.03*Math.sin(t*4.1);ax-=.07+.06*Math.sin(t*5.2);if(R.mouth){R.mouth.scale.y=.55+.75*Math.abs(Math.sin(t*11+p));R.mouth.scale.x=1.06-.12*Math.abs(Math.sin(t*11+p))}}else if(R.mouth){R.mouth.scale.y+=(1-R.mouth.scale.y)*Math.min(1,dt*12);R.mouth.scale.x=1}
 if(d.wave>0){d.wave-=dt;ax-=.55+.12*Math.sin(t*12);hz+=.10*Math.sin(t*9)}
 if(d.hop>0){d.hop-=dt;up+=Math.abs(Math.sin(t*7.5))*.20;ax-=.30}
 if(d.cover>0){ax-=1.05;hx+=.26}
 if(d.bow>0){d.bow-=dt;const q=Math.sin(Math.min(1,d.bow/2.4)*Math.PI);R.body.rotation.x=.42*q;hx+=.5*q}
 if(d.nope>0){d.nope-=dt;hy=.62*Math.sin(t*13);hx=.04;ax-=.10}
 if(d.shy>0){d.shy-=dt;hx+=.16;hz+=.02*Math.sin(t*31);ax-=.28;up+=.004*Math.sin(t*47)}
 if(d.laugh>0){d.laugh-=dt;up+=.018*Math.abs(Math.sin(t*17));hx+=.06*Math.sin(t*17);ax-=.16}
 if(d.fish>0){d.fish-=dt;if(!u.rod)u.rod=rodFor(R);u.rod.visible=true;const q=1-((d.fish%1.15)/1.15),e=q<.38?q/.38:q<.56?1-(q-.38)/.18*1.55:-.55+(q-.56)/.44*.55;ax=-.95*Math.max(e,-.25)-.15*Math.min(0,e);hx-=.22*Math.max(0,e);R.body.rotation.x=-.14*e;const L=u.rod.userData.l.geometry.attributes.position,tip=[0,1.02,.83],far=q<.38?.25:Math.min(1,(q-.38)/.3),cy=q<.5?.5:.12;for(let i=0;i<=14;i++){const f=i/14;L.setXYZ(i,.12*Math.sin(f*6+t*9)*(1-far)*f,tip[1]+cy*Math.sin(f*Math.PI)-f*(q<.38?-.1:1.15)*(q<.38?1:far),tip[2]+f*(q<.38?-1.1:2.3*far))}L.needsUpdate=true;u.rod.userData.b.position.set(L.getX(14),L.getY(14),L.getZ(14))}else if(u.rod)u.rod.visible=false;
 R.head.rotation.set(hx,hy,hz);R.arms.rotation.set(ax,ay,az);d.body.position.y=u.y0+up;
 u.wink-=dt;if(u.wink<-.13)u.wink=1.6+Math.random()*3.6;if(R.eyes&&!['yeye','popo','zhu','xingjiao','yuweng'].includes(d.id))R.eyes.scale.y=u.wink<0?.1:1}
/* 睡著了頭上冒 Z（主委 12/26）：三個一個接一個，越飄越大、越飄越淡 */
let zTex=null;function zzz(G,u,t){const d=G.userData;if(!d.sleep){if(d.zz)d.zz.visible=false;return}if(!d.zz){if(!zTex){const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d');g.font='900 78px "Trebuchet MS",sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=12;g.strokeStyle='#2c3f52';g.strokeText('Z',48,50);g.fillStyle='#fff8e2';g.fillText('Z',48,50);zTex=new T.CanvasTexture(c)}d.zz=new T.Group();for(let i=0;i<3;i++){const s=new T.Sprite(new T.SpriteMaterial({map:zTex,transparent:true,depthWrite:false}));s.renderOrder=9;d.zz.add(s)}G.add(d.zz)}d.zz.visible=true;const h=u.h||1.1,m=d.body.children[0]?.layers.mask||1;d.zz.children.forEach((s,i)=>{const p=(t*.36+i/3)%1;s.layers.mask=m;s.position.set(.20+.26*p+.05*Math.sin(p*7+i),h*.98+.62*p,.10);s.scale.setScalar(.10+.17*p);s.material.opacity=Math.min(1,p*6)*(1-p*p);s.material.rotation=.28*Math.sin(p*5+i*2)})}
function animate(G,t,dt){const u=G.userData.body?.userData;if(u&&u.skin){zzz(G,u,t);return liveSkin(G,u,t,dt)}if(u&&u.rig)return live(G,u,t,dt);if(!u||!u.H)return;const mv=G.userData.moving?1:0;u.B.scale.y=1+.012*Math.sin(t*2.1+u.ph);u.H.rotation.z=.04*Math.sin(t*1.3+u.ph);u.H.rotation.x=G.userData.sad?.32:.02*Math.sin(t*1.7+u.ph);G.userData.body.position.y=mv?Math.abs(Math.sin(t*9))*.07:(G.userData.hop>0?Math.abs(Math.sin(t*8))*.22:0);if(G.userData.hop>0)G.userData.hop-=dt;if(u.arms&&!u.fixed){const w=G.userData.wave>0;if(w)G.userData.wave-=dt;u.arms[0].rotation.x=mv?Math.sin(t*9)*.7:-.35;u.arms[1].rotation.x=w?-2.6+.35*Math.sin(t*11):mv?-Math.sin(t*9)*.7:-.35}}
return {prepare,longShadow,make,animate,crowd,LOOK,person,POSE,SKIN};
})();
