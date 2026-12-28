/* 雲湖 · 鏡頭 / 水墨暈染 / 逐幀動畫 */
(() => {
'use strict';
const W=1600,H=900,TAU=Math.PI*2,{sin,cos,max,min,pow,abs,exp,floor,sqrt,hypot}=Math
const pin=t=>min(1,max(t,0)),smooth=t=>pin(t)**2*(3-2*pin(t)),mix=(a,b,t)=>a+(b-a)*t,rand=i=>{const x=sin(i*143.127+87.1)*13892.76;return x-floor(x)}
const surface=(w,h)=>{const v=document.createElement('canvas');v.width=w;v.height=h;return v}
const canvas=document.getElementById('film'), target=canvas.getContext('2d'), paint=surface(W,H),pc=paint.getContext('2d'),mask=surface(400,225),mc=mask.getContext('2d')
const art={},keys='vvhero door heroes moves rivals friends punch ride world moon god lightbox arena summit bed dream townphoto wave waveb inkwave bough5 pair lane5 girls5 foods5 sisters5 hand5 freeze5 shadow5'.split(' ')
let c=target
function load(name){
 let img=art[name]=new Image()
 if(name==='vvhero')img=art[name]=document.getElementById('poster')
 return new Promise((ok,fail)=>{const done=()=>{if(img.naturalWidth)ok();else fail(name)}
 img.onload=done;img.onerror=()=>fail(name);if(name!=='vvhero')img.src='art/'+name+'.webp?v='+(name==='friends'||name==='bough5'?7:6)
 if(img.complete&&img.naturalWidth)ok()})
}
const loaded=Promise.all(keys.map(load));loaded.catch(()=>{})
// elapsed, plate, panel, camera start and end, focal point, reveal duration
const frames=[
 [0,'door',0,1.01,1.26,.56,.39,1.16],
 [4,'door',1,1.13,1,.22,.42,.41],
 [9.71,'door',2,1.04,1.26,.77,.51,.55],
 [12.37,'door',3,1,1.31,.78,.38,.45],
 [16,'world',0,1.26,1,.45,.16,.83],
 [18.95,'world',0,1.02,1.1,.84,.66,.21],
 [21.5,'world',1,1.12,1,.58,.62,.27],
 [24.7,'lightbox',-1,1.12,1,.51,.32,.23],
 [26.74,'arena',-1,1.03,1.09,.49,.41,.18],
 [28.95,'arena',-1,1.04,1,.54,.32,.12],
 [30.99,'arena',-1,1,1.06,.46,.6,.12],
 [32.34,'lightbox',-1,1.01,1.1,.64,.46,.13],
 [35.6,'world',1,1.06,1,.43,.52,.35],
 [37.35,'lane5',-1,1.1,1,.46,.51,.61],
 [39.97,'lane5',-1,1.07,1,.5,.44,.29],
 [42.67,'lane5',-1,1,1.08,.5,.52,.17],
 [43.72,'hand5',-1,1,1.15,.5,.49,.31],
 [47.17,'lane5',-1,1,1.17,.56,.57,.41],
 [50.38,'lane5',-1,1.09,1,.44,.4,.24],
 [53.45,'lane5',-1,1,1.09,.62,.43,.23],
 [56.57,'freeze5',-1,1,1.14,.5,.37,.25],
 [58.7,'god',-1,1.3,1,.67,.24,.65],
 [64.93,'world',2,1,1.14,.16,.38,.57],
 [68.24,'summit',-1,1,1.22,.68,.36,.32],
 [71,'moon',0,1.34,1,.79,.2,.76],
 [74.53,'bough5',-1,1,1.09,.52,.35,.45],
 [77.73,'moon',0,1,1.12,.65,.68,.33],
 [79.95,'moon',1,1,1.13,.58,.5,.42],
 [82.53,'moon',1,1.16,1.05,.61,.48,.22],
 [85.06,'shadow5',-1,1.05,1,.25,.42,.38],
 [88.6,'moon',2,1.13,1,.54,.56,.53],
 [93.73,'moon',2,1,1.07,.57,.58,.15],
 [96.3,'pair',-1,1,1.11,.49,.44,.43],
 [99,'moon',2,1.1,1,.3,.62,.22],
 [101.43,'world',3,1.03,1.16,.5,.5,.35],
 [105.39,'moon',3,1,1.12,.8,.39,.44],
 [109,'bed',0,1,1.18,.64,.41,.54],
 [111.57,'bed',1,1.24,1,.45,.41,.58],
 [115.1,'bed',2,1.09,1,.52,.61,.84],
 [118.68,'bed',3,1,1.10,.69,.51,.73],
 [122.12,'dream',-1,1.17,1,.61,.52,.82],
 [124.05,'townphoto',-1,1.09,1,.54,.66,.91],
 [129.75,'wave',-1,1.36,1,.418,.60,.87],
 [135.08,'inkwave',-1,1,1,.5,.5,2.27]
]



const stepAt=t=>{let i=frames.length-1;while(i>0&&frames[i][0]>t)i--;return i}
const data=mc.createImageData(mask.width,mask.height), field=new Float32Array(mask.width*mask.height), noise=new Float32Array(field.length)
const rndGrid=(x,y,l)=>{const f=x/l,g=y/l,a=floor(f),b=floor(g),v=smooth(f-a),u=smooth(g-b),n=a+427*b
 return mix(mix(rand(n),rand(n+1),v),mix(rand(n+427),rand(n+428),v),u)-.5}
for(let i=0;i<field.length;i++){const x=i%400,y=floor(i/400);noise[i]=.18*rndGrid(x,y,28)+.105*rndGrid(x,y,10)+.060*rndGrid(x,y,4)+.047*rand(i)*rand(i+420)}
let last=-2
function develop(n,f){
 if(last!==n){
  last=n
  for(let i=0;i<field.length;i++){
   const x=i%400/400,y=floor(i/400)/225
   const d=n===frames.length-1?min(hypot((x-.36),.65*(y-.57)),hypot(x-.84,.65*(y-.18))+.19,hypot(x-.06,.65*(y-.22))+.125)*1.69:n===3?1-x*.69-y*.31:n===5||n===10||n===11?hypot(x-.55,(y-.50)*.66)*1.33:n%2?1-x+.08*sin(y*6):x+.07*cos(y*5)
   field[i]=(d+noise[i]+.17)*.73
  }
 }
 const a=data.data
 for(let i=0;i<field.length;i++){a[i*4+3]=min(255,max(0,(f*1.16-field[i])*1450))}
 mc.putImageData(data,0,0);pc.save();pc.globalCompositeOperation='destination-in';pc.drawImage(mask,0,0,W,H);pc.restore()
}
function spot(x,y,r,color){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
function oval(x,y,w,h,fill,a=0){c.beginPath();c.ellipse(x,y,max(.02,w),max(.02,h),a,0,TAU);c.fillStyle=fill;c.fill()}
function stroke(pts,style,w){
 c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.lineWidth=w;c.strokeStyle=style;c.lineCap='round';c.lineJoin='round';c.stroke()
}
function shimmer(x,y,w,h,t,amount=65){
 c.save();c.globalCompositeOperation='screen'
 for(let i=0;i<amount;i++){const a=rand(i*3+1)*2-1,b=rand(i*3+2),q=pow(max(0,sin(t*(2.1+rand(i)*2)+i*26)),3)
 const X=x+w*a*(.52+.48*b)+sin(t+i)*5,Y=y+h*b;c.globalAlpha=(.95-.55*abs(a))*q
 oval(X,Y,(2+rand(i+82)*15)*q,1.6,'#ffffc1')
 if(q>.5&&i%6===0){oval(X,Y,1.2,q*8,'#fff8cf');spot(X,Y,19,'#ffb739a8')}}
 c.restore()
}
function drifting(t,count=18,style='plum',wind=1){
 c.save()
 for(let i=0;i<count;i++){
 const d=rand(i+301),a=t*(.61+rand(i*3)*.70)+i*2.7,k=style==='snow',j=style==='bamboo',s=(.38+d*d*1.25)*(k?.67:1)
 const x=(((rand(i+12)*1880+(t*(32+45*d)+55*cos(a))*wind)%1880+1880)%1880)-120
 const y=(rand(i*4+151)*1110+t*(32+rand(i)*67)+sin(a*1.4)*17)%1110-100
 c.save();c.translate(x,y);c.rotate(a+.32*cos(a*1.7));c.scale(s,s*(.14+.86*abs(cos(a*1.4))))
 c.globalAlpha=.4+d*.54
 if(k)oval(0,0,4,4,'#fff')
 else{c.beginPath();c.moveTo(-11,1);c.quadraticCurveTo(0,-9,j?34:9,-3);c.quadraticCurveTo(8,j?3:10,-11,1);c.fillStyle=j?'#69833f':style==='daisy'?['#fff7e1','#fffbed','#ffeeb3','#ffc74c'][i%4]:['#ffd6ba','#d53c32','#eb786e','#f7b0a8'][i%4];c.fill()
 stroke([-9,1,3,-1],'#fff3de9a',.76)}
 c.restore()}
 c.restore()
}
function steam(x,y,t,s=1){
 c.save();c.translate(x,y);c.scale(s,s)
 for(let i=0;i<3;i++)for(let j=0;j<13;j++){
 const f=(t*.46+j/13+i*.30)%1
 const path=u=>[(i-1)*21+sin(t*2-u*7+i*1.3)*(5+u*13)+16*u*u,-u*141]
 c.globalAlpha=sin(f*3.14159)*.22;stroke([...path(f),...path(f+.07)],'#fffbea',2+f*5)
 }
 c.restore()
}


// These are complete cut-leather figures, manipulated on their own sticks.
function light(t,x=800,y=440,r=860){
 c.save();c.globalCompositeOperation='screen'
 c.globalAlpha=.14+.05*sin(t*8.42)+.031*cos(t*17.2)+.011*sin(t*42)
 spot(x+10*sin(t*4),y+3*cos(t*11),r,'#ffad31')
 c.restore()
}
function cover(t){
 c=target
 if(!art.vvhero.naturalWidth)return
 c.drawImage(art.vvhero,0,0,W,H)
 light(t,1516,658,295); light(t,1060,331,520)
 motes(t,.54)
}
// Each entry is a complete, painted leather plate. Crop, stick axis, feet, crown.
const cast={
 butterfly:['girls5',80,0,690,464,454,442,1],
 princess:['girls5',889,0,663,464,1243,443,1],
 gold:['girls5',90,465,686,476,452,929,466],
 red:['girls5',897,465,640,476,1235,929,475],
 fortune:['sisters5',46,0,769,941,421,865,1],
 crystal:['foods5',920,0,660,468,1244,447,1],
 star:['sisters5',860,0,770,941,1230,870,17],
 eating:['foods5',902,470,670,471,1262,914,488],
 sword:['heroes',80,0,710,465,406,448,4],
 kick:['heroes',884,0,688,464,1237,384,12],
 dizzy:['heroes',98,477,617,463,411,895,496],
 open:['heroes',920,465,626,475,1250,912,467],
 lamp:['moves',138,0,640,468,430,460,3],
 run:['moves',845,0,665,464,1165,431,3],
 bow:['moves',186,474,579,465,393,914,491],
 happy:['moves',894,465,610,474,1170,860,479],
 jackal:['rivals',121,0,635,469,438,431,12],
 raven:['rivals',960,0,577,469,1209,424,6],
 duck:['rivals',150,469,545,472,449,905,469],
 deer:['friends',986,0,534,500,1230,425,23],
 fox:['friends',220,525,618,416,482,891,519],
 mochi:['friends',944,502,528,439,1201,883,503],
 gong:['punch',162,0,550,425,437,421,1],
 fly:['punch',916,0,683,464,1218,382,45],
 champ:['punch',158,466,522,475,437,924,469],
 ride:['ride',0,0,1672,941,458,773,14]
}
const leather=new Map()
function figure(who,X,Y,height,angle=0,mirror=false,opacity=1){
 if(X<-height*2.4||X>W+height*2.4||opacity<=0)return
 const [name,x,y,w,h,p,b,top]=cast[who],scale=height/(b-top)
 if(!leather.has(who)){
   const sheet=surface(w,h),ctx=sheet.getContext('2d')
   ctx.drawImage(art[name],x,y,w,h,0,0,w,h)
   ctx.globalCompositeOperation='source-atop'
   ctx.fillStyle=who==='fox'||who==='deer'?'#69382417':'#29100f33';ctx.fillRect(0,0,w,h)
   leather.set(who,sheet)
 }
 c.save()
 c.globalAlpha*=opacity
 c.translate(X,Y);c.rotate(angle);c.scale((mirror?-1:1)*scale,scale)
 if(who!=='gong'){
   const foot=['lamp','run','bow'].includes(who)?-145:-25
   stroke([0,foot,0,max(180,1280/scale)],'#331c0b',who==='ride'?20:10)
 }
 const cut=leather.get(who)
 c.globalCompositeOperation='multiply'
 c.globalAlpha*=.24
 c.drawImage(cut,x-p+7+15*angle,y-b+4)
 c.globalAlpha=opacity
 c.drawImage(cut,x-p,y-b)
 // A second, diffused light on the near side of the screen keeps the
 // pale ivory costumes and the shadow spirit legible over darker scenery.
 c.globalCompositeOperation='source-over'
 c.globalAlpha=opacity*({butterfly:.86,princess:.76,gold:.74,red:.74,fortune:.845,crystal:.86,star:.875,eating:.69,deer:.93,fox:.9,mochi:.7,happy:.67,fly:.78,ride:.58,raven:.68,phoenix:.59,duck:.48,jackal:.55}[who]??.4)
 c.drawImage(cut,x-p,y-b)
 c.restore()
}
const PI=Math.PI,q=(t,lo,hi)=>smooth((t-lo)/(hi-lo)),arc=(t,lo,hi)=>sin(PI*pin((t-lo)/(hi-lo)))
const hop=(t,a=0)=>abs(sin((t-a)*6.6)),sway=t=>.03*sin(t*4.1)+.011*cos(t*7.5)
function hit(t,at,x,y,r=1){
 let f=(t-at)/.51
 if(f<0||f>=1)return
 c.save();c.globalCompositeOperation='screen';c.globalAlpha=(1-f)**2
 spot(x,y,275*r,'#fff3b5')
 for(let i=0;i<22;i++){
   let a=i*2.39,d=(30+210*sqrt(f))*r*(.6+rand(898+i)*.9)
   stroke([x+cos(a)*d,y+sin(a)*d,x+cos(a)*d*1.44,y+sin(a)*d*1.44],'#fff6ce',3+4*rand(99+i))
 }
 c.restore()
}
function sparks(t,x,y,rx,ry,num){
 c.save();c.globalCompositeOperation='screen'
 for(let i=0;i<num;i++){
  let u=t*(.51+rand(30+i)) +i*.7,v=rand(i+62)*TAU
  let X=x+rx*(rand(i+88)*2-1)+sin(u+v)*43,Y=y+ry*(rand(i+120)*2-1)+cos(u)*50
  c.globalAlpha=(.57+.43*cos(v+u*2.64))
  spot(X,Y,18+rand(i+66)*17,'#ffad16');oval(X,Y,2.5+rand(i)*3,3.1,'#fffea7')
 }
 c.restore()
}
const hats=['jackal','raven','duck']
function fight(start,k,t){
 const F=figure,b=sway(k)
 switch(start){
 case 21.5:{
  hats.forEach((id,i)=>{
   const d=k-.22*i,salute=i===0?arc(k,.83,1.33):0
   F(id,572+280*i,678+425*(1-q(d,0,.46))-39*arc(d,.23,.77)-38*salute,277,.033*sin(6*d)-salute*.11,i===0&&k>1.63)
  })
  F('open',188+q(k,0,.8)*66,690-24*arc(k,.72,1.15),225,b-.12*q(k,2,2.42))
  if(k>1.63){light(t,1360,509,251);shimmer(1358,492,83,68,t,29)}
  break
 }
 case 24.7:{
  let u=q(k,0,.65),stop=arc(k,.61,1)
  F(k<.62?'run':k<1?'bow':'sword',-142+u*882,713-126*arc(k,0,.68)-stop*12-44*arc(k,1,1.44),k<1?392:498,.15*(1-u)+stop*.18+b-.17*arc(k,1,1.56))
  hit(k,1.05,1021,339,.67)
  break
 }
 case 26.74:{
  k*=1.25
  const l=q(k,.07,.88)-.54*q(k,.9,1.14)+.49*q(k,1.23,1.58)-.56*q(k,1.61,1.96)
  let rush=q(k,1.85,2.17)
  F('jackal',1305-295*l-85*rush+840*q(k,2.21,2.89),697-24*hop(k)-213*arc(k,2.14,2.89),405,b-.11*l+.34*arc(k,2.15,2.74))
  F(k<1.95?'sword':'kick',258+274*l+249*rush,692-42*arc(k,.03,.82)-178*arc(k,1.81,2.77),k<1.95?383:340,.16*l-.23*arc(k,1.75,2.61)+b)
  hit(k,.84,796,459);hit(k,1.55,794,445);hit(k,2.14,978,381)
  break
 }
 case 28.95:{
  k*=1.21
  const pass=q(k,.1,1.99)
  F('raven',1554-1400*pass+248*q(k,2.02,2.48),655-258*arc(k,.08,2.02),290,-.21+.42*pass,pass>.96)
  F(k<.66||k>1.67?'sword':'bow',650+246*q(k,.2,1.87),703-24*hop(k),k<.66||k>1.67?357:256,b+.18*arc(k,.66,1.72),k>1.66)
  break
 }

 case 30.99:{
  let l=q(k,.02,.81),leap=arc(k,.76,1.62)
  F('duck',177+494*l+209*q(k,.86,1.7),710-38*hop(k)-88*arc(k,.39,.8),437,.14*l+b,true)
  if(k<.8)F('sword',1035+47*arc(k,.03,.7),704-32*hop(k),329,-.046,true)
  else F('fly',928+932*q(k,.8,1.58),673-355*leap,307,.28*leap)
  hit(k,.81,856,418,.94)
  break
 }
 case 32.34:{
  const crash=k-.94,after=max(0,crash),jolt=sin(after*47)*exp(-after*3.9)
  F('gong',1044+jolt*23,711,570,jolt*.054)
  if(crash<.51){
   const climb=pin(k/.94)
   F('fly',85+910*climb-328*q(crash,.01,.51),183+272*climb**2+240*q(crash,.02,.51),284,-.25+.33*climb-.24*q(crash,0,.49))
  }else{
   F(k<2.38?'dizzy':'champ',651-56*q(k,2.06,2.61),700-33*arc(k,1.51,1.8)-95*arc(k,2.28,2.87),k<2.38?318:398,sway(k)*1.78)
  }
  hit(k,.94,1029,451,1.6)
  break
 }
 case 35.6:{
  hats.forEach((id,i)=>F(id,[285,574,1190][i],686-97*abs(sin(k*5.16-i*.44)),277,.075*sin(6*k+i),i<2))
  F(k<1.29?'champ':'bow',890,706-36*hop(k),k<1.29?253:215,b+.13*arc(k,1.28,1.73),true)
  break
 }
 }
}
function street(start,k,t){
 const F=figure,r=sway(k)
 switch(start){
 case 37.35:{
   let turn=q(k,1.12,1.69),j=q(k,1.48,2.97)
   F(k<1.12?'open':'run',365+149*q(k,0,.81)+468*j,717-29*hop(k)-72*arc(k,1.04,1.53),289,r-.08*(1-turn))
   let x=1080-132*q(k,.04,1.05)+467*j
   F('butterfly',x,710-hop(k-.16)*19-35*arc(k,1,1.5),464,-r,k<1.22)
   sparks(t,x,327,200,89,24)
   break
 }
 case 39.97:{
   const step=q(k,0,2.97)
   F('butterfly',946+661*step,704-20*hop(k),385,r)
   F('princess',204+694*step,696-21*hop(k+.19)-37*arc(k,.26,.92),405,r+.068*arc(k,.31,.92))
   F(k<.83?'open':'run',638+565*step,734-37*hop(k),244,r,k<.83)
   shimmer(212+694*step,331,118,62,t,28)
   break
 }
 case 42.67:{
   const x=279*q(k,.01,.87)
   F('gold',152+x,720-21*hop(k),422,.05+r)
   F('red',1473-x,720-25*hop(k+.16),436,-.046-r,true)
   F('champ',796,712-81*arc(k,.51,1.1),258,r)
   break
 }
 case 43.72:{
   sparks(t,807,331,560,157,23)
   break
 }
 case 47.17:case 50.38:case 53.45:{
   const n=[47.17,50.38,53.45].indexOf(start)
   const approach=q(k,0,.79),lean=arc(k,.75,1.57),excited=arc(k,1.24,1.86),yes=arc(k,2.06,2.73)
   const x=1441-(n===1?377:428)*approach-34*lean
   const mirrored=n===1
   c.save()
   if(mirrored){c.translate(W,0);c.scale(-1,1)}
   F(['fortune','crystal','star'][n],x,726-27*hop(k)*(1-approach)-8*lean,499,r-.082*lean-.022*yes)
   if(n===2&&k>2.15){
      F('eating',555,721-13*abs(sin(12*k)),364,.04*cos(8*k))
   }else{
      let jump=excited*(n===1?119:81)
      F(k<1.24?'open':k<2.06?'champ':'bow',309+(n===1?208:246)*approach+34*q(k,1.25,1.84),719-27*hop(k)*(1-approach)-jump-8*yes,k<1.24?329:k<2.06?326:275,r+.077*yes-.082*excited)
   }
   if(n===2)sparks(t,x,303,205,97,26)
   else shimmer(x,295,128,81,t,31)
   c.restore()
   break
 }
 case 56.57:{
   shimmer(632,161,113,74,t,23)
   break
 }
 }
}

function motes(t,wind=1){
 c.save(); c.globalCompositeOperation='screen'
 for(let i=0;i<42;i++){
  const y=H*rand(i+300)-16*cos(t+i),x=(rand(30*i+4)*W+t*7*wind)%W,r=1.55+rand(i+22)*2
  c.globalAlpha=.44+.39*sin(i*5+t*1.5);if(i%3===0)spot(x,y,r*6,'#ffd0787a');oval(x,y,r,r,'#fff1b0')
 }
 c.restore()
}

function hillside(start,k,t){
 const F=figure,r=sway(k)
 switch(start){
 case 58.7:{
   const bend=arc(k,1,2.31),tilt=q(k,2.78,4.51)-q(k,4.53,5.56)
   F(k>.99&&k<2.39?'bow':'open',501+147*q(k,0,1)-55*tilt+69*q(k,4.9,5.49),744-17*hop(k)*(1-q(k,.52,1.27))-57*arc(k,4.91,5.55),k>.99&&k<2.39?201:247,r-.12+ .24*bend-.62*tilt+.16*arc(k,5,5.53))
   light(t,1100,307,406);shimmer(1098,297,56,51,t,23);break
 }
 case 64.93:{
   let v=q(k,.06,3.25)
   F('run',1412-1183*v,780-445*v-56*hop(k),311-v*176,-.09+r*2.9,true)
   drifting(t,14,'bamboo',-1.6);break
 }
 case 68.24:{
   let v=q(k,.05,.96)
   F('open',292+365*v,725-68*arc(k,0,.95),281,r-.12-.09*arc(k,1.08,2.01))
   light(t,1117,406,370);shimmer(1117,393,91,39,k,26);break
 }
 case 74.53:drifting(t,26,'plum',1.42);break
 case 71:case 77.73:{
   const j=t-71,v=q(j,.12,2.77),call=q(j,2.67,3.21)
   // The fawn stands on the bank, clear of the low chime. The fox enters
   // from the opposite side after the cut to the fawn's call.
   const lift=arc(j,2.6,3.28),nod=arc(j,6.84,7.7)
   F('deer',426+11*call,741-12*lift,212,.067+.008*sin(j*4)-.054*lift+.048*nod)
   if(start===71){
    F(j<2.69?'run':'open',1701-871*v,775-41*hop(j)*(1-call)-49*arc(j,2.64,3.33),271,r+.116*call,true)
   }else{
    F(k<.92?'open':'run',830+504*q(k,.96,2.41),775-32*hop(k),271,r,k<.36)
    F('fox',1147+429*(1-q(k,.07,.91))+496*q(k,1.24,2.64),724-48*hop(k)-61*arc(k,.71,1.1),218,.072*sin(k*9),k>1.12)
   }
   drifting(t,34,'plum',1.33)
   break
 }
 case 79.95:{
   let a=q(k,.09,2.25)
   F('run',18+663*a,724-33*hop(k),303,.11+r)
   F('fox',502+556*a,722-hop(k)*52,225,.091*sin(k*7),k<1.71)
   sparks(t,782,523,434,139,31);break
 }
 case 82.53:{
   const glow=q(k,0,.72),show=q(k,.53,1.04),bow=arc(k,3.37,4.86)
   c.fillStyle='rgba(51,18,8,'+(.38-.28*glow)+')';c.fillRect(0,0,W,H)
   c.save();c.globalCompositeOperation='screen';c.globalAlpha=.68*glow
   spot(815,513,427,'#ffe678');c.restore()
   F('lamp',487+76*glow,718-26*arc(k,1.1,1.71),397,r-.05+.119*bow)
   F('fox',1318,710-9*hop(k),171,r)
   F(k<1.95?'happy':'mochi',1024-33*bow,712-141*arc(k,.61,1.56)-28*arc(k,2.28,2.92),253*show+.01,r-.21*bow,false,show)
   sparks(t,830,482,244,207,37);break
 }
 case 85.06:{
   light(t,1017,684,427);sparks(t,1022,661,57,51,12);break
 }
 case 88.6:{
   let j=k-1.74
   const left=arc(j,.51,1.13)+arc(j,1.54,2.18)+arc(j,2.83,3.46)
   const right=arc(j,.05,.68)+arc(j,1.99,2.64)+arc(j,3.16,3.78)
   F(j>2.72?'kick':left>.2?'champ':'open',490+85*q(k,.03,.76)+81*q(j,2.63,3.4),700-202*left,316,r+left*.13+(j>2.72?.34*q(j,2.94,3.43):0))
   F(right>.14?'happy':'mochi',1061-66*q(k,.32,1.05),697-211*right,230,r+right*.14)
   shimmer(848,545,415,143,t,56);break
 }
 case 93.73:{
   let a=k-.56,g=q(a,.08,.54)-q(a,2.16,2.71)
   F(k<3.11?'dizzy':'open',583-53*q(k,0,.6),714-80*arc(k,.05,.47)-42*arc(k,2.98,3.49),k<3.11?302:348,r-.12*arc(k,.05,.48))
   F(k<.53?'happy':'mochi',966-32*g,711-97*arc(k,.07,.74)-31*arc(k,.88,1.21),258,.71*g+.07*sin(k*5))
   hit(k,.13,576,695,.51);hit(k,.83,1072,679,.47);break
 }
 case 96.3:sparks(t,811,421,612,258,20);break
 case 99:{
   F('mochi',1093,689-69*abs(sin(k*5)),224,r)
   F('run',668-1052*q(k,.29,1.9),688-67*hop(k),349,r-.14,true)
   light(t,829,275,344);drifting(t,21,'snow',-2.3);break
 }
 case 101.43:{
   const x=-706+885*q(k,0,1.65)+163*k+812*q(k,2.75,4.22)
   F('ride',x,518+192*q(k,0,2.63)-abs(cos(k*7))*28-109*arc(k,2.37,3.42),426,sin(k*7)*.038+.17*(1-q(k,.01,1.82))-.11*arc(k,2.28,3.38))
   drifting(t,109,'snow',-12);break
 }
 case 105.39:{
   const v=q(k,0,3.16)
   F('ride',-396+1382*v,775-149*v-87*arc(k,.63,1.83)-16*hop(k),402-210*v,.049*sin(k*6.6)-.144+.144*v)
   drifting(t,55,'snow',-2.6);light(t,1284,444,241);break
 }
 }
}
function play(start,k,t){
 c.save();c.beginPath();c.rect(63,39,1474,875);c.clip()
 light(t);motes(t,.31)
 if(start===16){
    const f=q(k,.34,2.24),h=q(k,1.25,2.33)
    figure(k<1.91?'run':'open',-98+f*786,708-26*hop(k)*(1-h),246,sway(k)-h*.22)
    drifting(t,20,'plum',1.17)
 }else if(start===18.95){
    const s=q(k,0,2.5)
    figure(k<.79?'open':'run',556+645*s,707-228*arc(k,1.18,2.54)-25*hop(k),281-34*s,.14*sin(k*5))
 }else if(start<37.35)fight(start,k,t)
 else if(start<58.7)street(start,k,t)
 else hillside(start,k,t)
 c.restore()
}
function still(name,cell,k,t){
 if(name==='inkwave'||name==='townphoto')return
 if(name==='wave'){
   drifting(t,17,'snow',.61);light(t,938,775,242);steam(723,819,t,.54);steam(836,820,t,.48);return
 }
 motes(t,.21)
 if(name==='door'){
   if(!cell)drifting(t,46,'snow',1.31)
   else if(cell===1)light(t,1525,516,427)
   else if(cell===2)light(t,1335,285,412)
   else light(t,995,656,550)
 }
 if(name==='bed'){
   light(t,[334,118,63,67][cell],[492,499,204,84][cell],430)
   if(!cell)steam(1094,767,t,.58)
 }
 if(name==='dream'){light(t,212,424,297);light(t,477,399,424)}
}
function shot(index,t){
 const [start,name,cell,from,to,x,y]=frames[index]
 const k=min(max(0,t-start),(frames[index+1]?.[0]??147)-start),a=smooth(k/((frames[index+1]?.[0]||147)-start))
 let img=art[name],zoom=mix(from,to,a)
 if(name==='wave'){
   zoom=mix(from,1,q(k,.28,2.22))
   if(k>.73&&k<4.99&&floor((k-.73)/.38)%2===1)img=art.waveb
   // Freeze the exact open-palm pose that matches the ink portrait.
   t=min(t,135)
 }
 if(start===32.34)zoom+=.043*arc(k,.90,1.19)
 if(start===30.99)zoom+=.035*arc(k,.75,1.04)
 if(start===56.57)zoom+=.034*arc(k,.19,.46)+.02*arc(k,.51,.78)
 if(start===111.57||name==='dream')zoom+=.003*(1-cos(3.15*k))
 let u=0,v=0,w=img.naturalWidth,h=img.naturalHeight
 if(cell>=0){w=floor(w*.5);h=floor(h*.5);u=cell%2*w+6;v=floor(cell/2)*h+6;w-=12;h-=12}
 c.save();c.translate((1-zoom)*W*x,(1-zoom)*H*y);c.scale(zoom,zoom)
 c.drawImage(img,u,v,w,h,0,0,W,H)
 if(start>=16&&start<109)play(start,k,t)
 else still(name,cell,k,t)
 c.restore()
}



function title(){
 let el=document.getElementById('title'),d=el.getContext('2d')
 let block=surface(780,1000);inscribe(block.getContext('2d'),0,0,780,1000,.714)
 const tall=matchMedia('(max-aspect-ratio:1/1)').matches
 if(tall){el.width=1230;el.height=516;d.drawImage(block,192,0,583,457,6,33,570,447);d.drawImage(block,200,456,566,535,612,0,540,510)}
 else{el.width=590;el.height=1000;d.drawImage(block,-187,0)}
}
function lastPage(ctx){
 ctx.drawImage(art.inkwave,0,0,W,H)
 inscribe(ctx,1218,175,350,486,1)
}
const rolled=frames.map((r,i)=>[0,16,37.35].includes(r[0])||r[1]==='wave'?i:-1)
const high=n=>frames[n][1]==='townphoto'
function cylinder(x,side,f){
 const d=target
 d.save();d.translate(x,0);d.scale(side,1)
 function tube(w,y,h,colors){
  const g=d.createLinearGradient(-w/2,0,w/2,0)
  colors.forEach((v,j)=>g.addColorStop(j/(colors.length-1),v))
  d.fillStyle=g;d.fillRect(-w/2,y,w,h)
 }
 const silk=['#67442c','#d9af7e','#fff7dc','#fff0c5','#d4b079','#99582a','#4d2b19']
 const metal=['#3e2b17','#eca844','#fff2b9','#dba65e','#6e361e']
 const jade=['#0b2427','#2c6159','#94bb99','#36685b','#123532','#061e20']
 let g=d.createLinearGradient(-139,0,118,0)
 ;[[0,'#2a1c0a00'],[.32,'#4129053b'],[.51,'#2a120a99'],[.6,'#150b016b'],[1,'#38220900']].forEach(a=>g.addColorStop(...a))
 d.fillStyle=g;d.fillRect(-139,0,257,900)
 tube(44,0,900,jade);tube(68,39,822,silk)
 for(const y of [0,H]){d.save();d.translate(0,y);if(y)d.scale(1,-1)
 tube(53,7,6,metal);tube(50,22,14,metal);tube(76,37,13,jade);tube(75,49,4,metal);tube(69,55,12,jade);tube(69,69,3,metal);tube(69,76,2,metal);d.restore()}
 d.beginPath();d.rect(-32,79,64,742);d.clip()
 d.lineWidth=1.4;d.strokeStyle='#8751213a'
 for(let j=0;j<25;j++){
  let yy=90+j*34
  for(let v=-3;v<4;v++){let xx=v*22+(f*145%22)
   d.beginPath();d.moveTo(xx,yy-17);d.lineTo(xx+11,yy);d.lineTo(xx,yy+17);d.lineTo(xx-11,yy);d.closePath();d.stroke()}
 }
 d.restore()
}
function selvedge(d,opacity=1){
 d.save();d.globalAlpha=opacity
 for(let y of [0,900]){
  d.save();d.translate(0,y);if(y)d.scale(1,-1)
  d.fillStyle='#23433e';d.fillRect(0,0,1600,16)
  d.fillStyle='#e6bf79';d.fillRect(0,12,1600,1.8)
  d.fillStyle='#f9eccb';d.fillRect(0,16,1600,15)
  d.fillStyle='#ba8648';d.fillRect(0,25,1600,1.35)
  d.fillStyle='#7c5c31';d.fillRect(0,31,1600,1)
  d.strokeStyle='#d3ad6666';d.lineWidth=1
  d.beginPath();for(let x=0;x<1600;x+=28){d.moveTo(x,1);d.lineTo(x+14,9);d.lineTo(x+28,1)}d.stroke();d.restore()
 }
 d.restore()
}
function scrollIn(n,u){
 const f=smooth(u),d=target,off=mix(-6,W/2+75,f)
 d.save();d.beginPath();d.rect(W/2-off,0,max(0,off*2),H);d.clip()
 d.drawImage(paint,0,0)
 selvedge(d,1-smooth((u-.54)/.46))
 d.restore()
 cylinder(W/2+off,1,f);cylinder(W/2-off,-1,f)
}
// The untouched right-hand paper margin becomes the shutter timer, then
// the inscription. Time is absolute so a seek always reproduces the frame.
const lowMotion=matchMedia('(prefers-reduced-motion: reduce)')
function photograph(t){
 if(t<132||t>=135.9)return
 const snap=t>=135, beat=floor(t-132),u=t-132-beat
 if(snap&&!lowMotion.matches&&u<.34){
   c.save()
   c.fillStyle='#fff8e7';c.globalAlpha=.51*(1-q(u,.01,.34))
   c.fillRect(0,0,W,H);c.restore()
 }
 const size=snap?100:206
 c.save()
 c.globalAlpha=q(u,0,.085)*(1-q(u,snap?.62:.76,snap?.89:.98))
 c.translate(1373,snap?409:422)
 const scale=lowMotion.matches?1:1+.15*(1-q(u,0,.27))
 c.scale(scale,scale)
 if(snap)c.rotate(-.11)
 c.font='700 '+size+'px Yun,"Songti TC",serif'
 c.textAlign='center';c.textBaseline='middle'
 const wash=c.createLinearGradient(-35,-107,21,92)
 wash.addColorStop(0,'#533024');wash.addColorStop(.48,'#251d1a');wash.addColorStop(1,'#625048')
 c.fillStyle=wash
 c.fillText(snap?'咔嚓！':String(3-beat),snap?15:0,0,312)
 if(!snap){
   for(let j=0;j<3;j++){
     const left=j<3-beat
     c.fillStyle=left?'#ba3923':'#8e654f45'
     c.beginPath();c.arc((j-1)*37,121,left?6.4:4.3,0,TAU);c.fill()
   }
 }
 c.restore()
}
function render(t){
 const n=stepAt(t),d=frames[n][7],u=pin((t-frames[n][0])/d)
 c=target
 if(u<1){
  if(n===0){cover(0);c.fillStyle='#2e180c55';c.fillRect(0,0,W,H)}
  else {shot(n-1,t)}
  c=pc;c.clearRect(0,0,W,H);shot(n,t)
  c=target
  if(rolled.includes(n))scrollIn(n,u)
  else{develop(n,u);c.drawImage(paint,0,0)}
 }else{shot(n,t)}
 photograph(t)
 if(t>137.5)inscribe(c,1218,175,350,486,pin((t-137.5)/7.4))
}

window.ending={high,keyAt:n=>frames[n][1],cover,loaded,render,title,lastPage,stepAt,art}
})()
