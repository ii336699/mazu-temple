/* 畫閣裡的墨先生（主委 12/26「不要站在中間 讓他在旁邊做畫」）：靠窗擺一張畫桌，他站在桌子後面一筆一筆畫山水。
   紙上的畫是真的跟著他的筆慢慢長出來；畫完蓋章、看一看，再換一張新的紙。有人找他說話，他就停筆抬頭。 */
window.LakeMo=(()=>{
const T=THREE,{sin,cos,PI,min,max,floor,abs,hypot}=Math,W=720,HH=340;
const AT=[-5.42,.55],FACE=PI/2,TOP=.505; /* 站在哪裡、面向哪裡（屋子中間）、桌面多高 */
const PW=.78,PD=.368,PZ=.625,PX=-.05;    /* 紙多大、離他多遠 */
const std=(c,r=.7)=>new T.MeshStandardMaterial({color:c,roughness:r}),box=(g,w,h,d,m,x,y,z)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o},cyl=(g,a,b,h,m,x,y,z,n=20)=>{const o=new T.Mesh(new T.CylinderGeometry(a,b,h,n),m);o.position.set(x,y,z);o.castShadow=true;g.add(o);return o};
/* 一張山水分成一筆一筆：遠山的淡墨、近山的線、皴、松樹、屋子、小船、飛鳥，最後蓋章 */
function plan(seed){let s=seed*9301+49297;const R=(a=0,b=1)=>{s=(s*1103515245+12345)&0x7fffffff;return a+(b-a)*s/0x7fffffff},L=[],line=(p,w,a,o={})=>L.push({p,w,a,...o});
 const ridge=(x0,x1,y,h,n)=>{const c=[0,1,2].map(()=>[R(.15,.85),R(.4,1),R(.08,.2)]),p=[];for(let i=0;i<=n;i++){const t=i/n;let v=0;for(const [a,b,d] of c)v+=b*Math.exp(-(((t-a)/d)**2));p.push([x0+(x1-x0)*t,y-h*min(1.15,v)*sin(PI*min(1,max(0,t)))**.5+R(-2,2)])}return p};
 const far=ridge(300,700,150,R(70,95),30),near=ridge(30,430,250,R(140,185),44);
 for(let k=0;k<3;k++)line(far.map(([x,y])=>[x,y+10+k*13]),26,.10,{wash:1});line(far,3,.34);
 for(let k=0;k<4;k++)line(near.map(([x,y])=>[x,min(262,y+16+k*20)]),30,.10,{wash:1});line(near,5,.80);
 for(let k=0;k<15;k++){const i=floor(R(5,near.length-6)),[x,y]=near[i],l=R(24,70),d=R(-16,16);line([[x,y+R(5,20)],[x+d*.4,y+l*.5],[x+d,min(256,y+l)]],R(2,3.6),R(.3,.55))}
 const pine=(x,y,h)=>{line([[x,y],[x+R(-7,7),y-h*.45],[x+R(-10,10),y-h]],5,.85);for(let k=0;k<4;k++){const yy=y-h*(.48+.17*k),w=h*(.40-.06*k);line([[x-w,yy+5],[x-w*.3,yy-5],[x+w*.4,yy-4],[x+w,yy+5]],9,.5,{wash:1});line([[x-w*.8,yy],[x,yy-6],[x+w*.8,yy]],3,.75)}};
 pine(R(70,120),262,R(66,84));pine(R(140,180),268,R(46,60));
 {const x=R(330,380),y=262;line([[x-30,y-26],[x,y-44],[x+30,y-26]],4,.85);line([[x-22,y-26],[x-22,y]],3,.7);line([[x+22,y-26],[x+22,y]],3,.7);line([[x-24,y],[x+24,y]],3,.6)}
 line([[20,276],[180,282],[330,277],[470,284]],4,.55);for(let k=0;k<4;k++){const y=292+k*9,x=R(380,520);line([[x,y],[x+R(60,130),y+R(-2,2)]],2,.26)}
 {const x=R(520,600),y=R(238,256);line([[x-34,y],[x-14,y+9],[x+18,y+9],[x+36,y-3]],4,.85);line([[x,y+6],[x+2,y-18]],3,.8);line([[x-7,y-16],[x+2,y-23],[x+11,y-15]],4,.8)}
 for(let k=0;k<3;k++){const x=R(470,650),y=R(30,64);line([[x-9,y-4],[x,y],[x+10,y-5]],2,.7)}
 L.push({seal:1,p:[[672,292],[672,292]],w:1,a:1});return L}
let g=null,cv,c,tex,job=null,mo=null;
function sheet(){c.globalAlpha=1;c.fillStyle='#d9cfb8';c.fillRect(0,0,W,HH);for(let i=0;i<260;i++){c.fillStyle=i%2?'#cfc3a8':'#e4dbc6';c.globalAlpha=.35;c.fillRect((i*197.3)%W,(i*83.7)%HH,18+(i%7)*6,1)}c.globalAlpha=1;tex.needsUpdate=true;job={L:plan(floor(Math.random()*1e6)),i:0,s:0,rest:.8,look:0}}
/* 畫一小段：濕筆寬而淡，乾筆細而深 */
function dab(q,x,y,t){const w=q.w*(q.wash?1:.55+.6*sin(PI*min(1,max(.06,t))));c.globalAlpha=q.wash?q.a*.32:q.a*.55;c.fillStyle='#23221f';if(q.wash){const r=w,d=c.createRadialGradient(x,y,0,x,y,r);d.addColorStop(0,'#2b2a28');d.addColorStop(1,'#2b2a2800');c.fillStyle=d;c.fillRect(x-r,y-r,r*2,r*2)}else{c.beginPath();c.ellipse(x,y,w*.62,w*.46,.5,0,7);c.fill()}}
function build(){g=new T.Group();const wood=std('#2a150d',.42),edge=std('#3a1f13',.40),y=TOP,z=.70;
 box(g,1.62,.045,.66,wood,0,y-.030,z);box(g,1.66,.022,.70,edge,0,y-.055,z);for(const a of [-1,1]){for(const b of [-1,1])box(g,.055,y-.06,.055,wood,a*.74,(y-.06)/2,z+b*.27);box(g,.034,.07,.50,edge,a*.74,y-.13,z);box(g,.034,.034,.50,edge,a*.74,.12,z)}for(const b of [-1,1]){box(g,1.44,.06,.030,edge,0,y-.105,z+b*.27);box(g,1.44,.030,.026,edge,0,.12,z+b*.27)}
 const felt=box(g,1.04,.006,.50,std('#27352f',1),PX,y-.004,z-.055);felt.castShadow=false;
 cv=document.createElement('canvas');cv.width=W;cv.height=HH;c=cv.getContext('2d');tex=new T.CanvasTexture(cv);tex.encoding=T.sRGBEncoding;tex.anisotropy=4;const pg=new T.PlaneGeometry(PW,PD);pg.rotateX(-PI/2);pg.rotateY(PI);const paper=new T.Mesh(pg,new T.MeshStandardMaterial({map:tex,roughness:.95}));paper.position.set(PX,y+.002,PZ);paper.receiveShadow=true;g.add(paper);
 for(const a of [-1,1])box(g,.030,.022,PD*.92,std('#2c2a2b',.3),PX+a*(PW/2+.004),y+.012,PZ);/* 紙鎮 */
 const ink=std('#1d1c20',.35);box(g,.15,.030,.20,ink,-.64,y+.012,.60);cyl(g,.052,.052,.006,std('#08080a',.08),-.64,y+.029,.585);box(g,.034,.026,.085,std('#121214',.4),-.64,y+.04,.655).rotation.y=.3;
 cyl(g,.060,.052,.115,std('#335a50',.28),.66,y+.056,.83,28);for(let i=0;i<4;i++){const a=i*1.7,o=cyl(g,.0065,.0065,.24,std(['#a8702f','#7c4a22','#c08a48','#5d3a1e'][i],.5),.66+.022*sin(a),y+.17,.83+.022*cos(a),8);o.rotation.set(.13*cos(a),0,-.13*sin(a));const t=new T.Mesh(new T.ConeGeometry(.0105,.044,8),std(i%2?'#efe6d2':'#2a2522',.9));t.position.y=.14;o.add(t)}
 [['#2f5f8e',.50],['#3d8a6c',.585],['#a4512b',.67]].forEach(([k,q])=>{cyl(g,.036,.026,.018,std('#e9e3d2',.3),.60,y+.008,q,22);cyl(g,.028,.028,.004,std(k,.25),.60,y+.018,q,20)});
 for(let i=0;i<3;i++){const o=cyl(g,.026,.026,.44,std(['#a89c82','#9d8f72','#b0a68f'][i],.9),-.60+(i===2?.03:i*.058),y+.024+(i===2?.046:0),.86,14);o.rotation.z=PI/2;o.rotation.y=.06*i}
 sheet()}
/* n＝墨先生。把桌子擺好，順便讓人走不過去 */
function enter(scene,n,zone){if(!g)build();mo=n;g.position.set(AT[0],0,AT[1]);g.rotation.y=FACE;scene.add(g);
 if(!zone.moDesk){zone.moDesk=1;const w=zone.walkable;zone.walkable=(x,z)=>w(x,z)&&!(x<AT[0]+1.42&&x>AT[0]-.9&&abs(z-AT[1])<1.12)}}
const px=x=>PX+(.5-x/W)*PW,pz=y=>PZ+(.5-y/HH)*PD;
function frame(dt,busy){if(!mo||!mo.G.parent)return;const d=mo.G.userData,q=job;if(!q)return;
 if(busy||mo.hush>0){if(!busy)mo.hush-=dt;d.paint=null;return}
 mo.face=FACE;const off=abs(Math.atan2(sin(mo.G.rotation.y-FACE),cos(mo.G.rotation.y-FACE)));if(off>.12){d.paint=null;return}
 const P=d.paint||(d.paint={x:px(W/2),z:pz(HH/2),up:1}),to=(x,z,up,v)=>{const k=min(1,dt*v);P.x+=(x-P.x)*k;P.z+=(z-P.z)*k;P.up+=(up-P.up)*min(1,dt*9);return hypot(P.x-x,P.z-z)};
 if(q.look>0){q.look-=dt;to(px(W*.8),pz(HH*.35),1.6,3);P.look=1;if(q.look<=0){P.look=0;sheet()}return}
 const s=q.L[q.i];if(!s){q.look=7;return}
 if(q.rest>0){/* 提筆，移到下一筆的起點 */const e=to(px(s.p[0][0]),pz(s.p[0][1]),1,7);q.rest-=dt;if(e>.012&&q.rest<.02)q.rest=.02;return}
 if(s.seal){c.globalAlpha=.92;c.fillStyle='#b5322a';c.fillRect(658,276,30,30);c.globalAlpha=1;c.fillStyle='#f3ead6';c.font='700 24px "Noto Serif TC","PingFang TC",serif';c.textAlign='center';c.textBaseline='middle';c.fillText('墨',673,292);tex.needsUpdate=true;q.i++;return}
 let len=0;const seg=[];for(let i=1;i<s.p.length;i++){const l=hypot(s.p[i][0]-s.p[i-1][0],s.p[i][1]-s.p[i-1][1]);seg.push(l);len+=l}
 const v=s.wash?330:210,step=max(1.2,s.w*(s.wash?.35:.22)),end=min(len,q.s+v*dt);let X=0,Y=0;for(;q.s<=end;q.s+=step){let r=q.s,i=0;while(i<seg.length-1&&r>seg[i]){r-=seg[i];i++}const t=min(1,r/(seg[i]||1));X=s.p[i][0]+(s.p[i+1][0]-s.p[i][0])*t;Y=s.p[i][1]+(s.p[i+1][1]-s.p[i][1])*t;dab(s,X,Y,q.s/len)}
 if(X){to(px(X),pz(Y),0,22);tex.needsUpdate=true}if(q.s>=len){q.i++;q.s=0;q.rest=.28+Math.random()*(q.i%7===0?1.4:.35)}}
return {AT,FACE,enter,frame,leave(){mo=null;g&&g.parent&&g.parent.remove(g)},get job(){return job},get tex(){return tex}}})();
