// Single continuous upper arm, tapered wrist and cupped palm, in grip-local coordinates.
// Reuse two mirrored buffers without changing the grip pivot or any attachments.
const wardrobeHands=(()=>{
 const pool=new WeakMap()
 // cut 1: a short sleeve, 2: a long one. The arm then starts a little lower and narrower inside the sleeve — with the
 // arm raised (an umbrella, waving) its round top stood out through the shoulder of the clothes (12/25 21:30).
 function shape(T,side,cut=0){const key=side+cut*10
  let pair=pool.get(T)
  if(!pair)pool.set(T,pair=new Map())
  if(pair.has(key))return pair.get(key)
  const p=[],f=[],uv=[],n=12
  // height, width, depth, lateral bias, forward bias, thumb projection
  const rows=[[12,1,1,0,0,0],[-2,43,43,0,0,0],[-35,54,53,1,0,0],[-98,53,52,3,0,0],[-155,51,51,4,0,0],[-209,45,46,4,0,0],[-239,40,43,5,0,0],[-253,39,43,6,1,3],[-266,43,48,7,3,16],[-279,45,51,8,5,20],[-290,45,51,9,6,14],[-298,44,49,9,6,2],[-313,40,44,8,7,0],[-326,32,36,6,8,0],[-335,19,22,3,8,0],[-339,0,0,2,8,0]]
  if(cut)rows.splice(0,3+(cut>1),...(cut>1?[[-84,1,1,3,0,0],[-90,24,24,3,0,0],[-122,45,45,4,0,0]]:[[-30,1,1,0,0,0],[-36,26,26,0,0,0],[-62,44,44,2,0,0]]))
  for(let j=0;j<rows.length;j++){
   const [y,w,d,x,z,b]=rows[j]
   for(let k=0;k<n;k++){
    const h=2*Math.PI*k/n,c=Math.cos(h),s=Math.sin(h),r=b*Math.pow(Math.max(0,.8660254*c-.5*side*s),10)
    p.push((side*x+(w+r)*s)*.001,(y+280)*.001,(z+(d+r)*c)*.001)
    uv.push(k/n,j/(rows.length-1))
    if(j){const a=(j-1)*n+k,e=(j-1)*n+(k+1)%n
      f.push(a,a+n,e);if(j<rows.length-1)f.push(e,a+n,e+n)}
   }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(f);g.computeVertexNormals()
  pair.set(key,g);return g
 }
 return (T,a,parts)=>{
  // how far down the sleeve reaches (the clothes' own arm pieces hang on the arm's pivot)
  const cut=a.arms.map(arm=>{let low=0;for(const o of parts||[])if(o.parent===arm){const y=o.geometry.attributes.position;for(let k=0;k<y.count;k++)low=Math.min(low,y.getY(k))}return low<-.17?2:low<-.095?1:0})
  const old=a.hands.map(h=>h.geometry)
  a.hands.forEach((h,j)=>h.geometry=shape(T,j?1:-1,cut[j]))
  return ()=>a.hands.forEach((h,j)=>h.geometry=old[j])
 }
})()
const Classic30=(()=>{
const catalog=[["宮廷漢服", "#ce6a84", "#f6bbbc", "#fff3d8", "#723748", "#81bbce", "#f8d589"], ["夏日浴衣", "#233069", "#4c6599", "#fff3da", "#201d42", "#f28e44", "#fbd57d"], ["海軍水手服", "#264682", "#5874ad", "#fffff2", "#182948", "#c03642", "#f4bf62"], ["星空魔法袍", "#432979", "#956cc1", "#ffead2", "#231c48", "#2db5b1", "#fdd576"], ["醒獅舞衣", "#c5262f", "#fc733f", "#fff2d2", "#711d29", "#f49621", "#ffe884"], ["西部牛仔", "#a33534", "#f28d61", "#fff0da", "#33476a", "#75432d", "#ffc25b"], ["太空人裝", "#d5e0e6", "#ffffff", "#fffbfa", "#303e5c", "#ef7131", "#84e5ea"], ["紳士燕尾服", "#252633", "#505362", "#fdf1de", "#191924", "#896071", "#e9c486"], ["偶像打歌服", "#cb438b", "#f994bc", "#fff4f4", "#392652", "#3d9aaf", "#ffd976"], ["鳳冠霞帔紅嫁衣", "#b91c32", "#f5543a", "#fff0b7", "#730f27", "#ed7937", "#ffce56"], ["武俠劍客裝", "#abcad4", "#f0f5ee", "#fbf7e9", "#26375b", "#29917d", "#e2b962"], ["紅白巫女服", "#be303c", "#f06054", "#fff6de", "#781c2c", "#ef9566", "#f1c06b"], ["蘇格蘭格紋裙", "#20594e", "#409077", "#fff9e6", "#162e42", "#39569a", "#eaa65d"], ["海盜船長裝", "#852337", "#d54b55", "#fff2db", "#392230", "#77442c", "#ecb45a"], ["白馬王子禮服", "#eee9db", "#fffff2", "#fffdf2", "#1e2f5e", "#2866b1", "#f7c456"], ["星星睡衣", "#71b4dc", "#b2e2f6", "#fffef5", "#39577e", "#f79098", "#ffe389"], ["法式廚師服", "#ebeae2", "#fffff9", "#fff7ed", "#393448", "#bb2539", "#dba953"], ["消防英雄裝", "#bc8443", "#e4c083", "#ffffdb", "#433633", "#d4e738", "#edeeee"], ["醫師白袍", "#d5e4ee", "#ffffff", "#f9ffff", "#294262", "#349eaa", "#f8b762"], ["籃球球衣", "#e44924", "#ff8d42", "#fff4db", "#3c2144", "#193d6c", "#ffe3aa"], ["芭蕾舞衣", "#e782a7", "#f8b9c9", "#fff1f2", "#a34370", "#b94876", "#ffdd9c"], ["搖滾皮衣", "#282333", "#55495c", "#fdf0ea", "#243959", "#c52945", "#d2d8e1"], ["法老王裝", "#f8e7c2", "#fffbf1", "#fff9dd", "#133454", "#0b9296", "#fdc54e"], ["夏威夷度假裝", "#167f83", "#5fb99d", "#fff2d2", "#745037", "#f77e56", "#ffc84c"], ["雪花毛衣", "#ae2231", "#eb6057", "#fff4dc", "#284366", "#5f3b32", "#ffd478"], ["女王加冕袍", "#51246c", "#9051a4", "#fff9ec", "#361648", "#b82046", "#ffd473"], ["賽博霓虹裝", "#262445", "#595589", "#fcffff", "#16192f", "#f52d89", "#44fff1"], ["客家藍衫", "#214f83", "#3b83ac", "#faf3e6", "#192638", "#ae4058", "#e6b266"], ["偵探風衣", "#b9864d", "#e8c089", "#ffe8c6", "#363344", "#834734", "#f5c576"], ["蒼翼機甲戰鎧", "#244a79", "#647da3", "#eef7ff", "#17243d", "#3cc9ef", "#ffbe64"]]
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
function artwork(i,hue){
let [c,l,w,d,b,g]=dye(catalog[i].slice(1),hue),cv=document.createElement('canvas');cv.width=cv.height=1024
let a=cv.getContext('2d'),pi=Math.PI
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
const j=i,one=(...v)=>v.includes(j)
function plaid(W,H,size){for(let x=0;x<W;x+=size)rect(x,0,size*.46,H,'#fff2c358');for(let y=0;y<H;y+=size)band(y,size*.46,'#fff7de66')}
function waves(W,H){for(let y=0;y<H+35;y+=32)for(let x=-36;x<=W+48;x+=72)for(let k of [15,23,32]){a.beginPath();a.arc(x+(y%64?36:0),y,k,pi,2*pi);a.lineWidth=2.4;a.strokeStyle='#ffefc590';a.stroke()}}
function diamonds(W,H,r,f){for(let y=0;y<=H+r;y+=2*r)for(let x=0;x<=W+r;x+=2*r)shape(f,[x-r,y],[x,y-r],[x+r,y],[x,y+r])}
function stripes(f,h){for(let y=0;y<300;y+=h)band(y,h*.41,f)}
function cog(x,y,r){a.save();a.translate(x,y);for(let k=0;k<12;k++){a.rotate(pi/6);rect(-r*.105,-r,r*.21,r*.4,g)}dot(0,0,.82*r,g);dot(0,0,.63*r,d);dot(0,0,.3*r,g);dot(0,0,.13*r,b);a.restore()}
function snow(x,y,r){a.save();a.translate(x,y);for(let k=0;k<6;k++){a.rotate(pi/3);line(w,3,[0,0],[0,r]);line(w,2,[-r*.23,r*.53],[0,r*.8],[r*.23,r*.53])}a.restore()}
function sun(x,y,r){for(let k=0;k<12;k++)leaf(x,y,r,pi*k/6,g);dot(x,y,r*.42,'#793c23');dot(x-3,y-4,r*.16,b)}
function badge(x,y,r){dot(x,y,r+5,d);dot(x,y,r+2,g);dot(x,y,r,b);star(x,y,r*.8)}
function vneck(depth,f){shape(f,[393,0],[631,0],[512,depth]);for(let s of [-1,1])line(g,4,[512+s*118,0],[512,depth])}
function belt(y){band(y,45,d);edge(y+5);edge(y+41);rect(479,y+2,66,41,g);rect(486,y+9,52,27,b)}
function linesButton(){for(let k=0;k<4;k++){let y=56+k*52;line(g,6,[465,y],[559,y]);for(let x of [471,553])button(x,y,8)}}
const dark='#231925',cream='#fff3df'
function pip(y,col=g){band(y,6,col);edge(y+12,col)}
function clouds(W,H){for(let y=32;y<H;y+=94)for(let x=(y%4)*35;x<W;x+=157){line(g,4,[x-48,y+9],[x-36,y-13,x-22,y],[x-16,y-34,x+15,y-29,x+20,y-4],[x+53,y-18,x+51,y+10,x+35,y+10],[x-38,y+10]);line(g,2,[x-14,y+9],[x-19,y-10,x+11,y-9,x+4,y+3])}}
function tartan(W,H){for(let x=0;x<W;x+=85){rect(x,0,42,H,'#07183499');rect(x+20,0,4,H,b);rect(x+62,0,2,H,g)}for(let y=0;y<H;y+=85){band(y,42,'#07183488');band(y+18,4,b);band(y+62,2,g)}}
function scatter(W,H,N=23){for(let k=0;k<N;k++){let x=(177*k+31)%W,y=(113*k+27)%H;if(k%7===0)moon(x,y,18);else star(x,y,8+(k%9))}}
function garden(W,H){for(let k=0;k<W;k+=143){let y=105+52*Math.sin(k);branch(k,y+76,.87,.33,one(1,23)?'#78ba93':b);flower(k+23,y,37,one(23)?b:w);flower(k+68,y+65,23,one(1)?'#d49cdd':g)}}
function wrap(){strap(409,-15,526,127,46,w);strap(626,-9,402,245,58,b);line(g,5,[645,0],[415,246]);line(w,6,[599,0],[385,231]);band(223,77,b);edge(234);edge(287)}
function jacket(front,col){
shape(front,[374,-8],[650,-8],[593,300],[437,300])
for(let s of [-1,1]){
shape(col,[512+112*s,0],[512+149*s,83],[512+108*s,84],[512+140*s,106],[512,227])
line(g,3,[512+137*s,105],[512,227])
}}
function uniform(rows){for(let k=0;k<rows;k++){let y=48+175*k/(rows-1);for(let s of [-1,1])button(512+s*57,y,11)}}
function number(x){a.font='900 130px sans-serif';a.textAlign='center';a.lineWidth=15;a.strokeStyle=d;a.strokeText('23',x,207);a.fillStyle=w;a.fillText('23',x,207)}
function knit(W){for(let k=0;k<W;k+=100){snow(k,135,36);for(let y of [68,194])line(w,6,[k-49,y],[k-24,y-17],[k,y],[k+24,y+17],[k+50,y])}}
function hex(x,y,r,f){let P=Array.from({length:6},(_,k)=>[x+r*Math.sin(k*pi/3),y+r*Math.cos(k*pi/3)]);shape(f,...P);line(g,4,...P,P[0])}
function knot(x,y,F){line(F,6,[x-27,y],[x+27,y]);for(let s of [-1,1]){line(F,4,[x+s*8,y],[x+s*45,y-20,x+s*48,y+23,x+s*9,y])}button(x,y,8)}
function ruffle(){for(let k=0;k<4;k++){let y=22+k*32,z=75-8*k;shape(w,[512-z,y],[512+z,y],[512+z+9,y+54,512,y+43,512-z-9,y+54]);line(g,3,[512-z,y+35],[512,y+58,512+z,y+35])}}
function ribbon(x,y,R,F){for(let s of [-1,1])shape(F,[x,y],[x+s*R,y-R*.72],[x+s*R*.84,y+R*.51]);button(x,y,12)}
area(0,0,1024,300,[l,c,c],()=>{
switch(i){
case 0:garden(1024,300);wrap();band(224,76,'#b93c57');pip(245);break
case 1:garden(1024,300);wrap();band(189,110,b);band(233,15,g);edge(213);edge(278);break
case 2:band(0,300,w);vneck(169,c);line(w,5,[427,0],[512,123],[597,0]);band(244,56,c);pip(250,w);break
case 3:scatter(1024,300);vneck(150,d);moon(514,69,29);strap(512,126,512,300,24,d);belt(228);break
case 4:clouds(1024,300);rect(406,0,212,248,c);for(let y of [55,110,165,220])knot(512,y,g);band(254,46,b);edge(263);break
case 5:plaid(1024,300,48);for(let s of [-1,1]){let x=s===1?578:270;rect(x,0,176,300,b);rect(x,132,176,5,g);for(let y=46;y<245;y+=57)button(512+80*s,y,7)}badge(614,99,33);belt(242);break
case 6:rect(414,52,196,148,d);rect(426,67,172,112,'#52637c');rect(437,76,88,45,g);for(let x=449;x<580;x+=38)dot(x,153,11,x%3?b:w);for(let y of [84,107])line(w,6,[541,y],[575,y]);belt(234);break
case 7:jacket('#9195a6',dark);vneck(146,w);for(let y of [152,198,244])button(512,y,9);break
case 8:diamonds(1024,300,34,'#ffffff28');rect(473,0,78,300,w);for(let y=40;y<260;y+=44)button(512,y,9);strap(365,0,656,283,55,b);for(let k=0;k<4;k++)star(438+47*k,68+47*k,14);belt(251);break
case 9:clouds(1024,300);vneck(173,d);for(let s of [-1,1]){strap(512+s*116,0,512+48*s,290,58,b);line(g,6,[512+s*87,0],[512+20*s,290])}for(let y of [90,140,190])knot(512,y,g);belt(236);break
case 10:wrap();strap(660,0,402,222,38,d);band(198,102,d);band(247,9,b);edge(277);break
case 11:band(0,300,w);vneck(111,c);line(w,6,[436,0],[512,80],[589,0]);band(215,85,c);pip(232);break
case 12:tartan(1024,300);vneck(190,w);strap(363,0,628,247,68,c);line(g,5,[376,0],[637,244]);badge(465,97,25);belt(247);break
case 13:jacket(d,b);ruffle();for(let y of [91,139,187])for(let s of [-1,1])button(512+s*103,y,12);belt(214);break
case 14:for(let k=0;k<5;k++){let y=40+k*39;line('#ac732b',7,[433,y],[512,y+22,591,y]);for(let x of [433,591])button(x,y,10)}strap(389,0,647,262,44,b);belt(252);break
case 15:scatter(1024,300,48);line(w,8,[512,0],[512,300]);for(let y=55;y<300;y+=64)button(512,y,8);pocket(555,91,69,c);moon(588,133,16);pip(270,w);break
case 16:uniform(4);line(d,3,[425,0],[425,238],[605,238]);band(245,55,d);band(259,9,b);break
case 17:for(let y of [73,206]){band(y,44,b);band(y+12,20,g)}rect(489,0,41,300,d);for(let y of [44,137,231])rect(473,y,75,17,'#847764');pocket(565,120,70,c);badge(601,152,21);break
case 18:rect(470,0,84,300,b);jacket(b,w);pocket(569,105,71,w);for(let k=0;k<3;k++)rect(579+13*k,86,7,39,[d,b,'#dd5046'][k]);line(d,7,[386,5],[384,219,444,183,434,132],[420,48,407,29]);line(d,7,[598,0],[674,178,596,199]);dot(596,199,17,d);dot(594,196,10,c);break
case 19:for(let x of [0,512,1024]){dot(x,-22,84,d,99);dot(x,-26,75,w,90);number(x)}for(let x of [235,750])rect(x,0,42,300,d);band(268,32,w);break
case 20:dot(512,3,140,w,63);for(let k=0;k<25;k++)dot(379+11*k,48+51*Math.sin(k*pi/24),5,g);diamondDance();function diamondDance(){for(let x=405;x<630;x+=30)star(x,140+18*Math.cos(x),9)}band(229,71,b);pip(252);break
case 21:jacket(b,dark);strap(647,45,418,281,16,g);for(let k=0;k<7;k++)dot(420+17*k,87+k*17,7,g);pocket(586,162,78,c);belt(251);break
case 22:for(let k=0;k<6;k++)band(26*k,26,[g,d,b,g,b,d][k]);for(let x=0;x<1024;x+=28)rect(x,27,3,118,g);band(220,80,g);band(245,18,b);badge(512,231,39);break
case 23:garden(1024,300);vneck(121,w);for(let k=0;k<15;k++)flower(369+20*k,33+97*Math.sin(k*pi/14),22,k%2?b:g);for(let y of [162,210,258])button(512,y,9);break
case 24:knit(1024);for(let x of [416,606]){dot(x,144,32,'#89402a',33);for(let s of [-1,1]){line(g,5,[x+s*9,120],[x+s*29,86],[x+s*30,73]);line(g,5,[x+s*19,105],[x+s*13,81]);dot(x+13*s,136,5,dark);dot(x+31*s,115,13,g,7,-s*.41)}dot(x,156,16,w,11);dot(x,152,8,b)}pip(254,w);break
case 25:diamonds(1024,300,29,'#ffffff1f');rect(464,0,96,300,d);for(let y of [22,78,134,190])flower(512,y,26,g);belt(237);badge(512,253,33);break
case 26:case 29:for(let s of [-1,1]){let X=512+s*177;shape(i===29?w:d,[X,0],[512,164],[X,250]);line(g,9,[X,46],[512+87*s,111],[512+s*129,216]);line(b,8,[X,142],[X+s*34,213])}hex(512,98,65,d);hex(512,98,41,i===29?b:g);for(let y of [191,228,265])line(i===29?w:b,12,[429,y],[512,y+18],[595,y]);break
case 27:line(d,36,[512,0],[497,89,647,82,647,174],[647,300]);line(l,3,[512,0],[497,89,647,82,647,174],[647,300]);for(let [x,y] of [[514,42],[596,92],[646,155],[646,221]])knot(x,y,d);branch(378,274,1,-.1,l);flower(389,152,20,w);break
case 28:uniform(4);for(let s of [-1,1]){shape(l,[512+s*59,0],[512+s*150,53],[512+s*91,79],[512+s*132,89],[512,191]);line(d,3,[512+s*132,89],[512,191])}belt(197);break
}
edge(291,one(19,2,24)?w:g)
})
area(0,300,1024,300,[one(11,16,22)?w:l,c,c],()=>{
if(one(0,1,23))garden(1024,300)
if(one(3,20,8))scatter(1024,300,56)
if(one(4,9))clouds(1024,300)
if(one(10,27)){for(let x=30;x<1024;x+=211)branch(x,279,1.25,.3,i===27?l:b)}
if(one(2,7)){band(0,300,c);band(228,13,w);band(255,5,w)}
if(one(11,22)){band(0,300,i===11?c:w);for(let x=0;x<1024;x+=32)rect(x,0,4,300,'#160f2030')}
if(one(12,28))tartan(1024,300)
if(i===13)for(let k of [27,994]){rect(k,0,5,300,g);for(let y=27;y<=276;y+=44)button(k,y,9)}
if(i===16){band(0,300,w);for(let x=0;x<1024;x+=33)rect(x,0,6,300,d);pocket(414,101,179,c)}
if(i===18){band(0,300,w);pocket(189,70,140,c);pocket(706,70,140,c)}
if(i===25){band(0,300,c);for(let x=0;x<1024;x+=70){diam(x)}function diam(x){leaf(x,280,91,.26,g);leaf(x,264,68,-.53,b)}}
if(i===29){for(let x=0;x<1024;x+=128){rect(x,0,103,300,w);rect(x,222,103,29,b)}}
if(i===20){for(let x=0;x<1024;x+=64)dot(x,252,14,w)}
edge(273);edge(286)
},20)
area(0,600,400,256,[one(2,11,12,18)?w:l,one(2,11,12,18)?w:c,c],()=>{
if(one(0,1,23))garden(400,256)
if(one(3,15,20))scatter(400,256,15)
if(one(9,4))clouds(400,256)
if(i===5)plaid(400,256,47)
if(i===17){band(101,51,b);band(113,24,g)}
if(i===24)knit(400)
if(one(6,8,14))for(let x of [98,302])badge(x,119,38)
if(one(21,26,29)){for(let y of [76,118,160])line(g,7,[0,y],[200,y+30],[400,y]);band(132,10,b)}
if(i===27)branch(200,206,.86,.44,l)
band(202,54,one(19,5,24,4,15)?w:one(1,11,6,26)?b:d)
pip(209);edge(243)
},8)
area(400,600,300,256,[one(8,6,14,22)?w:one(19,15,4)?l:d,one(8,6,14,22)?w:one(19,15,4)?c:d,d],()=>{
if(i===15)scatter(300,250);if(i===29){for(let y of [74,125,176]){band(y,24,c);edge(y+3,g)}}
if(i===16)for(let x=0;x<300;x+=13)for(let y=0;y<256;y+=13)if((x+y)%26)rect(x,y,12,12,w)
if(one(6,17,29)){band(142,48,b);band(153,23,g)}
if(one(5,21)){pocket(118,20,63,d);for(let x of [47,202])for(let y of [149,157,169])line(i===5?'#98c3cf':w,4,[x,y],[x+45,y-8])}
if(one(4,19,8,26))for(let x of [53,225])rect(x,0,13,242,i===19?w:g)
band(219,35,one(4,19)?w:one(6,8,14,17,26)?b:d);edge(225)
},8)
if(i===25)area(400,600,300,256,[w,"#eedfcf",w],()=>{for(let y=29;y<220;y+=39)for(let x=18;x<300;x+=49)dot(x+(y%2)*23,y,3,dark,6);band(232,24,g);edge(222,c)},7)
area(700,600,324,256,[one(15,20)?b:one(6,14,19,29)?w:c,one(15,20)?l:one(6,14,19,29)?w:d,d],()=>{
band(190,65,one(6,19,15,20,26)?w:d);edge(194)
if(i===23){band(0,168,'#ebbc93');for(let s of [-1,1])line(c,22,[162,137],[162+90*s,45]);button(162,117,15)}
else if(one(0,1,9,11,20,25))flower(162,121,44,g)
else if(one(5,13,21,22,28)) {band(59,31,b);button(150,75,19)}
else if(one(26,29)){band(141,16,g);hex(162,71,33,b)}
else for(let s of [-1,1])for(let y of [39,71,103])line(w,6,[119,y],[204,y+20*s])
edge(16)
},7)
;[c,l,w,d,b,g,b,'#fff9ec'].forEach((v,j)=>area(j*128,856,128,168,[v,v,v],()=>{},2))
return cv
}

function dress(T,a,i,canvas){
// Narrow only the dressed rig. Restore both arm pivots on unequip.
const pivots=a.arms.slice(),oldX=pivots.map(arm=>arm.position.x)
const one=(...v)=>v.includes(i),narrow=!one(4,6,17,29)
const len=[228,202,115,234,221,188,246,247,177,222,232,205,90,241,241,222,188,242,232,0,79,210,68,123,243,220,233,232,229,239][i]
const pants=!one(0,1,2,3,9,11,12,20,22,25)
pivots.forEach((arm,j)=>arm.position.x=oldX[j]*(narrow ? .821 : .92))
const saved=[],parts=[],pi=Math.PI,{sin,cos}=Math
function hide(o){saved.push([o,o.visible]);o.visible=false}
a.torso.children.filter(x=>x.name.startsWith('outfit-')).forEach(hide)
a.arms.forEach((arm,j)=>arm.children.forEach((x,k)=>{if(x!==a.hands[j]&&x.isMesh)hide(x)}))
a.legs.forEach(leg=>leg.children.forEach((x,k)=>{if(k||(pants&&i!==23))hide(x)}))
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
const end=[143,132,101,114,50,26,-7,103,65,146,160,152,121,108,33,1,95,-6,85,41,114,68,134,12,-5,135,44,109,118,116][i]
const R=one(4,6,17,23,24,28,29)?209:one(0,1,3,9,10,11,20,25)?173:190
ring(body,24,[[434,90,78],[403,154,119],[359,173,147],[285,184,162],[(end+277)/2,R,158],[end+14,R+8,R*.87],[end,R+4,R*.86]])
if(pants&&end>40)ring(one(4,19)?0:i===8?2:3,16,[[end+8,R,R*.85],[40,183,145],[-15,136,97]])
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
function backPanel(col,y,end,w,flare,bump=30,split=0){
 const back=surface()
 grid(col,14,8,(q,t)=>{
 let x=(q-.5)*2*(w+t*flare),Y=y-(y-end)*t+split*t*t*Math.abs(2*q-1)
 let Z=back(x,Y,-1)
 if(!Z)Z=-Math.sqrt(Math.max(400,180*180-x*x))*.85
 return [x,Y,Z-6-bump*t*t-4*sin(q*pi*8)*t]})}
function epaulette(col,s,r,fringe){
 orb(col,s*166,354,0,r,45,88,-s*.36,10,5)
 if(fringe)for(let k=0;k<5;k++)orb(5,s*(185+8*k),331-4*k,65-12*k,6,31,7,-s*.19,5,3)}
function tank(s,col){
 ring(col,10,[[347,19,19,s*64,-157],[323,55,55,s*64,-165],[136,54,54,s*64,-174],[101,39,43,s*64,-169],[98,1,1,s*64,-165]])
 ring(3,10,[[208,56,58,s*64,-172],[181,56,58,s*64,-172]])}
const surfaceFront=surface()
switch(i){
case 0:flare(156,-197,183,294,10,.02,0,8);flare(157,-90,194,274,8,.02,.72,19,2);band(184,189,38,4);tie(4,43,162,42,1,168);backPanel(4,387,-107,95,54,19,61);break
case 1:flare(152,-196,184,242,8,.009);band(218,193,78,4);tie(4,0,190,118,-1,101);brooch(0,176,3,15);break
case 2:flare(119,-106,201,284,18,.046,0,0,skirt,54);backPanel(skirt,413,218,106,19,2);tie(4,0,298,52,1,107);break
case 3:flare(129,-201,183,277,10,.027);flare(396,235,145,236,7,.024,.43,22,3);brooch(0,301,4,26);break
case 4:band(70,221,31,2);for(let k=0;k<16;k++){let r=pi*k/8;orb(2,210*sin(r),50,185*cos(r),45,23,28,0,6,3)}for(let s of [-1,1])epaulette(2,s,68,false);brooch(0,86,4);break
case 5:flare(406,300,138,191,4,.03,0,21,0);brooch(0,72,4,26);break
case 6:band(404,170,44,3);for(let s of [-1,1])tank(s,2);ring(3,8,[[368,82,36,0,-169],[339,114,58,0,-170],[109,114,58,0,-170],[86,81,30,0,-164],[85,1,1,0,-164]]);ring(2,8,[[298,117,61,0,-172],[149,117,61,0,-172]]);orb(4,0,227,-233,40,40,8,0,10,4);break
case 7:flare(117,-184,199,235,6,.013,1.22,31,skirt,30);tie(2,0,361,59);break
case 8:for(let s of [-1,1])epaulette(5,s,64,true);flare(87,-68,201,238,10,.022,.95,11);break
case 9:for(let s of [-1,1]){let C=surface();grid(5,4,10,(q,t)=>{let x=s*(129-64*t+17*q),y=386-199*t;return[x,y,C(x,y)+4]})}flare(164,-198,187,304,12,.025);flare(161,-131,201,292,10,.017,.59,22,3);brooch(0,180,4);for(let k=-3;k<=3;k++){let x=k*19;const cloth=surface();grid(5,2,6,(q,t)=>{let X=x+7*q,Y=144-t*(183-27*Math.abs(k));return[X,Y,cloth(X,Y)+6]})}break
case 10:flare(176,-155,191,261,9,.015,.29,19);band(208,190,46,3);brooch(-109,148,4,27);break
case 11:flare(165,-187,187,292,14,.036,0,5,skirt,42);tie(0,0,307,59,1,103);break
case 12:flare(132,-101,199,262,14,.032,0,0,skirt,42);orb(3,0,84,171,74,62,26);orb(1,0,111,187,68,27,16,0,8,4);brooch(0,102,5,13);break
case 13:for(let s of [-1,1])epaulette(5,s,57,true);flare(126,-174,202,284,10,.016,.59,18);band(406,169,33,4);brooch(0,157,0,30);break
case 14:for(let s of [-1,1])epaulette(5,s,60,true);band(409,153,23,4);brooch(86,247,4,19);break
case 15:band(403,153,22,2);break
case 16:flare(130,-146,195,244,8,.009,0,0,skirt,32);tie(4,0,359,47,1,75);break
case 17:band(415,154,42,3);orb(3,-94,263,139,40,59,23,0,8,4);orb(3,-118,320,115,7,38,9,0,6,3);break
case 18:flare(111,-111,201,243,8,.011,.37);break
case 19:band(408,150,20,2);break
case 20:for(let k=0;k<3;k++)flare(128+k*6,-86+33*k,180+k*7,303+9*k,12,.034,0,13,k===1?2:skirt,36);tie(4,0,129,69,-1,78);break
case 21:flare(406,294,132,197,6,.014,.78,8,3);break
case 22:flare(150,-116,190,246,18,.023);flare(403,256,132,198,8,.007,0,2,4);band(299,193,15,5);brooch(0,257,4);{let cloth=surface();grid(4,6,9,(q,t)=>{let x=(q-.5)*(70+57*t),y=145-t*222;return[x,y,cloth(x,y)+5]})}break
case 23:for(let k=0;k<13;k++){let r=k*pi/12,x=141*cos(r),y=387-110*sin(r);orb(k%2?4:2,x,y,surfaceFront(x,y)+3,19,20,12,0,6,3)}break
case 24:band(424,154,49,0);break
case 25:flare(153,-220,188,318,10,.021);flare(403,-238,145,348,10,.019,2.14,14,leg);flare(410,308,131,204,12,.03,.59,9,2);for(let k=0;k<18;k++){let r=.76+k*.28;orb(3,187*sin(r),334,166*cos(r),6,10,6,0,6,3)};brooch(0,162,4,29);break
case 26:band(422,151,43,3);band(392,166,9,5);brooch(0,323,5,32);for(let s of [-1,1])tank(s,3);break
case 27:flare(121,-76,198,224,6,.008,.15);band(412,149,21,3);break
case 28:flare(141,-122,200,255,7,.012,.34,0,0);flare(412,314,128,202,5,.02,0,9,skirt);break
case 29:for(let s of [-1,1]){orb(2,s*197,252,-177,33,127,44,-s*.48,8,4);orb(4,s*208,270,-203,17,77,25,-s*.48,8,4)}flare(146,8,207,247,10,.04,.31,12);brooch(0,318,4,34);for(let s of [-1,1]){epaulette(2,s,84,false);tank(s,3);orb(4,s*69,111,-196,28,22,32,0,8,4)}break
}
commit(a.torso,'torso')
for(let k=0;k<2;k++){
 let s=k?1:-1
 if(i!==19){
 const puff=one(4,8,12,20,25)
 const top=puff?93:78,rad=one(6,17,29)?89:puff?87:72
 const wide=one(0,1,9,11),z=wide?120:one(4,6,17,25,29)?87:one(2,12,20,23)?65:69
 ring(sleeve,14,[[52,26,36,-82*s],[38,58,68,-38*s],[13,top,80,-14*s],[-34,rad,rad,8*s],[-len*.6,rad,rad,13*s],[-len*.79,z,z,wide?31*s:10*s],[-len*.94,z,z,wide?43*s:8*s],[-len,z,z,wide?43*s:8*s],[-len-3,49,48]],puff?7:6,puff?.032:.008,([x,y,Z,q,v],r,t)=>[x,y-(wide?58:3)*s*sin(r)*t*t,Z,q,v])
 }else{ring(2,14,[[26,49,55,-26*s],[11,65,64,-12*s],[-1,60,57],[-7,50,51]])}
 commit(a.arms[k],k?'arm_R':'arm_L')
}
for(let k=0;k<2;k++){
 let cuff=one(19,23)?-108:one(13,17,29,4)?-159:-211
 if(pants){
 let r=one(4,6,19,23,27,29)?106:85
 ring(leg,16,[[84,85,106],[31,97,129],[-28,99,119],[cuff+46,r,104],[cuff+23,r,95],[cuff,one(4,6)?81:r,88],[cuff-3,60,60]],7,.012)}
 let Y=one(5,13,17,21,24,29)?-148:one(4,6,8,10,14,26)?-186:one(15,20,23)?-276:-245
 if((!pants||Y<cuff)&&i!==23)ring(one(20,22)?2:one(11,3,25)?3:2,12,[[pants?cuff+13:-129,67],[(Y+(pants?cuff:-129))*.5,68],[Y-17,64]])
 if(i===19){for(let y of [-128,-148])ring(0,12,[[y,69],[y-9,69]])}
 if(i===20)for(let s of [-1,1])ring(4,12,[[-178,69],[-192,69]],0,0,([x,y,z,q,t],r)=>[x,y+37*sin(r)*s,z,q,t])
 let B=one(6,17,24,29)?91:one(15,20,23)?71:80
 ring(boot,14,[[Y,B],[Y-10,B+2],[(Y-296)/2,B,90,0,12],[-293,B,104,0,28],[-312,B+1,110,0,31],[-332,B-3,105,0,32],[-332,1,1,0,32]])
 if(i===24)ring(2,14,[[-139,78],[-151,98],[-182,98],[-187,82]])
 if(i===29)ring(2,8,[[-162,85],[-197,103],[-227,89]])
 if(i===15)orb(4,0,-281,114,47,34,27,0,8,4)
 commit(a.legs[k],k?'leg_R':'leg_L')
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
return {count,parts,pose,dispose(){restoreHands();pivots.forEach((arm,j)=>arm.position.x=oldX[j]);parts.forEach(o=>{o.parent.remove(o);o.geometry.dispose()});mat.dispose();tex.dispose();a.legs.forEach((x,j)=>x.children[0].material=prev[j]);saved.forEach(([o,v])=>o.visible=v)}}
}

const slots=[0, 1, 2, 3, 4, 5, 6, 7, 8, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31]
return {index:v=>slots.indexOf(v-18),artwork,dress,base:i=>catalog[i][1],names:catalog.map(c=>c[0])}
})()
