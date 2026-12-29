/* ===== 建模工具：直接把形狀寫進一塊大陣列，一戶合成一個模型 ===== */
const PI=Math.PI, A='A', Bc='B', C='C', Dc='D';
const cream=0xffebbf, milk=0xfff5db, wood=0x904729, dark=0x4a2f2c, iron=0x3b4045, silver=0xc3ccd0, gold=0xf3ad3c, red=0xc8372b, gl=0x7fb0bd, stoneC=0xb8ad9b, brickC=0xb5533a, jade=0x3f8f78, leafG=0x559741, bamboo=0xc9ae62;
const FH=2.7, GH=2.85, SIZES=[[4,4],[4,4],[4,4]]; /* 小、中、大外面占地一樣（12/28 主委「改成一樣大」）：每一戶的院子才會一樣，差別在屋裡和樓層 */
const lin=(()=>{const m=new Map();return h=>{let c=m.get(h);if(!c){c=new T.Color(h).convertSRGBToLinear();m.set(h,c);}return c;};})();
let W=0,Q=0,I=0,P=new Float32Array(3e5),N=new Float32Array(3e5),K=new Float32Array(3e5),U=new Float32Array(3e5),X=new Uint32Array(3e5);
let ctx={A:0xffffff,B:0xffffff,C:0xffffff,D:wood,wl:0}, cur=new T.Matrix4(), swap=false;
const need=(v,i)=>{const g=(a,n)=>{if(n<=a.length)return a;const b=new a.constructor(Math.max(n,a.length*2));b.set(a);return b;};P=g(P,(W+v)*3);N=g(N,(W+v)*3);K=g(K,(W+v)*3);U=g(U,(W+v)*3);X=g(X,I+i);};
const prim=new Map(),pr=(k,f)=>{let g=prim.get(k);if(!g){const o=f();g={p:o.attributes.position.array,n:o.attributes.normal.array,i:o.index.array};prim.set(k,g);}return g;};
const eu=new T.Euler(0,0,0,'ZYX'),mt4=new T.Matrix4(),mv=new T.Matrix4();
/* 玻璃：40＝窗玻璃（看得到一點屋內），41＝其他玻璃（只反光） */
/* 43＝燈：晚上自己發亮。燈罩的顏色直接認得；其他顏色的燈用 glow() 包起來 */
let GLOW=0;const glow=f=>{GLOW=43;f();GLOW=0;};
const GLASS=new Map([[0xffe9a0,43],[0xffe27a,43],[0x7fb0bd,40],[0x8fc4d1,40],[0xaed6de,41],[0xa8d6de,41],[0x9fcdd6,41],[0x9fd3dc,41],[0xdbe9ec,41]]);
/* pat：0 素面；其他＝圖樣編號；-1＝跟著這層樓的牆面走 */
function emit(g,sx,sy,sz,x,y,z,a,b,d,c,pat,shade){
  const nv=g.p.length/3;need(nv,g.i.length);
  eu.set(a,b,d,'ZYX');mt4.makeRotationFromEuler(eu);mt4.setPosition(x,y,z);mv.multiplyMatrices(cur,mt4);const e=mv.elements,l=Math.hypot(e[0],e[1],e[2])||1;
  const k=lin(typeof c==='string'?ctx[c]:c),pt=pat<0?ctx.wl:pat||GLOW||GLASS.get(c)||0;
  for(let i=0;i<nv;i++){const j=i*3,o=(W+i)*3,px=g.p[j]*sx,py=g.p[j+1]*sy,pz=g.p[j+2]*sz;let nx=g.n[j]/sx,ny=g.n[j+1]/sy,nz=g.n[j+2]/sz;const q=Math.hypot(nx,ny,nz)*l||1;nx/=q;ny/=q;nz/=q;
    const wx=P[o]=e[0]*px+e[4]*py+e[8]*pz+e[12],wy=P[o+1]=e[1]*px+e[5]*py+e[9]*pz+e[13],wz=P[o+2]=e[2]*px+e[6]*py+e[10]*pz+e[14];
    const mx=N[o]=e[0]*nx+e[4]*ny+e[8]*nz,my_=N[o+1]=e[1]*nx+e[5]*ny+e[9]*nz,mz=N[o+2]=e[2]*nx+e[6]*ny+e[10]*nz;
    const s=shade?shade(py,sy):1;K[o]=k.r*s;K[o+1]=k.g*s;K[o+2]=k.b*s;
    const ax=Math.abs(mx),ay=Math.abs(my_),az=Math.abs(mz);let u=ax>az&&ax>ay*.9?2:0,v=ay*.9>ax&&ay>az?2:1;if(swap&&ay>.3){u=v;v=0;}U[o]=u*3+v;U[o+2]=pt;}
  for(let i=0;i<g.i.length;i++)X[I+i]=W+g.i[i];W+=nv;I+=g.i.length;
}
const BOX=()=>pr('b',()=>new T.BoxGeometry(1,1,1));
/* 圓角方塊：大件才用 */
const B=(c,x,y,z,w,h,l,f=0,a=0,b=0,d=0,pat=0)=>f?emit(pr(`r${w.toFixed(2)},${h.toFixed(2)},${l.toFixed(2)},${f}`,()=>new T.RoundedBoxGeometry(w,h,l,1,f,true)),1,1,1,x,y,z,a,b,d,c,pat):emit(BOX(),w,h,l,x,y,z,a,b,d,c,pat);
const S=(c,x,y,z,w,h,l,a=0,q=8)=>emit(pr('s'+q,()=>new T.SphereGeometry(1,q,q<8?4:6)),w,h,l,x,y,z,0,0,a,c,0);
const blob=(c,x,y,z,w,h,l,t=1)=>emit(pr('s7',()=>new T.SphereGeometry(1,7,4)),w,h,l,x,y,z,0,x*3,0,c,0,(Y,s)=>t*(.74+.38*Y/s));
/* 圓柱：t 上半徑、u 下半徑 */
const D=(c,x,y,z,t,u,h,a=0,b=0,n=10,pat=0)=>{const r=Math.max(t,u),e=(t/r).toFixed(2),f=(u/r).toFixed(2);emit(pr(`c${e},${f},${n}`,()=>new T.CylinderGeometry(+e,+f,1,n)),r,h,r,x,y,z,a,0,b,c,pat);};
const hemi=(c,x,y,z,r,h,pat=0)=>emit(pr('h',()=>new T.SphereGeometry(1,16,6,0,PI*2,0,PI/2)),r,h,r,x,y,z,0,0,0,c,pat);
const ring=(c,x,y,z,r,t,a=0,b=0,arc=PI*2)=>emit(pr(`t${(t/r).toFixed(2)},${arc.toFixed(2)}`,()=>new T.TorusGeometry(1,t/r,4,t/r>.2?14:11,arc)),r,r,r,x,y,z,a,b,0,c,0);
const _a=new T.Vector3(),_b=new T.Vector3(),_up=new T.Vector3(0,1,0),_qq=new T.Quaternion();
function bar(c,x,y,z,X1,Y1,Z1,t,u=t,n=5){_a.set(X1-x,Y1-y,Z1-z);const L=_a.length();_qq.setFromUnitVectors(_up,_a.divideScalar(L));const e=new T.Euler().setFromQuaternion(_qq,'ZYX');const r=Math.max(t,u);emit(pr(`c${(u/r).toFixed(2)},${(t/r).toFixed(2)},${n}`,()=>new T.CylinderGeometry(+(u/r).toFixed(2),+(t/r).toFixed(2),1,n)),r,L,r,(x+X1)/2,(y+Y1)/2,(z+Z1)/2,e.x,e.y,e.z,c,0);}
/* 任意三角面 */
function tri(c,pts,pat=0){const p=new Float32Array(pts.flat()),n=new Float32Array(p.length);for(let i=0;i<p.length;i+=9){_a.set(p[i+3]-p[i],p[i+4]-p[i+1],p[i+5]-p[i+2]);_b.set(p[i+6]-p[i],p[i+7]-p[i+1],p[i+8]-p[i+2]);_a.cross(_b).normalize();for(let j=0;j<9;j+=3){n[i+j]=_a.x;n[i+j+1]=_a.y;n[i+j+2]=_a.z;}}emit({p,n,i:[...Array(p.length/3).keys()]},1,1,1,0,0,0,0,0,0,c,pat);}
const quad=(c,a,b,e,f,pat)=>tri(c,[a,b,e,a,e,f],pat);
/* 平面圖形拉出厚度；pts＝[x,y] 逆時針，凸的 */
function ext(c,pts,z0,z1,pat=0,ax='z'){const f=(p,z)=>ax==='z'?[p[0],p[1],z]:[z,p[1],-p[0]],t=[];for(let i=1;i<pts.length-1;i++){t.push(f(pts[0],z1),f(pts[i],z1),f(pts[i+1],z1),f(pts[0],z0),f(pts[i+1],z0),f(pts[i],z0));}pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length];t.push(f(p,z0),f(q,z0),f(q,z1),f(p,z0),f(q,z1),f(p,z1));});tri(c,t,pat);}
const arcP=(r,a0,a1,n,cx=0,cy=0,sy=1)=>Array.from({length:n+1},(_,i)=>{const a=a0+(a1-a0)*i/n;return[cx+r*Math.cos(a),cy+r*sy*Math.sin(a)];});
function at(x,y,z,r,fn,s=1,sy=s,sz=s){const o=cur;cur=o.clone().multiply(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromAxisAngle(_up,r),new T.Vector3(s,sy,sz)));fn();cur=o;}
const each=(n,f)=>{for(let i=0;i<n;i++)f(i,i-(n-1)/2);};
let sd=7;const rnd=()=>((sd=sd*16807%2147483647)/2147483647);
/* ---- 植物：葉子是一片一片的，不是球 ----
   葉片朝 +z、葉尖朝下，沿中脈微微折起，所以每片都有明暗 */
