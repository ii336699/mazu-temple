/* 寂寞曠野：人物替身（西部打扮）。頭、身體、兩手、兩腳、眼睛、嘴巴分開，會走路、眨眼、說話、做表情。
   主委補真模型時：把 <代號>.glb 放進 three-maps/models/，代號加進 models/list.json 的 ready，這裡會自動換上。 */
(()=>{'use strict';
const B=window.BD,{T,F,V,clamp,mat,mesh,box,cyl,ball}=B,{sin,cos,PI,min,max,abs,random}=Math;
let ready=[];fetch((window.BD_BASE||'')+'models/list.json').then(r=>r.json()).then(j=>ready=j.ready||[]).catch(()=>{});
const SK='#f0bd92';
const LOOK=B.LOOK={
 tiezhi:{name:'鐵枝伯',h:1.44,hair:'#cfcac0',top:'#e8dcc0',stripe:'#8a5a4a',pants:'#35506e',bib:1,boots:'#3a261c',scarf:'#b8352a',brow:'#d8d4ca'},
 ayou:{name:'阿郵',h:1.36,hair:'#5a3320',top:'#2f7a4d',skirt:'#25603c',boots:'#7a4a2c',collar:'#f6ecd2',cheek:1,tail:1,fem:1},
 dajiao:{name:'大角叔',h:1.6,hair:'#3a231a',top:'#b8432c',stripe:'#7c2a1c',vest:'#6a432a',pants:'#3d4f6b',boots:'#4a2c1c',scarf:'#e6b23c',beard:'#3a231a',wide:1.24,buckle:1,brow:'#2a1812'},
 tongbo:{name:'銅伯',h:1.26,hair:'#ece8de',top:'#a8804e',pants:'#5d4a3a',sus:'#3a281e',boots:'#3a2a20',beard:'#f2eee4',long:1,brow:'#f2eee4',squint:1,wide:1.06},
 afeng:{name:'阿風',h:1.54,hair:'#6f4326',top:'#e9ddc4',pants:'#54443c',poncho:'#7a4f8f',boots:'#6a4128',wide:.94,stub:1},
 dengpo:{name:'燈婆',h:1.18,hair:'#e6e2d8',top:'#454b7a',skirt:'#3a3f68',shawl:'#8a6fa8',boots:'#3a2a24',fem:1,buns:1,squint:1,brow:'#e6e2d8'},
 boshi:{name:'骨頭博士',h:1.48,hair:'#b5793f',top:'#dcc795',pants:'#b59a68',shorts:1,boots:'#7a5232',belt:'#6a4428',curls:1,wide:.92},
 xiaomai:{name:'小麥',h:1.0,hair:'#7a4a28',top:'#f2e6c8',stripe:'#d8a040',pants:'#46688f',bib:1,boots:'#8a5232',cheek:1,kid:1,sash:1,freck:1},
 chenshi:{name:'陳師傅',h:1.44,hair:'#3a2a22',top:'#f4efe4',pants:'#6d5a4c',apron:'#fffaf0',boots:'#4a3428',scarf:'#c9713a',wide:1.14},
 xiuzhi:{name:'秀枝姨',h:1.34,hair:'#6d5a50',top:'#a8566f',skirt:'#7f3f58',apron:'#f2dfe2',boots:'#4a3038',fem:1,buns:1,cheek:1},
 ashu:{name:'阿樹',h:1.54,hair:'#2f231c',top:'#5d7f56',stripe:'#3f5a3c',pants:'#6a553c',sus:'#3a2a1e',boots:'#4a3424',wide:1.1,brow:'#2f231c'},
 linshi:{name:'林老師',h:1.4,hair:'#3f3028',top:'#4f7ea6',skirt:'#40566e',boots:'#5a3a2a',collar:'#fffaf0',fem:1,tail:1},
 dadou:{name:'大豆',h:.98,hair:'#33241e',top:'#d2503c',pants:'#4d6480',boots:'#7a4a2c',cheek:1,kid:1},xiaodou:{name:'小豆',h:.95,hair:'#33241e',top:'#4c9a6c',pants:'#6a553c',boots:'#7a4a2c',cheek:1,kid:1},
 azhun:{name:'車掌阿準',h:1.46,hair:'#231c1a',top:'#7a2232',pants:'#2c2a34',boots:'#1f1a1c',brass:1,collar:'#f3e6c6'},
 /* 車掌到哪一站，就換哪一站的衣服 */
 azhun_lake:{name:'車掌阿準',h:1.46,hair:'#231c1a',top:'#5f7680',skirt:'#4e646e',boots:'#2f2a28',collar:'#f4efe2',belt:'#8d9a86'},
 azhun_des:{name:'車掌阿準',h:1.46,hair:'#231c1a',top:'#f1e6cc',pants:'#c9a56e',boots:'#8a5a34',scarf:'#c9563a'},
 azhun_moon:{name:'車掌阿準',h:1.46,hair:'#231c1a',top:'#39426b',pants:'#2b3150',boots:'#1f1a1c',scarf:'#f2e3a6',brass:1},
 zhanggui:{name:'便當伯',h:1.34,hair:'#a8a298',top:'#e6d8b4',pants:'#5a5a68',apron:'#c2582f',boots:'#3c2c26',wide:1.2,squint:1,brow:'#a8a298'}};
Object.assign(B.voice,{鐵枝伯:150,阿郵:330,大角叔:120,銅伯:175,阿風:190,燈婆:235,骨頭博士:260,小麥:430,陳師傅:165,秀枝姨:290,阿樹:140,林老師:310,大豆:450,小豆:480,車掌阿準:210,便當伯:180});
if(F)for(const k in LOOK)F.LOOK[k]={name:LOOK[k].name,h:LOOK[k].h,robe:LOOK[k].top,hair:LOOK[k].hair};
const lathe=(c,pts,n=22)=>{const o=mesh(new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),n),mat(c,{side:T.DoubleSide}),0,0,0);return o};
const brim=(H,r,c,band='#5a3320',k=1,o={})=>{const g=new T.Group(),n=44,R=r*1.75*k,p=[],ix=[];for(let j=0;j<4;j++)for(let i=0;i<=n;i++){const a=i/n*PI*2,q=lerp3(r*.7*k,R,j/3),x=cos(a)*q,z=sin(a)*q*.92,up=(o.curl??.34)*r*Math.pow(abs(cos(a)),3)*Math.pow(j/3,1.6)-(o.dip??.12)*r*Math.pow(abs(sin(a)),2)*j/3;p.push(x,up,z)}for(let j=0;j<3;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;ix.push(a,a+1,b,b,a+1,b+1)}const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(p,3));ge.setIndex(ix);ge.computeVertexNormals();const m=mesh(ge,mat(c,{side:T.DoubleSide}),0,0,0);m.castShadow=true;g.add(m);
 const crown=lathe(c,[[r*.93*k,-.02*r],[r*.9*k,r*.35],[r*.78*k,r*.78],[r*.5*k,r*.93],[.001,r*.8]]);g.add(crown,cyl(band,r*.93*k,r*.95*k,r*.17,0,r*.1,0,0,0,0,22));g.position.y=r*(o.y??.56);g.rotation.x=o.rx??-.1;H.add(g);return g};
