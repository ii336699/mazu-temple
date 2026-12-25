const Originals=(()=>{
const ids=[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 27, 28, 50],names=["唐衫", "潮流帽T寬褲", "陣頭背心", "T恤", "西裝", "運動外套", "道袍", "旗袍", "吊帶褲", "夏日短褲T恤", "披風", "圍裙", "盔甲", "學院開襟衫", "花瓣洋裝", "軟萌連帽衫", "主委背心", "公主蓬裙", "小鎮旅人裝", "聖誕老公公裝", "天上聖母進香服"]
function dye(p,hue){
 if(hue&&typeof hue==="object")return Dye55.color(p,hue.value)
 if(hue==null)return p
 return p.map((v,k)=>{
  if(k===2||k===5||k===3&&v==='#201c2d')return v
  let rgb=v.slice(1).match(/../g).map(x=>parseInt(x,16)/255),hi=Math.max(...rgb),lo=Math.min(...rgb),L=(hi+lo)/2
  if(hi-lo<.055)return v
  let S=Math.min(.88,Math.max(.35,(hi-lo)/(1-Math.abs(2*L-1))))
  let H=(hue+(k===4?19:k===3?-9:0)+360)%360
  if(hue===-1){L=.065+.33*L;S=.12;H=235}
  if(hue===-2){L=.62+.36*L;S=.16;H=40}
  return '#'+[0,8,4].map(n=>{let j=(n+H/30)%12;return Math.round(255*(L-S*Math.min(L,1-L)*Math.max(-1,Math.min(j-3,9-j,1)))).toString(16).padStart(2,'0')}).join('')
 })
}
const palettes=[
'b53e33 842424 f2bf60','4a6993 263556 e6aa55','d94030 252c47 f4be45','f3e6ce 31465f 369987',
'344056 1c2334 b2404a','246967 173e49 f79c46','516292 243352 d3b780','9e2343 681937 fac47e',
'3c6993 253955 d69042','208a9b 2c425d fda33a','53437e 252640 ebb858','bd6341 453436 588680',
'40566b 202a42 c44932','973c46 342d42 d5a558','ec8e9c 993c64 b54d77','a8cdb2 31544f f5cd92',
'17171c 171719 d8191a','9493d8 524c94 f5d0a3','1d5e5c 493326 b63630','b23135 362331 eec370','ffd200 ce8619 efab20']
const pal=i=>palettes[i].split(' ').map(x=>'#'+x)
function basicArt(i,main,accent,hue){
let [C,D,B]=pal(i)
let c=main||C,b=accent||B,w='#fff4dd',d=D,g='#efbd66',l='#fff3d9'
if(i===16){c=C;b=B}
else if(hue!=null)[c,l,w,d,b,g]=dye([c,l,w,d,b,g],hue)
const cv=document.createElement('canvas');cv.width=cv.height=512
const a=cv.getContext('2d'),pi=Math.PI
a.scale(.5,.5)
function rect(x,y,h,k,f){a.fillStyle=f;a.fillRect(x,y,h,k)}
function grad(h,...cs){let m=a.createLinearGradient(0,0,0,h);cs.forEach((z,j)=>m.addColorStop(j/(cs.length-1),z));return m}
function line(color,width,...pts){a.beginPath();a.moveTo(...pts.shift());for(let v of pts)v.length==2?a.lineTo(...v):v.length==4?a.quadraticCurveTo(...v):a.bezierCurveTo(...v);a.strokeStyle=color;a.lineWidth=width;a.stroke()}
function shape(color,...pts){line(color,1,...pts);a.closePath();a.fillStyle=color;a.fill()}
function dot(x,y,r,f,h=r,t=0){a.beginPath();a.ellipse(x,y,r,h,t,0,7);a.fillStyle=f;a.fill()}
function button(x,y,r){dot(x,y+3,r+1,'#42203777');dot(x,y,r,'#ab6127');dot(x,y-1,r*.84,g);dot(x-r*.25,y-r*.29,r*.32,'#fff6c9')}
function flower(x,y,r,f){a.save();a.translate(x,y);a.scale(r,r);for(let j=0;j<5;j++){a.rotate(2*pi/5);a.beginPath();a.moveTo(0,0);a.bezierCurveTo(-.28,-.21,-.57,-1.19,0,-.85);a.bezierCurveTo(.57,-1.19,.28,-.21,0,0);a.fillStyle=f;a.fill();line(g,.045,[0,0],[0,-.4]);dot(0,-.4,.052,g)}dot(0,0,.14,g);a.restore()}
function leaf(x,y,r,t,f){a.save();a.translate(x,y);a.rotate(t);a.scale(r,r);a.beginPath();a.moveTo(0,0);a.quadraticCurveTo(-.38,-.4,0,-1);a.quadraticCurveTo(.35,-.6,0,0);a.fillStyle=f;a.fill();a.restore()}
function branch(x,y,r,t,f){a.save();a.translate(x,y);a.rotate(t);a.scale(r,r);line(f,2,[0,0],[-27,-60,2,-122]);for(let j=0;j<4;j++){leaf(-9,-20-j*20,60,.77-j*.05,f);leaf(-9,-24-j*20,49,-.8+j*.1,f)}a.restore()}
function star(x,y,r){shape(w,[x,y-r],[x+3,y-3],[x+r*.7,y],[x+3,y+3],[x,y+r],[x-3,y+3],[x-r*.7,y],[x-3,y-3])}
function moon(x,y,r){a.save();a.translate(x,y);a.rotate(-.5);a.scale(r,r);a.beginPath();a.arc(0,0,1,.3,4.84);a.bezierCurveTo(-.55,-.5,.13,.65,.956,.296);a.fillStyle=g;a.fill();a.restore()}
function band(y,h,f){rect(0,y,1024,h,f)}
function edge(y,f=g){band(y,3,f);a.setLineDash([6,5]);line(f,1.4,[0,y-5],[1024,y-5]);a.setLineDash([])}
function area(x,y,W,H,colors,work,n=12){
a.save();a.translate(x,y);a.beginPath();a.rect(0,0,W,H);a.clip();a.lineJoin=a.lineCap='round';rect(0,0,W,H,grad(H,...colors));work()
for(let k=0;k<n;k++){
let v=W/n,X=k*v,m=a.createLinearGradient(X,0,X+v,0);['#34132619','#35192603','#fff8dd16','#fff2dc04','#34132619'].forEach((f,j)=>m.addColorStop(j/4,f));rect(X,0,v+.3,H,m)}
rect(0,0,W,H,grad(H,'#38122540','#38122500','#ffffff00','#3115221b'))
a.restore()}
function strap(x,y,X,Y,r,f){line('#36162266',r+6,[x,y+3],[X,Y+3]);line(f,r,[x,y],[X,Y]);a.setLineDash([4,4]);line('#ffde9988',1.6,[x-6,y],[X-6,Y]);a.setLineDash([])}
function pocket(x,y,z,f){rect(x-1,y+2,z+3,z+2,'#23122166');rect(x,y,z,z,f);a.strokeStyle='#ffe0a99f';a.lineWidth=1.6;a.setLineDash([4,3]);a.strokeRect(x+4,y+4,z-8,z-8);a.setLineDash([]);rect(x-2,y,z+4,21,'#35141844');rect(x-2,y-4,z+4,21,f);button(x+z/2,y+14,6)}
function plaid(W,H,size){for(let x=0;x<W;x+=size)rect(x,0,size*.46,H,'#fff2c358');for(let y=0;y<H;y+=size)band(y,size*.46,'#fff7de66')}
function waves(W,H){for(let y=0;y<H+35;y+=32)for(let x=-36;x<=W+48;x+=72)for(let k of [15,23,32]){a.beginPath();a.arc(x+(y%64?36:0),y,k,pi,2*pi);a.lineWidth=2.4;a.strokeStyle='#ffefc590';a.stroke()}}
function diamonds(W,H,r,f){for(let y=0;y<=H+r;y+=2*r)for(let x=0;x<=W+r;x+=2*r)shape(f,[x-r,y],[x,y-r],[x+r,y],[x,y+r])}
const one=(...v)=>v.includes(i),ink='#28142956',shine='#fffcea60',steel='#bbc9ce'
function seam(x,y,X,Y){a.setLineDash([5,4]);line('#fff9e69a',1.5,[x,y],[X,Y]);a.setLineDash([])}
function frog(x,y,f){for(let s of [-1,1])line(f,4,[x,y],[x+44*s,y-13,x+36*s,y],[x+42*s,y+13,x,y]);button(x,y,6)}
function V(y,z,f){shape(f,[512-z,0],[512+z,0],[512,y])}
function zip(){rect(506,0,12,300,d);for(let j=0;j<300;j+=6)rect(509,j,6,3,steel);rect(506,55,12,24,g)}
area(0,0,1024,300,[c,c,c],()=>{
edge(283,shine)
switch(i){
case 0:case 20:
 rect(507,0,10,300,ink);rect(509,0,5,300,b)
 if(!i){for(let x of [375,573]){pocket(x,175,77,c);seam(x,172,x+77,172)}waves(1024,32)}
 else{a.save();a.translate(512,123);a.scale(1.34,.91);a.translate(-512,-110);dot(512,110,66,'#221a14');dot(512,110,60,c);a.fillStyle='#221a14';a.font='900 50px "Noto Serif CJK TC","PingFang TC","Microsoft JhengHei",serif';a.textAlign='center';a.textBaseline='middle';for(let [ch,x,y] of [['天',537,86],['上',537,136],['聖',487,86],['母',487,136]])a.fillText(ch,x,y);a.restore()}
 if(i===20)for(let x of [4,1020]){a.save();a.translate(x,130);a.scale(1.42,1);dot(0,0,76,"#221a14");dot(0,0,68,c);a.fillStyle="#221a14";a.font="900 103px \"Noto Serif CJK TC\",\"PingFang TC\",serif";a.textAlign="center";a.textBaseline="middle";a.fillText("勇",0,2);a.restore()}
 for(let y of i?[32,202,248]:[49,109,169,229])frog(512,y,b);break
case 1:band(72,71,d);band(128,11,b);band(115,5,w)
 shape(d,[432,166],[592,166],[641,249],[384,249]);for(let s of [-1,1]){let x=512+s*43;button(x,36,8);line(w,6,[x,36],[x+s*7,102]);line(b,9,[x+s*7,98],[x+s*7,114]);line(b,5,[512+s*88,174],[512+s*120,227])}break
case 2:band(0,300,d);V(165,103,c);for(let s of [-1,1]){let x=512+s*95;line(g,12,[x,0],[512+s*31,160],[512+s*21,300]);line(w,4,[x,0],[512+s*31,160],[512+s*21,300]);for(let j=0;j<3;j++)frog(x,106+j*42,b)}
 band(245,40,c);waves(1024,42);break
case 3:band(0,34,b);pocket(550,85,77,b);rect(596,119,33,16,g);seam(0,270,1024,270);break
case 4:case 13:
 V(206,117,w)
 for(let s of [-1,1]){
 let X=n=>512+s*n
 if(i===4){shape(d,[X(112),0],[X(132),56],[X(89),64],[X(117),87],[512,212],[X(75),0]);line(shine,2,[X(116),88],[512,212])}
 else{line(b,24,[X(108),0],[512,180],[512,300]);pocket(X(108)-36,187,72,c)}
 line(d,6,[X(77),211],[X(155),198])}
 if(i===4){shape(b,[489,53],[535,53],[525,82],[537,153],[512,179],[487,153],[499,82]);shape(w,[590,114],[624,99],[643,112]);line(d,8,[568,115],[654,113])}
 for(let y of [191,232,273])button(512,y,7);break
case 5:for(let s of [-1,1]){let x=512+s*195;line(w,34,[x,45],[512,137]);line(b,12,[x,70],[512,162]);line(d,12,[x-s*34,178],[x-s*80,251])}zip();break
case 6:line(d,38,[397,0],[602,209]);line(w,21,[403,0],[602,195]);line(d,46,[624,0],[411,201]);line(b,6,[631,0],[414,206]);band(211,63,d);edge(219,b);edge(268,b);break
case 7:line(b,6,[510,0],[512,63,632,74],[637,300]);for(let y of [97,146,195])frog(628,y,b);branch(469,283,1.46,-.14,g);for(let [x,y] of [[390,168],[434,222],[367,128]])flower(x,y,33,w);break
case 8:band(0,210,w);for(let x of [410,614]){strap(x,0,x,143,44,c);button(x,101,13)}rect(381,121,262,110,c);seam(382,128,640,128);pocket(453,147,118,c);edge(279,g);break
case 9:dot(512,122,64,b,49);for(let j=0;j<4;j++)line(j%2?w:d,10,[397,153+j*17],[430,128+j*17,473,151+j*17],[505,169+j*17,534,150+j*17],[580,132+j*17,630,152+j*17]);break
case 10:V(171,123,d);for(let y of [90,146,202])star(512,y,16);band(223,54,d);edge(227,g);edge(273,g);break
case 11:band(0,300,b);plaid(1024,300,43);for(let x of [424,600])strap(x,0,x,138,24,c);shape(c,[394,99],[630,99],[703,310],[321,310]);pocket(460,164,104,c);flower(512,232,23,w);break
case 12:diamonds(1024,300,20,d);for(let y of [162,115,68,21]){line(steel,43,[325,y],[512,y+66],[699,y]);line(g,5,[325,y+20],[512,y+86],[699,y+20])}band(243,42,d);edge(251,g);break
case 14:case 17:V(99,106,w);for(let s of [-1,1]){line(b,7,[512+98*s,22],[512+29*s,270]);for(let j=0;j<5;j++)flower(512+s*(80-j*10),56+j*40,13,w)}
 for(let y of [112,155,198])button(512,y,6);band(248,50,b);break
case 15:band(0,48,w);for(let x of [426,598]){dot(x,162,43,w);for(let z of [-25,0,25])dot(x+z,125+Math.abs(z)*.35,11,b);dot(x,170,20,b)}zip();break
case 18:V(189,104,w);V(113,118,b);strap(685,0,350,300,35,d);pocket(361,143,112,'#985233');rect(380,173,74,65,w);dot(418,205,23,b);star(418,205,18);break
case 19:rect(480,0,64,300,w);for(let y of [46,102,156])button(512,y,10);band(192,61,d);rect(451,186,122,74,g);rect(462,196,100,53,d);rect(497,213,69,12,g);band(266,34,w);break
}
})
area(0,300,1024,300,[c,c,c],()=>{
 if(one(6,7,10,18)){edge(261,b);edge(282,g);if(i===6)waves(1024,66)
 for(let x=30;x<1024;x+=64){if(i===7)flower(x,226-38*Math.sin(x/77),22,w);if(i===10)star(x,215+27*Math.cos(x/52),14)}
 if(i===18)band(271,24,g)}
 if(one(14,17))for(let x=0;x<1024;x+=64){line(b,3,[x,0],[x,245]);dot(x+32,235,40,w,56);dot(x+32,226,39,c,53);flower(x+32,221,20,i===14?w:g);star(x+32,145,9)}
 if(i===12){diamonds(1024,300,25,d);for(let y of [29,115,202]){band(y,11,g);band(y+11,20,b)}}
 if(i===11){edge(263,w);edge(274,w);for(let x=0;x<1024;x+=53)flower(x,236,13,w)}
},16)
let sleeveColor=one(2,8,11,16,18)?w:c
area(0,600,400,256,[sleeveColor,sleeveColor,sleeveColor],()=>{
 if(i===11)plaid(400,256,49)
 if(i===5)for(let x of [80,97,280,297])rect(x,0,8,256,w)
 if(i===12)for(let y of [22,66,110]){band(y,36,steel);edge(y+34)}
 if(i===13)diamonds(400,196,34,ink)
 band(205,51,i===19?w:b);edge(201,i===16?d:g);edge(236,shine)
},7)
let trouser=one(8,19,20)?c:d
area(400,600,300,256,[trouser,trouser,trouser],()=>{seam(68,0,68,256);seam(232,0,232,256);if(one(1,8,18))pocket(45,74,65,trouser);if(i===5)for(let x of [56,73,220,237])rect(x,0,8,256,w);band(219,35,ink);edge(225,shine)},6)
area(700,600,324,256,[d,d,d],()=>{band(186,70,one(1,3,5,8,9,15)?w:'#231d27');edge(180,b);edge(22,g)
 if(one(14,17,7)){flower(162,117,38,b);return}
 if(one(0,4,6,12,16,18,19,20)){line(g,7,[104,114],[216,114]);button(162,114,11)}
 else for(let y of [43,80,117])for(let s of [-1,1])line(w,6,[114,y],[210,y+20*s])
},7)
;[c,l,w,d,b,g,b,'#fff9ec'].forEach((v,j)=>area(j*128,856,128,168,[v,v,v],()=>{},2))
return cv
}
function dress(T,a,i,canvas){
// Narrow only the dressed rig. Restore both arm pivots on unequip.
const pivots=a.arms.slice(),oldX=pivots.map(arm=>arm.position.x)
const one=(...v)=>v.includes(i),narrow=!one(12)
const len=[225,225,118,123,229,221,228,99,113,117,208,125,228,220,106,229,124,89,196,225,225][i]
const pants=!one(6,7,14,17)
pivots.forEach((arm,j)=>arm.position.x=oldX[j]*(narrow ? .821 : .92))
const saved=[],parts=[],pi=Math.PI,{sin,cos}=Math
function hide(o){saved.push([o,o.visible]);o.visible=false}
a.torso.children.filter(x=>x.name.startsWith('outfit-')).forEach(hide)
a.arms.forEach((arm,j)=>arm.children.forEach((x,k)=>{if(x!==a.hands[j]&&x.isMesh)hide(x)}))
a.legs.forEach(leg=>leg.children.forEach((x,k)=>{if(k||(pants&&i!==9))hide(x)}))
let prev=a.legs.map(x=>x.children[0].material)
a.legs.forEach((x,j)=>x.children[0].material=a.hands[j].material)
let tex=new T.CanvasTexture(canvas);tex.encoding=T.sRGBEncoding;tex.anisotropy=4
let mat=new T.MeshStandardMaterial({map:tex,roughness:.85,side:T.DoubleSide})
let p=[],u=[],f=[],count=0
function commit(parent,name){
if(narrow&&parent===a.torso){
 for(let k=0;k<p.length;k+=3){
  let t=Math.min(1,Math.max(0,(p[k+1]-.195)/.214))
  p[k]*=1-.159*t*t*(3-2*t)
 }
}
if(parent===a.arms[0]||parent===a.arms[1]){
 for(let k=0;k<p.length;k+=3){
  const w=Math.min(1,Math.max(0,(p[k+1]+.14)/.13))
  if(narrow){
   const side=parent===a.arms[0]?-1:1
   const top=Math.min(1,Math.max(0,(p[k+1]+.135)/.16))
   const d=side*p[k]
   p[k]=side*(d*(1-.17*top)-(i===0 ? .009 : .002)*(1-top))
   p[k+1]-=top*(.008+Math.max(-.003,d*.27))
   p[k+2]*=1-.09*top
  }
  p[k]*=1-.095*w
  p[k+2]*=1-.055*w
 }
}
let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(f);g.computeVertexNormals()
let N=g.attributes.normal,A=g.attributes.position,merge={}
for(let k=0;k<A.count;k++){let key=[A.getX(k),A.getY(k),A.getZ(k)].map(x=>Math.round(x*100000)).join(',');(merge[key]??=[]).push(k)}
for(let list of Object.values(merge))if(list.length>1){let v=new T.Vector3();list.forEach(k=>v.add(new T.Vector3().fromBufferAttribute(N,k)));v.normalize();list.forEach(k=>N.setXYZ(k,v.x,v.y,v.z))}
let o=new T.Mesh(g,mat);o.userData.noBake=true;o.userData.noMerge=true;o.name=name;parent.add(o);parts.push(o);count+=f.length/3;p=[];u=[];f=[]}
const body=[0,0,1024,300],skirt=[0,300,1024,300],sleeve=[0,600,400,256],leg=[400,600,300,256],boot=[700,600,324,256]
function grid(tile,n,m,fn,closed=false){
let [x,y,w,h]=typeof tile==='number'?[tile*128,856,128,168]:tile,offset=p.length/3
for(let j=0;j<=m;j++)for(let k=0;k<=n;k++){
let q=k/n,t=j/m,[X,Y,Z,U=q,V=t]=fn(q,t,j,k),v=p.length/3
p.push(X*.001,Y*.001,Z*.001);u.push((x+4+U*(w-8))/1024,1-(y+4+V*(h-8))/1024)
if(j&&k)f.push(v-n-2,v-1,v,v-n-2,v,v-n-1)}
}
// rows: height, horizontal radius, depth, lateral offset, forward offset, scallop amplitude, vertical UV
function ring(tile,n,rows,flutes=0,pleat=0,mod=null){
grid(tile,n,rows.length-1,(q,t,j,k)=>{
let [y,x,z=x,X=0,Z=0,h=0,v=t]=rows[j],r=(q-.5)*2*pi,F=cos(r*flutes),L=1+pleat*F
let pt=[X+sin(r)*x*L,y-h*F,Z+cos(r)*z*L,q,v]
return mod?mod(pt,r,t,j):pt})}
function orb(col,x,y,z,w,h,b,ang=0,n=10,m=5){
grid(col,n,m,(q,t)=>{let r=(q-.5)*pi*2,l=t*pi,X=w*sin(r)*sin(l),Y=h*cos(l);return [x+X*cos(ang)-Y*sin(ang),y+Y*cos(ang)+X*sin(ang),z+b*cos(r)*sin(l)]})}
function surface(){
 const end=f.length
 return (x,y,side=1)=>{
 let depth=0
 for(let k=0;k<end;k+=3){
  const a=3*f[k],b=3*f[k+1],c=3*f[k+2]
  const u=p[a]*1000,v=p[a+1]*1000,U=p[b]*1000,V=p[b+1]*1000,X=p[c]*1000,Y=p[c+1]*1000
  if(x<Math.min(u,U,X)||x>Math.max(u,U,X)||y<Math.min(v,V,Y)||y>Math.max(v,V,Y))continue
  const det=(U-u)*(Y-v)-(X-u)*(V-v)
  if(Math.abs(det)<1e-6)continue
  const b1=((x-u)*(Y-v)-(X-u)*(y-v))/det,c1=((U-u)*(y-v)-(x-u)*(V-v))/det
  if(Math.min(b1,c1,1-b1-c1)>=-1e-5)depth=Math.max(depth,side*1000*((1-b1-c1)*p[a+2]+b1*p[b+2]+c1*p[c+2]))
 }
 return depth*side
 }
}
const end=[8,2,16,23,1,12,135,80,49,42,6,49,82,14,144,11,0,122,25,-28,8][i]
const R=one(1,15,19)?212:one(4,7,14,17)?169:191
if(i!==16)ring(body,24,[[436,89,79],[401,151,119],[353,177,148],[269,184,159],[(end+249)/2,R-6,R*.826],[end+24,R+9,R*.866],[end+6,R+8,R*.862],[end,R-7,R*.799]],6,one(1,15)?.016:.004,([x,y,z,q])=>[x,y,z,q,(436-y)/(436-end)])
if(pants&&end>10)ring(i===8?0:3,16,[[end+8,178,141],[29,186,152],[-14,135,103]])
function flare(y,e,r,h,F=10,z=.023,cut=0,sc=0,col=skirt,N=36){
 grid(col,N,4,(q,t)=>{
 const phi=cut?cut+q*(2*pi-2*cut):(q-.5)*2*pi
 const ripple=cos(F*phi),rad=(r+(h-r)*t**.78)*(1+ripple*z)
 return [sin(phi)*rad,y+(e-y)*t-t*t*sc*ripple,.884*rad*cos(phi)]})}
function band(y,r,h,col){ring(col,20,[[y+4,r-13,r*.79],[y,r,r*.89],[y-h,r+3,r*.9],[y-h-4,r-10,r*.79]])}
function tie(col,x,y,size,side=1,stream=0){
 const at=surface()
 for(let s of [-1,1]){
 grid(col,5,4,(q,t)=>{let X=x+s*(4+q*size),Y=y+(.5-t)*size*(.3+.78*q)+9*q;return[X,Y,at(X,Y,side)+side*(4+9*sin(pi*t)*sin(pi*q))]})
 if(stream)grid(col,3,10,(q,t)=>{let X=x+s*(5+size*(.49*t+.42*q)),Y=y-7-t*(stream-13*q);return[X,Y,at(X,Y,side)+4*side]})}
 orb(col,x,y,at(x,y,side)+4*side,17,17,11,0,8,4)}
function brooch(x,y,col,r=21){
 const z=surface()(x,y)
 orb(5,x,y,z+2,r,r,9,0,8,4);orb(col,x,y,z+10,r*.7,r*.74,8,0,8,4)}
function neck(color,z=31){ring(color,20,[[407,130,108],[418,122,104],[418+z,110,96],[419+z,94,81]])}
function hood(col){grid(col,24,8,(q,t)=>{let r=.92+q*(2*pi-1.84),h=t*pi*2,R=143+47*cos(h);return[R*sin(r),387+47*sin(h)+40*cos(r),R*cos(r)-25]})
orb(col,0,339,-141,160,100,76,0,16,7)}
switch(i){
case 0:case 20:neck(0);band(22,202,14,0);break
case 1:hood(0);band(30,221,28,3);break
case 2:neck(3,18);band(49,199,23,0);break
case 3:neck(4,10);break
case 4:neck(2,18);break
case 5:neck(3,34);band(39,202,28,3);break
case 6:flare(147,-198,190,254,8,.016);band(160,192,36,3);tie(4,-93,135,40,1,113);break
case 7:neck(0);flare(89,-164,178,217,6,.008);break
case 8:neck(2,13);band(64,199,22,0);break
case 9:neck(3,12);break
case 10:case 18:
 grid(skirt,32,8,(q,t)=>{let h=(i===18?.62:.49)+t*.95,r=h+q*(2*pi-2*h),rad=(134+108*(1-Math.exp(-9*t))+t*(i===18?24:73))*(1+.034*cos(10*r));return [rad*sin(r),426-(i===18?216:571)*t+34*t*cos(r),rad*cos(r)*.9-20]})
 neck(i===18?4:3,20);brooch(0,355,4,25);break
case 11:flare(64,-63,206,229,5,.009,0);tie(2,0,128,62,-1,89);break
case 12:flare(92,-65,194,233,10,.018);band(121,198,30,3);brooch(0,262,4,35);break
case 13:neck(2,15);band(41,198,27,0);break
case 14:flare(152,-139,171,293,8,.047,0,15,skirt,40);band(161,178,25,4);tie(4,0,142,61,1,90);break
case 15:hood(2);band(48,222,33,2);break
case 16:neck(4,12);band(16,205,17,4);break
case 17:ring(skirt,48,[[132,169,146],[88,211,185],[6,300,262],[-90,357,318],[-189,388,343],[-248,381,332,0,0,11],[-255,361,322,0,0,11]],12,.032)
 flare(-223,-281,369,378,12,.024,0,8,2,36);tie(4,0,145,78,-1,124);brooch(0,273,4);break
case 19:neck(2,23);band(8,221,36,2);break
}
commit(a.torso,'torso')
for(let k=0;k<2;k++){
 const s=k?1:-1,puff=one(14,17),wide=i===6,rad=puff?96:one(1,15,19,12)?85:72,z=wide?109:puff?56:one(1,15)?78:67
 ring(sleeve,16,[[51,25,34,-80*s],[38,61,64,-41*s],[13,rad,rad,-12*s],[-len*.26,rad,rad,7*s],[-len*.52,rad,rad,10*s],[-len*.76,z,z,wide?34*s:9*s],[-len*.93,z+2,z+2,wide?42*s:7*s],[-len,z,z,wide?42*s:6*s],[-len-3,48,48]],8,puff?.039:.008,([x,y,z,q,v],r,t)=>[x,y-(wide?41:2)*s*sin(r)*t*t,z,q,v])
 if(i===12)ring(3,12,[[23,67,66],[-27,99,97],[-69,94,94]])
 commit(a.arms[k],k?'arm_R':'arm_L')
}
for(let k=0;k<2;k++){
 let cuff=i===9?-105:one(12,18,19)?-154:-211
 if(pants){
 let r=one(1,8)?105:one(9,12,18,19)?95:83
 ring(leg,16,[[87,85,106],[31,95,122],[-28,98,120],[cuff+46,r,104],[cuff+23,r,98],[cuff,r,89],[cuff-3,58,60]],7,.009)}
 const Y=one(12,18,19)?-150:i===9?-263:-242
 if(i!==9&&(!pants||Y<cuff))ring(one(6,10,12)?3:2,12,[[pants?cuff+13:-117,68],[-201,67],[Y-17,65]])
 const B=one(12,18,19)?88:80
 ring(boot,14,[[Y,B],[Y-10,B+2],[(Y-296)/2,B,90,0,12],[-293,B,104,0,28],[-312,B+1,110,0,31],[-332,B-3,105,0,32],[-332,1,1,0,32]])
 if(i===19)ring(2,14,[[-136,82],[-149,96],[-182,92],[-187,84]])
 commit(a.legs[k],k?'leg_R':'leg_L')
}
let vest
if(i===16){
 // Preserve the original LatheGeometry UV layout and the shared spTex texture.
 const rows=[[430,1],[430,96],[379,159],[298,181],[201,190],[91,202],[12,205],[0,202],[0,1]]
 grid(body,36,8,(q,t,j)=>{let [y,r]=rows[j],phi=2*pi*q;return[r*sin(phi),y,r*.86*cos(phi)]})
 for(let n=0;n<333;n++){u[2*n]=n%37/36;u[2*n+1]=1-Math.floor(n/37)/8}
 commit(a.torso,'vest')
 vest=new T.MeshStandardMaterial({map:spTex(),roughness:.78,side:T.DoubleSide})
 parts[5].material=vest
}
if(count>3000)throw Error('triangle count '+count)
// Bind shoulders near the neck to the torso, fading to the moving upper arm.
const rest=parts.map(o=>o.geometry.attributes.position.array.slice())
const v=new T.Vector3(),inv=new T.Quaternion(),bind=new T.Quaternion(),axis=new T.Vector3(0,0,1)
let lastPose="";function pose(){let now=[...a.arms,...a.legs].map(o=>o.quaternion.toArray().join(",")).join("|");if(lastPose===now)return;lastPose=now;
for(let j=0;j<2;j++){
const arm=a.arms[j],geo=parts[j+1].geometry,attr=geo.attributes.position,src=rest[j+1]
inv.copy(arm.quaternion).invert()
bind.setFromAxisAngle(axis,(j?1:-1)*.12)
for(let k=0;k<attr.count;k++){
const y=src[k*3+1];if(y<-.090)continue
let w=Math.min(1,(y+.09)/.124);w=w*w*(3-2*w)
v.fromArray(src,k*3).applyQuaternion(bind).applyQuaternion(inv)
attr.setXYZ(k,src[k*3]*(1-w)+v.x*w,y*(1-w)+v.y*w,src[k*3+2]*(1-w)+v.z*w)}
attr.needsUpdate=true;geo.computeVertexNormals()
}
if(pants)for(let j=0;j<2;j++){
 const geo=parts[3+j].geometry,attr=geo.attributes.position,src=rest[3+j]
 inv.copy(a.legs[j].quaternion).invert()
 for(let k=0;k<51;k++){
 let y=src[3*k+1],w=Math.min(1,Math.max(0,(y+.057)/.121))
 v.fromArray(src,k*3).applyQuaternion(inv)
 attr.setXYZ(k,src[k*3]*(1-w)+v.x*w,y*(1-w)+v.y*w,src[k*3+2]*(1-w)+v.z*w)}
 attr.needsUpdate=true;geo.computeVertexNormals()
}
}
const restoreHands=wardrobeHands(T,a,parts)
return {count,parts,pose,dispose(){restoreHands();pivots.forEach((arm,j)=>arm.position.x=oldX[j]);parts.forEach(o=>{o.parent.remove(o);o.geometry.dispose()});vest?.dispose();mat.dispose();tex.dispose();a.legs.forEach((x,j)=>x.children[0].material=prev[j]);saved.forEach(([o,v])=>o.visible=v)}}
}


const cache=new Map()
function fit(a,v,main,accent,t){
 const i=ids.indexOf(v)
 if(i<0)return
 const key=[i,main,accent,t].join('/')
 let cv=cache.get(key)
 if(!cv){cv=basicArt(i,main,accent,t>=16?{value:t}:Dye55.hues[t]);cache.set(key,cv);if(cache.size>12)cache.delete(cache.keys().next().value)}
 a._silk=dress(T,a,i,cv);a._silk.pose()
}
return {fit,ids,names,base:i=>pal(i)[0]}
})()
