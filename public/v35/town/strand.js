function strand(T,scene){const V=(...p)=>new T.Vector3(...p)
let rot=0,ox=0,oz=0,seed=2817,rand=()=>((seed=seed*16807%2147483647)/2147483647),pi=Math.PI
const cream=0xffebbf,milk=0xfff5db,wood=0x904729,dark=0x59353a,navy=0x1b4055,gold=0xf3ad3c,leaf=0x559741,red=0xdc4731,gl=0x325063,base=new T.MeshStandardMaterial({vertexColors:true,roughness:.88}),group=[]
// Only the cafe batches carry baked light. No extra dynamic lights or
// per-frame vertex updates, even when the cafe is seen in the sea mirror.
const cafeNight={value:0},cafeMat=base.clone(),seats=[[18.6,81.8],[26.4,81.8],[18.4,90.6]];
const bulb=0xffedba;
let lightingCafe=false;
cafeMat.customProgramCacheKey=()=>'strandCafe17';
cafeMat.onBeforeCompile=h=>{
 h.uniforms.cafeNight17=cafeNight;
 h.vertexShader='attribute vec3 cafeGlow; varying vec3 warm17;\n'+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n warm17=cafeGlow;');
 h.fragmentShader='uniform float cafeNight17; varying vec3 warm17;\n'+h.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=warm17*cafeNight17;');
};
function bakeCafe(g,c,C){
 const p=g.attributes.position,light=new Float32Array(p.count*3);
 const isWindow=c===0x254454||c===0x426778;
 const table=seats.some(([x,z])=>x===ox&&z===oz);
 const lampY=table?sand(ox,oz)+1.4:0;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  if(isWindow){
   const high=Math.max(0,Math.min(1,(y+.17)*.57));
   light.set([1.32-.32*high,.72-.32*high,.235-.15*high],3*i);
  }else if(c===bulb)light.set([1.45,.91,.48],3*i);
  else{
   // Incidental amber light fades across the original blue-and-white walls.
   const dx=Math.abs(x-23.2);
   let power=table ? .59*Math.exp(-.92*((x-ox)**2+(z-oz)**2)-.83*(y-lampY)**2)
    :1.03*Math.exp(-.64*(y-.56)**2-.56*(z-85.54)**2-.2*dx*dx)
     +.38*Math.exp(-.87*(x-20.91)**2-.88*(y-.47)**2-.49*(z-87.7)**2);
   if(!table&&z<85.3&&y<-.72)power+=.67*Math.exp(-.18*dx*dx-.23*(z-85.24)**2);
   light.set([power*(.07+.84*C.r),power*(.035+.39*C.g),power*(.012+.13*C.b)],3*i);
  }
 }
 g.setAttribute('cafeGlow',new T.BufferAttribute(light,3));
}
function piece(g,c,x,y,z,a=0,b=0,d=0){
 g.rotateX(a);g.rotateY(b);g.rotateZ(d);g.translate(x,y,z);if(rot)g.rotateY(rot);g.translate(ox,0,oz)
 let n=g.attributes.position.count,col=new Float32Array(n*3),C=new T.Color(c).convertSRGBToLinear();for(let i=0;i<n;i++)C.toArray(col,i*3)
 if(lightingCafe)bakeCafe(g,c,C);
 g.setAttribute('color',new T.BufferAttribute(col,3));group.push(g);if(group.length>=220)flush()
}
function flush(batch=group,mat=lightingCafe?cafeMat:base){
 if(!batch.length)return;
 let N=0,I=0;for(let g of batch){N+=g.attributes.position.count;I+=g.index?g.index.count:g.attributes.position.count}
 let geo=new T.BufferGeometry(),idx=N<=65535?new Uint16Array(I):new Uint32Array(I)
 for(let k of (mat===cafeMat?['position','normal','color','cafeGlow']:['position','normal','color'])){
 let ar=new Float32Array(N*3),n=0;for(let g of batch){ar.set(g.attributes[k].array,n);n+=g.attributes[k].array.length}geo.setAttribute(k,new T.BufferAttribute(ar,3))}
 let n=0,i=0;for(let g of batch){for(let j=0;j<(g.index?g.index.count:g.attributes.position.count);j++)idx[i++]=n+(g.index?g.index.array[j]:j);n+=g.attributes.position.count;g.dispose()}
 geo.setIndex(new T.BufferAttribute(idx,1));let m=new T.Mesh(geo,mat);scene.add(m);m.castShadow=m.receiveShadow=true;batch.length=0
}
const B=(c,x,y,z,w,h,l,f=0,...ang)=>piece(f?new T.RoundedBoxGeometry(w,h,l,1,f,true):new T.BoxGeometry(w,h,l),c,x,y,z,...ang),
 S=(c,x,y,z,w,h,l,a=0,q=9)=>piece(new T.SphereGeometry(1,q,q<8?4:6).scale(w,h,l),c,x,y,z,0,0,a),
 D=(c,x,y,z,t,u,h,a=0,b=0)=>piece(new T.CylinderGeometry(t,u,h,12),c,x,y,z,a,0,b)