const lerp3=(a,b,t)=>a+(b-a)*t;
const cap=(H,r,c,badge)=>{const g=new T.Group();g.add(cyl(c,r*1.12,r*1.0,r*.4,0,r*.78,0,0,0,0,24),cyl(c,r*1.24,r*1.12,r*.14,0,r*1.03,0,0,0,0,24),cyl('#1c1a1d',r*1.01,r*1.01,r*.12,0,r*.64,0,0,0,0,24));const v=cyl('#1c1a1d',r*.72,r*.78,r*.06,0,r*.6,r*.74,.24,0,0,20);v.scale.z=.75;g.add(v,ball(badge||'#e0bd62',r*.14,0,r*.84,r*1.05,10));g.rotation.x=-.07;H.add(g)};
const stache=(H,r,c)=>{for(const s of[-1,1]){const m=ball(c,r*.22,s*r*.21,-r*.19,r*.93,12);m.scale.set(1.45,.55,.5);m.rotation.z=-s*.4;H.add(m)}};
const glasses=(H,r,c='#2d2320')=>{for(const s of[-1,1])H.add(mesh(new T.TorusGeometry(r*.27,r*.045,6,20),c,s*r*.36,r*.02,r*1.02));H.add(box(c,r*.2,r*.05,r*.05,0,r*.05,r*1.05))};
const DRESS={
 tiezhi(p){cap(p.H,p.r,'#26364f');stache(p.H,p.r,'#dcd8ce');p.B.add(mesh(new T.TorusGeometry(p.w*.4,.006,5,16,PI),'#e0bd62',p.w*.25,p.y(.46),p.w*.93,0,0,PI))},
 ayou(p){cap(p.H,p.r,'#256a41','#f3ead0');const s=box('#9a6236',p.w*.95,p.w*.75,p.w*.38,p.w*1.12,p.y(.36),p.w*.35);p.B.add(s,box('#7a4a2a',p.w*.97,p.w*.3,p.w*.41,p.w*1.12,p.y(.4),p.w*.35),box('#fff6dc',p.w*.5,p.w*.36,.012,p.w*1.12,p.y(.46),p.w*.52,.1),box('#7a4a2a',.026,p.h*.4,.026,p.w*.12,p.y(.52),p.w*.98,-.1,0,.78))},
 dajiao(p){brim(p.H,p.r,'#8a5a34','#2f1c14',1.16,{curl:.6});for(const s of[-1,1]){const cv=new T.CatmullRomCurve3([V(s*p.r*.82,p.r*.95,p.r*.1),V(s*p.r*1.35,p.r*1.05,p.r*.12),V(s*p.r*1.62,p.r*1.5,p.r*.15)]);for(let i=0;i<6;i++){const a=cv.getPoint(i/6),b=cv.getPoint((i+1)/6),m=cyl('#f2e6c8',p.r*.11*(1-(i+1)/6.6),p.r*.11*(1-i/6.6),a.distanceTo(b)*1.15,0,0,0,0,0,0,8);m.position.copy(a).lerp(b,.5);m.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());p.H.add(m)}}},
 tongbo(p){p.H.add(mesh(new T.SphereGeometry(p.r*1.15,22,12,0,PI*2,0,PI*.5),'#dca12f',0,p.r*.26,0),cyl('#c48b2a',p.r*1.36,p.r*1.42,p.r*.08,0,p.r*.27,0,0,0,0,24),cyl('#5a4a3a',p.r*.3,p.r*.3,p.r*.14,0,p.r*.76,p.r*.96,PI/2,0,0,16),cyl('#fff3c4',p.r*.24,p.r*.24,p.r*.17,0,p.r*.76,p.r*1.0,PI/2,0,0,16))},
 afeng(p){brim(p.H,p.r,'#463628','#c9503f',1.05,{curl:.5});const g=new T.Group();const a=ball('#b8713a',.2,0,0,0,20),b=ball('#b8713a',.15,0,.22,0,18);a.scale.z=b.scale.z=.3;g.add(a,b,cyl('#2a1a12',.06,.06,.13,0,.08,0,PI/2,0,0,16),box('#5a3320',.045,.5,.03,0,.55,-.01),box('#3a2016',.08,.12,.035,0,.82,-.01));g.position.set(-.04,p.h*.36,-p.w*1.5);g.rotation.z=.62;p.B.add(g)},
 dengpo(p){const l=new T.Group();l.add(cyl('#3a2d24',.055,.06,.02,0,-.07,0),cyl(mat('#ffd98a',{emissive:'#ffb347',emissiveIntensity:.8}),.04,.04,.1,0,-.01,0),cyl('#3a2d24',.03,.06,.035,0,.06,0),mesh(new T.TorusGeometry(.035,.006,5,12),'#3a2d24',0,.09,0));l.position.set(0,-p.al-.1,.02);p.A[1].add(l)},
 boshi(p){const H=p.H,r=p.r;H.add(mesh(new T.SphereGeometry(r*1.17,22,12,0,PI*2,0,PI*.5),'#e2d3a8',0,r*.3,0));const b=cyl('#d3c08c',r*1.55,r*1.68,r*.08,0,r*.32,0,0,0,0,26);b.scale.z=1.1;H.add(b,cyl('#8a5a34',r*1.16,r*1.18,r*.14,0,r*.42,0,0,0,0,24),ball('#d3c08c',r*.13,0,r*1.47,0,10));glasses(H,r);p.B.add(box('#8a6a3c',.035,.17,.03,p.w*.75,p.y(.36),p.w*.72),box('#c9c0b0',.03,.07,.025,p.w*.75,p.y(.45),p.w*.72))},
 xiaomai(p){brim(p.H,p.r,'#dcae52','#3f6a95',1.22,{curl:.15,dip:.2,y:.6});},
 chenshi(p){p.H.add(cyl('#ffffff',p.r*.95,p.r*.86,p.r*.5,0,p.r*.86,0,0,0,0,20));for(let i=0;i<7;i++)p.H.add(ball('#ffffff',p.r*.46,cos(i*.9)*p.r*.55,p.r*1.3,sin(i*.9)*p.r*.55,12));stache(p.H,p.r,'#3a2a22')},
 ashu(p){p.H.add(cyl('#4c6a48',p.r*1.08,p.r*1.14,p.r*.42,0,p.r*.62,0,0,0,0,22),mesh(new T.SphereGeometry(p.r*1.08,20,10,0,PI*2,0,PI*.5),'#4c6a48',0,p.r*.78,0),ball('#d7c08e',p.r*.2,0,p.r*1.85,0,10));stache(p.H,p.r,'#2f231c');const x=new T.Group();x.add(cyl('#8a6a3c',.02,.022,.62,0,0,0),box('#6a6a72',.2,.09,.03,.06,.28,0));x.position.set(-p.w*.4,p.y(.6),-p.w*1.05);x.rotation.z=.5;p.B.add(x)},
 linshi(p){glasses(p.H,p.r,'#6d4426')},azhun(p){cap(p.H,p.r,'#5f1822');p.A[1].add(cyl('#f0c65a',.045,.045,.016,0,-p.al-.02,.06,PI/2,0,0,16))},
 azhun_lake(p){const H=p.H,r=p.r;H.add(cyl('#c7b384',.02,r*1.75,r*.78,0,r*1.05,0,0,0,0,28),cyl('#a8935f',r*1.72,r*1.78,r*.05,0,r*.66,0,0,0,0,28),ball('#8a744a',r*.09,0,r*1.46,0,8));p.A[1].add(cyl('#f0c65a',.045,.045,.016,0,-p.al-.02,.06,PI/2,0,0,16))},
 azhun_des(p){const H=p.H,r=p.r;H.add(mesh(new T.SphereGeometry(r*1.16,22,12,0,PI*2,0,PI*.52),'#fbf3df',0,r*.2,0),mesh(new T.TorusGeometry(r*1.08,r*.13,8,26),'#c9563a',0,r*.36,0,PI/2));const v=box('#fbf3df',r*1.7,r*1.5,r*.12,0,-r*.35,-r*1.02,.12);H.add(v)},
 azhun_moon(p){cap(p.H,p.r,'#2b3150','#f2e3a6')},
 xiuzhi(p){p.B.add(mesh(new T.TorusGeometry(p.w*.55,.012,6,20),'#ffd35c',0,p.y(.86),.03,1.3));p.H.add(ball('#ff8fa8',p.r*.2,p.r*.8,p.r*.55,p.r*.35,10))},
 dadou(p){brim(p.H,p.r,'#b8442f','#fff0d8',1,{curl:.2})},xiaodou(p){brim(p.H,p.r,'#3f8a5f','#fff0d8',1,{curl:.2})},
 zhanggui(p){p.H.add(cyl('#fff4dc',p.r*1.03,p.r*1.06,p.r*.22,0,p.r*.5,0,-.1,0,0,22))}};