const flat=(f)=>{const p=new Float32Array(f.flat()),n=new Float32Array(p.length);for(let i=0;i<p.length;i+=9){const a=new T.Vector3(p[i+3]-p[i],p[i+4]-p[i+1],p[i+5]-p[i+2]),b=new T.Vector3(p[i+6]-p[i],p[i+7]-p[i+1],p[i+8]-p[i+2]).cross(a).normalize().multiplyScalar(-1);if(b.z<0)b.negate();for(let q=0;q<9;q+=3){n[i+q]=b.x;n[i+q+1]=b.y;n[i+q+2]=b.z;}}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(n,3));g.setIndex([...Array(p.length/3).keys()]);return g;};
const LEAFG={
 ivy:()=>flat([[0,0,0],[-.52,-.2,-.1],[-.27,-.5,-.02],[0,0,0],[-.27,-.5,-.02],[0,-1,-.06],[0,0,0],[0,-1,-.06],[.27,-.5,-.02],[0,0,0],[.27,-.5,-.02],[.52,-.2,-.1]].map(q=>[q[0],q[1],q[2]+(q[0]===0?.07:0)])),
 leaf:()=>flat([[0,0,.0],[-.34,-.46,-.08],[0,-1,-.02],[0,0,.0],[0,-1,-.02],[.34,-.46,-.08]]),
 bract:()=>flat([[0,0,0],[-.44,-.34,.1],[-.36,-.78,.13],[0,0,0],[-.36,-.78,.13],[0,-1.02,.05],[0,0,0],[0,-1.02,.05],[.36,-.78,.13],[0,0,0],[.36,-.78,.13],[.44,-.34,.1]]),
 petal:()=>flat([[0,0,0],[-.42,-.55,.12],[0,-1,.02],[0,0,0],[0,-1,.02],[.42,-.55,.12]])};