function mark(txt,c,x,y,z,w,h){
 let cv=document.createElement('canvas');cv.width=512;cv.height=128
 let ctx=cv.getContext('2d');ctx.font='bold 105px "Noto Serif CJK TC","Songti TC",serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=c
 Array.from(txt).forEach((s,i)=>ctx.fillText(s,512*(i+.5)/txt.length,61,500/txt.length))
 let tex=new T.CanvasTexture(cv);tex.encoding=T.sRGBEncoding;tex.anisotropy=4
 let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true}));m.position.set(x,y,z).applyAxisAngle(V(0,1,0),rot).add(V(ox,0,oz));m.rotation.y=rot;scene.add(m)
}
function pot(x,z,s,y=0){
 D(0xc8663d,x,y+.31*s,z,.38*s,.27*s,.6*s);D(0xea9050,x,y+.57*s,z,.41*s,.41*s,.13*s)
 for(let i=-2;i<=2;i++)S([0x478348,0x739f3d,0x9fbf38,0x568533,0x447443][i+2],x+i*.16*s,y+(.95-.08*Math.abs(i))*s,z+rand()*.25*s,.15*s,.41*s,.16*s,-.46*i)
}
function garden(x,y,z,w,c){
 B(c,x,y,z,w,.26,.46,.05);for(let j=-w/2+.13;j<w/2;j+=.24){
 let yy=y+.24+rand()*.12;S(rand()<.6?leaf:0x81ab3b,x+j,yy,z,.23,.16,.25,rand())
 S(rand()<.5?0xff9670:0xffe46f,x+j,yy+.09,z+.2,.085,.083,.07)}
}
function windowBay(x,y,w,col,trim,i){
 B(trim,x,y,-.025,w+.28,1.95,.26,.12);B(col,x,y,.084,w+.12,1.82,.17,.075)
 B(gl,x,y,.17,w-.08,1.61,.05);B(0x537988,x,y+.21,.201,w-.12,1.09,.026)
 for(let k of [-1,1]){B(0xffcea0,x+k*(w*.5-.17),y,.228,.21,1.56,.048,.02);B(col,x+k*w*.18,y,.235,.065,1.65,.08)}
 B(col,x,y+.4,.24,w,.082,.09);B(trim,x,y-.97,.12,w+.46,.16,.52,.055)
 if(i)garden(x,y-.83,.38,w+.18,col)
}
function bar(c,x,y,z,X,Y,Z,t,u=t){
 let v=V(X-x,Y-y,Z-z),g=new T.CylinderGeometry(u,t,v.length(),7)
 g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize())));piece(g,c,(x+X)/2,(y+Y)/2,(z+Z)/2)
}
function ribbon(c,pts){
 let g=new T.BufferGeometry(),ar=[],idx=[]
 for(let pair of pts){let n=ar.length/3;ar.push(...pair[0],...pair[1]);if(n)idx.push(n-2,n-1,n,n,n-1,n+1)}
 if((ar[5]-ar[2])*(ar[6]-ar[0])-(ar[3]-ar[0])*(ar[8]-ar[2])<0)idx.reverse()
 g.setAttribute('position',new T.Float32BufferAttribute(ar,3));g.setIndex(idx);g.computeVertexNormals();piece(g,c,0,0,0)
}
function foliage(x,y,z,w,h,c,seed){
 let g=new T.SphereGeometry(1,w<.58?6:10,w<.58?4:6),p=g.attributes.position
 for(let i=0;i<p.count;i++){
 let a=p.getX(i),b=p.getY(i),d=p.getZ(i),m=1+.063*Math.sin(5*a+seed+3*b)*Math.cos(6*d-2*b)+.032*Math.sin(8*b-3*d+seed)
 p.setXYZ(i,a*w*m,b*h*m,d*w*.91*m)
 }
 g.computeVertexNormals()
 let surf=g.attributes.normal
 for(let i=0;i<p.count;i++){let n=V(p.getX(i),p.getY(i)*1.6,p.getZ(i)).normalize().lerp(V().fromBufferAttribute(surf,i),.085).normalize();surf.setXYZ(i,n.x,n.y,n.z)}
 piece(g,c,x,y,z)
 let cc=g.attributes.color
 for(let i=0;i<p.count;i++){let k=.76+.37*(p.getY(i)-y)/h;cc.setXYZ(i,cc.getX(i)*k,cc.getY(i)*k,cc.getZ(i)*k)}
}
function fern(x,y,z,k){
 let v=[],ix=[]
 for(let j=0;j<9;j++){
 let a=j*2.4+x,u=Math.sin(a),w=Math.cos(a),l=k*(.36+.22*Math.sin(j*7)),h=k*(.36+.2*Math.cos(j*8))
 for(let i=0;i<=4;i++){
 let t=i/4,b=v.length/3,r=l*t
 for(let s of [-1,0,1]){let d=s*k*.09*Math.sin(t*pi);v.push(x+r*u+d*w,y+h*(1.7*t-1.11*t*t)+.1*k*t-Math.abs(d)*.5,z+r*w-d*u)}
 if(i)for(let a of [b,b+1])ix.push(a-3,a,a-2,a-2,a,a+1)
 }}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();piece(g,0x76b23d,0,0,0)
 let C=g.attributes.color;for(let i=0;i<C.count;i++){let k=(i%15)/15;C.setXYZ(i,.022+.28*k*k,.116+.35*k,.034+.02*k)}
}
function bush(x,y,z,k){
 for(let j=0;j<5;j++)foliage(x+Math.cos(j*2.4)*k*.36,y+k*(.23+j*.063),z+Math.sin(j*2.4)*k*.3,k*(.53-j*.045),k*.31,[0x245f43,0x428436,0x6aa837,0x82b84a,0xa7c847][j],j+x)
}
const views=[[-3.8, 1.42, 82, -16, 0.35, 97, 56], [-14, 1, 96, -28, 2, 110, 55], [6, 1.1, 79, 15, 1.85, 90, 61], [0, 39, 137, 0, 0, 90, 53], [20, 1.66, 76, 23.2, 0.49, 86, 52], [-2, 1.27, 94.6, -16.35, 1.36, 104.65, 56],[27.8,1.23,87.6,32.85,-.21,93.25,57],[21.55,.93,82.23,23.24,.62,86.26,57]],land={"palms":[[37.01913995295763,69.25935380700072,6.911550653865561,1.0091822097077965,1.8213674764900936],[62.429093450307846,76.07318455243491,4.1622365163173525,0.9934407382272183,1.801819900881732],[111.28634480386972,71.41451031046893,5.258968132920563,0.7946623169817031,3.4402480410910212],[69.74873360991478,69.30118651919287,4.814877346949652,1.2706707626581193,5.107586542685749],[-7.6712212935090065,69.2620973576651,5.2950593895278875,0.9368454563431442,3.2071707993163727],[96.79702650755644,92.31850078578552,6.035863098083064,0.8224189830478281,4.193826995056122],[30.38721814751625,96.50182146291905,6.206507746316492,1.3021067275665699,4.23409362968593],[-60.40697268396616,71.68330294768312,6.82546789040789,1.2716302511282265,2.7258933589986993],[28.027085326611996,69.89616994864916,6.819715500995517,1.0536721419543027,1.989029472959228],[88.39704239368439,78.8406214285228,6.864881619066,1.2179293690714985,5.197358183135046],[6.889570496976376,99.67617529377229,5.721103422297165,0.9534735342487692,1.2317549370434135],[79.84816166013479,69.53013234833924,5.726498391805217,1.1834724222309887,0.11952482552500443],[59.443697810173035,84.61772455230178,6.136432325327769,0.7524539137724787,0.6186670759341214],[18.219682849943638,95.64811038208884,4.7473491675686095,1.0471382880583406,2.6861584501499314],[-26.464204147458076,81.9896357764034,6.109242298500613,1.1881747541483492,2.808500516794855],[91.03570576757193,90.76388058381903,4.858708436740562,0.775214941939339,3.33359389790264],[94.60389204323292,74.52096974980306,5.259337993199006,1.2491375392768531,1.4731609036533628],[-19.84613899886608,73.03687119452754,3.871446852060035,1.0595710939262062,0.038363228075206285],[13.22171538323164,86.86922406583611,5.175658042682334,0.8817819049581885,0.9452832765697968],[99.9547827243805,70.22227311579273,6.154143458371982,1.2962533439509571,3.8043445092120676],[-28.90967770665884,69.23003687012178,5.431997491233051,1.3451917691621929,1.4130692562581972],[26.116510681807995,76.6706711345681,6.487024402944371,0.7781151420436799,3.35387401983724],[-76.42616703361273,77.81255262814841,6.198132510436698,0.9591840557288378,4.141223403620767],[39.23944512009621,93.64778399412248,4.543685173057019,1.050231308536604,0.5952460196171887],[64.44295551627874,70.81352856197101,4.229411150002852,0.8936258325353265,4.429681164043258],[-50.29082842171192,85.63988097394103,3.9168606360908598,1.2857546868268401,5.825455222988968],[-86.62270250916481,93.3247442343719,5.501581040490419,0.9915290433447808,0.10695406473311596],[-45.143860809504986,69.40806013563575,6.298679760610685,1.255863464763388,5.4833778020881585],[-105.18366804718971,79.83711321500732,4.54129354339093,1.1828575427178294,5.784320917738136],[89.5993476882577,69.55274631726337,5.450769925536588,0.9537057565525174,0.21817134638899008],[-62.09072846919298,81.35098659292198,5.585507811512798,1.082084019994363,4.019757874081843],[-57.99926748126745,85.05544897560965,5.209655005251989,1.2250590093433857,3.7783361347543543],[-65.6776710152626,69.91791214072225,4.989942617807538,0.9258388276677578,4.986108016965911],[-85.01657147705555,77.32578847527276,5.548444170458242,1.3175484856590627,1.0586347610957456]],"trees":[[85.60067297331989,0,-161.71459205192514,1.932972612914449,1,4.855145986103686,"deep"],[104.31484974361956,0,-152.95054256585428,2.0131991409717798,1,0.5349170353927184,"deep"],[106.92292326968163,0,-158.8328000978101,2.483767692018684,1,2.8782687673608307,"deep"],[29.02940605673939,0,-173.79993332470767,1.9638905975752297,1,4.899881832390093,"deep"],[44.82476698141545,0,-168.66546549662016,2.1624704359143494,1,0.0868399849550333,"deep"],[37.80064737331122,0,-175.7572206384968,2.4973853672796547,1,5.633022286265856,"deep"],[63.603616141714156,0,-158.18209948223085,2.4997041953257706,1,4.545645583112957,"deep"],[86.9741294151172,0,-162.95698452843354,2.007546579035982,1,4.985612308628625,"deep"],[55.97150743380189,0,-172.57701102495193,1.869674402952665,1,0.7744546825033612,"deep"],[16.686283665709198,0,-148.63701652479358,2.1563321199188406,1,1.5423037634820214,"maple"],[47.764263147488236,0,-164.92520197611302,2.27146451789792,1,1.9918633045437746,"deep"],[54.91549299005419,0,-159.3318457268644,2.413451181566497,1,1.7088244600365872,"deep"],[79.13352251891047,0,-159.9657789532561,2.403275930472919,1,5.461336833687033,"deep"],[68.11504676844925,0,-160.75102641792037,2.6945066786479517,1,3.2140869238404557,"deep"],[76.90605743229389,0,-158.19846372213215,2.4784848826218906,1,0.8772920079808683,"deep"],[23.477342686615884,0,-172.56933788824827,1.9493630097567507,1,1.9802966962156352,"deep"],[46.962430918589234,0,-163.18158073108643,2.2841291520608538,1,0.051061336518730974,"deep"],[83.70407513249665,0,-159.97947476860136,2.5308655370614432,1,2.1997376117820386,"deep"],[115.15289736818522,0,-167.45406307391823,1.5071771102093359,1,1.100909013101831,"deep"],[30.847472496330738,0,-174.96030233227648,2.222341648450929,1,6.272234434191138,"maple"],[51.87916998658329,0,-173.2685301652178,2.028948705821319,1,4.765692463900429,"deep"],[41.813273270614445,0,-152.1283791259397,3.179227434459953,1,0.4823872313690372,"maple"],[66.73676551692188,0,-147.9757624062244,2.5201834727772185,1,3.296841220523231,"deep"],[76.19161753356457,0,-160.55335265398026,2.532057010087495,1,0.31119391332403756,"deep"],[39.54479944333434,0,-170.34809530298224,2.6439284719821208,1,1.792060986127006,"deep"],[92.63040135521442,0,-153.50516285281628,2.2160982628560584,1,5.320543377748225,"deep"],[70.5691997744143,0,-162.0139637434855,1.967271768148828,1,4.413718881318578,"deep"],[38.76290259324014,0,-164.78836764586157,2.5415248403766597,1,1.8475061316636858,"deep"],[93.6170393684879,0,-149.36457378864287,2.611397149084339,1,1.5840041720748415,"deep"],[109.60813081730157,0,-154.83026496320963,1.443839744506635,1,0.5029727913497481,"deep"],[23.43486920837313,0,-164.37683949428612,3.5556711341733713,1,4.040992962236284,"deep"],[79.61405323259532,0,-165.06338663571515,2.4622072297409443,1,1.8252998525435107,"deep"],[112.98035917244852,0,-146.9248651219532,2.58833050906674,1,4.415563111656346,"deep"],[45.55163586884737,0,-163.40862673562953,1.9349196563571909,1,4.922772359557683,"deep"],[105.50348561629653,0,-155.0242363525089,2.56037079340744,1,0.6998727439541835,"deep"],[45.51892940327525,0,-173.82452732045203,2.4485452587546765,1,0.32581045204773545,"deep"],[64.75439319293946,0,-162.09636024958454,2.6795358135594474,1,1.9556995103948285,"deep"],[111.02781394403428,0,-167.03826881637798,2.6366997891182593,1,5.129575780903455,"maple"],[78.24506637081504,0,-158.00542932036333,2.149347992707982,1,5.195158952548402,"deep"],[33.53568882122636,0,-173.6704445804935,2.2184971853945483,1,0.6339996568290517,"deep"],[89.47267100121826,0,-147.3889021623414,2.2016869727052115,1,1.5971948144170456,"deep"],[55.031811989843845,0,-154.04242990235798,2.2580010748736945,1,1.5915600132704713,"deep"],[80.5533244125545,0,-156.0658935810905,2.522132335463239,1,2.845656014341861,"deep"],[89.85109409224242,0,-161.16650435095653,2.3497097879413658,1,3.8856892805467362,"deep"],[40.125313106924295,0,-170.43218390662224,1.609486789558202,1,0.9088574727429077,"deep"],[79.50195959676057,0,-155.55842622881755,2.4301362840696683,1,4.036072735997383,"deep"],[42.30849645938724,0,-149.7271790983621,2.2499577499168093,1,5.457306263616542,"deep"],[70.4833566993475,0,-163.00678875409068,2.3615441291703605,1,0.4006152391128708,"deep"],[72.56789897475392,0,-160.12874565366656,1.5290177203847886,1,1.4264452975180466,"deep"],[96.11325693223625,0,-152.856080933474,2.624951952303096,1,0.26492429825849834,"deep"],[114.00029832404107,0,-148.91717665204777,2.542066611277905,1,1.7974437851230616,"deep"],[60.26052221097052,0,-168.62503068763763,2.6444914937380157,1,6.096659144499107,"deep"],[106.61137533280998,0,-157.82077760351822,2.2435020755637702,1,5.0576688276641075,"deep"],[29.21674578357488,0,-157.91560710491612,2.953947569677283,1,4.81161241528485,"maple"],[50.40016054082662,0,-170.27681131483988,2.7217758013320297,1,3.3321540968948975,"deep"],[107.94307506550103,0,-167.3847979878541,2.350404707210434,1,4.17991922070086,"deep"],[98.55082992836833,0,-156.0681026091799,2.2637361943125365,1,3.802737245596247,"deep"],[109.98838765919209,0,-155.85285447295755,2.521292255388466,1,3.574680052257376,"deep"],[49.407262340188026,0,-154.21196773420087,1.4461082412451844,1,2.3349766764207747,"deep"],[112.36704542208463,0,-168.919711684715,1.6563243384007935,1,3.826642073191004,"deep"],[47.451305910013616,0,-168.17369632371702,2.4474328814040742,1,2.413260504837381,"deep"],[91.05369246937335,0,-155.4148845472373,2.4210786446867094,1,1.5855770435009617,"deep"],[85.71978021319956,0,-163.87100378256292,2.8354731299251985,1,4.153991988989991,"deep"],[110.79459570720792,0,-153.0365244412329,2.4761596410362787,1,4.963614629622549,"maple"],[100.75926942192018,0,-153.36693363082594,2.1133435745104636,1,4.33305625441717,"deep"],[89.6370605416596,0,-159.17667404231617,2.4736106658096784,1,6.2345451160261876,"maple"],[110.00735965464264,0,-152.82214346444235,2.425331148373806,1,2.460714488318423,"deep"],[36.24063759017736,0,-168.0313611397054,2.329332012768246,1,6.177808339695214,"deep"],[115.4064473779872,0,-171.1234809400048,1.8782130424598185,1,3.8528720102976077,"deep"],[32.5104242740199,0,-173.40546766663903,3.3638259896644356,1,3.256365402092226,"deep"],[113.29927571024746,0,-148.7013650514651,2.0042621666709852,1,5.439310616916744,"deep"],[70.36188981402665,0,-146.86985375043005,1.9769131404158817,1,0.6677286009772215,"deep"],[46.25776939466596,0,-153.8766398152802,2.3767370463321664,1,1.9460232392966283,"maple"],[47.96459279861301,0,-147.12999929366632,1.946147232113937,1,6.193497660197318,"deep"],[24.689902001060545,0,-174.1797546867747,1.7670020060211966,1,1.4556385043091142,"deep"],[73.15549963060766,0,-155.01980690588243,1.520341332814123,1,4.954037611662876,"deep"],[75.63142323307693,0,-154.9522879398428,2.6180819265706234,1,0.033017012655502186,"deep"],[50.29929818958044,0,-152.5946591809392,2.634446966798915,1,0.00860904678166844,"deep"],[101.03754837438464,0,-155.42207071492447,2.8131979157075424,1,3.495706887914334,"deep"],[38.608765913173556,0,-164.27757795876823,2.4131390195612097,1,4.126728195744101,"deep"],[111.02995619550347,0,-163.76438834406434,2.759709973766831,1,2.274974649132695,"maple"],[17.649961131624877,0,-158.79372230595908,1.7887655607424706,1,5.118769545708551,"deep"],[54.77504109404981,0,-149.49267283664085,1.8978179424756052,1,6.143963493428892,"deep"],[51.77581525314599,0,-155.92779390490614,2.608732278332978,1,0.507526959468145,"maple"],[109.11533430591226,0,-162.80264880964532,3.2438867599301524,1,3.2002174958258403,"deep"],[79.49867496173829,0,-146.85776394712738,2.341762060475445,1,2.6231939650729768,"maple"],[45.83369859866798,0,-161.78154983306302,2.43501583313753,1,6.185365516495659,"maple"],[81.54918182082474,0,-148.69941427302547,2.322237876887575,1,2.263359014014015,"deep"],[101.58046801481396,0,-175.97252026447094,2.987289208339522,1,5.523080602294999,"deep"]],"paths":[[[28,-144.8],[27.6,-150],[33,-154],[45,-158],[56,-163],[64,-167],[75,-169.5],[88,-169.5],[100,-172],[110,-174.5],[117,-176]],[[27.6,-150],[23,-155],[20.5,-162],[21,-170],[20.5,-176]],[[61.5,-144],[61.5,-150],[60,-158],[58,-164]]],"springs":[[29,-167,3.3,"s",-0.22],[97,-164,3.6,"s",-0.22],[99,-245.5,11.5,"g",-0.22]]};
const shore=x=>100+4*Math.sin(x*.045+1)+2*Math.sin(x*.11+.3)+Math.max(0,Math.abs(x)-70)*.12