function fig(id,o){const h=o.h,k=o.kid?1.08:1,r=h*.196*k,lg=h*(o.kid?.2:.255),w=h*.128*(o.wide||1),nk=h-r*1.93,ty=lg*.86,tl=nk-ty,G=new T.Group(),b=new T.Group(),H=new T.Group(),E=new T.Group(),M=new T.Group(),A=[],L=[];const y=f=>ty+tl*f,al=h*.27;
 G.add(b,H);const sk=mat(o.skin||SK),top=mat(o.top);
 /* 身體 */
 b.add(lathe(o.top,[[w*.9,y(-.04)],[w*1.08,y(.12)],[w*1.0,y(.38)],[w*1.02,y(.66)],[w*.86,y(.88)],[w*.42,y(1.0)],[.001,y(1.02)]]));b.children[0].scale.z=.88;
 if(o.stripe)for(let i=1;i<5;i++){const t=mesh(new T.TorusGeometry(w*1.015,w*.035,5,26),o.stripe,0,y(.16+i*.155),0,PI/2);t.scale.set(1-(i===4?.1:0),.88,1);b.add(t)}
 b.add(cyl(sk,r*.42,r*.45,h*.08,0,nk,0));
 if(o.pants){const c=o.pants;const p=lathe(c,[[w*.62,y(-.14)],[w*1.05,y(-.08)],[w*1.12,y(.14)],[w*1.06,y(.26)]]);p.scale.z=.9;b.add(p);if(o.bib){b.add(mesh(new T.CylinderGeometry(w*1.07,w*1.1,tl*.42,18,1,true,-.72,1.44),mat(c,{side:T.DoubleSide}),0,y(.46),-.004));b.children[b.children.length-1].scale.z=.9;for(const s of[-1,1]){b.add(box(c,w*.2,tl*.5,.02,s*w*.52,y(.72),w*.74,-.32),box(c,w*.2,tl*.62,.02,s*w*.5,y(.62),-w*.86,.12),ball('#e0bd62',w*.09,s*w*.5,y(.63),w*.86,8))}b.add(box(c,w*.62,tl*.18,.02,0,y(.48),w*.98))}}
 if(o.skirt){const s=lathe(o.skirt,[[w*1.62,lg*.36],[w*1.6,lg*.42],[w*1.35,y(-.06)],[w*1.04,y(.24)],[w*.98,y(.3)]],26);s.scale.z=.92;b.add(s)}
 if(o.belt||o.buckle||o.pants&&!o.bib||o.skirt){const bl=mesh(new T.TorusGeometry(w*1.05,w*.085,6,26),o.belt||'#4a2f20',0,y(.27),0,PI/2);bl.scale.y=.9;b.add(bl);b.add(box('#e6bd4e',w*(o.buckle?.62:.34),w*(o.buckle?.46:.26),.02,0,y(.27),w*1.02))}
 if(o.sus)for(const s of[-1,1])b.add(box(o.sus,w*.17,tl*.72,.018,s*w*.5,y(.6),w*.83,-.13),box(o.sus,w*.17,tl*.72,.018,s*w*.45,y(.6),-w*.86,.1));
 if(o.vest){const v=mesh(new T.CylinderGeometry(w*1.05,w*1.14,tl*.62,24,1,true,.42,PI*2-.84),mat(o.vest,{side:T.DoubleSide}),0,y(.55),0);v.scale.z=.93;b.add(v)}
 if(o.apron){const v=mesh(new T.CylinderGeometry(w*1.08,w*1.3,tl*.78,22,1,true,-.95,1.9),mat(o.apron,{side:T.DoubleSide}),0,y(.3),0);v.scale.z=.95;b.add(v)}
 if(o.collar){const c=mesh(new T.TorusGeometry(w*.56,w*.13,6,20),o.collar,0,y(.93),.005,PI/2+.12);b.add(c)}
 if(o.scarf){b.add(mesh(new T.TorusGeometry(w*.54,w*.2,8,20),o.scarf,0,y(.96),.005,PI/2+.1),mesh(new T.ConeGeometry(w*.42,w*.75,4),o.scarf,0,y(.78),w*.72,PI-.25,PI/4))}
 if(o.brass)for(let i=0;i<4;i++)for(const s of[-1,1])b.add(ball('#e6bd4e',w*.09,s*w*.32,y(.38+i*.15),w*(.9-.03*i),8));
 if(o.shawl){b.add(lathe(o.shawl,[[w*1.5,y(.48)],[w*1.3,y(.66)],[w*1.0,y(.88)],[w*.5,y(1.0)]],24),ball('#e6bd4e',w*.12,0,y(.84),w*.95,8))}
 if(o.poncho){const p=lathe(o.poncho,[[w*1.9,y(.16)],[w*1.7,y(.42)],[w*1.25,y(.76)],[w*.5,y(1.02)]],26);p.scale.z=.8;b.add(p);for(const [f,q,c] of[[.24,1.84,'#e6b23c'],[.36,1.755,'#f2e6c8'],[.56,1.545,'#c9503f']]){const t=mesh(new T.TorusGeometry(w*q,w*.07,5,30),c,0,y(f),0,PI/2);t.scale.y=.8;b.add(t)}}
 if(o.sash){b.add(mesh(new T.TorusGeometry(w*1.12,w*.12,6,26),'#c9302c',0,y(.5),0,1.15,.72,0));const st=new T.Group();for(let i=0;i<5;i++){const c=mesh(new T.ConeGeometry(w*.13,w*.3,4),'#ffd35c',0,w*.17,0);const g=new T.Group();g.add(c);g.rotation.z=i*1.2566;st.add(g)}st.position.set(-w*.5,y(.7),w*1.0);b.add(st)}
 /* 頭 */
 H.position.y=nk+r*.86;const hd=mesh(new T.SphereGeometry(r,28,22),sk,0,0,0);hd.scale.set(1.02,.96,.96);H.add(hd);H.add(ball(sk,r*.13,0,-r*.08,r*.98,10));for(const s of[-1,1]){const e=ball(sk,r*.2,s*r*1.0,-r*.02,0,10);e.scale.x=.5;H.add(e);const br=box(o.brow||o.hair,r*.3,r*.065,r*.06,s*r*.36,r*.32,r*.9,0,0,s*(o.squint?-.2:-.14));H.add(br);if(o.cheek){const c=mesh(new T.CircleGeometry(r*.17,14),mat('#ee8f7a'),s*r*.6,-r*.22,r*.79);c.rotation.set(.2,s*.62,0);H.add(c)}if(o.freck)for(let i=0;i<3;i++)H.add(ball('#c9814e',r*.03,s*(r*.5+(i-1)*r*.1),-r*(.1+(i%2)*.07),r*.86,6))}
 const hr=mat(o.hair);{const c=mesh(new T.SphereGeometry(r*1.08,28,16,0,PI*2,0,1.5),hr,0,r*.05,-r*.08,-.46);H.add(c);if(!o.squint||o.fem)for(let i=-2;i<=2;i++){const f=ball(hr,r*.25,i*r*.32,r*(.62-.05*abs(i)),r*.66,10);f.scale.set(1.05,.7,.55);H.add(f)}if(!o.fem)for(const s of[-1,1]){const q=ball(hr,r*.17,s*r*.95,-r*.05,r*.18,8);q.scale.set(.4,1.5,.8);H.add(q)}else{const q=ball(hr,r*.86,0,-r*.12,-r*.36,16);q.scale.set(1.1,1.05,.8);H.add(q)}}
 if(o.curls)for(const s of[-1,1])for(let i=0;i<4;i++)H.add(ball(hr,r*.24,s*r*(.98+.05*(i%2)),r*(.12-.2*i),-r*(.05+.1*(i%2)),8));if(o.buns)H.add(ball(hr,r*.42,0,r*.95,-r*.45,14),mesh(new T.TorusGeometry(r*.26,r*.06,6,16),'#c9503f',0,r*.76,-r*.38,1.2));if(o.tail){const t=ball(hr,r*.34,0,-r*.25,-r*1.12,12);t.scale.set(.8,1.7,.8);H.add(t,mesh(new T.TorusGeometry(r*.17,r*.06,6,14),'#e6b23c',0,r*.16,-r*1.1,.6))}
 if(o.beard){const n=o.long?6:5;for(let i=0;i<=n;i++){const a=(i/n-.5)*2.5,q=ball(o.beard,r*.3,sin(a)*r*.86,-r*(.42+.24*cos(a)),cos(a)*r*.66,10);q.scale.set(1,1.15,.75);H.add(q)}if(o.long){const c=mesh(new T.ConeGeometry(r*.56,r*1.5,14),o.beard,0,-r*1.2,r*.52,PI-.1);c.scale.z=.5;H.add(c)}stache(H,r,o.beard)}if(o.stub){const q=ball('#c79a76',r*.62,0,-r*.4,r*.42,14);q.scale.set(1.05,.6,.92);H.add(q)}
 const ek=mat('#241a18',{roughness:.22});for(const s of[-1,1]){if(o.squint){const e=mesh(new T.TorusGeometry(r*.13,r*.035,6,12,PI),ek,s*r*.36,-r*.0,r*.93);E.add(e)}else{const e=ball(ek,r*.13,s*r*.35,r*.03,r*.89,12);e.scale.set(.86,1.35,.5);const g=ball('#ffffff',r*.04,s*r*.35+r*.04,r*.1,r*.955,6);E.add(e,g)}}H.add(E);
 M.position.set(0,-r*.36,r*.91);const op=mesh(new T.SphereGeometry(r*.15,14,10),mat('#7c2f28'),0,0,0);op.scale.set(1.15,.5,.35);const tg=ball('#e0806e',r*.08,0,-r*.035,r*.03,8);tg.scale.set(1.1,.4,.5);op.add(tg);const sm=mesh(new T.TorusGeometry(r*.2,r*.032,6,16,PI*.86),mat('#6a2a24'),0,r*.13,r*.0,.12,0,PI*1.07);M.add(op,sm);H.add(M);
 /* 手腳 */
 for(const s of[-1,1]){const a=new T.Group();a.position.set(s*w*.92,y(.86),0);a.add(ball(top,w*.36,0,-w*.02,0,12),cyl(top,w*.31,w*.27,al*.86,0,-al*.42,0,0,0,0,14),cyl(o.collar||top,w*.31,w*.31,al*.12,0,-al*.84,0,0,0,0,14),ball(sk,w*.3,0,-al*1.0,0,12));const th=ball(sk,w*.12,-s*w*.12,-al*.95,w*.25,8);a.add(th);if(o.stripe)for(let i=0;i<3;i++)a.add(mesh(new T.TorusGeometry(w*.31,w*.03,5,14),o.stripe,0,-al*(.2+i*.2),0,PI/2));a.rotation.z=s*.24;G.add(a);A.push(a);
  const l=new T.Group();l.position.set(s*w*.52,lg,0);const pc=o.skirt?SK:o.shorts?SK:o.pants;l.add(cyl(pc,w*.46*(o.shorts||o.skirt?.7:1),w*.38*(o.shorts||o.skirt?.8:1),lg*.78,0,-lg*.36,0,0,0,0,14));if(o.shorts)l.add(cyl(o.pants,w*.5,w*.54,lg*.42,0,-lg*.14,0,0,0,0,14),cyl('#efe6d0',w*.36,w*.36,lg*.2,0,-lg*.56,0));l.add(cyl(o.boots,w*.44,w*.42,lg*.36,0,-lg*.72,0,0,0,0,14));const ft=ball(o.boots,w*.46,0,-lg*.9,w*.24,14);ft.scale.set(.95,.62,1.55);l.add(ft,box('#2a1c16',w*.8,lg*.08,w*1.35,0,-lg*.97,w*.2));G.add(l);L.push(l)}
 const p={G,B:b,H,A,h,r,w,y,al,lg};DRESS[id]&&DRESS[id](p);
 E.userData.keep=M.userData.keep=1;B.fuse(b);B.fuse(H,{deep:1});B.fuse(E);H.add(E,M);M.children.forEach(o=>o.castShadow=false);A.forEach(a=>B.fuse(a));L.forEach(a=>B.fuse(a));
 G.userData={H,arms:A,legs:L,B:b,eyes:E,mouth:M,h,r,ph:random()*9,wink:1+random()*3,by:0,hy:H.position.y,hand:-al};return G}