const leaf1=(k,c,x,y,z,s,a=0,b=0,d=0,sh=1)=>emit(pr('L'+k,LEAFG[k]),s,s,s,x,y,z,a,b,d,c,0,sh===1?null:()=>sh);
const GREEN=[0x4f8f45,0x6ba84a,0x3f7d48,0x86b24d,0x5c9a48];
/* 一叢葉子：裡面一顆小暗球擋住縫，外面包一圈葉片 */
function puff(c,x,y,z,w,h,l,t=1){ emit(pr('s5',()=>new T.SphereGeometry(1,5,3)),w*.66,h*.68,l*.66,x,y,z,0,x*3,0,c,0,()=>.55*t);const n=Math.round(Math.min(26,Math.max(12,34*Math.sqrt(w*l)+30*h*.6))),s=Math.min(.24,.5*Math.cbrt(w*h*l)+.035);
  for(let i=0;i<n;i++){const v=1-(i+.5)/n*1.72,q=Math.sqrt(1-v*v),a=i*2.39996+x*5+z*3,nx=Math.cos(a)*q,nz=Math.sin(a)*q;leaf1('leaf',c,x+nx*w*.72,y+v*h*.78+s*.35,z+nz*l*.72,s*(.85+.35*rnd()),-Math.asin(v)*.75-.42,Math.atan2(nx,nz),(rnd()-.5)*.9,t*(.76+.22*v+.2*rnd()));} }