const FRONT={walk1:63.8,gap:2.3,stairs1:67.6,beachY:-1.2,shore}
FRONT.h=(x,z)=>{ const F=FRONT, sst=(a,b,v)=>{ const t=Math.max(0,Math.min(1,(v-a)/(b-a))); return t*t*(3-2*t); }; if(z<F.walk1) return 0; const s=F.shore(x);
  const beach=F.beachY-.32*sst(68,s-3,z)-.95*sst(s-2,s+7,z)+.12*Math.sin(x*.3)*Math.sin(z*.27)*sst(s-1,s-12,z); if(Math.abs(x)<F.gap) return z<F.stairs1?F.beachY*(z-F.walk1)/(F.stairs1-F.walk1):beach; return z<F.walk1+.5?F.beachY*(z-F.walk1)/.5:beach; };


function sand(x,z){return FRONT.h(x,z)+.01}
const fronds19=[];for(let [x,z,h,,a] of land.palms){
 let bend=t=>[x+Math.cos(a)*1.4*t*(1.7-.7*t),sand(x,z)-.14+h*t,z+Math.sin(a)*1.4*t*(1.7-.7*t)]
 let [X,H,Z]=bend(1)
 // Tapered overlapping growth rings and a fan of individually split fronds.
 let radius=t=>.16+.225*(1-t)**4+.074*t**8
 for(let j=0;j<16;j++){
 let p=j/16,q=(j+1)/16
 bar([0x9d633f,0xaa7149,0xb47749][j%3],...bend(p),...bend(q),radius(p),radius(q)+.014)
 bar(0xd69c63,...bend(q-.012),...bend(q+.003),radius(q)+.013,radius(q)+.025)
 }
 for(let j=0;j<12;j++){
 let u=a+j*2.4,l=(j<7?3.04:2.22)*(.9+.2*rand()),rise=(j<7?-.91:.73)+.46*Math.sin(4.3*j+a),m=Math.sin(u),n=Math.cos(u)
 let pos=(t,w,drop=0)=>{
  let span=l*t*(1.29-.29*t),sway=.26*t*t*Math.cos(j*1.93)+w
  return [X+n*span-m*sway,H+3.94*t*(1-t)+rise*t-drop,Z+m*span+n*sway]
 }
 let pts=[],ix=[],cols=[]
 function point(q,c,k){pts.push(...q);cols.push(c.r*k,c.g*k,c.b*k)}
 let c=new T.Color((j<7?[0x267e53,0x39884c,0x489840]:[0x6cac38,0x88b939])[j%(j<7?3:2)]).convertSRGBToLinear()
 let rib=new T.Color(0xb6c750).convertSRGBToLinear()
 for(let i=0;i<=12;i++){
  let t=i/12,r=.046*(1.-.93*t),k=pts.length/3
  point(pos(t,-r,.024),c,.82)
  point(pos(t,0),rib,.73)
  point(pos(t,r,.024),c,.91)
  if(i)for(let b of [k,k+1])ix.push(b-3,b-2,b,b,b-2,b+1)
 }
 for(let side of [-1,1])for(let i=0;i<10;i++){
  let t=.048+i*.092,f=Math.sin(pi*(t+.035))**.67,w=side*(.07+.435*f)*(.92+.084*Math.sin(5*i+side*u)),k=pts.length/3
  let q=.045+.078*f,shade=(side===1?.91:1.02)+.094*Math.sin(i*4+u)
  point(pos(t,0,.014),c,.73)
  point(pos(t+.096,0,.014),c,.82)
  point(pos(t+q*.37,w*.58,.048*f),c,shade)
  point(pos(t+.09+q*.37,w*.58,.069*f),c,shade*1.09)
  point(pos(t+q,w,.21*f),c,shade*1.17)
  point(pos(t+q+.052,w*.94,.236*f),c,shade*1.11)
  let tri=[0,2,1,1,2,3,2,4,3,3,4,5]
  if(side<0)tri.reverse()
  ix.push(...tri.map(p=>p+k))
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('color',new T.Float32BufferAttribute(cols,3));g.setIndex(ix);g.computeVertexNormals()
 fronds19.push(g)
 }
 for(let i=0;i<5;i++){
 let u=i*1.257+a,xx=X+.292*Math.cos(u),zz=Z+.292*Math.sin(u),yy=H-.2-.14*(i%2)
 S([0x9f5f2c,0xbd8034,0x99832d][i%3],xx,yy,zz,.213,.296,.213,.36*Math.cos(u))
 }
 bush(x,sand(x,z)-.14,z,.89)
}
const leaf19=base.clone();leaf19.side=T.DoubleSide;flush(fronds19,leaf19);
ox=-27.5;oz=109.5
S(0x6b7878,0,-1.64,0,5.5,1.46,4.5)
for(let i=0;i<18;i++)S(i%2?0x879496:0x697878,Math.cos(i*.35)*4.51,-1.37,3.6*Math.sin(i*.35),1+rand(),.55+rand(),1.3)
for(let j=0;j<5;j++)D(j%2?0x2673bd:0xfffaf0,0,.52+j*1.36,0,1.61-j*.16,1.77-j*.16,1.365)
D(navy,0,6.76,0,1.51,1.17,.31);D(gold,0,7.59,0,.78,.78,1.44)
for(let i=0;i<12;i++){
 let p=t=>[1.38*Math.cos(t*pi/6),7.56,1.38*Math.sin(t*pi/6)]
 bar(navy,...p(i),...p(i+1),.043);D(navy,p(i)[0],7.23,p(i)[2],.035,.036,.68)
 if(i%2===0)D(navy,p(i)[0]*.58,7.59,p(i)[2]*.58,.063,.063,1.44)}
D(0x2167b5,0,8.64,0,.22,1.24,.88);D(navy,0,9.31,0,.052,.09,.65)
for(let j=0;j<3;j++)B(navy,.64,1.35+j*1.85,-1.43+j*.22,.44,.73,.25,.1,0,-.41)
ox=-10;oz=89
D(wood,0,-.07,0,.049,.061,3.15)
for(let i=0;i<12;i++){
 let u=i*pi/6,c=i%2?0xfffaf0:0x2478c9
 piece(new T.CylinderGeometry(.03,1.85,.67,3,1,false,u,pi/6),c,0,1.26,0)
 piece(new T.CylinderGeometry(1.85,1.87,.165,3,1,false,u,pi/6),c,0,.862,0)
 S(c,Math.sin(u+pi/12)*1.78,.8,Math.cos(u+pi/12)*1.78,.46,.176,.46)
}
S(gold,0,1.61,0,.106,.119,.106)
ox=-8.6;rot=pi/2;for(let x of [-1.2,1.2]){
 for(let s of [-1,1]){bar(wood,x+.47*s,-1.51,-.92,x+.47*s,-.79,.71,.056);bar(wood,x+.47*s,-1.51,.71,x+.47*s,-.16,-1.01,.056)}
 for(let i=-3;i<=3;i++){
 let c=i%2?milk:0x479ca5
 B(c,x+i*.136,-.875,.12,.137,.094,1.39,0,-.09)
 B(c,x+i*.136,-.53,-.76,.137,.089,1.03,0,.99)
 }}
rot=0;ox=-10;S(red,2.13,-1.073,.66,.413,.413,.413);D(milk,2.13,-1.073,.66,.412,.412,.17)
ox=oz=0
for(let i=0;i<440;i++){
 let x=i*.19-42,z=70+rand()*(shore(x)-74),y=sand(x,z)
 // Round water-worn pebbles. Vary the bed angle without stretching the footprint.
 const r=.052+.108*rand()**1.6,rho=.81+.24*rand(),a=i*2.39996
 const g=new T.SphereGeometry(1,9,6).scale(r,r*(.43+.15*Math.sin(a)),r*rho)
 piece(g,[0xaf9985,0xd4b99d,0xf1d5b3,0xb3aaa0,0xe1b389,0xab9d91][i%6],x,y+.006,z,.09*Math.sin(a),a,.1*Math.cos(a))
 if(i%13===0)for(let j=-2;j<=2;j++)S(i%2?0xf29a76:milk,x+.042*j,y+.046,z,.041,.052,.126,j*.22)
}
for(let x of [-.6,.6])for(let z of [90.4,91.6])D(0xd69c53,x,-.96,z,.28,.41,.95)
B(0xe3ae68,0,-1.07,91,1.13,.68,1.33)
const blue=0x256bb8,white=0xfff9ec,skyblue=0x4fa4dd
// The four existing tw:lounge seats run parallel to the shoreline.
// Reuse the beach batch, including the blue-and-white shade between the pairs.
for(let k=0;k<4;k++){
 ox=30.5+2.2*k;oz=92.6;rot=0;
 const h=sand(ox,oz)-.01,fabric=k%2?blue:white,piping=k%2?white:blue;
 for(const x of [-.29,.29]){
  for(const z of [-.72,.72]){
   const bottom=sand(ox+x,oz+z)-.09;
   B(0xd9c7a8,x,(bottom+h+.30)*.5,z,.062,h+.30-bottom,.062);
  }
  B(0xd9c7a8,x,h+.262,.01,.064,.065,1.68);
 }
 B(fabric,0,h+.32,.22,.68,.087,1.32,.036);
 B(fabric,0,h+.545,-.72,.68,.094,.77,.037,.60);
 B(piping,0,h+.757,-.89,.48,.112,.226,.05,.60);
}
ox=33.8;oz=92.6;
{
 const h=sand(ox,oz)-.01;
 D(white,0,h+1.22,0,.036,.048,2.57);
 D(0xd9c7a8,0,h+.024,0,.149,.18,.077);
 for(let i=0;i<8;i++){
  const u=i*pi/4,c=i%2?white:blue;
  piece(new T.CylinderGeometry(.025,1.32,.50,3,1,false,u,pi/4),c,0,h+2.40,0);
  piece(new T.CylinderGeometry(1.32,1.32,.095,3,1,false,u,pi/4),c,0,h+2.104,0);
 }
 S(white,0,h+2.68,0,.067,.067,.067);
}
ox=oz=0;
flush();lightingCafe=true;
ox=23.2;oz=86;rot=pi
function cafe(){
 B(0xd19b66,0,-1.22,-.55,6.1,.42,5,.085)
 for(let i=0;i<24;i++)B(0xe3b584,-2.875+i*.25,-.998,-.54,.24,.05,4.91,.012)
 for(let j=0;j<2;j++)B(0xcca474,0,-1.1-.155*j,2+j*.36,3.2,.2,.46,.035)
 B(white,0,.35,-1.65,4.48,2.66,3.36,.135)
 B(white,0,1.72,-1.65,4.75,.24,3.64,.096)
 D(white,1.05,2.07,-2.11,1,1.02,.52)
 piece(new T.SphereGeometry(1,24,12,0,pi*2,0,pi/2).scale(1.03,.92,1.03),blue,1.05,2.32,-2.11)
 D(white,1.05,3.32,-2.11,.075,.119,.27);S(gold,1.05,3.52,-2.11,.111,.111,.111)
 for(let j of [-1,0,1]){
 let x=j*1.4,w=j?.39:.73
 for(let k of [0,1]){
 let c=k?0x254454:blue,r=w-k*.077,z=.047+k*.065
 B(c,x,.57,z,r*2,1.03,.085)
 D(c,x,1.075,z,r,r,.087,pi/2)
 }
 if(j){
 for(let s of [-1,1]){
 B(skyblue,x+s*.53,.579,.147,.235,1.05,.067,.022,0,.21*s)
 for(let m=0;m<6;m++)B(blue,x+s*.53,.214+m*.14,.19,.206,.035,.038)
 }
 B(milk,x,.79,.18,.04,1.22,.04);B(milk,x,1.07,.18,.65,.046,.04)
 }else{
 B(wood,0,.74,.193,1.37,.066,.21)
 for(let k=-2;k<=2;k++)D(k%2?milk:0xe8914f,k*.239,.868,.216,.069,.05,.19)
 }}
 B(white,0,-.48,.435,3.69,1,.78,.066)
 for(let i=0;i<19;i++)B(i%2?blue:skyblue,-1.71+i*.19,-.26,.83,.17,.156,.021,.01)
 B(0xb47243,0,.046,.455,3.92,.107,.95,.04)
 for(let x of [-1.3,-1,.89]){D(milk,x,.188,.56,.101,.074,.174);D(dark,x,.277,.56,.081,.082,.01)}
 B(blue,0,1.99,.228,2.52,.57,.17,.08)
 for(const x of [-.97,.97]){
  bar(navy,x,1.685,.1,x,1.685,.456,.028);
  D(navy,x,1.575,.456,.018,.018,.23);
  D(gold,x,1.456,.456,.058,.159,.102);
  S(bulb,x,1.318,.456,.115,.142,.115);
  D(navy,x,1.183,.456,.096,.058,.047);
 }
 mark('海邊咖啡','#fffaf0',0,1.99,.319,2.15,.46)
 for(let s of [-1,1]){
 let x=2.19*s
 D(0xc76948,x,-.694,.92,.317,.232,.58);D(0xd77c4f,x,-.421,.92,.341,.341,.12)
 D(wood,x,-.04,.92,.05,.059,.86)
 for(let k=0;k<6;k++)S(k%2?0x689649:0x86ad50,x+Math.cos(k)*.234,.49+rand()*.39,.92+Math.sin(k)*.193,.31,.33,.27)
 }
 for(let i=0;i<35;i++){
 let t=i/34,x=-2.17+Math.max(0,t-.56)*2.18+rand()*.232,y=-.17+Math.min(t,.56)*3.43+rand()*.24
 S(i%3?0x4c9343:0x7bad46,x,y,.202,.25,.181,.211)
 if(i%4)S(i%2?0xe34670:0xff8fa0,x+.076,y+.012,.353,.142,.129,.131)
 }
}
cafe();rot=0
for(let [x,z] of seats){
 ox=x;oz=z;let y=sand(x,z)-.05
 D(white,0,y+1.3,0,.04,.048,2.67)
 D(gold,0,y+1.798,0,.07,.155,.103);
 D(bulb,0,y+1.644,0,.101,.104,.216);
 D(navy,0,y+1.522,0,.113,.076,.043);
 D(blue,0,y+.774,0,.559,.56,.091);D(white,0,y+.826,0,.56,.56,.048)
 for(let i=0;i<10;i++){
 let u=i*pi/5,c=i%2?white:blue
 piece(new T.CylinderGeometry(.031,1.51,.545,4,1,false,u,pi/5),c,0,y+2.458,0)
 piece(new T.CylinderGeometry(1.51,1.51,.136,4,1,false,u,pi/5),c,0,y+2.124,0)
 }
 for(let i=0;i<3;i++){
 rot=i*2.094
 B(blue,0,y+.43,.92,.47,.075,.446,.031);B(blue,0,y+.707,1.12,.47,.53,.071,.034)
 for(let s of [-.18,.18])for(let r of [.77,1.09])D(white,s,y+.22,r,.032,.031,.46)
 }rot=0
}
ox=oz=0
ox=23.2;oz=86;rot=-pi/2
for(let x of [2.42,.96]){
 for(let i of [0,1]){
 let c=i?0x426778:blue,z=2.247+i*.05,k=.47-.076*i
 D(c,x,.853,z,k,k,.063,pi/2);B(c,x,.351,z,2*k,1.02,.06)
 }
 B(white,x,.527,2.34,.046,1.31,.052);B(white,x,.85,2.34,.8,.051,.05)
 garden(x,-.18,2.41,1.04,0xc77652)
}
rot=ox=oz=0


flush();lightingCafe=false;
// V24 coast light. The glow remains anchored to the lantern.
const duskLamp=new T.Color(0xffdda1),nightLamp=new T.Color(0xfff2cd);
const lamp=new T.Mesh(new T.CylinderGeometry(.786,.786,1.42,18),new T.MeshBasicMaterial({transparent:true,depthWrite:false}));
lamp.position.set(-27.5,7.59,109.5);lamp.name='燈塔・燈室';scene.add(lamp);
const rgba=new Uint8Array(64*64*4);
for(let j=0;j<64;j++)for(let i=0;i<64;i++){
 const k=(64*j+i)*4;
 rgba[k]=rgba[k+1]=rgba[k+2]=255;
 rgba[k+3]=255*Math.pow(Math.max(0,1-Math.hypot(i-31.5,j-31.5)/32),3.2);
}
const aura=new T.DataTexture(rgba,64,64,T.RGBAFormat);
aura.minFilter=aura.magFilter=T.LinearFilter;aura.needsUpdate=true;
// All warm halos and pools share the lighthouse falloff and a single draw.
const lightPos=[],lightUV=[],lightColors=[],lightIndex=[];
function patch17(x,y,z,a,b,up,tint){
 const k=lightPos.length/3;
 for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
  const X=x+a*u,Z=up?z+b*v:z;
  lightPos.push(X,up?sand(X,Z)+.032:y+b*v,Z);
  lightUV.push(.5+.5*u,.5+.5*v);lightColors.push(...tint);
 }
 lightIndex.push(k,k+1,k+2,k,k+2,k+3);
}
for(const x of [22.23,24.17])patch17(x,1.318,85.39,1.26,1.29,false,[1.,.68,.31]);
// Small ground-conforming patches use the same texture and cafe draw as the lamps.
function spill22(cx,cz,rx,rz,tint,deck=false){
 const first=lightPos.length/3,n=10;
 for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
  const x=cx+rx*(2*i/n-1),z=cz+rz*(2*j/n-1);
  lightPos.push(x,deck?-.965:sand(x,z)+.035,z);
  lightUV.push(i/n,j/n);lightColors.push(...tint);
  if(i<n&&j<n){const a=first+j*(n+1)+i;lightIndex.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2);}
 }
}
spill22(23.2,85.05,2.93,1.02,[.68,.39,.13],true);
spill22(23.2,83.87,4.32,3.48,[.66,.385,.128]);
spill22(20.98,87.68,3.7,2.9,[.46,.23,.074]);
spill22(25.54,87.55,3.05,2.7,[.34,.175,.052]);
for(const [x,z] of seats){
 patch17(x,sand(x,z)+1.594,z-.12,1.08,1.08,false,[.73,.44,.17]);
 patch17(x,0,z,2.68,2.68,true,[.27,.132,.034]);
}
const glowGeo=new T.BufferGeometry();
for(const [k,a,size] of [['position',lightPos,3],['color',lightColors,3],['uv',lightUV,2]])
 glowGeo.setAttribute(k,new T.Float32BufferAttribute(a,size));
