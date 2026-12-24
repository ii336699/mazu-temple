/* 雲湖人物：替身模型。models/list.json 的 ready 有這個代號時，改用 models/<代號>.glb */
window.LakeFolk=(()=>{
const T=THREE,cache=new Map();let ready=[];const list=fetch('models/list.json?t='+Date.now()).then(r=>r.json()).then(j=>{ready=j.ready||[]}).catch(()=>{});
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
function stone(){const g=new T.SphereGeometry(.42,28,20),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=1+.1*Math.sin(x*7+1)+.08*Math.cos(z*8+y*5);p.setXYZ(i,x*n*1.08,Math.max(-.2,y*n*.82),z*n)}g.computeVertexNormals();const G=new T.Group();add(G,g,M('#8d938c',{roughness:.95}),0,.2,0);const s=add(G,new T.TorusGeometry(.4,.045,8,30),M('#c9503f'),0,.36,0);s.rotation.x=Math.PI/2;s.scale.set(1.0,.95,1);add(G,new T.BoxGeometry(.07,.2,.03),M('#c9503f'),.14,.27,.4);return G}
function dragonfish(){const G=new T.Group(),N=16,seg=[],gold=M('#d9682f',{metalness:.35,roughness:.32,emissive:'#5a1a06',emissiveIntensity:.6}),pale=M('#ffd47a',{metalness:.3,roughness:.35,emissive:'#6b3a08',emissiveIntensity:.5});for(let i=0;i<N;i++){const t=i/(N-1),q=.62*Math.sin(Math.PI*(.16+.8*t))+.1;const s=add(G,new T.SphereGeometry(q,16,12),i%2?gold:pale,0,0,-i*.46);s.scale.set(.72,1,.9);const f=add(s,new T.ConeGeometry(q*.3,q*.95,6),pale,0,q*1.05,-.05);f.scale.x=.25;seg.push(s)}
 const tail=add(seg[N-1],new T.ConeGeometry(.62,1.5,10),pale,0,0,-.75);tail.rotation.x=Math.PI/2;tail.scale.z=.2;for(const s of [-1,1]){const w=add(seg[0],new T.CylinderGeometry(.018,.035,1.7,6),pale,s*.42,-.1,.75);w.rotation.set(1.1,0,s*.6);add(seg[0],new T.SphereGeometry(.085,10,10),M('#141010',{roughness:.2}),s*.33,.18,.32);const p=add(seg[3],new T.ConeGeometry(.3,1.1,8),pale,s*.62,-.2,0);p.rotation.z=s*1.9;p.scale.z=.2}G.userData={seg};return G}
function crowd(rand){const pick=a=>a[Math.floor(rand()*a.length)];return {h:1.3+rand()*.25,robe:pick(['#a65d4f','#5e7f8e','#8a7a4c','#6f5e86','#4f7a5c','#b08a4a','#7d4a4a','#4c5566']),trim:pick(['#efe2c4','#d8c08a','#e6eef0','#332b28']),hair:pick(['#231d1b','#3d2a20','#c9c3b8']),skin:pick(['#f3cfae','#e6b991','#dba67c']),hat:rand()<.45?pick(['#2a2624','#b59a63','#7d4a4a']):0,wide:rand()<.4,beard:rand()<.4?pick(['#231d1b','#d8d3c8']):0,buns:rand()<.25?.8:0}}
const SPECIAL={duck,goat,stone,dragonfish};
function make(id,opt){const G=new T.Group();const sub=SPECIAL[id]?SPECIAL[id](opt):person({...(LOOK[id]||{}),...(opt||{})});G.add(sub);G.userData={id,body:sub,name:LOOK[id]?.name||''};
 list.then(()=>{if(!ready.includes(id))return;new T.GLTFLoader().loadAsync('models/'+id+'.glb?v=2').then(({scene})=>{const b=new T.Box3().setFromObject(scene),h=b.max.y-b.min.y,rig={};scene.traverse(o=>{if(['body','arms','head','eyes','mouth'].includes(o.name))rig[o.name]=o});const seg=[];for(let i=0;i<8;i++){const q=scene.getObjectByName('seg'+i);if(q)seg.push(q)}const k=id==='dragonfish'?1.45:id==='goat'?1.12:rig.head?(LOOK[id]?.h||1.3)/1.02:(LOOK[id]?.h||(id==='dragonfish'?2:id==='stone'?.6:.8))/Math.max(.001,h);scene.scale.setScalar(k);scene.position.y=id==='dragonfish'?0:-b.min.y*k;scene.traverse(o=>{if(o.isMesh)o.castShadow=sub.children[0]?.castShadow!==false;o.layers.mask=sub.layers.mask});G.remove(sub);G.add(scene);G.userData.body=scene;if(rig.head)scene.userData={rig,ph:Math.random()*9,h:LOOK[id]?.h||1.3,wink:1+Math.random()*3,y0:scene.position.y};if(seg.length)scene.userData={seg,real:1};if(id==='goat')scene.userData={goat:rig.head||scene.getObjectByName('head'),h:1.1};G.userData.real=1}).catch(e=>console.warn('模型載入失敗',id,e))});return G}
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
function animate(G,t,dt){const u=G.userData.body?.userData;if(u&&u.rig)return live(G,u,t,dt);if(!u||!u.H)return;const mv=G.userData.moving?1:0;u.B.scale.y=1+.012*Math.sin(t*2.1+u.ph);u.H.rotation.z=.04*Math.sin(t*1.3+u.ph);u.H.rotation.x=G.userData.sad?.32:.02*Math.sin(t*1.7+u.ph);G.userData.body.position.y=mv?Math.abs(Math.sin(t*9))*.07:(G.userData.hop>0?Math.abs(Math.sin(t*8))*.22:0);if(G.userData.hop>0)G.userData.hop-=dt;if(u.arms&&!u.fixed){const w=G.userData.wave>0;if(w)G.userData.wave-=dt;u.arms[0].rotation.x=mv?Math.sin(t*9)*.7:-.35;u.arms[1].rotation.x=w?-2.6+.35*Math.sin(t*11):mv?-Math.sin(t*9)*.7:-.35}}
return {make,animate,crowd,LOOK,person};
})();