/* 一朵小花：五片花瓣朝外開 */
function bloom5(c,x,y,z,s,b=0,a=-.3,core=0xffe46f,n=5){at(x,y,z,b,()=>{for(let i=0;i<n;i++){const d=i*PI*2/n;leaf1('petal',c,Math.sin(d)*s*.1,-Math.cos(d)*s*.1,0,s,a,0,d,.9+.12*(i%2));}if(core)leaf1('leaf',core,0,s*.24,s*.16,s*.5);});}
/* 一條藤：pts 是莖走過的點，葉子左右輪流長。o.lay＝平躺在棚架上 */
function vine(pts,o={}){ const {g=.1,s=.15,r=.013,cols=GREEN,kind='ivy',stem=0x6b4a2c,lay=0,sp=.055,fl=null}=o;let acc=0,n=0;
  for(let i=1;i<pts.length;i++){const p=pts[i-1],q=pts[i],L=Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]);if(L<.001)continue;bar(stem,...p,...q,r*(1-.45*i/pts.length),r*(1-.45*(i-1)/pts.length),4);
    while(acc<L){const t=acc/L,e=n%2?1:-1,x=p[0]+(q[0]-p[0])*t,y=p[1]+(q[1]-p[1])*t,z=p[2]+(q[2]-p[2])*t,dx=(q[0]-p[0])/L,dy=(q[1]-p[1])/L,k=s*(.72+.5*rnd())*(1-.3*i/pts.length);
      if(lay)leaf1(kind,cols[rnd()*cols.length|0],x+e*sp*.6,y+.03+.03*rnd(),z+(rnd()-.5)*sp*2,k,-PI/2+.25+.35*rnd(),rnd()*6.28,0,.9+.25*rnd());
      else leaf1(kind,cols[rnd()*cols.length|0],x-dy*e*sp,y+dx*e*sp+k*.3,z+.02+.03*rnd(),k,-.18-.42*rnd(),(rnd()-.5)*.9,e*(.35+.55*rnd()),.84+.3*rnd());
      if(fl&&n%fl[1]===fl[1]-1)bloom5(fl[0],x-dy*e*sp*1.4,y+dx*e*sp*1.4,z+.08+.04*rnd(),fl[2]||.07,(rnd()-.5)*.8);n++;acc+=g*(.8+.4*rnd());}
    acc-=L;} }