B.makeFolk=(id,look)=>{if(F&&(ready.includes(id)||!LOOK[id]))return F.make(id,look);const G=new T.Group(),b=fig(id,{...LOOK[id],...(look||{})});G.add(b);G.userData={id,body:b,name:LOOK[id].name,h:LOOK[id].h,mine:1};return G};
/* 動作：speak 說話、wave 揮手、hop 跳、laugh 笑、shout 大喊、shy 低頭、sad 難過、tilt 歪身體、pose:'point'|'hold'|'sit'|'hips'|'cheer' */
B.animFolk=(G,t,dt)=>{const d=G.userData;if(!d.mine){F&&F.animate(G,t,dt);return}const b=d.body,u=b.userData,p=u.ph,mv=d.moving?1:0;u.mv=(u.mv||0)+(mv-(u.mv||0))*min(1,dt*9);const w=u.mv,q=t*(d.run?15:10.5)+p,br=sin(t*2+p);let hx=.03*sin(t*.9+p),hy=.12*sin(t*.5+p*2)*(1-w),hz=.045*sin(t*1.2+p),a0=[-.06+.03*br,0,-.2],a1=[-.06+.03*br,0,.2],up=abs(sin(q))*.05*w,my=.42,mx=1,bx=.05*w;
 u.legs[0].rotation.x=sin(q)*.75*w;u.legs[1].rotation.x=-sin(q)*.75*w;a0[0]+=-sin(q)*.7*w;a1[0]+=sin(q)*.7*w;
 if(d.speak>0){d.speak-=dt;my=.35+1.5*abs(sin(t*12+p));mx=1-.25*abs(sin(t*12+p));hx+=.05*sin(t*7);hz+=.04*sin(t*4.3);a1[0]-=.5+.35*sin(t*5.1+p);a1[2]+=.1}
 if(d.sad){hx+=.3;my=.25;a0[0]+=.1;a1[0]+=.1}
 if(d.wave>0){d.wave-=dt;a1=[-2.7,0,.35+.4*sin(t*11)];my=1.2}
 if(d.laugh>0){d.laugh-=dt;up+=.03*abs(sin(t*17));hx-=.18;my=1.9;a0[0]-=.5;a1[0]-=.5}
 if(d.shout>0){d.shout-=dt;hx-=.34;my=3;mx=1.15;a0=[-2.3,0,-.5];a1=[-2.3,0,.5]}
 if(d.shy>0){d.shy-=dt;hx+=.2;a0=[-1.0,0,.35];a1=[-1.0,0,-.35]}
 if(d.hop>0){d.hop-=dt;up+=abs(sin(t*8.5))*.2;a0[0]=a1[0]=-1.6}
 if(d.pose==='point'){a1=[-1.55,0,.1]}else if(d.pose==='hold'){a0=[-1.25,.0,.12];a1=[-1.25,.0,-.12]}else if(d.pose==='hips'){a0=[.2,0,-.75];a1=[.2,0,.75]}else if(d.pose==='cheer'){a0=[-2.8+.2*sin(t*9),0,-.3];a1=[-2.8+.2*cos(t*9),0,.3];my=1.6}else if(d.pose==='hug'){a0=[-1.5,0,-.35];a1=[-1.5,0,.35]}else if(d.pose==='strum'){a0=[-1.2,0,-.35];a1=[-.95+.18*sin(t*9.6),0,-.35]}else if(d.pose==='rub'){a1=[-1.25+.12*cos(t*8),0,.25*sin(t*8)];hx+=.12}else if(d.pose==='sit'){u.legs[0].rotation.x=u.legs[1].rotation.x=-1.5;up-=u.h*.2}
 const k=min(1,dt*14);for(const [a,v] of[[u.arms[0],a0],[u.arms[1],a1]]){a.rotation.x+=(v[0]-a.rotation.x)*k;a.rotation.z+=(v[2]-a.rotation.z)*k}
 u.H.rotation.set(hx+(d.headX||0),hy*(d.speak>0?.3:1)+(d.headY||0),hz);u.B.scale.y=1+.008*br;b.rotation.x=bx;b.rotation.z=(d.tilt||0)+.05*sin(q)*w;b.position.y+=(up-b.position.y)*min(1,dt*26);
 const [op,sm]=u.mouth.children;u.mo=(u.mo||.4)+(my-(u.mo||.4))*min(1,dt*22);op.visible=u.mo>.62;op.scale.set(1.15*mx,.5*u.mo,.35);sm.visible=!op.visible;sm.rotation.z=d.sad?PI*.07:PI*1.07;sm.position.y=d.sad?-u.r*.12:u.r*.13;u.wink-=dt;if(u.wink<-.12)u.wink=1.6+random()*3.6;u.eyes.scale.y=(u.wink<0||d.laugh>0)?.12:1;u.eyes.position.y=(1-u.eyes.scale.y)*u.r*.03};
Object.assign(B,{DRESS,brim,cap,stache,glasses,lathe}); /* 沙漠（des/）也用這些零件 */
/* 手上拿東西 */
B.hold=(n,o,i=1)=>{const u=n.G.userData.body.userData;if(!u||!u.arms)return o;o.position.set(0,u.hand??-.3,.06);u.arms[i].add(o);return o};
})();
