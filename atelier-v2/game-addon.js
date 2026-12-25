const SilkV2=(()=>{
const catalog=[
['莓果甜點師','ae3856 f2959e fff1d3 642537 e75c72 f6bf69'],
['向日園丁','286078 6ab1b8 ffeeb1 153b57 ed9e2e f8ca47'],
['黑鍵奏鳴','30283b 746680 fff4db 191626 b33341 e7c782'],
['山城郵差','277463 61afa5 f6e3ba 193448 954726 f4c375'],
['幽默小丑','ca233c ff5655 ffeee1 232335 4078a1 efbd68'],
['海獺拾貝','9e5736 d19159 fff0ce 532e25 339993 ffd185'],
['珍珠人魚','298e99 98e6e0 fff5e3 315488 b47fc7 ffe298'],
['雨蛙散步','76a939 c4da56 fff6cd 275d53 f4b92e ffd778'],
['南島假期','ed6542 fea24c fff1ce 126475 46b595 ebd674'],
['深海探測','17556a 3d929f e9f6ea 1e2b3a eb8724 f7ca74'],
['元宵花鼓','b32035 f05b37 ffedc6 582135 f59930 f9c458'],
['竹林熊貓','363945 899798 fff8e7 22222e 5e9b7c e6be61'],
['青竹居合','38645d 7cbb98 e7e9cb 192b3e 9c4030 d6ba79'],
['丹頂雲裳','a62739 dc4650 fff5dc 272337 242433 eab565'],
['碧鱗龍衛','11685e 4fc397 fff1c5 193244 b53430 e6b357'],
['初雪絨衣','6b81bb acdbef fff7e8 34466f dd5268 d6be90'],
['發條工匠','78442f c87e3d ffe9bd 39263b 218a8a efba61'],
['馬戲糖球','753c92 cd79bf fff1c9 432761 e83e68 ffc458'],
['星環漫遊','514397 7e83e8 f4f2ff 211e4a 4edadd fdd38b'],
['夜幕蝙蝠','43234e 865592 f5dfea 25172f a82c5d f4cd7c']
].map(([name,x])=>[name,...x.split(' ').map(h=>'#'+h)])
// Preserve the original luminance contrast. Neutral embroidery and metal are fixed.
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
const palettes=[
['#1e575a','#95cbb8','#f8edd7','#133946','#f29656','#e3d39c'],
['#233050','#736cc0','#fff0d6','#19203e','#307078','#ffda82'],
['#dd5a68','#ffa6a2','#fff0d4','#9f2848','#c33453','#ffd390'],
['#c27323','#ffbb46','#ffe7bb','#3f4834','#934423','#ffcd70'],
['#312538','#b73133','#f8dfbf','#201c2d','#ab2130','#f2bc70']]
let [c,l,w,d,b,g]=dye(i<5?palettes[i]:catalog[i-5].slice(1),hue),cv=document.createElement('canvas');cv.width=cv.height=1024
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
if(i>=5){
const j=i-5,one=(...v)=>v.includes(j)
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
area(0,0,1024,300,[one(1,5,11,12,13,16)?w:l,one(1,5,11,12,13,16)?w:c,one(1,5,11,12,13,16)?w:c],()=>{
switch(j){
case 0:plaid(1024,300,48);shape(w,[390,0],[634,0],[586,205],[438,205]);for(let x of [467,557])for(let y of [75,132,184])button(x,y,10);band(220,80,c);edge(239);break
case 1:stripes('#d39b4277',31);for(let s of [-1,1])strap(512+116*s,0,512+69*s,140,38,c);rect(412,90,200,212,c);pocket(460,149,104,d);sun(518,211,43);for(let x of [440,584])button(x,101,12);break
case 2:vneck(207,w);for(let s of [-1,1]){shape(d,[512+s*130,0],[512+s*100,94],[512+s*122,90],[512,220]);line(g,3,[512+s*105,105],[512,220])}for(let y of [84,136,182])button(512,y,8);belt(240);break
case 3:for(let x of [395,563])pocket(x,112,72,c);vneck(93,d);strap(343,0,668,300,36,b);strap(858,0,1080,300,36,b);belt(251);break
case 4:band(85,86,w);diamonds(1024,168,21,d);band(0,84,c);band(169,135,c);rect(500,0,24,300,d);rect(510,0,4,300,g);badge(587,78,32);belt(242);break
case 5:{
band(0,300,c)
for(let k=0;k<68;k++){let x=k*79%1024,y=26+k*47%270;dot(x,y,2,'#ffdeac3a',5,.36)}
dot(512,250,104,w,116);dot(512,144,68,w,58)
for(let u of [-1,1]){
 dot(512+u*83,105,16,'#422321',20);dot(509+u*83,97,5,'#fffcf0')
 dot(512+u*106,144,19,'#f39b7c',9)
 for(let k of [-1,0,1])line(d,2,[512+u*44,146+9*k],[512+u*88,151+16*k])
 line(d,4,[512,140],[512+u*9,164,512+u*24,148])
}
dot(512,129,19,d,12);dot(506,124,6,w,3)
for(let k=0;k<7;k++)dot(78+k*142,283,4,g)
break}
case 6:waves(1024,300);for(let s of [-1,1]){dot(512+s*50,111,62,b,80,s*.48);for(let k=0;k<5;k++)line(w,3,[512,182],[512+s*(12+24*k),60+6*k])}for(let x=320;x<=714;x+=24)dot(x,209+40*Math.cos((x-512)*.009),9,w);break
case 7:band(143,157,l);dot(513,175,85,w,115);line(d,6,[469,111],[513,148,557,111]);for(let x of [449,575])dot(x,116,16,'#ed9074',9);break
case 8:for(let x=0;x<1024;x+=110){branch(x,238,.54,.5,d);flower(x+50,75,31,w);flower(x+94,162,29,g)}vneck(104,d);for(let y of [122,178,234])button(512,y,8);break
case 9:for(let s of [-1,1])strap(512+s*120,0,512+s*88,300,37,d);belt(207);cog(512,102,71);badge(512,102,39);break
case 10:diamonds(1024,300,25,'#f9c77545');linesButton();belt(232);break
case 11:for(let s of [-1,1]){dot(512+66*s,112,36,d,51,s*-.53);dot(512+58*s,106,13,w);branch(512+s*178,257,.9,s*.55,b)}dot(512,162,23,d,15);line(d,6,[478,181],[512,213,546,181]);break
case 12:strap(372,0,574,207,44,d);strap(647,0,408,205,48,c);branch(617,180,.92,.3,c);belt(201);band(253,49,d);break
case 13:for(let x=0;x<=1024;x+=128)flower(x,128,32,l);vneck(161,d);strap(643,0,396,218,24,c);belt(211);break
case 14:waves(1024,300);vneck(83,d);badge(512,116,42);belt(226);break
case 15:for(let y of [60,166])for(let x=0;x<=1024;x+=102)snow(x,y,39);band(222,88,w);edge(247,c);break
case 16:for(let s of [-1,1]){shape(c,[512+s*86,0],[512+s*210,0],[512+s*221,283],[512,296],[512,186]);for(let y of [112,162,212])button(512+s*66,y,8)}cog(610,184,45);belt(253);break
case 17:diamonds(1024,300,42,b);for(let y of [69,147,225]){dot(512,y,24,w);button(512,y,11)}break
case 18:for(let k=0;k<43;k++)star(137*k%1024,83*k%251,6+k%12);dot(512,129,59,b);line(g,7,[410,158],[510,105,621,101]);band(237,33,b);break
case 19:vneck(213,w);for(let k of [84,129,174])button(512,k,7);belt(228);break}
})
area(0,300,1024,300,[c,l,c],()=>{
if(j===0){plaid(1024,300,61);shape(w,[340,0],[684,0],[720,338,304,338,340,0]);flower(512,169,41,c);branch(457,195,.56,-.2,b)}
if(j===1)for(let x of [415,600])pocket(x-38,55,80,c)
if(j===2){band(112,170,w);for(let x=0;x<1024;x+=32){rect(x,112,3,173,d);if((x/32)%7!==2&&(x/32)%7!==6)rect(x-8,112,16,104,d)}}
if(j===3){shape(w,[32,10],[990,10],[990,289],[32,289]);line(b,12,[32,14],[512,195],[985,14]);dot(512,186,42,b)}
if(j===4||j===17)diamonds(1024,300,46,j===4?d:b)
if(j===5){band(226,32,w);band(265,10,w)}
if(j===6||j===14)waves(1024,300)
if(j===7){for(let k=0;k<27;k++){let x=k*173%1024,y=30+k*121%207;dot(x,y,9,w,14,.4)}band(238,51,b)}
if(j===8)stripes(w,44)
if(j===9)for(let x=0;x<1024;x+=100)strap(x-80,0,x+80,300,42,b)
if(j===10)for(let x=0;x<1024;x+=128){flower(x,139,53,g);flower(x+62,224,23,w)}
if(j===11)for(let x=0;x<=1024;x+=110)branch(x,249,1.5,.6,w)
if(j===12){band(0,300,d);for(let x=0;x<1024;x+=57)rect(x,0,6,300,c);branch(626,250,1.46,.59,g)}
if(j===13){band(0,300,w);for(let x=0;x<1024;x+=128){leaf(x,275,238,.29,d);leaf(x+58,264,137,.38,c)}}
if(j===15)for(let x=0;x<=1024;x+=85)snow(x,148,28)
if(j===16)for(let x=0;x<1024;x+=119)cog(x,153,52)
if(j===18||j===19){for(let k=0;k<45;k++)star(k*71%1024,k*43%272,8);for(let x=0;x<1024;x+=128)line(g,3,[x,0],[x+48,110,x,279])}
edge(283)
},16)
area(0,600,400,256,[one(0,1,5,11,16)?w:l,one(0,1,5,16)?w:c,c],()=>{
if(j===5){band(0,240,c);band(184,63,b);edge(192)}
if(one(1,8))stripes(j===1?'#dfa741':c,42)
if(one(0,10,13))for(let x=0;x<400;x+=94)flower(x,147,32,j===0?l:g)
if(j===17)diamonds(400,256,31,d)
if(j===4){
 band(0,148,c)
 for(let m=0;m<8;m++){
  let x=m*50
  rect(x+1,0,4,148,'#5014224a')
  rect(x+21,0,10,148,'#ffe6ce22')
  line(g,1.5,[x+3,2],[x+3,141])
 }
 band(132,24,d);edge(136);edge(151)
}
if(one(6,14))waves(400,240)
if(one(12,11))branch(199,186,1.2,.31,w)
if(one(9,16))cog(202,135,46)
if(one(15))snow(198,130,51)
if(one(18,19))for(let x=0;x<400;x+=64)star(x,112,26)
band(202,54,one(15,7)?w:d);edge(212);edge(243)
},7)
area(400,600,300,256,[j===1?c:d,j===1?l:one(4,8,9,17)?c:d,d],()=>{
if(one(1,3,9,16))pocket(121,45,71,c)
if(j===8)for(let x=0;x<300;x+=70)flower(x,86,17,w)
if(j===5){band(0,213,c);band(180,30,b);edge(189)}
if(one(4,17))line(w,15,[74,0],[74,247])
if(j===12)for(let x=0;x<300;x+=25)rect(x,0,5,256,c)
band(208,48,one(11,15)?w:c);edge(210)
},7)
area(700,600,324,256,[one(5,7,9,10)?b:c,one(0,5,8,15)?w:d,d],()=>{
edge(21);band(195,65,d);edge(201)
if(one(0,6,10,13))flower(162,99,31,w)
else if(one(4,9,14,16,18))badge(162,71,24)
else for(let s of [-1,1])for(let y of [39,71,103])line(w,6,[124,y],[200,y+20*s])
},7)
;[c,l,w,d,b,g,b,'#fff9ec'].forEach((v,j)=>area(j*128,856,128,168,[v,v,v],()=>{},2))
return cv
}
area(0,0,1024,300,[i===0?w:c,i===0?w:i===2?l:i===3?l:c,i===0?w:c],()=>{
if(i===0){branch(595,144,.67,.48,'#7fa99a');strap(418,-20,560,163,23,c);strap(603,-20,409,212,34,c);strap(598,-20,404,212,20,w)}
if(i===1||i===4){
shape(w,[414,-5],[610,-5],[i===1?565:470,219],[i===1?459:470,219])
for(let s of [-1,1]){let X=512+s*112;line(g,4,[X,0],[512+s*66,214]);for(let j=0;j<3;j++)button(512+s*(105-j*9),90+j*48,7)}
if(i===1){for(let s of [-1,1])shape(b,[512,47],[512+44*s,140],[512+15*s,161],[512,97]);button(512,47,19)}
else {strap(604,0,449,200,32,b);flower(591,113,25,g)}}
if(i===2){for(let s of [-1,1]){shape(w,[512,0],[512,102,512+s*97,90,512+s*111,0]);line('#d5866e',2,[512,15],[512+s*15,95,512+s*92,86,512+s*105,0]);leaf(512,165,39,.81*s,w)}flower(512,85,24,c);button(512,123,7)}
if(i===3){
rect(427,0,170,300,d);pocket(549,87,62,c);pocket(454,134,69,'#677052');branch(488,198,.31,.52,g)
strap(379,-5,634,279,29,b);strap(859,0,1080,300,29,b);strap(-165,0,56,300,29,b);edge(278)
}else{band(205,95,i===2||i===4?b:d);edge(211);band(242,13,i===0?b:i===2||i===4?l:c);edge(284);if(i===1){button(474,246,9);button(550,246,9)}}
})
area(0,300,1024,300,[d,i===0?c:i===1?l:i===2?l:c,i===2?'#fa8584':i===1?'#655da5':c],()=>{
if(i===0){
for(let x of [70,243,510,659,840])branch(x,261,1,.67,'#92b999')
shape('#a0c6a9',[0,0],[660,0],[553,149,300,300],[0,300]);line(w,4,[660,0],[553,149,300,300]);branch(434,183,.72,.91,w);branch(237,262,.98,.74,w)
line(g,3,[531,0],[380,151,0,197]);edge(282)}
if(i===1){rect(0,0,1024,300,"#8987e53a");moon(216,133,68);for(let k=0;k<25;k++)star((113*k+17)%1000,40+(k*47)%194,5+k%4*3);line(g,2,[74,189],[156,211],[268,224],[341,179],[438,204]);for(let [x,y] of [[74,189],[156,211],[268,224],[341,179],[438,204]])star(x,y,17);edge(280);line(g,5,[7,0],[7,300]);line(g,5,[1017,0],[1017,300])}
if(i===2){for(let x=0;x<1050;x+=128){
for(let s of [-1,1]){line('#b637524a',5,[x+64*s,1],[x+55*s,203,x,289]);line('#ffe7caaa',2,[x+59*s,20],[x+49*s,195,x,282]);leaf(x+s*22,136,20,s*.52,w)}
flower(x,199,34,w);flower(x+46,86,12,w)}edge(285,w)}
if(i===3){pocket(280,34,226,b);pocket(540,34,226,b)}
if(i===4){for(let x=0;x<1100;x+=128){leaf(x,256,236,.28,l);leaf(x-10,285,170,-.33,g);dot(x+6,208,9,w)}edge(279)}
},16)
area(0,600,400,256,i===0?[w,w,l,c]:i===2?[w,w,'#f3cebd']:i===3?[l,c,l]:[c,c,d],()=>{
if(i===0){
for(let x of [0,200,400])for(let s of [-1,1]){
line(w,3,[x,64],[x+96*s,90,x+121*s,251,x+48*s,199],[x+11*s,166,x,64]);line(w,2,[x,64],[x+22*s,132,x+81*s,207])
for(let j=0;j<4;j++)line(w,1.4,[x+12*s+j*13*s,104+j*21],[x+44*s+j*12*s,92+j*20])}edge(230)}
if(i===1){band(184,72,d);edge(194);edge(229);button(200,211,10)}
if(i===2){for(let x of [0,100,200,300,400]){flower(x,120,33,l);leaf(x+23,96,42,.6,c)}band(193,25,l);edge(207,w)}
if(i===3){pocket(223,49,64,c);band(172,84,w);edge(182,b)}
if(i===4){for(let x of [0,200,400])for(let s of [-1,1]){
leaf(x,61,180,s*2.88,g);leaf(x,58,161,s*2.86,l);leaf(x,86,146,s*2.56,w);leaf(x,82,130,s*2.54,l);dot(x+41*s,184,8,g)}edge(239)}
},8)
area(400,600,300,256,i===1?[w,'#fce5c4','#ceab85']:i===3?[d,'#727752',d]:i===4?[d,c,d]:[w,w,'#dbc4aa'],()=>{
if(i===3){pocket(124,42,75,d);branch(155,111,.41,.51,w);band(181,75,'#90916b');edge(196,w)}
else{edge(198,i===2?l:g);if(i===1||i===4){line(g,4,[74,0],[74,223]);line(g,4,[226,0],[226,223])}if(i===2)band(215,20,l)}
},8)
area(700,600,324,256,[i===0?l:i===2?l:i===3?b:d,i===0?c:i===2?c:i===3?'#c17b45':c,d],()=>{
edge(18);band(205,55,d);edge(206)
if(i===1)line(g,6,[65,29],[150,36,162,135],[174,36,259,29])
if(i===0||i===2){dot(162,50,65,w,59);band(59,21,c);flower(162,109,27,w)}
if(i>=3)for(let j=0;j<3;j++)for(let s of [-1,1])line(i===3?w:l,8,[162-39*s,25+j*25],[162+39*s,53+j*25])
},6)
;[c,l,w,d,b,g,i===2?'#ffdfba':b,'#fff9ec'].forEach((v,j)=>area(j*128,856,128,168,[v,v,v],()=>{if(j===4){line('#fff1bd77',2,[0,15],[128,15]);line('#fff1bd77',2,[0,151],[128,151])}},2))
return cv}

function dress(T,a,i,canvas){
// Narrow only the dressed rig. Restore both arm pivots on unequip.
const pivots=a.arms.slice(),oldX=pivots.map(arm=>arm.position.x)
const narrow=i===0||i===7
pivots.forEach((arm,j)=>arm.position.x=oldX[j]*(narrow ? .821 : .92))
const saved=[],parts=[],pi=Math.PI,{sin,cos}=Math
function hide(o){saved.push([o,o.visible]);o.visible=false}
a.torso.children.filter(x=>x.name.startsWith('outfit-')).forEach(hide)
a.arms.forEach((arm,j)=>arm.children.forEach((x,k)=>{if(x!==a.hands[j]&&x.isMesh)hide(x)}))
a.legs.forEach(leg=>leg.children.forEach((x,k)=>{if(k||[1,4,6,7,9,14,16,17,19,21,23,24].includes(i))hide(x)}))
let prev=a.legs.map(x=>x.children[0].material)
a.legs.forEach((x,j)=>x.children[0].material=a.hands[j].material)
let tex=new T.CanvasTexture(canvas);tex.encoding=T.sRGBEncoding;tex.anisotropy=4
let mat=new T.MeshStandardMaterial({map:tex,roughness:.85,side:T.DoubleSide})
let capeStart=-1,capeEnd=-1;let p=[],u=[],f=[],count=0
function commit(parent,name){
if(narrow&&parent===a.torso){
 for(let k=0;k<p.length;k+=3){
  let t=Math.min(1,Math.max(0,(p[k+1]-.195)/.214))
  p[k]*=1-.159*t*t*(3-2*t)
 }
}
if(i!==9&&(parent===a.arms[0]||parent===a.arms[1])){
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
function bow(x,y,z,k){
const cloth=surface()
z=cloth(x,y)+3
for(let s of [-1,1]){
grid(4,6,5,(q,t)=>{
 const X=x+s*k*(7+q*(51+13*sin(pi*t))),Y=y+k*((.5-t)*(26+49*sin(q*1.88))+13*q)
 return [X,Y,cloth(X,Y)+3+k*(15*sin(pi*t)+9*sin(pi*q))]})
grid(4,3,6,(q,t)=>{
 const X=x+s*k*(7+q*30+20*t),Y=y-k*(9+99*t-13*q*t)
 return [X,Y,cloth(X,Y)+5+4*sin(q*pi)+2*t]})}
orb(4,x,y,z+10,19*k,21*k,18*k,0,8,4)}
if(i>=5){
const j=i-5,one=(...ids)=>ids.includes(j),pants=one(1,2,3,4,5,8,9,11,12,14,16,18,19)
let bottom=[120,2,80,0,25,12,126,29,10,15,129,-5,121,128,94,86,61,104,56,97][j]
let width=one(1,3,4,5,8,9,11,7,15)?222:one(2,10,13,16,6)?178:199
ring(body,24,[[434,88,85],[403,157,125],[350,177,145],[274,185,160],[(275+bottom)*.5,width,168],[bottom+12,width+8,width*.89],[bottom,width,width*.86]],0,0,([x,y,z,q,v],r,t)=>[x,y,z,q,v])
function trimBand(y,r,col,h=25,z=0){ring(col,20,[[y+8,r-15,r*.83,0,z],[y,r,r*.89,0,z],[y-h,r+2,r*.89,0,z],[y-h-6,r-13,r*.83,0,z]])}
function flare(tile,start,end,top,hem,F=8,pleat=.02,scallop=0,N=32,cut=0,bias=0){
 grid(tile,N,4,(q,t)=>{
 let r=cut?cut+q*(pi*2-2*cut):(q-.5)*2*pi
 let z=cos(F*r),R=(top+(hem-top)*Math.pow(t,.75))*(1+pleat*z)
 return [sin(r)*R,start-t*(start-end)-t*t*(scallop*z+bias*sin(r)),R*.89*cos(r)]})}
function scarf(color){ring(color,20,[[431,109,100],[410,158,134],[371,178,150],[345,173,146]],0,0,([x,y,z,q,v],r,t)=>[x,y+16*sin(r)*t,z,q,v])}
function gem(x,y,z,r,col){z=surface()(x,y,z<0?-1:1)+(z<0?-3:3);orb(5,x,y,z,r,r,10,0,8,4);orb(col,x,y,z+10,r*.68,r*.72,8,0,8,3)}
function strap3(col,sign=1){
 const cloth=surface()
 grid(col,3,18,(q,t)=>{let x=sign*(t*246-105)+34*(q-.5),y=410-332*t
 return [x,y,cloth(x,y)+4]})}
function tail(col,s,x,y,z,len,wd){
 const cloth=surface()
 grid(col,4,12,(q,t)=>{
 const X=s*(x+t*44+wd*(q-.5)),Y=y-t*(len-23*Math.abs(q-.5))
 return [X,Y,cloth(X,Y)+6+4*sin(q*pi)]})}
function pauldron(col,s,r){orb(col,s*181,356,0,r*.91,r*.65,r*.98,-s*.26,10,5)}
if(pants&&bottom>40)ring(3,18,[[bottom+6,width,width*.88],[37,196,152],[1,173,113],[-14,95,75]])
switch(j){
case 0:flare(2,120,-134,178,287,12,.035,9,48);flare(skirt,125,-105,190,305,10,.016,11,40);bow(0,128,191,.88);break
case 1:orb(0,0,230,-183,134,138,62,0,16,7);for(let z=0;z<10;z++)orb(5,53*sin(z*.628),230+53*cos(z*.628),-239,18,33,10,-z*.628,7,4);orb(3,0,230,-249,34,34,11);break
case 2:flare(skirt,118,-165,192,251,8,.014,17,32,.89);bow(0,343,172,.84);{const back=surface();for(let s of [-1,1])grid(3,4,8,(q,t)=>{const x=s*(20+85*q),y=360-t*(208-43*q);return[x,y,back(x,y,-1)-5]})}break
case 3:{
 strap3(4)
 const start=p.length
 orb(4,106,78,167,89,77,40,.15,12,6)
 grid(skirt,10,6,(q,t)=>{const X=(q-.5)*135,Y=43-78*t
 return [106+X,78+Y,167+40*Math.sqrt(Math.max(.01,1-(X/89)**2-(Y/77)**2))+2]})
 for(let k=start;k<p.length;k+=3)p[k+2]-=(p[k]-.106)*.48
 gem(106,73,199,16,4);break}
case 4:scarf(3);break
case 5:{
 const cloth=surface()
 // Folded hood and rounded otter ears
 orb(0,0,325,-136,158,111,73,0,12,6)
 for(let side of [-1,1]){
 orb(0,side*126,391,-135,48,45,34,0,8,4)
 orb(1,side*126,391,-159,32,29,14,0,8,4)}
 // Soft tapered tail
 ring(0,12,[[128,21,26,0,-151],[69,69,43,0,-171],[5,78,49,13,-192],[-59,61,40,42,-209],[-96,32,27,70,-215],[-107,1,1,77,-215]])
 // Pleated shell pouch
 for(let k=0;k<7;k++){
 const start=p.length
 grid(k%2?4:1,4,5,(q,t)=>{
 let r=((q+k)/7-.5)*2.39,R=8+t*(115+6*sin(q*pi))
 let x=sin(r)*R,y=65+cos(r)*R
 return [x,y,cloth(x,y)+4+12*sin(t*pi)+5*sin(q*pi)*t]})
 }
 orb(2,0,74,cloth(0,74)+7,15,16,14,0,8,4)
 break}
case 6:flare(skirt,152,-148,174,249,7,.022,9,35);flare(1,-74,-199,230,313,8,.05,25,40);flare(4,142,24,183,260,6,.02,42,36);gem(0,191,180,26,2);for(let s of [-1,1])orb(2,s*101,343,122,17,19,14,0,8,4);break
case 7:ring(3,16,[[57,191,165],[3,198,166],[-59,186,155],[-67,126,106]]);flare(skirt,406,79,140,324,8,.018,21,40);scarf(0);for(let s of [-1,1]){orb(0,s*109,381,128,42,42,30);orb(2,s*109,386,152,32,33,14);orb(3,s*109,388,165,15,21,6,0,8,4)}orb(0,0,329,-155,150,128,80);break
case 8:{const cloth=surface()
 for(let s of [-1,1])grid(2,6,6,(q,t)=>{let x=s*(55+82*q-41*t),y=409-122*t+32*q*t;return [x,y,cloth(x,y)+5]})
 const lapel=surface()
 for(let k=0;k<9;k++){let x=(k-4)*24,y=273+4*(4-k)**2;orb(k%2?2:4,x,y,lapel(x,y)+3,15,15,10,0,6,3)}break}
case 9:trimBand(411,169,5,41);for(let s of [-1,1]){ring(4,12,[[379,8,8,s*72,-182],[364,48,55,s*72,-182],[338,64,70,s*72,-182],[62,64,70,s*72,-182],[40,47,54,s*72,-182],[29,1,1,s*72,-182]]);for(let q of [135,280])ring(3,12,[[q,66,72,s*72,-182],[q-28,66,72,s*72,-182]])}gem(0,277,184,44,1);break
case 10:flare(skirt,142,-140,183,271,8,.025,9,40);flare(4,135,23,198,249,8,.035,20,32);for(let s of [-1,1])tail(0,s,71,165,178,249,48);gem(0,151,181,26,0);break
case 11:trimBand(415,168,3,21);orb(2,0,300,-155,171,138,81,0,14,7);for(let s of [-1,1])orb(3,s*118,365,-164,57,61,38);orb(3,0,28,-183,42,44,44);break
case 12:flare(skirt,147,-146,190,276,14,.043,0,42);trimBand(175,195,4,40);bow(-72,140,172,.63);{const back=surface();grid(4,3,16,(q,t)=>{let x=139-318*t,y=384-442*t-27*q;return [x,y,back(x,y,-1)-5]})}break
case 13:flare(0,145,-190,184,271,8,.023,11,40);flare(skirt,139,-110,193,304,8,.014,10,40,0,-56);bow(0,168,179,1.09);break
case 14:flare(skirt,143,-60,199,250,8,.026,27,32,.37);for(let s of [-1,1]){pauldron(5,s,89);orb(0,s*192,368,0,78,46,94,-s*.4);orb(4,s*122,309,-107,39,133,27,-s*.35,8,4)}break
case 15:flare(skirt,122,-96,222,279,8,.013,0);trimBand(-70,284,2,40);scarf(2);tail(4,-1,79,375,183,215,72);orb(2,-121,148,153,38,34,34);break
case 16:strap3(4,-1);gem(-106,132,187,46,2);for(let s of [-1,1]){orb(4,55*s,361,134,51,44,27);orb(5,55*s,361,157,41,36,8);orb(1,55*s,361,166,30,25,9)}break
case 17:flare(skirt,126,-60,199,293,8,.037,36,40);flare(2,400,320,124,231,12,.06,16,48);for(let k=0;k<8;k++){let r=k*pi/4;orb(5,302*sin(r),-94,269*cos(r),18,18,18,0,7,4)}break
case 18:trimBand(95,214,4,24);trimBand(403,169,2,48);for(let s of [-1,1])pauldron(2,s,82);orb(1,0,225,-179,139,160,72,0,16,8);orb(4,0,224,-240,71,71,19,0,14,6);gem(0,223,-256,34,2);break
case 19:flare(skirt,394,-163,130,302,7,.035,41,42,1.04);{const cloth=surface();for(let s of [-1,1])grid(4,7,7,(q,t)=>{const x=s*(56+34*t+q*(75+7*t)),y=407-t*115+44*q*t;return[x,y,cloth(x,y)+5]})}gem(0,320,179,26,4);break}
commit(a.torso,'torso')
for(let s of [-1,1]){
let k=+(s>0),[len,r,h]=[[112,89,54],[83,73,61],[245,66,65],[181,75,76],[233,77,63],[108,82,74],[88,78,55],[228,68,68],[129,75,89],[247,88,80],[226,91,56],[239,93,92],[183,88,103],[240,92,132],[223,69,87],[231,97,98],[149,89,70],[169,101,66],[232,82,72],[252,89,93]][j]
let sl=one(0,5,10,11,13,15,17,19)?14:12
if(i===9){
 // A rounded, gathered upper sleeve ending in a fitted cuff. Follow the arm pivot.
 const rows=[]
 for(let j=0;j<=9;j++){
  const phi=.055+2.49*j/9,rad=93*sin(phi)
  rows.push([-43+93*cos(phi),rad,rad,s*(25-10*cos(phi)),0,0,.516*j/9])
 }
 rows.push([-123,61,61,28*s,0,0,.528],[-139,63,63,24*s,0,0,.603],
 [-144,56,56,14*s,0,0,.633],[-185,61,61,6*s,0,0,.79],
 [-191,65,65,6*s,0,0,.81],[-233,64,64,4*s,0,0,.985],[-237,47,47,0,0,0,1])
 ring(sleeve,16,rows,8,.028)
}else ring(sleeve,sl,[[52,20,36,-82*s],[41,62,68,-42*s],[19,76,80,-16*s],[-15,81,82,0],[-len*.56,r,r,s*10],[-len*.79,r*.46+h*.54,h,s*13],[-len*.84,h,h,s*15],[-len,h,h,s*18],[-len-4,49,49]],one(0,10,17)?7:6,one(0,10,17)?.04:.009,([x,y,z,q,v],r,t)=>[x,y-(one(13,12,19)?50:4)*t*t*sin(r)*s,z,q,v])
commit(a.arms[k],k?'arm_R':'arm_L')}
for(let k=0;k<2;k++){
let y=[-134,-129,-221,-161,-196,-118,-125,-51,-91,-178,-165,-206,-148,-172,-178,-120,-155,-107,-225,-218][j]
if(pants)ring(leg,16,[[94,83,87],[32,95,133],[-38,99,123],[y+43,one(2,4,19)?76:105,100],[y+24,one(2,4,19)?68:96,94],[y,one(2,4,19)?69:91,89],[y-4,60,63]],8,.019)

let Y=one(7,9,14,15)?-156:one(1,3,4,10,12,16,18,19)?-204:-248
// Bridge from inside each trouser cuff into the boot, including long narrow trousers.
if(!pants||y>Y-6){
 const top=pants?Math.min(-126,y+16):-136
 ring(one(7,8,3)?1:2,12,[[top,64],[top-9,66],[Math.min(Y-12,top-15),65]])
}
ring(boot,14,[[Y,79],[Y-9,83],[-257,74,87,0,13],[-276,78,105,0,29],[-294,80,108,0,31],[-311,82,109,0,32],[-332,76,103,0,32],[-332,1,1,0,32]])
commit(a.legs[k],k?'leg_R':'leg_L')}
}else{
ring(body,24,[[433,84,76,0,0,0,0],[403,157,125,0,0,0,.09],[350,177,145,0,0,0,.24],[268,182,160,0,0,0,.48],[207,177,155,0,0,0,.68],[198,188,164,0,0,0,.72],[146,199,176,0,0,0,.95],[133,196,171,0,0,0,1]])
if(i===0){
ring(skirt,32,[[142,197,171],[116,208,181],[26,230,202],[-95,260,225],[-119,265,230]],8,.012,([x,y,z,q,v],r,t)=>[x,y-68*t*t*Math.exp(-((r+1)**2)*3),z,q,v])
bow(79,168,166,.68)
}
if(i===2){
ring(2,40,[[74,219,189],[-66,277,232],[-119,288,243,0,0,6],[-134,279,236,0,0,7]],10,.018)
ring(0,40,[[96,215,182],[12,269,219],[-59,300,252],[-99,299,250,0,0,11],[-110,288,242,0,0,11]],10,.013)
ring(skirt,48,[[143,197,174],[93,230,197],[20,276,231,0,0,4],[-31,303,251,0,0,18],[-53,309,263,0,0,31]],8,.014)
bow(71,166,189,1.09)
}
if([1,3,4].includes(i)){
ring(i===1?2:3,20,[[142,197,171],[94,191,144],[46,176,105],[17,177,118],[-11,134,80]],10,.008)
ring(i===1?3:i===3?0:4,24,[[146,202,177],[122,205,179],[104,199,173],[98,141,110]],0,0)

}
if(i===1){
// Shoulder, fold and free edge curves of the left mantle
const profile=rows=>new T.CatmullRomCurve3(rows.map(p=>new T.Vector3(...p)),false,'centripetal')
const high=profile([[0,352,164],[-61,389,139],[-115,417,89],[-141,423,0],[-113,414,-89],[-47,397,-141]])
const mid=profile([[-52,308,170],[-144,336,135],[-222,376,83],[-244,382,-8],[-205,369,-98],[-114,345,-150],[-38,324,-172]])
const low=profile([[-101,226,155],[-142,197,146],[-193,173,122],[-234,148,101],[-281,117,49],[-277,164,-50],[-242,203,-96],[-172,227,-132],[-98,254,-166]])
capeStart=p.length/3
grid(skirt,28,9,(q,t)=>{
let A=high.getPointAt(q),B=mid.getPointAt(q),C=low.getPointAt(q)
let P=new T.Vector3()
if(t<.33333){let h=t*3;P.copy(A).lerp(B,h);P.y+=13*sin(pi*h)*sin(q*pi)}
else{let h=(t*3-1)/2;P.copy(B).lerp(C,h);P.x-=sin(pi*h)*18*sin(pi*q);P.z+=cos(q*pi)*(.5+sin(q*pi))*9*sin(h*pi)}
let fold=sin(10*pi*q+.5*t)*t*6
return [P.x*.925-fold*sin(q*pi),P.y+fold*t,P.z+fold*cos(q*pi),q,t]})
capeEnd=p.length/3
orb(5,0,350,153,22,23,12);orb(4,0,351,164,14,15,8)
}
if(i===3){
ring(2,22,[[425,111,103,0,-5],[415,162,145,0,-7],[388,180,164,0,-9],[361,175,155,0,-6],[353,152,135,0,-4]],0,0,([x,y,z,q,v],r,t)=>[x,y-43*Math.exp(-r*r*3)*t,z,q,v])
orb(2,0,309,-154,161,109,62,0,12,6)
const cloth=surface()
grid(4,3,17,(q,t)=>{let x=-119+231*t+32*(q-.5),y=378-248*t;return[x,y,cloth(x,y)+5,q,t]})
ring(4,16,[[149,69,30,110,151],[136,83,40,110,151],[33,82,40,110,151],[17,69,33,110,151],[14,2,2,110,151]],0,0,([x,y,z,q,v],r,t)=>[x,y,z-(x-110)*.55,q,v])
const flap=p.length
orb(4,110,119,166,82,44,40,0,12,6)
for(let k=flap;k<p.length;k+=3)p[k+2]-=(p[k]-.110)*.55
orb(5,110,91,198,16,18,7,0,8,4)
orb(4,110,91,205,9,11,3,0,6,3)
}
if(i===4){
ring(4,24,[[437,110,100],[405,161,141],[374,180,158],[339,178,156],[332,166,142]],0,0,([x,y,z,q,v],r,t)=>[x,y+sin(r)*18-20*t*cos(r),z,q,v])
grid(skirt,30,6,(q,t)=>{let r=.69+q*(2*pi-1.38),R=202+69*t+8*cos(r*8)*t
return [R*sin(r),140-t*(307-67*cos(r*2)),R*.86*cos(r),q,t]})
const cloth=surface()
grid(4,3,10,(q,t)=>{let x=-67+40*q-23*t,y=164-133*t-12*q;return[x,y,cloth(x,y)+4]})
}
commit(a.torso,'torso')
for(let s of [-1,1]){
let k=+(s>0)
if(i===0||i===4){
ring(sleeve,16,[[54,22,32,-85*s,0,0,0],[43,63,68,-46*s,0,0,.05],[21,78,82,-21*s,0,0,.105],[-3,80,82,-7*s,0,0,.16],[-40,74,72,8*s,0,0,.24],[-131,89,89,23*s,0,0,.53],[-219,110,109,35*s,0,0,.9],[-243,112,110,36*s,0,0,1]],0,0,([x,y,z,q,v],r,t)=>[x,y-54*t*t*sin(r)*s,z,q,v])
ring(3,16,[[-243,112,110,36*s],[-186,58,58]],0,0,([x,y,z,q,v],r,t)=>[x,y-54*(1-t)*sin(r)*s,z,q,v])
}else if(i===1&&k===0){
ring(sleeve,12,[[21,16,24,-20*s],[6,56],[-85,60],[-172,61],[-196,64],[-238,64],[-246,57]])
}else if(i===2){
ring(sleeve,16,[[51,24,34,-81*s],[41,60,60,-37*s],[23,79,79,-13*s],[0,88,86,1*s],[-35,87,88,s*12],[-78,85,82,s*11],[-110,58],[-122,63],[-139,58],[-140,49]],8,.035)
}else{
ring(sleeve,14,[[53,20,36,-82*s,0,0,0],[42,62,68,-42*s,0,0,.055],[21,76,80,-16*s,0,0,.109],[-9,80,82,-2*s,0,0,.16],[-62,80,81,8*s,0,0,.34],[-156,86,84,s*12,0,0,.59],[-184,69,69,s*5,0,0,.68],[-191,i===3?90:71,76,s*6,0,0,.72],[-246,i===3?86:66,72,s*6,0,0,.96],[-251,52,52,0,0,0,1]],7,.018)}
commit(a.arms[k],k?'arm_R':'arm_L')}
for(let k=0;k<2;k++){
if([1,3,4].includes(i)){
let y=[0,-164,0,-116,-199][i]
ring(leg,16,[[104,89,85],[37,103,142],[-42,108,142],[y+47,105,113],[y+35,i===3?111:93,i===3?116:98],[y+3,i===3?110:72,i===3?112:76],[y,60,62]],8,i===3?.008:.028)}
if(i!==4)ring(i===3?1:2,12,[[i===3?-102:-164,68],[-173,72],[-188,68],[-265,67]])
let Y=i===1?-157:i===4?-185:i===3?-222:-247
ring(boot,16,[[Y,72,72,0,0,0,0],[Y-12,75,75,0,0,0,.09],[-256,74,87,0,13,0,.38],[-272,77,104,0,28,0,.57],[-289,79,109,0,32,0,.73],[-308,79,108,0,32,0,.8],[-324,81,109,0,32,0,.93],[-332,74,104,0,32,0,.98],[-332,1,1,0,32,0,1]])
commit(a.legs[k],k?'leg_R':'leg_L')}
}
if(count>3000)throw Error('triangle count '+count)
// Bind shoulders near the neck to the torso, fading to the moving upper arm.
const rest=parts.map(o=>o.geometry.attributes.position.array.slice())
const v=new T.Vector3(),inv=new T.Quaternion(),bind=new T.Quaternion(),axis=new T.Vector3(0,0,1)
let lastPose="";function pose(){let now=[...a.arms,...a.legs].map(o=>o.quaternion.toArray().join(",")).join("|");if(lastPose===now)return;lastPose=now;
for(let j=0;j<2;j++){
if(i===9)continue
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
if([1,3,4,6,7,8,9,10,13,14,16,17,19,21,23,24].includes(i))for(let j=0;j<2;j++){
 const geo=parts[3+j].geometry,attr=geo.attributes.position,src=rest[3+j]
 inv.copy(a.legs[j].quaternion).invert()
 for(let k=0;k<51;k++){
 let y=src[3*k+1],w=Math.min(1,Math.max(0,(y+.057)/.121))
 v.fromArray(src,k*3).applyQuaternion(inv)
 attr.setXYZ(k,src[k*3]*(1-w)+v.x*w,y*(1-w)+v.y*w,src[k*3+2]*(1-w)+v.z*w)}
 attr.needsUpdate=true;geo.computeVertexNormals()
}
if(capeStart>=0){
const geo=parts[0].geometry,attr=geo.attributes.position,src=rest[0],angle=a.arms[0].rotation.x
for(let k=capeStart;k<capeEnd;k++){
const x=src[3*k],y=src[3*k+1],z=src[3*k+2],w=Math.max(0,Math.min(1,(-x-.103)/.111))*Math.max(0,Math.min(1,(.36-y)/.13))
const dy=y-.37,theta=angle*w*.22
attr.setXYZ(k,x,.37+dy*cos(theta)-z*sin(theta),z*cos(theta)+dy*sin(theta)+dy*angle*.65*Math.min(1,Math.max(0,(-x-.075)/.118)))}
attr.needsUpdate=true;geo.computeVertexNormals()
}}
const restoreHands=wardrobeHands(T,a,parts)
return {count,parts,pose,dispose(){restoreHands();pivots.forEach((arm,j)=>arm.position.x=oldX[j]);parts.forEach(o=>{o.parent.remove(o);o.geometry.dispose()});mat.dispose();tex.dispose();a.legs.forEach((x,j)=>x.children[0].material=prev[j]);saved.forEach(([o,v])=>o.visible=v)}}
}

const names=['翠羽流風','星月巡禮','櫻花茶會','琥珀旅人','緋夜蝶影',...catalog.map(x=>x[0])]
const has=v=>Number.isInteger(v)&&v>=51&&v<76
let rights=0
const owned=v=>has(v)&&!!(rights&(1<<(v-51)))
function init(mask){rights=mask&33554431}
function sync(mask){
 const old=rights;rights=mask&33554431
 if(old===rights)return
 if(has(me.look[3])){meAv.setLook(me.look);markDirty()}
}
const cache=new Map()
function shopStyle(v){return has(v)||Classic30.index(v)>=0}
function base(v){
 if(!has(v))return Classic30.base(Classic30.index(v))
 return v<56?['#1e575a', '#233050', '#dd5a68', '#c27323', '#312538'][v-51]:catalog[v-56][1]
}
function texture(v,t){
 const key=v+":"+t
 let canvas=cache.get(key)
 if(!canvas){
  const h=Dye55.custom(t)?{value:t}:Dye55.hues[t]
  canvas=has(v)?artwork(v-51,h):Classic30.artwork(Classic30.index(v),h)
  cache.set(key,canvas)
  if(cache.size>4)cache.delete(cache.keys().next().value)
 }
 return canvas
}
function fit(av,v,t){
 const canvas=texture(v,t)
 av._silk=has(v)?dress(T,av,v-51,canvas):Classic30.dress(T,av,Classic30.index(v),canvas)
 av._silk.pose()
}
function recolor(av,v,t){
 const map=av._silk?.parts[0]?.material?.map
 if(!map||av.look[3]!==v)return false
 map.image=texture(v,t);map.needsUpdate=true;av.look[14]=t
 return true
}
function clear(av){if(av.bend61)Caps61.unbend(av); /* (櫻枝鹿角: put the straight legs back before the clothes are taken off) */if(av._silk){av._silk.dispose();av._silk=null}}
const notes="翠羽金邊 星月短披肩 櫻色茶裙 琥珀旅行裝 緋蝶夜禮服 莓果格紋圍裙 向日葵吊帶褲 琴鍵燕尾服 山城郵包 球形泡泡袖與菱格小丑服 海獺連身褲與貝殼口袋 珍珠魚尾裙 雨天小蛙裝 海島印花短褲 深海潛水裝 花鼓節慶裝 竹林熊貓裝 青竹劍士服 丹頂舞衣 龍鱗護甲 初雪暖絨裝 齒輪工作服 糖果馬戲裙 星環太空裝 蝙蝠夜行裝".split(" ")
function items(prices){return names.map((n,i)=>({n,price:prices[i],d:["幻蟲","小鎮","海島","東方","奇想"][Math.floor(i/5)]+"系列・"+notes[i]+"　含全套配色"}))}
async function buy(v,price){
 if(owned(v)||bag.coins<price)return false
 if(!SAVE.on||SAVE.dead||SAVE.migrate||SAVE.busy||SAVE.silk||SAVE.checkout){toast("請稍候，等存檔同步完成再購買");return false}
 SAVE.checkout=true;try{await fullSave(false)}finally{SAVE.checkout=false}
 if(SAVE.dead||SAVE.busy||bag.coins<price)return false
 const body=JSON.stringify({sid:SAVE.sid,v:2,silkBuy:v,expected:bag.coins})
 SAVE.silk=true
 try{
  const r=await fetch("/save",{method:"POST",headers:{"content-type":"application/json"},body})
  const j=await r.json()
  if(!j.ok||!Number.isInteger(j.silk)){if(j.other)saveDead();else toast("購買未完成，請重新整理後再試");return false}
  if(j.paid===price){bag.coins-=price;saveBag();SAVE.last=""}
  sync(j.silk)
  if(!j.paid){toast("已擁有這套服裝");return false}
  return true
 }catch(e){SAVE.dead=true;saveBlock("正在確認購買結果","連線中斷，請重新載入確認餘額與衣櫃。","重新載入");return false}
 finally{SAVE.silk=false}
}
return {shopStyle,base,recolor,names,has,owned,sync,fit,clear,items,buy,init}
})()