/* 往上爬、左右搖擺的莖 */
const climb=(x,y0,y1,z,amp,ph,drift=0)=>{const n=Math.max(3,Math.round((y1-y0)/.2)),o=[];for(let i=0;i<=n;i++){const t=i/n;o.push([x+drift*t*t+amp*Math.sin(t*5.2+ph)*(.35+.65*t),y0+(y1-y0)*t,z+.012*Math.sin(i*2+ph)]);}return o;};
/* 往下垂的枝條 */
const droop=(x,y,z,L,out=.1,sway=0)=>Array.from({length:5},(_,i)=>{const t=i/4;return[x+sway*t*t,y+.05*Math.sin(t*3.1)-L*t*t*.9-L*.1*t,z+out*Math.sin(t*1.9)];});
/* 九重葛的花串：三片紙一樣的苞片一組 */
const bract=(c,x,y,z,s,yaw=(rnd()-.5)*1.5,til=-.45)=>{const r0=rnd()*2;at(x,y,z,yaw,()=>{for(let i=0;i<3;i++)leaf1('bract',c,0,0,0,s,til,0,r0+i*2.094,.86+.12*i);leaf1('leaf',0xfff4cf,0,s*.16,s*.34,s*.3);});};
/* ---- 貓：頭、耳朵、眼睛、嘴、鬍鬚都分開做 ---- */
const ball=(c,x,y,z,a,b,e,r=0)=>emit(pr('s14',()=>new T.SphereGeometry(1,14,9)),a,b,e,x,y,z,0,0,r,c,0);
function catHead(x,y,z,yaw,c,mark,s=1){at(x,y,z,yaw,()=>{ball(c,0,0,0,.135,.112,.112);for(const k of[-1,1])ball(c,k*.062,-.034,.04,.07,.06,.07);
  for(const k of[-1,1]){const p=[[k*.125,.045],[k*.035,.1],[k*.112,.215]],f=(q,z0)=>[q[0],q[1],z0];tri(c,[f(p[0],.035),f(p[1],.035),f(p[2],.0),f(p[1],-.05),f(p[0],-.05),f(p[2],0),f(p[0],-.05),f(p[0],.035),f(p[2],0),f(p[1],.035),f(p[1],-.05),f(p[2],0)]);tri(0xf2a9a0,[[k*.108,.07,.041],[k*.057,.1,.041],[k*.104,.172,.02]]);}
  for(const k of[-1,1])ball(milk,k*.026,-.045,.1,.036,.029,.03);ball(0xe88f8a,0,-.018,.128,.013,.009,.009);
  for(const k of[-1,1]){ball(0xf4d35a,k*.053,.018,.099,.028,.03,.014);ball(0x1d1a1c,k*.053,.018,.111,.012,.025,.006);ball(0xffffff,k*.053+.008,.031,.115,.006,.006,.004);for(const q of[-1,0,1])bar(0xfff8ea,k*.05,-.04+q*.008,.115,k*.17,-.035+q*.03,.09,.0026,.0018,3);}
  if(mark)for(const k of[-1,0,1])B(mark,k*.03,.085-.006*Math.abs(k),.066,.012,.055,.02,0,-.75);},s);}
/* 紫藤花穗：上寬下尖 */
const raceme=(x,y,z,L,c=0xb48ad6)=>{bar(0x6f9a4a,x,y,z,x,y-L,z,.008,.004,4);for(let i=0;i<24;i++){const t=i/23,a=i*2.4,q=.1*(1-t*.85);leaf1('petal',i%4===3?0xe2cdf2:c,x+q*Math.cos(a),y-L*t,z+q*Math.sin(a),.135*(1-.5*t),-.7,Math.atan2(Math.cos(a),Math.sin(a)),0,.88+.24*(1-t));}};
/* 一整面短葉子，給綠籬用 */
function leafy(W1,H1,T1,n,cols,s=.16){B(0x3a7441,0,H1/2-.03,0,W1,H1-.08,T1*.72);for(let i=0;i<n;i++){const u=((i*.61803)%1-.5)*W1,v=((i*.38197*1.7+.13)%1),f=i%5;if(f===4)leaf1('leaf',cols[i%cols.length],u,H1-.04,(rnd()-.5)*T1*.7,s*(.8+.4*rnd()),-PI/2+.45,rnd()*6.28,0,1.05+.15*rnd());else{const k=f<2?1:-1;at(u,.12+v*(H1-.1),k*T1*.36,k>0?0:PI,()=>leaf1('leaf',cols[i%cols.length],0,.05,0,s*(.8+.4*rnd()),-.35-.3*rnd(),(rnd()-.5)*.8,(rnd()-.5)*1.1,.74+.3*v+.12*rnd()));}}}
/* 自然的灌木籬：幾團高低胖瘦不一的葉叢，葉子順著葉叢表面亂長，偶爾冒出一枝；bloom 是每一段平均開幾朵花 */
function hedge(cols,H1,bloom=0,fc=0){const E1=[];for(let k=0;k<3;k++)E1.push([(k-1)*.36+(rnd()-.5)*.14,.27+.07*rnd(),H1*(.40+.16*rnd()),.17+.06*rnd(),(rnd()-.5)*.08]);
  for(const [x,rx,ry,rz,z] of E1)blob(0x376f3e,x,-ry*.12,z,rx*.93,ry*1.02,rz*.92);
  const on=(e,a,v)=>{const [x,rx,ry,rz,z]=e,c=Math.sqrt(1-v*v);return[x+rx*c*Math.sin(a),ry*.9+ry*v,z+rz*c*Math.cos(a),Math.atan2(Math.sin(a)/rx,Math.cos(a)/rz),v];};
  for(let i=0;i<96;i++){const e=E1[rnd()*3|0],q=on(e,rnd()*6.28,-.75+1.72*rnd()),c=cols[rnd()*cols.length|0];if(q[1]<.03)continue;at(q[0],q[1],q[2],q[3],()=>leaf1('leaf',c,(rnd()-.5)*.04,0,.01,.12+.1*rnd(),-.25-1.05*Math.max(0,q[4])-.35*rnd(),(rnd()-.5)*1.1,(rnd()-.5)*2.4,.72+.34*Math.min(1,q[1]/H1)+.14*rnd()));}
  if(rnd()<.45){const e=E1[rnd()*3|0],x=e[0]+(rnd()-.5)*.2,y=e[2]*1.75;for(let i=0;i<4;i++)leaf1('leaf',cols[i%cols.length],x,y+i*.045,e[4],.13,-.5,i*2.2,.3*(i%2?1:-1),1.08);}
  for(let n=Math.floor(bloom+rnd());n-->0;){const q=on(E1[rnd()*3|0],(rnd()<.6?0:PI)+(rnd()-.5)*1.5,.05+.7*rnd());at(q[0],q[1],q[2],q[3],()=>{bloom5(fc,0,0,.05,.1+.035*rnd(),0,-.35-.5*q[4],0);B(0xffd45a,0,.01,.1,.018,.018,.09);});}}
