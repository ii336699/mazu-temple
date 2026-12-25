(()=>{const X=Lake.ctx,T=window.THREE,Z=X.zone,g=.25,x0=-80,z0=-86,W=788,D=700,N=W*D,t0=performance.now();
const H=new Float32Array(N).fill(NaN),raw=new Uint8Array(N),blk=new Uint8Array(N);
for(let j=0;j<D;j++)for(let i=0;i<W;i++){const x=x0+(i+.5)*g,z=z0+(j+.5)*g;if((window.LakeNav?LakeNav.raw(X,x,z):X.walk(x,z))){raw[j*W+i]=1;H[j*W+i]=Z.ground(x,z)}}
const t1=performance.now();
const rock=['松壑・分泉','洞府・崖石','竹徑・苔石','慈雲・依崖','飛霧崖石','梅塢・崖石與虯枝','蘭澗・崖石','幽徑・崖石','松汀・淺水','苔原礫岩'],tree=['盤根與分岔松枝','茶亭・藻井與花格'];
const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),M=new T.Matrix4(),I=new T.Matrix4(),used={};
const near=new Uint8Array(N);for(let j=0;j<D;j++)for(let i=0;i<W;i++)if(raw[j*W+i])for(let q=-2;q<3;q++)for(let p=-2;p<3;p++){const u=i+p,v=j+q;if(u>=0&&v>=0&&u<W&&v<D)near[v*W+u]=1}
X.scene.updateMatrixWorld(true);
X.scene.traverse(m=>{if(!m.isMesh)return;const isR=rock.includes(m.name),isT=tree.includes(m.name);if(!isR&&!isT)return;used[m.name]=(used[m.name]||0)+1;const pos=m.geometry.attributes.position,ix=m.geometry.index,n=(ix?ix.count:pos.count),K=m.isInstancedMesh?m.count:1,lo=isR?.42:.30,hi=isR?1.5:1.25,tag=isR?2:4;
 for(let k=0;k<K;k++){M.copy(m.matrixWorld);if(m.isInstancedMesh){m.getMatrixAt(k,I);M.multiply(I)}
  for(let t=0;t<n;t+=3){const f=q=>ix?ix.getX(t+q):t+q;a.fromBufferAttribute(pos,f(0)).applyMatrix4(M);b.fromBufferAttribute(pos,f(1)).applyMatrix4(M);c.fromBufferAttribute(pos,f(2)).applyMatrix4(M);
   const L=Math.max(a.distanceTo(b),b.distanceTo(c),a.distanceTo(c)),s=Math.min(260,Math.max(1,Math.ceil(L/.11)));
   for(let u=0;u<=s;u++)for(let v=0;v<=s-u;v++){const p=u/s,q=v/s,r=1-p-q,x=a.x*r+b.x*p+c.x*q,z=a.z*r+b.z*p+c.z*q,i=Math.floor((x-x0)/g),j=Math.floor((z-z0)/g);if(i<0||j<0||i>=W||j>=D)continue;const w=j*W+i;if(!raw[w])continue;const e=a.y*r+b.y*p+c.y*q-H[w];if(e>lo&&e<hi)blk[w]|=tag}}}});
const t2=performance.now();
/* 石頭外面再留一格，鏡頭才不會貼進石頭裡 */const out=new Uint8Array(N);for(let j=1;j<D-1;j++)for(let i=1;i<W-1;i++){const w=j*W+i;if(blk[w]||blk[w-1]||blk[w+1]||blk[w-W]||blk[w+W])out[w]=1}
const disc=(x,z,r)=>{for(let j=Math.floor((z-r-z0)/g);j<=(z+r-z0)/g;j++)for(let i=Math.floor((x-r-x0)/g);i<=(x+r-x0)/g;i++){if(i<0||j<0||i>=W||j>=D)continue;if(Math.hypot(x0+(i+.5)*g-x,z0+(j+.5)*g-z)<r)out[j*W+i]=1}};
/* 湖西窄路上的一棵樹不擋，擋了就繞不過去 */for(const v of Z.stand)if(Math.hypot(v[0]+44,v[2]+40.4)>2.4)disc(v[0],v[2],.24+.035*v[3]);
/* 茶桌、洞府石桌、石碑 */const extra=[[59,-66,.80],[101.6,17.2,1.10],[54.8,-1.2,.42],[55.1,-1.2,.42],[55.4,-1.2,.42]];for(const [x,z,r] of extra)disc(x,z,r);
const ok=new Uint8Array(N),st=[];const seed=(x,z)=>{const p=[x,z];const i=Math.floor((p[0]-x0)/g),j=Math.floor((p[1]-z0)/g);for(let q=-6;q<7;q++)for(let p=-6;p<7;p++){const w=(j+q)*W+i+p;if(raw[w]&&!out[w]&&!ok[w]){ok[w]=1;st.push(w)}}};seed(-17,81);seed(-8.85,-20.05);seed(-12,-21);seed(103,17);
while(st.length){const w=st.pop();for(const d of [1,-1,W,-W]){const v=w+d;if(v<0||v>=N||ok[v]||!raw[v]||out[v]||Math.abs(H[v]-H[w])>.5)continue;ok[v]=1;st.push(v)}}
let nr=0,no=0;for(let i=0;i<N;i++){nr+=raw[i];no+=ok[i]}
/* 0/1 交替的長度，36 進位 */let s='',cur=0,run=0;const runs=[];for(let i=0;i<N;i++){if(ok[i]===cur)run++;else{runs.push(run);cur=ok[i];run=1}}runs.push(run);
const cv=document.createElement('canvas');cv.width=W;cv.height=D;const q=cv.getContext('2d'),im=q.createImageData(W,D);for(let i=0;i<N;i++){const c=ok[i]?[230,220,190]:blk[i]&2&&raw[i]?[120,120,130]:blk[i]&4&&raw[i]?[40,110,60]:out[i]&&raw[i]?[200,90,60]:raw[i]?[240,60,200]:[60,100,120];im.data.set([...c,255],i*4)}q.putImageData(im,0,0);
return {ms:[t1-t0,t2-t1,performance.now()-t2].map(v=>v|0),used,raw:nr/16,ok:no/16,sig:[...Array(60)].reduce((a,_,i)=>a+Math.round(Z.ground(-60+i*2.1,-60+(i*37)%130)*100),Z.stand.length),runs:runs.length,rle:runs.map(v=>v.toString(36)).join(' '),png:cv.toDataURL()}})()