glowGeo.setIndex(lightIndex);
const cafeGlow=new T.Mesh(glowGeo,new T.MeshBasicMaterial({map:aura,vertexColors:true,transparent:true,
 side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));
cafeGlow.name='海邊咖啡・暖光';cafeGlow.raycast=()=>{};scene.add(cafeGlow);
const halos=[];
function glow7(x,y,z,k,c){
 const o=new T.Sprite(new T.SpriteMaterial({transparent:true,map:aura,color:c,blending:T.AdditiveBlending,depthWrite:false}));
 o.position.set(x,y,z);o.scale.set(k,k,1);halos.push(o);scene.add(o);return o;
}
const beam14=glow7(-27.5,7.59,109.5,8.7,0xffbd52)
beam14.material.depthTest=true
const lens14=glow7(-27.5,7.59,109.5,3.2,0xfff7be)
for(const o of [beam14,lens14])o.position.add(V(.85,.04,-.65))


// A pair of concentric light cones; attenuate the sides by the view angle.
const sweep15=new T.Group()
sweep15.position.set(-27.5,7.59,109.5)
scene.add(sweep15)
for(const [spread,strength] of [[4.8,.28],[2.15,.32]]){
 const geo=new T.CylinderGeometry(spread,.33,47,32,1,true).translate(0,24.25,0).rotateZ(-pi/2)
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.BackSide,
  uniforms:{strength:{value:strength}},
  vertexShader:`varying vec3 view15,n15; varying float dist15;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    view15=p.xyz;
    n15=normalMatrix*normal;
    dist15=uv.y;
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`varying vec3 view15,n15; varying float dist15;uniform float strength;
   void main(){
    float face=abs(dot(normalize(view15),normalize(n15)));
    float k=face*face*face*(1.-smoothstep(.05,1.,dist15))*exp(-1.7*dist15);
    gl_FragColor=vec4(1.,.91,.68,strength*k*smoothstep(.4,1.8,length(view15)));
   }`})
 const cone=new T.Mesh(geo,material);cone.userData.strength=strength;sweep15.add(cone)
}
sweep15.rotation.z=-.051
sweep15.rotation.y=-.53
sweep15.name='燈塔・雙層光束';
function phase(t){
 const dusk=Math.min(t,1),night=Math.max(t-1,0);
 cafeNight.value=T.MathUtils.smoothstep(t,.48,1.43);
 cafeGlow.visible=cafeNight.value>0;cafeGlow.material.opacity=cafeNight.value*.96;
 lamp.visible=dusk>0;lamp.material.opacity=dusk;
 lamp.material.color.copy(duskLamp).lerp(nightLamp,night);
 for(const o of halos){o.material.opacity=.47*dusk+.35*night;o.visible=dusk>0;}
 sweep15.visible=night>0;
 for(const o of sweep15.children)o.material.uniforms.strength.value=o.userData.strength*night;
}
phase(0);
return {sand,shore,phase,sweep:sweep15};}