function flowers(x,y,z,w,c,box=Bc){if(box!=null)B(box,x,y,z,w,.24,.38);const n=Math.round(w/.2);each(n,(i,u)=>{const X=x+u*w/n;for(let j=0;j<5;j++)leaf1('leaf',GREEN[(i+j)%5],X+(rnd()-.5)*.14,y+.2+.12*rnd(),z+(j-2)*.075,.17+.05*rnd(),-.5-.9*rnd()+(j<2?1.6:0),(rnd()-.5)*2.2,(rnd()-.5)*1.2,.82+.3*rnd());bloom5(c||[0xff9670,0xffe46f,0xff8a9a][i%3],X+(rnd()-.5)*.06,y+.31+.06*rnd(),z+.12+.05*rnd(),.095,(rnd()-.5)*.9,-.45,c===0xffe46f||(!c&&i%3===1)?0xf08a3a:0xffe46f);if(i%2)bloom5(c||[0xffe46f,0xff8a9a][i>>1&1],X,y+.36,z-.06,.085,(rnd()-.5)*2,-.9);});}
function begin(){W=I=0;TXT=[];cur.identity();sd=7;swap=false;}
/* 壓小：方向 4 位元組、顏色 4 位元組（開根號存，暗色才不會一階一階），一戶的記憶體不到原本一半 */
function finishN(){const g=new T.BufferGeometry(),n=new Int8Array(W*4),c=new Uint8Array(W*4),q=v=>Math.max(0,Math.min(255,Math.round(Math.sqrt(Math.max(0,v))*204)));for(let i=0;i<W;i++){const a=i*3,b=i*4;n[b]=Math.round(N[a]*127);n[b+1]=Math.round(N[a+1]*127);n[b+2]=Math.round(N[a+2]*127);n[b+3]=U[a];c[b]=q(K[a]);c[b+1]=q(K[a+1]);c[b+2]=q(K[a+2]);c[b+3]=Math.max(0,U[a+2]);}
  const ni=new T.InterleavedBuffer(n,4),ci=new T.InterleavedBuffer(c,4);g.setAttribute('position',new T.BufferAttribute(P.slice(0,W*3),3));g.setAttribute('normal',new T.InterleavedBufferAttribute(ni,3,0,true));g.setAttribute('aF',new T.InterleavedBufferAttribute(ni,1,3,true));g.setAttribute('aC',new T.InterleavedBufferAttribute(ci,3,0,true));g.setAttribute('aL',new T.InterleavedBufferAttribute(ci,1,3,true));
  g.setIndex(new T.BufferAttribute(W<65536?Uint16Array.from(X.subarray(0,I)):X.slice(0,I),1));return g;}
function finish(){const g=new T.BufferGeometry();for(const [k,a] of [['position',P],['normal',N],['aC',K],['aT',U]])g.setAttribute(k,new T.BufferAttribute(a.slice(0,W*3),3));g.setIndex(new T.BufferAttribute(W<65536?Uint16Array.from(X.subarray(0,I)):X.slice(0,I),1));return g;}
