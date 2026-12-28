/* ===== 匾額和招牌上的字（12/28 主委「招牌跟匾額系統先做」） =====
   玩家打什麼字就畫什麼字。全鎮共用一張「字表」圖，同一個字只畫一次；每一戶的字合成一個小模型，跟著那一戶的房子走 */
const TXTN=[3,4]; /* 匾額三個字、招牌四個字 */
const TXT0=['平安居','歡迎光臨']; /* 還沒打字的時候 */
const TXTC=[0xfff5db,0xffd45a,0xffffff,0x2b2422,0xc8372b,0x306257,0x2f5f8f,0xff9db0]; /* 字的顏色 */
const SIGNC=[0xb12a22,0x306257,0x2f5f8f,0x5a2a1c,0x3b3f46,0xe0862e,0xf2c65e,0xfff5db,0xe58aa0,0x7a5a9a]; /* 招牌中間的顏色 */
const FRAMEC=[0xf3ad3c,0xfff5db,0x5a2a1c,0xc8372b,0x306257,0x2f5f8f,0x3b3f46,0xc3ccd0,0xe58aa0]; /* 招牌邊框的顏色 */
/* 可以用的字：中文、注音、日文、英文、數字、幾個記號。編碼用四位，罕見字也可以 */
const TXTOK=/[\u3400-\u9fff\uf900-\ufaff\u{20000}-\u{323af}\u3100-\u312f\u3041-\u30ffA-Za-z0-9々・&!?！？♥♡★☆♪]/u;
const cleanT=(s,n)=>[...String(s||'').normalize('NFC')].filter(c=>TXTOK.test(c)).slice(0,n).join('');
/* 大家都看得到，所以不雅的字不能用。src/worker.js 也有同一份，改的時候兩邊一起改 */
const TXTBAD=/幹你|幹您|幹妳|幹林|幹爆|操你|操妳|操他|肏|屌|雞掰|機掰|雞巴|機巴|雞歪|機歪|靠北|靠杯|靠腰|他媽|她媽|你媽|妳媽|王八|混蛋|白[痴癡]|智障|腦殘|低能|賤人|賤貨|婊|妓|淫|做愛|性交|強[姦暴奸]|口交|陰莖|陰道|龜頭|射精|屁眼|支那|fuck|shit|sex|porn|cunt|dick/i;
const badT=s=>TXTBAD.test(s);

