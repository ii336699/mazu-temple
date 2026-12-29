/* ===== 圖樣：全鎮共用一組 256 的小圖，每種牆面一層 =====
   紅＝深淺（128 是原色）、綠＝縫的淺色、藍＝花磚的綠色 */
const PAVG=new Float32Array(90),PN=30, PSCALE=new Float32Array(PN).fill(1);
function patterns(){ const n=256,out=new Uint8Array(n*n*4*PN);let q=11;const r=()=>((q=q*16807%2147483647)/2147483647);
  const cv=document.createElement('canvas');cv.width=cv.height=n;const x=cv.getContext('2d',{willReadFrequently:true});
  const g=(v,m=0,b=0)=>`rgb(${Math.max(0,Math.min(255,v))|0},${m|0},${b|0})`,R=(c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(a,b,w,h);},wrap=(f)=>{for(const a of[0,-n,n])for(const b of[0,-n,n]){x.save();x.translate(a,b);f();x.restore();}},dot=(c,a,b,s,t=s)=>{x.fillStyle=c;wrap(()=>{x.beginPath();x.ellipse(a,b,s,t,0,0,7);x.fill();});};
  const tile=(nx,ny,gap,off,mort,tone,extra)=>{R(g(mort[0],mort[1]),0,0,n,n);const w=n/nx,h=n/ny;for(let j=0;j<ny;j++)for(let i=-1;i<nx+1;i++){const o=j%2?off*w:0,k=tone(((i%nx)+nx)%nx,j);R(g(k),i*w+o+gap/2,j*h+gap/2,w-gap,h-gap);R(g(k+14),i*w+o+gap/2,j*h+gap/2,w-gap,Math.max(1,h*.1));if(extra)extra(i*w+o,j*h,w,h,i,j);}};
  const tones=()=>{const m={};return(lo,hi)=>(i,j)=>m[i+','+j]??(m[i+','+j]=lo+r()*(hi-lo));};
  const L=[];
  L[0]=()=>{R(g(126),0,0,n,n);for(let i=0;i<500;i++)dot(g(118+r()*16),r()*n,r()*n,1+r()*2);};
  L[1]=()=>{for(let i=0;i<8;i++){const y=i*32,v=118+r()*20;R(g(v),0,y,n,32);for(let k=0;k<5;k++)R(g(v-13),0,y+3+r()*24,n,1);R(g(v+9),0,y,n,2);R(g(62),0,y+30,n,2);R(g(74),r()*n,y,2,30);}};
  L[2]=()=>{R(g(74),0,0,n,n);for(let i=0;i<6;i++){const h=n/6;let a=0,o=r()*60;while(a<n){let w=32+r()*30;if(n-a-w<22)w=n-a;const v=104+r()*42;for(const s of[0,-n]){x.fillStyle=g(v);x.beginPath();const X0=a+o+s+2,Y=i*h+2,ww=w-4,H=h-4,c=7;x.moveTo(X0+c,Y);x.arcTo(X0+ww,Y,X0+ww,Y+H,c);x.arcTo(X0+ww,Y+H,X0,Y+H,c);x.arcTo(X0,Y+H,X0,Y,c);x.arcTo(X0,Y,X0+ww,Y,c);x.fill();R(g(v+9),X0+6,Y+2,ww-12,3);}a+=w;}}};
  PSCALE[3]=1;L[3]=()=>tile(4,14,3,.5,[120,205],tones()(100,146));
  PSCALE[4]=1;L[4]=()=>{R(g(120,210),0,0,n,n);for(let j=0;j<4;j++){const y=j*64;for(let i=0;i<4;i++){const v=106+r()*34;R(g(v),i*64+2+(j%2)*32,y+2,60,42);R(g(v),i*64+2+(j%2)*32-n,y+2,60,42);R(g(v+12),i*64+4+(j%2)*32,y+3,56,3);}for(let i=0;i<8;i++)R(g(96+r()*40),i*32+2,y+47,28,14);}};
  PSCALE[5]=1;L[5]=()=>tile(4,16,2,0,[120,170],tones()(108,146));
  PSCALE[6]=1;L[6]=()=>tile(16,16,2,0,[130,190],(i,j)=>{const k=r();return k<.12?178:k<.3?92:112+r()*32;});
  PSCALE[7]=1;L[7]=()=>tile(8,8,2,0,[98,30],tones()(122,136));
  PSCALE[8]=1;L[8]=()=>tile(16,4,2,0,[104,150],tones()(108,144));
  PSCALE[9]=1;L[9]=()=>{R(g(112),0,0,n,n);for(let i=0;i<2600;i++){const v=78+r()*110;dot(g(v,v>165?130:0),r()*n,r()*n,1.4+r()*2.4,1.2+r()*1.6);}};
  PSCALE[10]=1;L[10]=()=>{R(g(130),0,0,n,n);for(let i=0;i<620;i++){const k=r();x.fillStyle=k<.3?g(70):k<.6?g(150,150):g(104,0,k>.9?150:0);x.beginPath();const a=r()*n,b=r()*n;for(let j=0;j<5;j++){const t=j*1.26+r(),s=2+r()*4;x.lineTo(a+s*Math.cos(t),b+s*Math.sin(t));}x.fill();}R(g(90,90),0,0,n,2);R(g(90,90),0,0,2,n);};
  const flower=(a,b,s,inv)=>{for(let i=0;i<8;i++){x.save();x.translate(a,b);x.rotate(i*PI/4);x.fillStyle=i%2?g(128,0,225):g(120,235);x.beginPath();x.ellipse(0,-s*.55,s*.2,s*.42,0,0,7);x.fill();x.restore();}dot(g(180,180),a,b,s*.2);};
  PSCALE[11]=1;L[11]=()=>{R(g(134),0,0,n,n);for(let i=0;i<4;i++)for(let j=0;j<4;j++){const a=i*64,b=j*64;R(g(120,230),a,b,64,64);R(g(130),a+2,b+2,60,60);flower(a+32,b+32,30);for(const [u,v] of [[2,2],[62,2],[2,62],[62,62]]){x.fillStyle=g(128,0,215);x.beginPath();x.moveTo(a+u,b+v);x.lineTo(a+u+(u<9?13:-13),b+v);x.lineTo(a+u,b+v+(v<9?13:-13));x.fill();}}};
  L[12]=()=>{R(g(126),0,0,n,n);for(let i=0;i<60;i++){x.globalAlpha=.12;dot(g(r()<.5?96:150),r()*n,r()*n,8+r()*26,6+r()*30);}x.globalAlpha=1;for(const a of[0,128]){R(g(88),a,0,2,n);R(g(88),0,a,n,2);for(const b of[0,128])for(const [u,v] of[[26,26],[102,26],[26,102],[102,102]])dot(g(70),a+u,b+v,3);}};
  PSCALE[13]=1;L[13]=()=>{for(let i=0;i<n;i++)R(g(116+34*Math.sin(i/n*PI*2*8)),i,0,1,n);R(g(96),0,0,n,2);};
  PSCALE[14]=1;L[14]=()=>{for(let i=0;i<16;i++)for(let j=0;j<16;j++){const h=(i+j)%2,v=112+r()*24;R(g(v),i*16,j*16,16,16);for(let k=0;k<4;k++)h?R(g(v-26),i*16,j*16+k*4+3,16,1):R(g(v-26),i*16+k*4+3,j*16,1,16);R(g(70),i*16,j*16,h?16:1,h?1:16);}};
  L[15]=()=>{R(g(54),0,0,n,n);let y=0;while(y<n-3){const h=Math.min(n-y,8+r()*9);let a=-r()*40;while(a<n){const w=30+r()*56,v=96+r()*56;R(g(v),a,y+1,w-2,h-2);R(g(v+12),a,y+1,w-2,1.5);a+=w;}y+=h;}};
  const cells=(cnt,edge,ton,holes)=>{const pt=Array.from({length:cnt},()=>[r()*n,r()*n,ton()]),im=x.createImageData(n,n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){let a=1e9,b=1e9,v=0;for(const p of pt){let u=Math.abs(p[0]-i),w=Math.abs(p[1]-j);if(u>n/2)u=n-u;if(w>n/2)w=n-w;const e=Math.sqrt(u*u+w*w);if(e<a){b=a;a=e;v=p[2];}else if(e<b)b=e;}const k=(j*n+i)*4,gap=b-a<edge;im.data[k]=gap?72:v-a*.4;im.data[k+1]=0;im.data[k+3]=255;}x.putImageData(im,0,0);if(holes)for(let i=0;i<340;i++)dot(g(82),r()*n,r()*n,.8+r()*1.8);};
  L[16]=()=>cells(74,3.4,()=>118+r()*38,true);
  L[17]=()=>{for(let i=0;i<9;i++){const y=i*n/9,h=n/9,v=122+r()*12;const e=x.createLinearGradient(0,y,0,y+h);e.addColorStop(0,g(v-20));e.addColorStop(.8,g(v+8));e.addColorStop(1,g(v+14));x.fillStyle=e;x.fillRect(0,y,n,h);R(g(50),0,y,n,3);}for(const a of[60,188]){R(g(136),a,0,9,n);R(g(70),a+9,0,2,n);}};
  L[18]=()=>{for(let i=0;i<10;i++){const a=i*25.6,v=116+r()*24;R(g(v),a,0,25.6,n);for(let k=0;k<4;k++)R(g(v-12),a+3+r()*19,0,1,n);R(g(56),a,0,2,n);}};
  L[19]=()=>{tile(6,10,5,.5,[92,0],tones()(108,142));for(let i=0;i<520;i++){x.save();x.translate(r()*n,r()*n);x.rotate(r()*3);R(g(r()<.5?92:158,r()<.3?70:0),0,0,6+r()*8,1);x.restore();}};
  PSCALE[20]=1;L[20]=()=>{R(g(82,20),0,0,n,n);const w=n/8,h=n/8;for(let j=-1;j<9;j++)for(let i=-1;i<9;i++){const a=i*w+(j&1?w/2:0),b=j*h,v=((i+j*3)%5+5)%5===0?92:120+r()*16;x.fillStyle=g(v);x.beginPath();for(let k=0;k<6;k++)x.lineTo(a+Math.sin(k*PI/3)*w*.53,b+Math.cos(k*PI/3)*h*.62);x.fill();}};
  PSCALE[21]=1;L[21]=()=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){const a=i*64,b=j*64;R(g(128),a,b,64,64);R(g(92),a,b,64,2);R(g(92),a,b,2,64);x.fillStyle=g(26);for(const [u,v] of[[20,20],[44,20],[20,44],[44,44]]){x.beginPath();x.arc(a+u,b+v,9.5,0,7);x.fill();}x.beginPath();x.arc(a+32,b+32,5,0,7);x.fill();}};
  PSCALE[22]=1;L[22]=()=>{R(g(126,225),0,0,n,n);for(let i=0;i<4;i++)for(let j=0;j<4;j++){const a=i*64+32,b=j*64+32,dm=(s,c)=>{x.fillStyle=c;x.beginPath();x.moveTo(a,b-s);x.lineTo(a+s,b);x.lineTo(a,b+s);x.lineTo(a-s,b);x.fill();};dm(31,g(128));dm(22,g(128,0,220));dm(13,g(130,230));dm(6,g(128));R(g(92,60),i*64,j*64,64,1);R(g(92,60),i*64,j*64,1,64);}};
  PSCALE[23]=1;L[23]=()=>{for(let i=0;i<12;i++){const a=i*n/12,w=n/12,v=118+r()*18;for(let k=0;k<w;k++)R(g(v-40+62*Math.sin(PI*(k+.5)/w)),a+k,0,1.2,n);const y=r()*n;R(g(72),a+1,y,w-2,3);R(g(72),a+1,(y+n/2)%n,w-2,3);}};
  /* 屋頂：瓦、茅草、魚鱗瓦；地面：草、木棧板 */
  L[24]=()=>{for(let i=0;i<8;i++)for(let k=0;k<32;k++){const t=k/32;for(let j=0;j<10;j++)R(g(t<.5?92+66*Math.sin(t*2*PI):84+18*Math.sin((t-.5)*2*PI)),i*32+k,j*25.6,1.2,25.6);}for(let j=0;j<10;j++)R(g(66),0,j*25.6,n,2.4);};
  L[25]=()=>{R(g(110),0,0,n,n);for(let i=0;i<1500;i++)R(g(80+r()*82),r()*n,r()*n-20,1.6,20+r()*30);for(let j=0;j<4;j++)R(g(74),0,j*64,n,3);};
  L[26]=()=>{for(let j=11;j>=-1;j--)for(let i=-1;i<9;i++){const w=n/8,h=n/10,a=i*w+(j&1?w/2:0),b=j*h,v=104+r()*42;x.fillStyle=g(v);x.beginPath();x.arc(a+w/2,b+h*.55,w*.5,0,7);x.fill();x.strokeStyle=g(64);x.lineWidth=1.6;x.stroke();}};
  L[27]=()=>{R(g(126),0,0,n,n);for(let i=0;i<900;i++){const v=112+r()*30;R(g(v),r()*n,r()*n,1.5,3+r()*4);}};
  L[28]=()=>{for(let i=0;i<10;i++){const a=i*25.6,v=112+r()*30;R(g(v),a,0,25.6,n);R(g(48),a,0,3,n);R(g(60),a,r()*n,25.6,2);}};
  L[29]=()=>{tile(4,4,5,0,[84,40],tones()(112,140));};
  for(let k=0;k<PN;k++){x.globalAlpha=1;L[k]();out.set(x.getImageData(0,0,n,n).data,k*n*n*4);if(PSCALE[k]===1&&!NARROW.has(k))PSCALE[k]=.5;}
  if(GL1){ /* iPhone 用的 WebGL 1 沒有圖樣陣列：30 種排成 8×4 的一大張，每格四邊多留 16 點，縮小時不會沾到隔壁 */
    const W0=2048,H0=1024,big=new Uint8Array(W0*H0*4),s=new Float64Array(3),k=256/224;for(let l=0;l<PN;l++){const cx=(l%8)*256,cy=(l>>3)*256,o=l*n*n*4;s.fill(0);for(let y=0;y<256;y++)for(let x0=0;x0<256;x0++){const fx=((x0+.5-16)*k-.5+512)%256,fy=((y+.5-16)*k-.5+512)%256,ax=fx|0,ay=fy|0,bx=(ax+1)&255,by=(ay+1)&255,u=fx-ax,v=fy-ay,q=((cy+y)*W0+cx+x0)*4;for(let c=0;c<4;c++){const e=(out[o+(ay*256+ax)*4+c]*(1-u)+out[o+(ay*256+bx)*4+c]*u)*(1-v)+(out[o+(by*256+ax)*4+c]*(1-u)+out[o+(by*256+bx)*4+c]*u)*v;big[q+c]=e+.5;if(c<3)s[c]+=e;}}for(let c=0;c<3;c++)PAVG[l*3+c]=s[c]/65536/255;}
    const t=new T.DataTexture(big,W0,H0,T.RGBAFormat,T.UnsignedByteType);t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=T.ClampToEdgeWrapping;t.generateMipmaps=true;t.needsUpdate=true;return t; }
  const t=new T.DataTexture2DArray(out,n,n,PN);t.format=T.RGBAFormat;t.type=T.UnsignedByteType;t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t; }
const NARROW=new Set([3,4,5,6,7,8,9,10,11,13,14,20,21,22,23]);
