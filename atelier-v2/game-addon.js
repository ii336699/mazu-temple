const SilkV2=(()=>{
// Preserve the original luminance contrast. Neutral embroidery and metal are fixed.
function dye(p,hue){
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
let [c,l,w,d,b,g]=dye(palettes[i],hue),cv=document.createElement('canvas');cv.width=cv.height=1024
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
const saved=[],parts=[],pi=Math.PI,{sin,cos}=Math
function hide(o){saved.push([o,o.visible]);o.visible=false}
a.torso.children.filter(x=>x.name.startsWith('outfit-')).forEach(hide)
a.arms.forEach((arm,j)=>arm.children.forEach((x,k)=>{if(x!==a.hands[j]&&k>0&&x.isMesh)hide(x)}))
a.legs.forEach(leg=>leg.children.forEach((x,k)=>{if(k||[1,4].includes(i))hide(x)}))
let prev=a.legs.map(x=>x.children[0].material)
a.legs.forEach((x,j)=>x.children[0].material=a.hands[j].material)
let tex=new T.CanvasTexture(canvas);tex.encoding=T.sRGBEncoding;tex.anisotropy=4
let mat=new T.MeshStandardMaterial({map:tex,roughness:.85,side:T.DoubleSide})
let capeStart=-1,capeEnd=-1;let p=[],u=[],f=[],count=0
function commit(parent,name){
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
function bow(x,y,z,k){
for(let s of [-1,1]){
grid(4,6,5,(q,t)=>[x+s*k*(7+q*(51+13*sin(pi*t))),y+k*((.5-t)*(26+49*sin(q*1.88))+13*q),z+k*(17*sin(pi*t)+15*sin(pi*q)-10*q*q+6)],false)
grid(4,3,4,(q,t)=>[x+s*k*(7+q*30+20*t),y-k*(9+99*t-13*q*t),z+k*(7+t*48+6*sin(q*pi))])}
orb(4,x,y,z+10,19*k,21*k,18*k,0,8,4)}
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
return [P.x-fold*sin(q*pi),P.y+fold*t,P.z+fold*cos(q*pi),q,t]})
capeEnd=p.length/3
orb(5,0,350,162,22,23,12);orb(4,0,351,173,14,15,8)
}
if(i===3){
ring(2,22,[[425,116,118,0,-13],[415,172,173,0,-17],[388,192,192,0,-21],[361,175,172,0,-20],[353,152,139,0,-16]],0,0,([x,y,z,q,v],r,t)=>[x,y-43*Math.exp(-r*r*3)*t,z,q,v])
orb(2,0,309,-167,161,109,62,0,12,6)
grid(4,4,10,(q,t)=>{let x=-138+270*t+32*(q-.5);return[x,371-285*t,Math.sqrt(Math.max(0,(172+39*t)**2-x*x))*.89+13,q,t]})
ring(4,16,[[149,69,30,122,176],[136,83,40,122,176],[33,82,40,122,176],[17,69,33,122,176],[14,2,2,122,176]],0,0,([x,y,z,q,v],r,t)=>[x,y,z-(x-122)*.45,q,v])
orb(4,122,119,198,82,44,48,0,12,6)
orb(5,130,91,239,16,18,7,0,8,4)
orb(4,130,91,246,9,11,3,0,6,3)
}
if(i===4){
ring(4,24,[[437,132,126],[405,176,163],[374,186,176],[339,180,166],[332,169,156]],0,0,([x,y,z,q,v],r,t)=>[x,y+sin(r)*18-20*t*cos(r),z,q,v])
grid(skirt,30,6,(q,t)=>{let r=.69+q*(2*pi-1.38),R=202+69*t+8*cos(r*8)*t
return [R*sin(r),140-t*(307-67*cos(r*2)),R*.86*cos(r),q,t]})
grid(4,3,5,(q,t)=>[-67+40*q-23*t,164-152*t-18*q,174+6*t])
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
if(i!==4)ring(i===3?1:2,12,[[-164,68],[-173,72],[-188,68],[-265,67]])
let Y=i===1?-157:i===4?-185:i===3?-222:-247
ring(boot,16,[[Y,72,72,0,0,0,0],[Y-12,75,75,0,0,0,.09],[-256,74,87,0,13,0,.38],[-272,77,104,0,28,0,.57],[-289,79,109,0,32,0,.73],[-308,79,108,0,32,0,.8],[-324,81,109,0,32,0,.93],[-332,74,104,0,32,0,.98],[-332,1,1,0,32,0,1]])
commit(a.legs[k],k?'leg_R':'leg_L')}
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
if(i===1||i===3||i===4)for(let j=0;j<2;j++){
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
return {count,parts,pose,dispose(){parts.forEach(o=>{o.parent.remove(o);o.geometry.dispose()});mat.dispose();tex.dispose();a.legs.forEach((x,j)=>x.children[0].material=prev[j]);saved.forEach(([o,v])=>o.visible=v)}}
}
const names=['翠羽流風','星月巡禮','櫻花茶會','琥珀旅人','緋夜蝶影']
const has=v=>Number.isInteger(v)&&v>=51&&v<56
let rights=0
const owned=v=>has(v)&&!!(rights&(1<<(v-51)))
function sync(mask){
 const old=rights;rights=mask&31
 if(old===rights)return
 if(has(me.look[3])){meAv.setLook(me.look);markDirty()}
}
const cache=new Map()
function fit(av,v,t){
 const key=v*16+t
 let canvas=cache.get(key)
 if(!canvas){
  const h=[null,0,25,48,120,169,202,227,274,324,-1,-2][t]
  canvas=artwork(v-51,h);cache.set(key,canvas)
  if(cache.size>4)cache.delete(cache.keys().next().value)
 }
 av._silk=dress(T,av,v-51,canvas)
 av._silk.pose()
}
function clear(av){if(av._silk){av._silk.dispose();av._silk=null}}
return {names,has,owned,sync,fit,clear}
})()