const GLYPH=(()=>{ let cv=null,x=null,tex=null,n=10,px=1024,due=0;const ix=new Map(),live=new Set(),mats=[];
  const FONT='"LXGW WenKai TC","BiauKai","DFKai-SB","Kaiti TC","Noto Serif TC","Songti TC",serif';
  function sheet(){ cv=document.createElement('canvas');cv.width=cv.height=px;x=cv.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,px,px);if(tex)tex.dispose();tex=new T.CanvasTexture(cv);tex.anisotropy=4;for(const m of mats){m.alphaMap=tex;m.needsUpdate=true;} }
  function put(ch,i){ const s=px/n,u=(i%n+.5)*s,v=((i/n|0)+.5)*s;x.fillStyle='#000';x.fillRect(u-s/2,v-s/2,s,s);x.save();x.beginPath();x.rect(u-s/2+1,v-s/2+1,s-2,s-2);x.clip();x.fillStyle=x.strokeStyle='#fff';x.lineWidth=s*.022;x.lineJoin='round';x.font=`700 ${Math.round(s*.86)}px ${FONT}`;x.textAlign='center';x.textBaseline='alphabetic';
    /* 量出這個字真正的範圍再放到正中間：每支手機的字型高低都不一樣 */
    const m=x.measureText(ch),a=m.actualBoundingBoxAscent,b=m.actualBoundingBoxDescent,l=m.actualBoundingBoxLeft,r=m.actualBoundingBoxRight,ok=a+b>0&&l+r>0,cjk=ch.codePointAt(0)>0x2e80,X=ok?u+(l-r)/2:u,Y=ok&&!cjk?v+(a-b)/2:v+s*.86*.38;x.fillText(ch,X,Y);x.strokeText(ch,X,Y);x.restore(); }
  function uv(g){ const L=g.userData.ch,a=g.attributes.uv.array;L.forEach((c,k)=>{const i=ix.get(c),u=(i%n)/n,v=1-(i/n|0)/n,e=1.5/px,q=[u+e,v-1/n+e,u+1/n-e,v-1/n+e,u+1/n-e,v-e,u+e,v-e];a.set(q,k*8);});g.attributes.uv.needsUpdate=true; }
  /* 字型是網路字型，要用到的字先下載好再畫；太慢就先用手機內建的，下載到了再重畫 */
  function draw(L){ const go=()=>{for(const c of L)put(c,ix.get(c));tex.needsUpdate=true;api.on();};let done=0;const f=document.fonts&&document.fonts.load?document.fonts.load('700 96px "LXGW WenKai TC"',L.join('')).catch(()=>{}):Promise.resolve();f.then(()=>{done=1;go();});setTimeout(()=>{if(!done)go();},1500); }
  const wait=new Set();
  function want(chars){ let big=false;for(const c of chars)if(!ix.has(c)){ix.set(c,ix.size);wait.add(c);}if(!wait.size&&cv)return;
    while(ix.size>n*n){big=true;if(px<2048){px=2048;n=20;}else n*=2;}if(!cv||big){sheet();for(const c of ix.keys())wait.add(c);for(const g of live)uv(g);}
    if(!due)due=setTimeout(()=>{due=0;const L=[...wait];wait.clear();if(L.length)draw(L);},30); }
  const api={on(){},want,uv,live,mat(env){const m=new T.MeshLambertMaterial({color:0xffffff,vertexColors:true,transparent:true,depthWrite:false,alphaTest:.04,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});m.userData.noSnow=1;if(tex)m.alphaMap=tex;mats.push(m);
    /* 晚上字也看得到 */
    m.onBeforeCompile=h=>{h.uniforms.hmLamp=env.lamp;h.fragmentShader='uniform float hmLamp;\n'+h.fragmentShader.replace('#include <envmap_fragment>','outgoingLight+=diffuseColor.rgb*.75*hmLamp;\n#include <envmap_fragment>');};m.customProgramCacheKey=()=>'mzh-text';return m;}};return api; })();
let TXT=[];
/* 在目前的位置寫一排字：size 字的大小、gap 兩個字中心的距離、down 直的寫 */
function write(s,c,size,gap,down){ const L=[...s],e=cur.elements,k=lin(c);L.forEach((ch,i)=>{const o=(i-(L.length-1)/2)*gap,X=down?0:o,Y=down?-o:0,h=size/2;TXT.push({ch,k,n:[e[8],e[9],e[10]],p:[[X-h,Y-h],[X+h,Y-h],[X+h,Y+h],[X-h,Y+h]].map(([a,b])=>[e[0]*a+e[4]*b+e[12],e[1]*a+e[5]*b+e[13],e[2]*a+e[6]*b+e[14]])});}); }
/* 把模型 ms 的字換成 L（沒有字就拿掉） */
function setText(ms,L,mat){ let t=ms.userData.txt;if(t){GLYPH.live.delete(t.geometry);t.geometry.dispose();if(!L||!L.length){ms.remove(t);ms.userData.txt=null;return;}}if(!L||!L.length)return;
  const n=L.length,g=new T.BufferGeometry(),P1=new Float32Array(n*12),N1=new Float32Array(n*12),C1=new Float32Array(n*12),X1=new Uint16Array(n*6);L.forEach((q,i)=>{for(let j=0;j<4;j++){P1.set(q.p[j],i*12+j*3);N1.set(q.n,i*12+j*3);C1.set([q.k.r,q.k.g,q.k.b],i*12+j*3);}X1.set([0,1,2,0,2,3].map(v=>v+i*4),i*6);});
  g.setAttribute('position',new T.BufferAttribute(P1,3));g.setAttribute('normal',new T.BufferAttribute(N1,3));g.setAttribute('color',new T.BufferAttribute(C1,3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*8),2));g.setIndex(new T.BufferAttribute(X1,1));g.userData.ch=L.map(q=>q.ch);GLYPH.want(g.userData.ch);GLYPH.uv(g);GLYPH.live.add(g);g.computeBoundingSphere();
  if(t)t.geometry=g;else{t=tagM(new T.Mesh(g,mat));t.name='住宅・字';t.matrixAutoUpdate=false;ms.add(t);t.updateMatrixWorld(true);ms.userData.txt=t;} }
