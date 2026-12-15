/* v24 zone 2 — original code from ChatGPT「山海漫遊 v24」2.html, run as-is inside a sandbox (see V24Z.run in index.html). Do not edit
   by hand: rebuild with tools/v24/mkzone.py. */
window.V24Z=window.V24Z||{};
window.V24Z["2"]=function(THREE,window,document,addEventListener,removeEventListener,requestAnimationFrame,cancelAnimationFrame,parent,top,self,globalThis,location,innerWidth,innerHeight,devicePixelRatio,matchMedia,history,localStorage,sessionStorage,setInterval,setTimeout,clearInterval,clearTimeout){
( function () {

	const _tempNormal = new THREE.Vector3();

	function getUv( faceDirVector, normal, uvAxis, projectionAxis, radius, sideLength ) {

		const totArcLength = 2 * Math.PI * radius / 4; // length of the planes between the arcs on each axis

		const centerLength = Math.max( sideLength - 2 * radius, 0 );
		const halfArc = Math.PI / 4; // Get the vector projected onto the Y plane

		_tempNormal.copy( normal );

		_tempNormal[ projectionAxis ] = 0;

		_tempNormal.normalize(); // total amount of UV space alloted to a single arc


		const arcUvRatio = 0.5 * totArcLength / ( totArcLength + centerLength ); // the distance along one arc the point is at

		const arcAngleRatio = 1.0 - _tempNormal.angleTo( faceDirVector ) / halfArc;

		if ( Math.sign( _tempNormal[ uvAxis ] ) === 1 ) {

			return arcAngleRatio * arcUvRatio;

		} else {

			// total amount of UV space alloted to the plane between the arcs
			const lenUv = centerLength / ( totArcLength + centerLength );
			return lenUv + arcUvRatio + arcUvRatio * ( 1.0 - arcAngleRatio );

		}

	}

	class RoundedBoxGeometry extends THREE.BoxGeometry {

		constructor( width = 1, height = 1, depth = 1, segments = 2, radius = 0.1 ) {

			// ensure segments is odd so we have a plane connecting the rounded corners
			segments = segments * 2 + 1; // ensure radius isn't bigger than shortest side

			radius = Math.min( width / 2, height / 2, depth / 2, radius );
			super( 1, 1, 1, segments, segments, segments ); // if we just have one segment we're the same as a regular box

			if ( segments === 1 ) return;
			const geometry2 = this.toNonIndexed();
			this.index = null;
			this.attributes.position = geometry2.attributes.position;
			this.attributes.normal = geometry2.attributes.normal;
			this.attributes.uv = geometry2.attributes.uv; //

			const position = new THREE.Vector3();
			const normal = new THREE.Vector3();
			const box = new THREE.Vector3( width, height, depth ).divideScalar( 2 ).subScalar( radius );
			const positions = this.attributes.position.array;
			const normals = this.attributes.normal.array;
			const uvs = this.attributes.uv.array;
			const faceTris = positions.length / 6;
			const faceDirVector = new THREE.Vector3();
			const halfSegmentSize = 0.5 / segments;

			for ( let i = 0, j = 0; i < positions.length; i += 3, j += 2 ) {

				position.fromArray( positions, i );
				normal.copy( position );
				normal.x -= Math.sign( normal.x ) * halfSegmentSize;
				normal.y -= Math.sign( normal.y ) * halfSegmentSize;
				normal.z -= Math.sign( normal.z ) * halfSegmentSize;
				normal.normalize();
				positions[ i + 0 ] = box.x * Math.sign( position.x ) + normal.x * radius;
				positions[ i + 1 ] = box.y * Math.sign( position.y ) + normal.y * radius;
				positions[ i + 2 ] = box.z * Math.sign( position.z ) + normal.z * radius;
				normals[ i + 0 ] = normal.x;
				normals[ i + 1 ] = normal.y;
				normals[ i + 2 ] = normal.z;
				const side = Math.floor( i / faceTris );

				switch ( side ) {

					case 0:
						// right
						// generate UVs along Z then Y
						faceDirVector.set( 1, 0, 0 );
						uvs[ j + 0 ] = getUv( faceDirVector, normal, 'z', 'y', radius, depth );
						uvs[ j + 1 ] = 1.0 - getUv( faceDirVector, normal, 'y', 'z', radius, height );
						break;

					case 1:
						// left
						// generate UVs along Z then Y
						faceDirVector.set( - 1, 0, 0 );
						uvs[ j + 0 ] = 1.0 - getUv( faceDirVector, normal, 'z', 'y', radius, depth );
						uvs[ j + 1 ] = 1.0 - getUv( faceDirVector, normal, 'y', 'z', radius, height );
						break;

					case 2:
						// top
						// generate UVs along X then Z
						faceDirVector.set( 0, 1, 0 );
						uvs[ j + 0 ] = 1.0 - getUv( faceDirVector, normal, 'x', 'z', radius, width );
						uvs[ j + 1 ] = getUv( faceDirVector, normal, 'z', 'x', radius, depth );
						break;

					case 3:
						// bottom
						// generate UVs along X then Z
						faceDirVector.set( 0, - 1, 0 );
						uvs[ j + 0 ] = 1.0 - getUv( faceDirVector, normal, 'x', 'z', radius, width );
						uvs[ j + 1 ] = 1.0 - getUv( faceDirVector, normal, 'z', 'x', radius, depth );
						break;

					case 4:
						// front
						// generate UVs along X then Y
						faceDirVector.set( 0, 0, 1 );
						uvs[ j + 0 ] = 1.0 - getUv( faceDirVector, normal, 'x', 'y', radius, width );
						uvs[ j + 1 ] = 1.0 - getUv( faceDirVector, normal, 'y', 'x', radius, height );
						break;

					case 5:
						// back
						// generate UVs along X then Y
						faceDirVector.set( 0, 0, - 1 );
						uvs[ j + 0 ] = getUv( faceDirVector, normal, 'x', 'y', radius, width );
						uvs[ j + 1 ] = 1.0 - getUv( faceDirVector, normal, 'y', 'x', radius, height );
						break;

				}

			}

		}

	}

	THREE.RoundedBoxGeometry = RoundedBoxGeometry;

} )();


;
const T=THREE,V=(...args)=>new T.Vector3(...args),scene=new T.Scene(),cam=new T.PerspectiveCamera(48,1,.165,330),r=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
document.body.prepend(r.domElement);r.outputEncoding=T.sRGBEncoding;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=true
scene.add(new T.HemisphereLight(0xfffaff,0xffd8c9,.78))
let sun=new T.DirectionalLight(0xffefd5,.89)
sun.position.set(32,35,-59);sun.target.position.set(60,2,-81);scene.add(sun,sun.target);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-32,right:32,top:28,bottom:-28,far:100});sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.00023;sun.shadow.normalBias=.016
let rot=0,ox=0,oz=0,seed=2817,rand=()=>((seed=seed*16807%2147483647)/2147483647),pi=Math.PI
const cream=0xffebbf,milk=0xfff5db,wood=0x904729,dark=0x59353a,navy=0x1b4055,gold=0xf3ad3c,leaf=0x559741,red=0xdc4731,gl=0x325063,base=new T.MeshStandardMaterial({vertexColors:true,roughness:.88}),group=[]
function piece(g,c,x,y,z,a=0,b=0,d=0){
 g.rotateX(a);g.rotateY(b);g.rotateZ(d);g.translate(x,y,z);if(rot)g.rotateY(rot);g.translate(ox,0,oz)
 let n=g.attributes.position.count,col=new Float32Array(n*3),C=new T.Color(c).convertSRGBToLinear();for(let i=0;i<n;i++)C.toArray(col,i*3)
 g.setAttribute('color',new T.BufferAttribute(col,3));group.push(g);if(group.length>=220)flush()
}
function flush(batch=group,mat=base){
 let N=0,I=0;for(let g of batch){N+=g.attributes.position.count;I+=g.index?g.index.count:g.attributes.position.count}
 let geo=new T.BufferGeometry(),idx=new Uint32Array(I)
 for(let k of ['position','normal','color']){
 let ar=new Float32Array(N*3),n=0;for(let g of batch){ar.set(g.attributes[k].array,n);n+=g.attributes[k].array.length}geo.setAttribute(k,new T.BufferAttribute(ar,3))}
 let n=0,i=0;for(let g of batch){for(let j=0;j<(g.index?g.index.count:g.attributes.position.count);j++)idx[i++]=n+(g.index?g.index.array[j]:j);n+=g.attributes.position.count;g.dispose()}
 geo.setIndex(new T.BufferAttribute(idx,1));let m=new T.Mesh(geo,mat);scene.add(m);m.castShadow=m.receiveShadow=true;batch.length=0
}
const B=(c,x,y,z,w,h,l,f=0,...ang)=>piece(f?new T.RoundedBoxGeometry(w,h,l,1,f):new T.BoxGeometry(w,h,l),c,x,y,z,...ang),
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
function icon(i,x,y,z){
 let v=pi/2
 if(i===0){
 S(0xffae39,x,y,z,.7,.41,.23,.14,18);S(gold,x-.71,y+.14,z,.32,.17,.1,-.55);S(gold,x-.71,y-.17,z,.32,.17,.1,.55)
 S(0xe9772d,x,y+.35,z,.29,.14,.1);S(milk,x+.35,y+.08,z+.19,.105,.115,.045);S(navy,x+.37,y+.08,z+.23,.057,.066,.04);S(0xed7729,x-.14,y,z+.2,.22,.11,.07,.32)
 }else if(i===5){
 B(wood,x,y+.36,z,.43,.24,.26,.06);B(cream,x,y,z,1.43,.94,.4,.14);B(0x245456,x,y-.08,z+.17,1.44,.52,.18,.04);B(gold,x+.45,y+.28,z+.22,.22,.13,.1,.02)
 ;[gold,navy,0x4e8294,navy].forEach((c,k)=>D(c,x,y,z+.27+k*.075,.43-k*.077,.43-k*.077,.12,v));S(milk,x-.08,y+.11,z+.57,.077,.077,.02)
 }else{
 let ice=i===1,herb=i===2,c=ice?0x84d3d1:herb?0xde9042:milk
 if(herb)D(cream,x+.19,y+.31,z,.119,.088,1,0,-.63)
 else if(ice){for(let j=-1;j<=1;j++)S([0xff8697,cream,0xb1d96e][j+1],x+j*.31,y+.17+(j?0:.22),z,.31,.31,.3);S(red,x-.08,y+.7,z,.13,.13,.13)}
 else{S(milk,x,y+.105,z,.64,.19,.43);for(let j=0;j<15;j++)S([leaf,0xe47b33,0x83b740][j%3],x+rand()*.86-.43,y+.26+rand()*.08,z+rand()*.2,.085,.065,.066);S(gold,x-.14,y+.28,z+.27,.18,.14,.15);for(let j of [-1,1])for(let k=0;k<5;k++)S(cream,x+j*.165+.04*Math.sin(k*1.35),y+.48+k*.076,z,.044-.004*k,.081,.031)}
 D(c,x,y-.18,z,.67,.34,.46);D(c,x,y+.045,z,.71,.71,.104);D(herb?wood:gold,x,y-.06,z,.66,.618,.058);D(c,x,y-.46,z,.32,.32,.14)
 }}

const views=[[-3.8, 1.42, 82, -16, 0.35, 97, 56], [-14, 1, 96, -28, 2, 110, 55], [6, 1.1, 79, 15, 1.85, 90, 61], [0, 39, 137, 0, 0, 90, 53], [20, 1.66, 76, 23.2, 0.49, 86, 52], [-2, 1.27, 94.6, -16.35, 1.36, 104.65, 56],[27.8,1.23,87.6,32.85,-.21,93.25,57],[21.55,.93,82.23,23.24,.62,86.26,57]],land={"palms":[[37.01913995295763,69.25935380700072,6.911550653865561,1.0091822097077965,1.8213674764900936],[62.429093450307846,76.07318455243491,4.1622365163173525,0.9934407382272183,1.801819900881732],[111.28634480386972,71.41451031046893,5.258968132920563,0.7946623169817031,3.4402480410910212],[69.74873360991478,69.30118651919287,4.814877346949652,1.2706707626581193,5.107586542685749],[-7.6712212935090065,69.2620973576651,5.2950593895278875,0.9368454563431442,3.2071707993163727],[96.79702650755644,92.31850078578552,6.035863098083064,0.8224189830478281,4.193826995056122],[30.38721814751625,96.50182146291905,6.206507746316492,1.3021067275665699,4.23409362968593],[-60.40697268396616,71.68330294768312,6.82546789040789,1.2716302511282265,2.7258933589986993],[28.027085326611996,69.89616994864916,6.819715500995517,1.0536721419543027,1.989029472959228],[88.39704239368439,78.8406214285228,6.864881619066,1.2179293690714985,5.197358183135046],[6.889570496976376,99.67617529377229,5.721103422297165,0.9534735342487692,1.2317549370434135],[79.84816166013479,69.53013234833924,5.726498391805217,1.1834724222309887,0.11952482552500443],[59.443697810173035,84.61772455230178,6.136432325327769,0.7524539137724787,0.6186670759341214],[18.219682849943638,95.64811038208884,4.7473491675686095,1.0471382880583406,2.6861584501499314],[-26.464204147458076,81.9896357764034,6.109242298500613,1.1881747541483492,2.808500516794855],[91.03570576757193,90.76388058381903,4.858708436740562,0.775214941939339,3.33359389790264],[94.60389204323292,74.52096974980306,5.259337993199006,1.2491375392768531,1.4731609036533628],[-19.84613899886608,73.03687119452754,3.871446852060035,1.0595710939262062,0.038363228075206285],[13.22171538323164,86.86922406583611,5.175658042682334,0.8817819049581885,0.9452832765697968],[99.9547827243805,70.22227311579273,6.154143458371982,1.2962533439509571,3.8043445092120676],[-28.90967770665884,69.23003687012178,5.431997491233051,1.3451917691621929,1.4130692562581972],[26.116510681807995,76.6706711345681,6.487024402944371,0.7781151420436799,3.35387401983724],[-76.42616703361273,77.81255262814841,6.198132510436698,0.9591840557288378,4.141223403620767],[39.23944512009621,93.64778399412248,4.543685173057019,1.050231308536604,0.5952460196171887],[64.44295551627874,70.81352856197101,4.229411150002852,0.8936258325353265,4.429681164043258],[-50.29082842171192,85.63988097394103,3.9168606360908598,1.2857546868268401,5.825455222988968],[-86.62270250916481,93.3247442343719,5.501581040490419,0.9915290433447808,0.10695406473311596],[-45.143860809504986,69.40806013563575,6.298679760610685,1.255863464763388,5.4833778020881585],[-105.18366804718971,79.83711321500732,4.54129354339093,1.1828575427178294,5.784320917738136],[89.5993476882577,69.55274631726337,5.450769925536588,0.9537057565525174,0.21817134638899008],[-62.09072846919298,81.35098659292198,5.585507811512798,1.082084019994363,4.019757874081843],[-57.99926748126745,85.05544897560965,5.209655005251989,1.2250590093433857,3.7783361347543543],[-65.6776710152626,69.91791214072225,4.989942617807538,0.9258388276677578,4.986108016965911],[-85.01657147705555,77.32578847527276,5.548444170458242,1.3175484856590627,1.0586347610957456]],"trees":[[85.60067297331989,0,-161.71459205192514,1.932972612914449,1,4.855145986103686,"deep"],[104.31484974361956,0,-152.95054256585428,2.0131991409717798,1,0.5349170353927184,"deep"],[106.92292326968163,0,-158.8328000978101,2.483767692018684,1,2.8782687673608307,"deep"],[29.02940605673939,0,-173.79993332470767,1.9638905975752297,1,4.899881832390093,"deep"],[44.82476698141545,0,-168.66546549662016,2.1624704359143494,1,0.0868399849550333,"deep"],[37.80064737331122,0,-175.7572206384968,2.4973853672796547,1,5.633022286265856,"deep"],[63.603616141714156,0,-158.18209948223085,2.4997041953257706,1,4.545645583112957,"deep"],[86.9741294151172,0,-162.95698452843354,2.007546579035982,1,4.985612308628625,"deep"],[55.97150743380189,0,-172.57701102495193,1.869674402952665,1,0.7744546825033612,"deep"],[16.686283665709198,0,-148.63701652479358,2.1563321199188406,1,1.5423037634820214,"maple"],[47.764263147488236,0,-164.92520197611302,2.27146451789792,1,1.9918633045437746,"deep"],[54.91549299005419,0,-159.3318457268644,2.413451181566497,1,1.7088244600365872,"deep"],[79.13352251891047,0,-159.9657789532561,2.403275930472919,1,5.461336833687033,"deep"],[68.11504676844925,0,-160.75102641792037,2.6945066786479517,1,3.2140869238404557,"deep"],[76.90605743229389,0,-158.19846372213215,2.4784848826218906,1,0.8772920079808683,"deep"],[23.477342686615884,0,-172.56933788824827,1.9493630097567507,1,1.9802966962156352,"deep"],[46.962430918589234,0,-163.18158073108643,2.2841291520608538,1,0.051061336518730974,"deep"],[83.70407513249665,0,-159.97947476860136,2.5308655370614432,1,2.1997376117820386,"deep"],[115.15289736818522,0,-167.45406307391823,1.5071771102093359,1,1.100909013101831,"deep"],[30.847472496330738,0,-174.96030233227648,2.222341648450929,1,6.272234434191138,"maple"],[51.87916998658329,0,-173.2685301652178,2.028948705821319,1,4.765692463900429,"deep"],[41.813273270614445,0,-152.1283791259397,3.179227434459953,1,0.4823872313690372,"maple"],[66.73676551692188,0,-147.9757624062244,2.5201834727772185,1,3.296841220523231,"deep"],[76.19161753356457,0,-160.55335265398026,2.532057010087495,1,0.31119391332403756,"deep"],[39.54479944333434,0,-170.34809530298224,2.6439284719821208,1,1.792060986127006,"deep"],[92.63040135521442,0,-153.50516285281628,2.2160982628560584,1,5.320543377748225,"deep"],[70.5691997744143,0,-162.0139637434855,1.967271768148828,1,4.413718881318578,"deep"],[38.76290259324014,0,-164.78836764586157,2.5415248403766597,1,1.8475061316636858,"deep"],[93.6170393684879,0,-149.36457378864287,2.611397149084339,1,1.5840041720748415,"deep"],[109.60813081730157,0,-154.83026496320963,1.443839744506635,1,0.5029727913497481,"deep"],[23.43486920837313,0,-164.37683949428612,3.5556711341733713,1,4.040992962236284,"deep"],[79.61405323259532,0,-165.06338663571515,2.4622072297409443,1,1.8252998525435107,"deep"],[112.98035917244852,0,-146.9248651219532,2.58833050906674,1,4.415563111656346,"deep"],[45.55163586884737,0,-163.40862673562953,1.9349196563571909,1,4.922772359557683,"deep"],[105.50348561629653,0,-155.0242363525089,2.56037079340744,1,0.6998727439541835,"deep"],[45.51892940327525,0,-173.82452732045203,2.4485452587546765,1,0.32581045204773545,"deep"],[64.75439319293946,0,-162.09636024958454,2.6795358135594474,1,1.9556995103948285,"deep"],[111.02781394403428,0,-167.03826881637798,2.6366997891182593,1,5.129575780903455,"maple"],[78.24506637081504,0,-158.00542932036333,2.149347992707982,1,5.195158952548402,"deep"],[33.53568882122636,0,-173.6704445804935,2.2184971853945483,1,0.6339996568290517,"deep"],[89.47267100121826,0,-147.3889021623414,2.2016869727052115,1,1.5971948144170456,"deep"],[55.031811989843845,0,-154.04242990235798,2.2580010748736945,1,1.5915600132704713,"deep"],[80.5533244125545,0,-156.0658935810905,2.522132335463239,1,2.845656014341861,"deep"],[89.85109409224242,0,-161.16650435095653,2.3497097879413658,1,3.8856892805467362,"deep"],[40.125313106924295,0,-170.43218390662224,1.609486789558202,1,0.9088574727429077,"deep"],[79.50195959676057,0,-155.55842622881755,2.4301362840696683,1,4.036072735997383,"deep"],[42.30849645938724,0,-149.7271790983621,2.2499577499168093,1,5.457306263616542,"deep"],[70.4833566993475,0,-163.00678875409068,2.3615441291703605,1,0.4006152391128708,"deep"],[72.56789897475392,0,-160.12874565366656,1.5290177203847886,1,1.4264452975180466,"deep"],[96.11325693223625,0,-152.856080933474,2.624951952303096,1,0.26492429825849834,"deep"],[114.00029832404107,0,-148.91717665204777,2.542066611277905,1,1.7974437851230616,"deep"],[60.26052221097052,0,-168.62503068763763,2.6444914937380157,1,6.096659144499107,"deep"],[106.61137533280998,0,-157.82077760351822,2.2435020755637702,1,5.0576688276641075,"deep"],[29.21674578357488,0,-157.91560710491612,2.953947569677283,1,4.81161241528485,"maple"],[50.40016054082662,0,-170.27681131483988,2.7217758013320297,1,3.3321540968948975,"deep"],[107.94307506550103,0,-167.3847979878541,2.350404707210434,1,4.17991922070086,"deep"],[98.55082992836833,0,-156.0681026091799,2.2637361943125365,1,3.802737245596247,"deep"],[109.98838765919209,0,-155.85285447295755,2.521292255388466,1,3.574680052257376,"deep"],[49.407262340188026,0,-154.21196773420087,1.4461082412451844,1,2.3349766764207747,"deep"],[112.36704542208463,0,-168.919711684715,1.6563243384007935,1,3.826642073191004,"deep"],[47.451305910013616,0,-168.17369632371702,2.4474328814040742,1,2.413260504837381,"deep"],[91.05369246937335,0,-155.4148845472373,2.4210786446867094,1,1.5855770435009617,"deep"],[85.71978021319956,0,-163.87100378256292,2.8354731299251985,1,4.153991988989991,"deep"],[110.79459570720792,0,-153.0365244412329,2.4761596410362787,1,4.963614629622549,"maple"],[100.75926942192018,0,-153.36693363082594,2.1133435745104636,1,4.33305625441717,"deep"],[89.6370605416596,0,-159.17667404231617,2.4736106658096784,1,6.2345451160261876,"maple"],[110.00735965464264,0,-152.82214346444235,2.425331148373806,1,2.460714488318423,"deep"],[36.24063759017736,0,-168.0313611397054,2.329332012768246,1,6.177808339695214,"deep"],[115.4064473779872,0,-171.1234809400048,1.8782130424598185,1,3.8528720102976077,"deep"],[32.5104242740199,0,-173.40546766663903,3.3638259896644356,1,3.256365402092226,"deep"],[113.29927571024746,0,-148.7013650514651,2.0042621666709852,1,5.439310616916744,"deep"],[70.36188981402665,0,-146.86985375043005,1.9769131404158817,1,0.6677286009772215,"deep"],[46.25776939466596,0,-153.8766398152802,2.3767370463321664,1,1.9460232392966283,"maple"],[47.96459279861301,0,-147.12999929366632,1.946147232113937,1,6.193497660197318,"deep"],[24.689902001060545,0,-174.1797546867747,1.7670020060211966,1,1.4556385043091142,"deep"],[73.15549963060766,0,-155.01980690588243,1.520341332814123,1,4.954037611662876,"deep"],[75.63142323307693,0,-154.9522879398428,2.6180819265706234,1,0.033017012655502186,"deep"],[50.29929818958044,0,-152.5946591809392,2.634446966798915,1,0.00860904678166844,"deep"],[101.03754837438464,0,-155.42207071492447,2.8131979157075424,1,3.495706887914334,"deep"],[38.608765913173556,0,-164.27757795876823,2.4131390195612097,1,4.126728195744101,"deep"],[111.02995619550347,0,-163.76438834406434,2.759709973766831,1,2.274974649132695,"maple"],[17.649961131624877,0,-158.79372230595908,1.7887655607424706,1,5.118769545708551,"deep"],[54.77504109404981,0,-149.49267283664085,1.8978179424756052,1,6.143963493428892,"deep"],[51.77581525314599,0,-155.92779390490614,2.608732278332978,1,0.507526959468145,"maple"],[109.11533430591226,0,-162.80264880964532,3.2438867599301524,1,3.2002174958258403,"deep"],[79.49867496173829,0,-146.85776394712738,2.341762060475445,1,2.6231939650729768,"maple"],[45.83369859866798,0,-161.78154983306302,2.43501583313753,1,6.185365516495659,"maple"],[81.54918182082474,0,-148.69941427302547,2.322237876887575,1,2.263359014014015,"deep"],[101.58046801481396,0,-175.97252026447094,2.987289208339522,1,5.523080602294999,"deep"]],"paths":[[[28,-144.8],[27.6,-150],[33,-154],[45,-158],[56,-163],[64,-167],[75,-169.5],[88,-169.5],[100,-172],[110,-174.5],[117,-176]],[[27.6,-150],[23,-155],[20.5,-162],[21,-170],[20.5,-176]],[[61.5,-144],[61.5,-150],[60,-158],[58,-164]]],"springs":[[29,-167,3.3,"s",-0.22],[97,-164,3.6,"s",-0.22],[99,-245.5,11.5,"g",-0.22]]};
function light(x,z,i){sky.position.set(x,0,z);
 for(let o of regions)o.visible=o.userData.accept(i);last="";let far=views[i][1]>38,sz=far?72:31;scene.fog=new T.Fog(0xb4ddec,far?(z<-150?75:180):22,far?(z<-150?182:315):85)
 let ht=views[i][4];sun.position.set(x-19,ht+38,z+18);sun.target.position.set(x,ht,z)
 Object.assign(sun.shadow.camera,{left:-sz,right:sz,top:sz,bottom:-sz,far:far?205:110});sun.shadow.camera.updateProjectionMatrix();r.shadowMap.needsUpdate=true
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
function grove(x,y,z,h,amber=false){
 let pal=amber===2?[0xb75e72,0xe78893,0xffacb0,0xffd0c9]:amber?[0xcd7124,0xea9f20,0xffbc33,0xffd655]:Math.sin(x)>.15?[0x19503e,0x29754c,0x55953c,0x8fbf46]:[0x1b5147,0x286747,0x3c914e,0x75af41]
 let dx=h*.06*Math.sin(x)
 bar(0x543428,x,y-h*.04,z,x+dx,y+h*.63,z,h*.096,h*.041)
 for(let j=0;j<5;j++){
 let a=j*2.4+x,u=h*Math.sin(a),v=h*Math.cos(a)
 bar(0x613e2a,x,y+h*.16,z,x+.18*u,y-.035*h,z+.18*v,.064*h,.021*h)
 bar(0x62422d,x+dx*.53,y+h*.32,z,x+.24*u,y+h*.64,z+.24*v,h*.044,h*.019)
 for(let l=0;l<2;l++)foliage(x+dx+u*(.219-l*.064),y+h*(.57+l*.158+.059*Math.sin(a*4)),z+v*(.219-l*.064),h*(.245-.026*l),h*(.179+.024*l),pal[l+(j%2)],j+z)
 if(h>5)foliage(x+dx+u*.336,y+h*.61,z+v*.336,h*.117,h*.087,pal[2],j)
 }
 foliage(x+dx,y+h*.881,z,h*.23,h*.151,pal[3],x)
}
let sky=new T.Mesh(new T.SphereGeometry(325,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:'varying float h;void main(){h=position.y/325.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float h;void main(){gl_FragColor=vec4(mix(vec3(.82,.94,.98),vec3(.19,.57,.87),smoothstep(-.05,.54,h)),1.); }'}));sky.renderOrder=-1;scene.add(sky)
// Color response after output encoding, shared by all lit surfaces.
// No extra fullscreen framebuffer. Use the existing fog uniform as palette key.
T.ShaderChunk.fog_fragment+=`
#ifdef USE_FOG
{
 vec3 filmBase14=max(gl_FragColor.rgb,vec3(0.));
 float light14=dot(filmBase14,vec3(.239,.685,.076));
 float night14=1.-smoothstep(.24,.56,fogColor.r);
 float evening14=smoothstep(.045,.25,fogColor.r-fogColor.b);
 float shadow14=(1.-smoothstep(.08,.48,light14));
 vec3 cool14=mix(vec3(.02,.032,.047),vec3(.035,.025,.066),evening14);
 vec3 film14=filmBase14+cool14*shadow14;
 film14=mix(vec3(light14),film14,1.04-.07*evening14+.036*night14);
 film14+=evening14*vec3(.05,.023,.003)*smoothstep(.36,.85,light14);
 film14-=.44*max(film14-.86,vec3(0.));
 gl_FragColor.rgb=film14;
}
#endif
`

const phase7={value:0},horizon7={value:new T.Vector3(-.7,.14,.7)},emit7={value:0}
sky.material.dispose()
sky.frustumCulled=false
sky.material=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{phase:phase7,orb:horizon7},vertexShader:`
varying vec3 ray;
void main(){ray=position;gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);}`,fragmentShader:`
varying vec3 ray;uniform float phase;uniform vec3 orb;
float hash(vec2 a){vec3 b=fract(vec3(a.xyx)*vec3(.1031,.1030,.0973));b+=dot(b,b.yzx+33.33);return fract((b.x+b.y)*b.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float pile(vec2 p){return n(p)*.59+n(p*2.12)*.26+n(p*4.46)*.11+n(p*9.4)*.04;}
void main(){
 vec3 v=normalize(ray);
 float h=max(0.,v.y),d=length(v-orb),e=1.-abs(phase-1.),m=max(phase-1.,0.);
 vec3 horizon=mix(mix(vec3(.991,.954,.822),vec3(1.,.652,.498),e),vec3(.234,.308,.513),m);
 vec3 high=mix(mix(vec3(.083,.47,.835),vec3(.147,.197,.47),e),vec3(.024,.048,.143),m);
 vec3 c=mix(horizon,high,1.-exp(-3.34*h));
 c+=vec3(.216,.004,.034)*e*exp(-pow(abs(h-.195)*5.8,2.));
 float along=pow(max(0.,dot(v,orb)),4.);
 vec3 gold=mix(vec3(1.,.74,.357),vec3(.28,.525,1.),m);
 c+=gold*(along*(.067+.092*e)+.19*exp(-d*6.2));
 if(m>.5){
  vec2 star=vec2(atan(v.x,v.z),asin(clamp(v.y,-1.,1.)))*92.;
  float a=hash(floor(star)),b=length(fract(star)-.5);
  c+=vec3(.96,.946,.82)*smoothstep(.935,.998,a)*exp(-b*12.)*smoothstep(.016,.23,h);
 }
 vec2 p=v.xz/(h+.04)*vec2(1.38,1.62)+vec2(7.84,1.54);
 float mass=pile(p+vec2(.8*pile(.49*p),0.))+.07*n(p*10.);
 float veil=smoothstep(.55,.668,mass)*smoothstep(.012,.137,h);
 vec3 edge=mix(vec3(1.,.997,.949),vec3(1.,.718,.509)+along*vec3(.2,.15,.065),e);
 vec3 shade=mix(vec3(.686,.802,.938),vec3(.556,.368,.561),e);
 vec3 vapor=mix(edge,shade,smoothstep(.61,.84,mass)*.84);
 c=mix(c,mix(vapor,vec3(.116,.156,.309)+along*.071,m),veil*(.91-.37*m)*smoothstep(.05,.26,d));
 float ribbon=smoothstep(.52,.74,pile(p*vec2(.61,2.2)+1.41));
 c=mix(c,edge,.21*ribbon*(1.-m)*smoothstep(.01,.22,h));
 float radius=mix(.044,.037,m);
 c+=gold*(.14*exp(-d*12.)+.18*exp(-d*29.));
 c=mix(c,mix(vec3(1.,1.,.88),vec3(.936,.98,1.),m),1.-smoothstep(radius-.002,radius+.002,d));
  if(m<.5&&h>.055&&h<.39&&v.z>.2){
 vec2 a14=vec2(atan(v.x,v.z)+.85,h);
 for(int j=0;j<5;j++){
 float fj=float(j);
 vec2 delta=a14-vec2(-.084+.027*fj,.205+.013*abs(fj-2.)+.006*sin(fj*8.));
 float x=abs(delta.x),s=1.-smoothstep(.006,.011,x);
 float wing=1.-smoothstep(.00028,.00116,abs(delta.y-.003*sin(x*267.)-.15*delta.x));
 c=mix(c,vec3(.171,.128,.214),s*wing*.65);
 }}

 gl_FragColor=vec4(c,1.);
}
`})
const ambient7=scene.children.find(m=>m.isHemisphereLight), halos7=[]
function glow7(x,y,z,k,c=0xffac48){
 let m=new T.Sprite(new T.SpriteMaterial({transparent:true,map:aura7,color:c,blending:T.AdditiveBlending,depthWrite:false}))
 m.position.set(x,y,z);m.scale.set(k,k,1);halos7.push(m);scene.add(m);m.visible=false;return m
}
let aura7=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);aura7.needsUpdate=true
;(()=>{const prior=T.Material.prototype.onBeforeCompile
T.Material.prototype.onBeforeCompile=function(h,...args){
 prior.call(this,h,...args)
 if(this.map===aura7)h.fragmentShader=h.fragmentShader.replace('#include <map_fragment>', 'float rad15=length(vUv-.5)*2.;diffuseColor.a*=pow(max(0.,1.-rad15),3.2);')
}
const key=T.Material.prototype.customProgramCacheKey
T.Material.prototype.customProgramCacheKey=function(){return key.call(this)+(this.map===aura7?'halo15':'')}
})()
function hue7(){
 let t=phase7.value,x=views[idx],d=V(x[3]-x[0],0,x[5]-x[2]).normalize().applyAxisAngle(V(0,1,0),.37)
 let direction14=V(...[-1.15,0,1]).normalize()
 direction14.y=[.87,.155,.284][t]
 horizon7.value.copy(direction14.normalize())
 ambient7.color.setHex([0xe2f3ff,0xffe2e5,0x94b3ef][t]).convertSRGBToLinear()
 ambient7.groundColor.setHex([0xffdec0,0xb394ae,0x4e5581][t]).convertSRGBToLinear()
 ambient7.intensity=[.83,.65,.58][t]
 sun.color.setHex([0xffedbf,0xffae5b,0xa2cfff][t]).convertSRGBToLinear()
 sun.intensity=[1.25,1.82,.44][t]
 sun.position.copy(sun.target.position).addScaledVector(horizon7.value,44)
 if(!scene.fog)scene.fog=new T.Fog(0xffffff,23,126)
 let far14=scene.fog.far>150
 scene.fog.near=far14?42:[12,6,7][t]
 scene.fog.far=far14?218:[104,85,81][t]
 scene.fog.color.setHex([0xb7e0ee,0xeeab91,0x293e6b][t])
 for(let o of halos7){o.material.opacity=[0,.47,.82][t];o.visible=t>0}
 emit7.value=[0,.51,1][t]
 if(typeof shiny!=='undefined'){shiny.emissive.setHex([0x000000,0xff9134,0xffaf43][t]).convertSRGBToLinear();shiny.emissiveIntensity=[0,.46,.91][t];shiny.reflectivity=[.34,.23,.12][t]}
 window.coastPhase?.(t);window.extraPhase?.(t);last='';r.shadowMap.needsUpdate=true
}
window.setTime7=t=>{phase7.value=t;hue7();if(typeof capture==='function')capture(idx);draw()}

const waves=[],flat=[],regions=[]
let mirror,last=''
function reflectWater(){
 let b=flat.find(b=>b.visible&&Math.hypot(focus.x-b.position.x,focus.z-b.position.z)<(b.material.uniforms.K.value?17:100))
 if(!b)return
 let key=cam.position.toArray().concat(focus.toArray(),cam.aspect,cam.fov).join(',')
 if(key===last)return
 last=key
 let h=b.position.y,c=cam.clone(),p=focus.clone()
 c.position.y=2*h-cam.position.y;p.y=2*h-p.y;c.up.set(0,-1,0);c.lookAt(p);c.updateMatrixWorld()
 let prior=flat.map(o=>o.visible);flat.forEach(o=>o.visible=false)
 let clips=r.clippingPlanes;r.clippingPlanes=[new T.Plane(V(0,1,0),-h-.01)]
 let show15=sweep15.visible;sweep15.visible=false;r.setRenderTarget(mirror);r.render(scene,c);r.setRenderTarget(null);sweep15.visible=show15;r.clippingPlanes=clips
 flat.forEach((o,i)=>{o.visible=prior[i];o.material.uniforms.proj.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)})
}
function water(x,y,z,k){
 mirror=mirror||new T.WebGLRenderTarget(384,224,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false})
 let geo=new T.PlaneGeometry(1,1,384,52)
 let pos=geo.attributes.position
 for(let i=0;i<pos.count;i++){
 let u=i%385,t=Math.floor(i/385),d=t<47?-5.+t*.38:13+(t-46)**2*7.4
 let x=(u/384-.5)*(284+Math.max(0,d-13)*1.48)
 pos.setXYZ(i,x,z-shore(x)-d,0)
 }
 geo.computeBoundingSphere()
 let mat=new T.ShaderMaterial({transparent:true,uniforms:{solar14:horizon7,phase:{value:0},proj:{value:new T.Matrix4()},reflection:{value:mirror.texture},tm:{value:0},K:{value:k},O:{value:new T.Vector2(x,z)}},

 vertexShader:`
 uniform float tm;varying vec3 v;
 void main(){
  v=(modelMatrix*vec4(position,1.)).xyz;
  float d=v.z-100.-4.*sin(v.x*.045+1.)-2.*sin(v.x*.11+.3)-max(0.,abs(v.x)-70.)*.12;
  float tide=.5+.5*cos(.91*tm+.18*v.x+.33*sin(.64*v.x)+.67*d);
  float W=1.-smoothstep(5.,13.,d);
  v.y+=W*(.126*tide+.07*pow(.5+.5*cos(.97*d+tm*.96+.19*v.x),6.)-.021)+.04*sin(v.z*1.18+tm)*sin(v.x*.61+tm*.23)*(1.-W);
  // Follow the intertidal shelf, just above the triangulated sand.
  float shelf=-1.453-.95*smoothstep(-2.,7.,d);
  v.y=mix(shelf,v.y,smoothstep(.15,1.3,d));
  gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);
 }`,
 fragmentShader:`
 varying vec3 v;uniform vec3 solar14;uniform float tm,phase;uniform mat4 proj;uniform sampler2D reflection;
 float hash(vec2 a){vec3 p=fract(a.xyx*vec3(.1031,.103,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 float noise(vec2 a){
 vec2 i=floor(a),b=fract(a);b=b*b*(3.-2.*b);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),b.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),b.x),b.y);
 }
 void main(){
 vec2 p=v.xz;vec3 eye=normalize(cameraPosition-v);
 float d=p.y-100.-4.*sin(p.x*.045+1.)-2.*sin(p.x*.11+.3)-max(0.,abs(p.x)-70.)*.12;
 float e=smoothstep(0.,1.,phase),n=smoothstep(1.,2.,phase);
 float tide=.91*tm+.18*p.x+.33*sin(.64*p.x);
 float edge=-.49-1.16*cos(tide)+.14*sin(p.x*1.53+tm*.35)+.27*sin(.74*p.x-.53*tm);
 float b=d-edge;
 if(d< -4.8)discard;
 float f=pow(1.-clamp(eye.y,0.,1.),3.);
 vec3 deep=mix(mix(vec3(.027,.433,.593),vec3(.148,.228,.405),e),vec3(.018,.084,.183),n);
 vec3 shallow=mix(mix(vec3(.14,.805,.732),vec3(.131,.484,.548),e),vec3(.045,.25,.338),n);
 vec3 col=mix(shallow,deep,smoothstep(1.2,21.,d));
 vec3 sunshade=mix(mix(vec3(.76,.919,.99),vec3(1.,.674,.467),e),vec3(.209,.35,.507),n);
 col=mix(col,sunshade,smoothstep(.65,.997,f)*.66);
 vec4 clip=proj*vec4(v,1.);vec2 uv=clip.xy/clip.w*.5+.5;
 vec2 drift=vec2(sin(p.y*1.7+tm*.93+p.x*.44),sin(p.x*.97+tm*.53+p.y*1.13));
 drift+=.5*vec2(sin(p.y*5.2-tm),cos(p.y*4.9+tm));
 vec3 ref=pow(max(texture2D(reflection,clamp(uv+drift*.004,.002,.998)).rgb,vec3(0.)),vec3(.4545));
 col=mix(col,ref,(.156+.406*f)*smoothstep(-.2,1.4,b));
 float glitter9=noise(p*vec2(1.04,3.5)+vec2(tm*.22,tm*.3));
 col+=vec3(.092,.117,.11)*smoothstep(.67,.93,glitter9)*(1.-n*.8)*smoothstep(.12,2.,b)*(1.-smoothstep(3.,12.,d));
 float rise=0.;float foam=0.;float swash=1.;
 if(d<15.){
 float s=noise(vec2(p.x*1.22,d*2.4+tm*.45));
 float r=noise(vec2(p.x*3.85,d*5.3+tm*.86));
 float rough=.22*(s-.5)+.107*(r-.5);
 float j=b+rough;
 // Advance as a scalloped lip, then break up into fading patches.
 float recede=smoothstep(-.62,.79,sin(tide));
 float width=.17+.085*cos(tide+.65)+.105*s;
 float lace=smoothstep(.23,.66,r*.55+s*.45);
 swash=smoothstep(-.12,.42,j);
 foam=(1.-smoothstep(.018,width,abs(j-.08)))*mix(.96,.18+.72*lace,recede);
 float veil=(1.-smoothstep(.01,.85,j))*smoothstep(-.09,.15,j);
 foam+=.55*veil*smoothstep(.46,.79,r*.49+s*.51);
 if(j<.01){
   float frail=smoothstep(.54,.79,noise(vec2(p.x*6.75,d*9.7))*.45+s*.55);
   foam+=.57*frail*recede*(1.-smoothstep(.0,.88,-j));
 }
 col=mix(col,mix(vec3(.78,.963,.87),sunshade,.59*e),.67*(1.-smoothstep(.05,2.5,j)));
 float angle=6.2831853*fract((tide+d*.88+.29*sin(.65*p.x+.56*tm))*.159155);
 float l=abs(angle-3.45+rough*1.12);
 float wave=smoothstep(.5,2.9,d)*(1.-smoothstep(5.,11.5,d));
 rise=(1.-smoothstep(.03,.31,l))*wave*smoothstep(.16,.94,.56+.39*cos(.39*p.x-.51*tm)+.2*s);
 foam=max(foam,rise*.68);
 col=mix(col,sunshade,.25*wave*(1.-smoothstep(.01,.81,l)));
 }
 vec2 trail=normalize(-eye.xz+vec2(.00001)),source=normalize(solar14.xz);
 float axis=dot(trail,source);
 float slope=trail.x*source.y-trail.y*source.x;
 float cloud14=noise(p*vec2(.56,2.12)+tm*.24);
 float w14=.019+.097*eye.y;
 float sun14=exp(-pow(abs(slope+.038*(cloud14-.5))/w14,2.))*max(0.,axis);
 float track14=smoothstep(.26,.9,axis)*exp(-abs(slope)*4.4);
 float glitter=smoothstep(.47,.76,noise(vec2(dot(p,vec2(source.y,-source.x))*1.4,dot(p,source)*6.8+.66*tm))+.28*(cloud14-.5));
 vec3 gleam=mix(vec3(1.,.75,.405),vec3(.52,.79,1.),n);
 col=mix(col,mix(vec3(.757,.83,.854),vec3(.19,.28,.49),n),smoothstep(38.,128.,d)*.55);
 float beacon=exp(-pow(abs(p.x+27.5+.23*sin(tm+p.y*2.))*.98,2.)-abs(p.y-109.5)*.178);
 col+=vec3(1.,.61,.21)*beacon*glitter*e*.56;
 col+=gleam*(.098*track14+sun14*(.096+glitter*.54))*(.32+.68*e-.48*n)*smoothstep(.12,2.,b)*(1.-smoothstep(.32,.85,eye.y));
 vec3 white=mix(mix(vec3(.985,1.,.97),vec3(1.,.912,.788),e),vec3(.55,.83,.923),n);
 // A thin film over the existing sand. Reuse the mirrored scene without another draw.
 float alpha=1.;
 if(swash<1.){
   float wet=smoothstep(-4.56,-1.03,d+.28*sin(.75*p.x)+.21*(cloud14-.5));
   float film=wet*(.14+.49*f+.08*cloud14);
   vec3 reflected=mix(sunshade,ref,.74);
   reflected+=gleam*(.09*track14+.27*sun14)*(.38+.55*e-.54*n);
   float surf=swash*.94+.06*swash*swash;
   alpha=surf+film*(1.-surf);
   col=mix(reflected,col,surf/max(.001,alpha));
 }
 float froth=clamp(foam,0.,.97);
 alpha+=froth*(1.-alpha);
 if(alpha<.002)discard;
 gl_FragColor=vec4(mix(col,white,froth/alpha),alpha);
 }`})
 let o=new T.Mesh(geo,mat);o.rotation.x=-pi/2;o.position.set(x,y,z);scene.add(o);waves.push(mat);flat.push(o)
}
function wake(t){if(!document.hidden&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&waves.length&&(views[idx][2]>0||[1,3,6,7,10].includes(idx))&&!pts.size){for(let m of waves)m.uniforms.tm.value=t*.001;if(sweep15.visible)sweep15.rotation.y=-.53-t*.00036;draw()}}
const shore=x=>100+4*Math.sin(x*.045+1)+2*Math.sin(x*.11+.3)+Math.max(0,Math.abs(x)-70)*.12

const FRONT={walk1:63.8,gap:2.3,stairs1:67.6,beachY:-1.2,shore}
FRONT.h=(x,z)=>{ const F=FRONT, sst=(a,b,v)=>{ const t=Math.max(0,Math.min(1,(v-a)/(b-a))); return t*t*(3-2*t); }; if(z<F.walk1) return 0; const s=F.shore(x);
  const beach=F.beachY-.32*sst(68,s-3,z)-.95*sst(s-2,s+7,z)+.12*Math.sin(x*.3)*Math.sin(z*.27)*sst(s-1,s-12,z); if(Math.abs(x)<F.gap) return z<F.stairs1?F.beachY*(z-F.walk1)/(F.stairs1-F.walk1):beach; return z<F.walk1+.5?F.beachY*(z-F.walk1)/.5:beach; };


function sand(x,z){return FRONT.h(x,z)+.01}
{
 let g=new T.BufferGeometry(),pts=[],colors=[],ix=[],n=280
 for(let j=0;j<=58;j++)for(let i=0;i<=n;i++){
 let x=i-140,z=j+64,y=sand(x,z),r=pts.length/3
 pts.push(x,y,z)
 let h=shore(x)-z,u=Math.min(1,Math.max(0,(5-h)/4))
 let c=new T.Color(0xe8c493).convertSRGBToLinear().lerp(new T.Color(0xb77b58).convertSRGBToLinear(),u)
 c.multiplyScalar(.99+.018*Math.cos(x*3.1+z*2.)).toArray(colors,3*r)
 if(j&&i)ix.push(r-n-2,r-1,r,r-n-2,r,r-n-1)
 }
 g.setIndex(ix);g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
 let obj=new T.Mesh(g,base);obj.receiveShadow=true;scene.add(obj)
}
water(0,-1.62,157,0)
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
 S(i%3?0xd6ad77:0xeacb98,x,y+.014,z,.13+rand()*.27,.013,.079)
 if(i%13===0)for(let j=-2;j<=2;j++)S(i%2?0xf29a76:milk,x+.042*j,y+.046,z,.041,.052,.126,j*.22)
}
for(let s of [-1,1]){B(0xbdb5a5,61*s,-.78,64,117,1.52,4.6);B(milk,61*s,0,65.8,117,.24,.87)}
for(let j=0;j<9;j++)B(0xd7bda0,0,-.079-j*.143,63.9+.436*j,4.98,.18,.44)
for(let x of [-.6,.6])for(let z of [90.4,91.6])D(0xd69c53,x,-.96,z,.28,.41,.95)
B(0xe3ae68,0,-1.07,91,1.13,.68,1.33)
ox=23.2;oz=86;rot=pi
const blue=0x256bb8,white=0xfff9ec,skyblue=0x4fa4dd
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
for(let [x,z] of [[18.6,81.8],[26.4,81.8],[18.4,90.6]]){
 ox=x;oz=z;let y=sand(x,z)-.05
 D(white,0,y+1.3,0,.04,.048,2.67)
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


const cg7=new T.MeshBasicMaterial({color:0xffdf98})
function lantern7(x,y,z,g){
 const a=new T.Mesh(g,cg7);a.position.set(x,y,z).applyAxisAngle(V(0,1,0),rot).add(V(ox,0,oz));scene.add(a)
}
lantern7(-27.5,7.59,109.5,new T.CylinderGeometry(.786,.786,1.42,18))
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
 const cone=new T.Mesh(geo,material);sweep15.add(cone)
}
sweep15.rotation.z=-.051
sweep15.rotation.y=-.53

// One warm light field baked into the beach geometry shader, no extra point lights.
base.onBeforeCompile=h=>{
 h.uniforms.shop15=emit7
 h.vertexShader='varying vec3 coast15;\n'+h.vertexShader.replace('#include <project_vertex>',`
  coast15=(modelMatrix*vec4(transformed,1.)).xyz;
  #include <project_vertex>`)
 h.fragmentShader='uniform float shop15;varying vec3 coast15;\n'+h.fragmentShader.replace('#include <emissivemap_fragment>',`
  #include <emissivemap_fragment>
  vec3 q15=coast15-vec3(23.2,.62,85.48);
  if(shop15>.01){
    float fade21=1.-smoothstep(2.75,7.9,length(q15.xz*vec2(.92,1.)));
    vec3 c15=vColor.rgb;
    vec3 l15=vec3(q15.x*.52,q15.y,q15.z+.38);
    float light15=1.52*exp(-.68*dot(l15,l15));
    l15=vec3(q15.x*.5,q15.y+1.55,q15.z+1.17);
    light15+=.55*exp(-.5*dot(l15,l15));
    totalEmissiveRadiance+=shop15*fade21*c15*(vec3(1.,.54,.205)*light15+vec3(.075,.061,.041));
    if(distance(c15,vec3(.0185,.0578,.0887))<.004 || distance(c15,vec3(.0545,.1384,.1878))<.004){
      float centre=1.-smoothstep(.25,1.2,abs(q15.y));
      float curtain=.79+.21*cos(32.*(q15.x+q15.z));
      totalEmissiveRadiance+=shop15*fade21*vec3(1.,.44,.105)*(.5+.8*centre)*curtain;
    }
  }`)
}
window.coastPhase=v=>{sweep15.visible=v===2;waves[0].uniforms.phase.value=v;cg7.color.set(v?0xffdfa2:0xffe2b9)}
ox=23.2;oz=86;rot=pi
for(let i=-7;i<=7;i++){
 let x=.28*i,c=i%2?skyblue:white
 B(c,x,1.561,.6,.28,.055,.985,.014,.23)
 B(c,x,1.409,1.075,.28,.098,.054)
 S(c,x,1.365,1.075,.14,.085,.029)
}
for(let j=-5;j<=5;j++){
 let y=1.232+.006*j*j,x=.36*j
 if(j<5)bar(dark,x,y,1.03,x+.36,1.232+.006*(j+1)**2,1.03,.009)
 D(gold,x,y-.039,1.03,.018,.025,.063)
 lantern7(x,y-.098,1.03,new T.SphereGeometry(.044,10,8))
 glow7(23.2-x,y-.098,84.915,.39,0xffad4a)
}
for(let x of [-1,1]){
 B(wood,x*1.79,.33,.61,.068,2.45,.068,.014)
 bar(wood,x*1.79,.995,.61,x*1.79,1.44,1.05,.026)
 D(white,x*1.79,-.478,.61,.062,.083,.95)
}
for(let i=0;i<12;i++)B(0xe9dcc9,-1.65+.3*i,-.613,.839,.285,.51,.032,.009)
B(blue,0,-.515,.871,1.28,.433,.049,.02)
mark('ＣＡＦＥ','#ffe8ba',0,-.516,.899,1.12,.34)
for(let j=-2;j<=2;j++){
 let x=j*.239
 D(wood,x,.967,.216,.07,.072,.028)
 D(0xc87c38,x,.87,.216,.071,.065,.059)
 S(cream,x,.875,.28,.024,.021,.008)
}
for(let side of [-1,1]){
 let x=.655*side
 B(wood,x,.61,.181,.036,1.11,.11,.012)
 bar(gold,x,.72,.22,x,.61,.166,.013)
 B(wood,x,.55,.186,.025,.35,.07)
 for(let i=0;i<4;i++){
  let z=.21+i*.011
  D(0xfff7dc,side*(1.4+.24+i*.025),.566,z,.026,.035,.97)
 }
}
B(0xb14934,-.49,.309,.417,.533,.427,.31,.04)
B(dark,-.49,.28,.55,.471,.278,.116,.02)
B(0xe3d3af,-.49,.467,.61,.53,.104,.101,.019)
for(let x of [-.61,-.39]){
 D(gold,x,.408,.65,.037,.029,.069)
 D(white,x,.233,.66,.063,.043,.115)
 D(white,x,.54,.441,.06,.05,.049)
}
D(0x97563d,-.491,.613,.372,.112,.074,.151);D(dark,-.491,.691,.372,.118,.117,.018)
B(wood,1.36,.369,.55,.476,.546,.059,.02)
B(0x294745,1.36,.369,.584,.43,.499,.022,.008)
mark('MENU','#fff7d6',1.36,.532,.603,.349,.102)
for(let j=0;j<5;j++)for(let x of [1.295,1.49])B(j%2?white:gold,x,.443-j*.064,.598,x>1.4?.068:.185-j*.012,.013,.012)
D(white,.305,.132,.616,.294,.261,.048)
for(let j=-1;j<=1;j++)for(let k=-2;k<=2;k++)S(k%2?0xc87a37:0xeaa547,.30+k*.069,.189+.017*(2-Math.abs(k)),.616+j*.147-.018*k*k,.058,.077-.017*Math.abs(k),.079-.012*Math.abs(k),-.28*k)
ox=33.8;oz=92.6;rot=0
D(white,0,-.183,0,.037,.047,2.861)
for(let i=0;i<10;i++){
 let u=i*pi/5,c=i%2?blue:white
 piece(new T.CylinderGeometry(.03,1.3,.5,4,1,false,u,pi/5),c,0,1,0)
 piece(new T.CylinderGeometry(1.3,1.3,.103,4,1,false,u,pi/5),c,0,.699,0)
}
for(let k=0;k<4;k++){
 ox=30.5+2.2*k
 for(let x of [-.325,.325]){
  for(let z of [-.53,.6])bar(wood,x,-.91,z,x,-1.56,z*1.19,.034)
  B(wood,x,-.927,.243,.051,.066,1.407,.017)
 D(0xc28843,x,-.903,-.43,.061,.061,.094,0,pi/2)
 bar(wood,x,-.932,-.828,x,-.505,-.725,.026)
 B(wood,x,-.659,.016,.083,.052,.804,.022)
 for(let z of [-.274,.301])D(wood,x,-.801,z,.027,.027,.274)
  B(wood,x,-.551,-.684,.055,.91,.066,.017,-.60)
 }
 for(let i=-3;i<=3;i++){
 let c=i%2?white:skyblue
 B(c,i*.089,-.88,.244,.089,.083,1.35,.013)
 B(c,i*.089,-.549,-.666,.089,.867,.081,.012,-.60)
 }
 B(white,0,-.326,-.746,.56,.192,.146,.059,-.60)
}
rot=ox=oz=0


flush();
function addRoutes(T,scene,coast){
 const group=new T.Group(), batches=new Map(),G=-27.6
 scene.add(group)
 let seed=51,rand=()=>((seed=seed*16807%2147483647)/2147483647)
 function put(c,x,y,z,w,h,d,a=0,type=0,ry=0){
 const k=type+'-'+(c===0xffdf94)
 if(!batches.has(k))batches.set(k,[])
 batches.get(k).push([c,x,y,z,w,h,d,a,type,ry])
 }
 const red=0xb63722,ox=0x70271e,gold=0xdb9c42,iron=0x2d4142,light=0xffdf94
 function lamp(x,z,y=0,h=1.5){
 put(iron,x,y+h/2,z,.115,h,.115)
 put(iron,x,y+.12,z,.29,.24,.29)
 put(gold,x,y+h-.1,z,.21,.06,.21)
 put(iron,x,y+h,z,.39,.09,.39)
 put(light,x,y+h+.25,z,.315,.43,.315)
 for(let a of [-.15,.15])for(let b of [-.15,.15])put(iron,x+a,y+h+.25,z+b,.024,.44,.024)
 put(iron,x,y+h+.5,z,.5,.09,.5)
 put(iron,x,y+h+.59,z,.33,.12,.33)
 put(gold,x,y+h+.705,z,.095,.12,.095)
 }
 function garden(x,z,s){
 for(let i=0;i<9;i++)put([0x355640,0x577937,0x81a349,0x9fad46][i%4],x+(rand()-.5)*s,.12+rand()*.32,z+(rand()-.5)*s,.43+rand()*.6,.42+rand()*.45,.85,rand(),1)
 for(let i=0;i<7;i++)put(i%2?0xf3a28c:0xffda94,x+(rand()-.5)*s,.61+rand()*.16,z+(rand()-.5)*s,.13,.12,.13,0,1)
 }
 if(!coast){
 put(0x51793f,-51,-.23,G,54,.4,52)
 for(let j=0;j<26;j++){
 let z=G-25+j*2
 put(0x398888,-31.2,.007,z,5.6,.04,2.01)
 for(let k=0;k<7;k++)put(k%2?0x74bdb0:0x529e97,-33.6+rand()*4.8,.031,z+rand()*1.9,.1+rand()*.66,.006,.045,0,0,rand()*.4)
 for(let s of [-1,1]){
 let x=-31.2+s*2.87
 for(let k=0;k<4;k++)put(k%2?0x686f62:0x87897a,x+rand()*.56,.08,z+k*.54,.89,.4+rand()*.5,.91,rand(),1)
 if(Math.abs(z-G)>2)garden(x+s*1.12,z,1.6)
 }}
 const arc=t=>1.25*Math.sin(Math.PI*t)
 for(let i=0;i<40;i++){
 let x=-37.4+(i+.5)*.31,y=arc((i+.5)/40),a=Math.atan((arc((i+1)/40)-arc(i/40))/.31)
 put([0xaf6439,0xbf7544,0xa85b34,0xc17b4a][i%4],x,y-.055,G,.306/Math.cos(a),.118,2.19,a)
 for(let s of [-1,1]){
 for(let h of [-.16,.37,.85])put(h<0?ox:red,x,y+h,G+s*1.04,.322/Math.cos(a),h<0?.22:.093,.119,a)
 put(gold,x,y+.907,G+s*1.04,.322/Math.cos(a),.02,.099,a)
 put(ox,x,y+.57,G+s*1.04,.043,.4,.044,a)
 }}
 for(let i=0;i<=8;i++)for(let s of [-1,1]){
 let x=-37.4+i*1.55,y=arc(i/8),z=G+s*1.04
 put(red,x,y+.44,z,.164,1.21,.164)
 put(gold,x,y+.99,z,.21,.07,.21)
 put(iron,x,y+1.1,z,.185,.2,.185,0,1)
 if(i===0||i===8)lamp(x,G+s*1.45,0,.94)
 }
 for(let i=0;i<9;i++)put(i%2?0xb4afa0:0xd1c5af,-37.76-i*.69,.018,G,.661,.088,2.31)
 for(let i=0;i<4;i++)put(0xb7ac97,-43.8-i*.41,.068*(i+1),G,.42,.136*(i+1),2.8)
 for(let s of [-1,1])for(let j=0;j<5;j++)garden(-38-j*1.53,G+s*2.14,1.54)
 put(0x78964b,45,-.23,-24,42,.4,66)
 }
 // Roads use longitudinal u and transverse v in world units.
 const center=coast?60.6:29.1,half=coast?2.2:2.9,lo=coast?-118:-51,hi=coast?118:9
 function road(c,u,v,y,l,w,h){if(coast)put(c,u,y,center+v,l,h,w);else put(c,center+v,y,u,w,h,l)}
 const len=hi-lo,mid=(hi+lo)/2
 road(0x51565b,mid,0,-.07,len,half*2,.14)
 for(let s of [-1,1]){
 road(0xe1ae4e,mid,s*.104,.008,len,.074,.01)
 road(0xf3ead4,mid,s*(half-.23),.009,len,.088,.012)
 for(let i=lo;i<hi;i++){
 let gap=coast?Math.abs(i+.5)<2.5:Math.abs(i+.5-G)<1.6
 let w=coast&&s===1?1:1.2
 road([0xc2b6a4,0xccc0aa,0xd5c9b7][Math.floor(rand()*3)],i+.5,s*(half+w/2),gap?.004:.035,.987,w,.092)
 road(0x96988c,i+.5,s*(half+.066),gap?.01:.06,.98,.135,.092)
 if(i%8===0&&!gap){
 if(coast&&s===1)lamp(i,63.48,.08,1.64)
 if(!coast&&s<0){lamp(25.69,i,.08,2.28);garden(24.54,i+1,1.5)}
 }
 }}
 for(let j=-4;j<=4;j++)road(0xf7f0df,coast?0:G,j*(half-.25)/4,.021,2.65,coast?.28:.37,.016)
 for(let i=0;i<len*28;i++)road(i%2?0x63676a:0x464c50,lo+rand()*len,(rand()-.5)*half*1.91,.002,.025+rand()*.07,.034,.002)
 if(coast){
 put(0x7b9750,0,-.24,51,236,.44,12.4)
 for(let i=-116;i<118;i+=4)if(Math.abs(i)>2){
 garden(i,56.6,1.9)
 put(iron,i,.41,63.69,.114,.78,.114)
 put(gold,i,.805,63.69,.14,.065,.14)
 if(i!==-4&&i<116)for(let y of [.39,.72])put(iron,i+2,y,63.69,4,.063,.063)
 }
 for(let i=0;i<10;i++)put(0xd9bd92,0,-.125*i-.1,63.99+i*.38,4.6,.2,.389)
 for(let s of [-1,1])put(0xbca581,60.15*s,-.62,63.84,115.7,1.24,.24)
 }else{
 for(let i=0;i<6;i++)for(let j=-1;j<=1;j++)put(i%2?0xd4c3a9:0xc5b79f,33.48+i*.64,.019,G+j*.91,.631,.065,.897)
 for(let s of [-1,1])for(let j=0;j<3;j++)garden(33.73+j*1.19,G+s*2.21,1.09)
 }
 for(let list of batches.values()){
 let t=list[0],m=new T.MeshStandardMaterial({roughness:.74,emissive:t[0]===light?0xffb54c:0,emissiveIntensity:.68})
 let mesh=new T.InstancedMesh(t[8]?new T.IcosahedronGeometry(.56,1):new T.BoxGeometry(),m,list.length),o=new T.Object3D()
 list.forEach(([c,x,y,z,w,h,d,a,type,b],i)=>{o.position.set(x,y,z);o.rotation.set(0,b,a);o.scale.set(w,h,d);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,new T.Color(c).convertSRGBToLinear())})
 mesh.frustumCulled=false;mesh.receiveShadow=true;group.add(mesh)
 }
 return group
}

views.push([12,4.1,56.7,0,.32,62.8,59]);const routeGroup=addRoutes(T,scene,true);window.go=go;let az,pitch,dist,focus,idx=location.hash==="#inn"?8:8
function draw(){cam.position.copy(focus).add(V(Math.sin(az)*Math.cos(pitch),Math.sin(pitch),Math.cos(az)*Math.cos(pitch)).multiplyScalar(dist));cam.lookAt(focus);reflectWater();r.render(scene,cam)}
function go(i){
 idx=i;let [x,y,z,X,Y,Z,f]=views[i];light(X,Z,i);focus=V(X,Y,Z);let v=V(x,y,z).sub(focus);az=Math.atan2(v.x,v.z);dist=v.length();pitch=Math.asin(v.y/dist);cam.fov=f;cam.updateProjectionMatrix();hue7();draw();document.querySelectorAll('button').forEach((b,j)=>b.classList.toggle('on',i===j))}
;["沙灘", "燈塔", "椰林", "海岸", "咖啡廳", "望海", "躺椅", "吧台"].forEach((s,i)=>{let b=document.createElement('button');b.textContent=s;b.onclick=()=>go(i);document.querySelector('nav').append(b)})
let can=r.domElement,pts=new Map(),gap=()=>{let [a,b]=pts.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
can.onpointerdown=e=>{can.setPointerCapture(e.pointerId);pts.set(e.pointerId,e)}
can.onpointerup=can.onpointercancel=e=>pts.delete(e.pointerId)
can.onpointermove=e=>{let p=pts.get(e.pointerId);if(!p)return;let old=pts.size===2?gap():0;pts.set(e.pointerId,e)
if(old)dist=Math.max(2,Math.min(180,dist*old/gap()));else{az=az-(e.clientX-p.clientX)*.006;pitch=Math.max(-Math.asin(Math.min(1,(focus.y-.45)/dist)),Math.min(1,pitch+(e.clientY-p.clientY)*.004))}draw()}
can.onwheel=e=>{dist=Math.max(2,Math.min(180,dist*Math.exp(e.deltaY*.001)));draw()}
onresize=()=>{r.setPixelRatio(Math.min(1.25,devicePixelRatio));r.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;go(idx)};onresize();window.ready=true;parent.postMessage('loaded','*')

;setInterval(()=>{if(window.ready)wake(performance.now())},90)
;(()=>{
 const zone=2,C=cam,canvas=r.domElement,orbit=draw,jump=go,clamp=(x,l,h)=>Math.max(l,Math.min(h,x))
 let active=false,yaw=0,tilt=0,p=V(),limits,level=0,slot=0,held=new Set(),joy=[0,0],look=null,anim=0,prev=0,grid,anchor
 const poses=()=>focus
 function ground(x,z){
 if(zone===2)return sand(x,z)
 if(zone===3&&[4,5,8].includes(slot)){
 let dx=x-66,dz=z+212,R=Math.hypot(dx,dz),a=Math.atan2(dx,dz)/TAU,t=a+Math.floor((40-R)/step-a)
 return point(t,40-step*t-R)[1]}
 if(zone===7&&slot>=5)return gridHeight(x,z)
 return level
 }
 let elevation=new Map()
 function gridHeight(x,z){return elevation.get(Math.round(x*2)*8192+Math.round(z*2))??level}
 const key=(x,z)=>Math.round(x*8)*16384+Math.round(z*8)
 function walls(){
 grid=new Set();elevation.clear()
 if(zone===1||zone===3)return
 scene.updateMatrixWorld(true)
 let a=V(),b=V(),c=V(),matrix=new T.Matrix4(),height=level+.91
 function segment(a,b,c){
 let t=(height-a.y)/(b.y-a.y),u=(height-a.y)/(c.y-a.y),x=a.x+t*(b.x-a.x),z=a.z+t*(b.z-a.z),dx=a.x+u*(c.x-a.x)-x,dz=a.z+u*(c.z-a.z)-z
 let n=Math.ceil(Math.max(Math.abs(dx),Math.abs(dz))*10)||1
 for(let i=0;i<=n;i++)grid.add(key(x+dx*i/n,z+dz*i/n))
 }
 scene.traverseVisible(o=>{
 if(!o.isMesh||o.userData?.noPick||o===C||o.material?.isShaderMaterial||o.material?.transparent&&o.material.opacity<.65)return
 let g=o.geometry,att=g.attributes.position,ix=g.index;if(!att)return
 if(!g.boundingBox)g.computeBoundingBox()
 let box=new T.Box3()
 for(let m=0;m<(o.isInstancedMesh?o.count:1);m++){
 if(o.isInstancedMesh){o.getMatrixAt(m,matrix);matrix.premultiply(o.matrixWorld)}else matrix.copy(o.matrixWorld)
 box.copy(g.boundingBox).applyMatrix4(matrix)
 let terrain=zone===7&&slot>=5&&box.max.x-box.min.x>30
 if(!terrain&&(box.min.y>height||box.max.y<height))continue
 if(box.min.x>limits[1]||box.max.x<limits[0]||box.min.z>limits[3]||box.max.z<limits[2])continue
 function read(v,i){v.fromBufferAttribute(att,ix?ix.getX(i):i).applyMatrix4(matrix)}
 for(let i=0;i<(ix?ix.count:att.count);i+=3){
 read(a,i);read(b,i+1);read(c,i+2)
 if(terrain){
 let dx=b.x-a.x,dz=b.z-a.z,ex=c.x-a.x,ez=c.z-a.z,det=dx*ez-dz*ex
 if(Math.abs(det)<.00001)continue
 for(let X=Math.ceil(2*Math.min(a.x,b.x,c.x));X<=2*Math.max(a.x,b.x,c.x);X++)for(let Z=Math.ceil(2*Math.min(a.z,b.z,c.z));Z<=2*Math.max(a.z,b.z,c.z);Z++){
 let u=((X/2-a.x)*ez-(Z/2-a.z)*ex)/det,v=((Z/2-a.z)*dx-(X/2-a.x)*dz)/det
 if(u>=0&&v>=0&&u+v<=1.0001)elevation.set(X*8192+Z,a.y+u*(b.y-a.y)+v*(c.y-a.y))}
 continue}
 let A=a.y<height,B=b.y<height,D=c.y<height
 if(A===B&&B===D)continue
 if(A===B)segment(c,a,b);else if(A===D)segment(b,a,c);else segment(a,b,c)
 }} })
 }
 function allowed(x,z){
 if(x<limits[0]||x>limits[1]||z<limits[2]||z>limits[3])return false
 if(zone===1){
 for(let l of lots){if(!l.kind)continue
 let a=l.ry||0,u=x-l.x,v=z-l.z,X=u*Math.cos(a)-v*Math.sin(a),Z=u*Math.sin(a)+v*Math.cos(a)
 if(Math.abs(X)<l.w/2+.23&&Z>-(l.d||7)-.23&&Z<(l.kind==='shop'?.75:.55))return false}
 return true}
 if(zone===2&&z>shore(x)+1.25)return false
 if(zone===3){
 if(land.springs.some(([X,Z,K])=>Math.hypot(x-X,z-Z)<K-.28))return false
 if([4,5,8].includes(slot)&&Math.hypot(x-66,z+212)<1.24)return false
 return true}
 if(zone===7&&slot>=5&&gridHeight(x,z)<-.42)return false
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if(grid.has(key(x+i*.125,z+j*.125)))return false
 return true
 }
 function start(){
 slot=idx;let i=slot
 p.copy(C.position);let dir=V();C.getWorldDirection(dir);yaw=Math.atan2(-dir.x,-dir.z);tilt=clamp(Math.asin(dir.y),-.23,.24)
 level=0
 if(zone===0){limits=[-21,21,16.2,44];p.z=i>2?22:30;p.x=i>2?(i===3?-17:17):0;yaw=0;tilt=.19}
 if(zone===1){limits=[-102,139,-129,-53];if(i===5){p.set(30,0,-77);yaw=-Math.PI/2;tilt=.05}}
 if(zone===2){limits=[-55,56,68,110];if(i===3){p.set(0,0,78);yaw=Math.PI;tilt=-.08}p.z=Math.min(p.z,shore(p.x)-.86)}
 if(zone===3){limits=i===9?[-101,15,-262,-146]:[4,5,8].includes(i)?[12,119,-262,-146]:[6,7,10].includes(i)?[22,119,-264,-182]:[-30,119,-182,-145]
 if(i===4){p.set(66,0,-171);yaw=0;tilt=.29}if(i===7){p.set(87.7,0,-251.4);yaw=-2.03}if(i===10){p.set(95,0,-257);yaw=-2.54}}
 if(zone===4){
 limits=[-11,11,-9.5,14.4]
 if(i===2)limits=[-9.65,9.65,-43.4,-32.05]
 if(i===3){limits=[-61.65,-46.35,-34.25,-20.95];level=.55}
 if([4,5,10,11,12,13,14].includes(i)){limits=[37.3,60.7,-39.65,-15.35];if([5,10,11].includes(i))level=5.96}
 }
 if(zone===5){let [,,,,,,,a,b,c,d]=rooms[i];limits=[a+.48,b-.48,i===2||i===3?-1:c+.46,i<2?-1.75:d-.46]}
 if(zone===6)limits=[-14,17,16,44]
 if(zone===7){limits=i<5?[0,76,-143,-36]:[p.x-22,p.x+22,p.z-26,p.z+15];if(i>=5)tilt=-.09}
 walls()
 p.x=clamp(p.x,limits[0],limits[1]);p.z=clamp(p.z,limits[2],limits[3])
 if(!allowed(p.x,p.z)){scan:for(let j=1;j<50;j++)for(let k=0;k<24;k++){
 let X=p.x+j*.15*Math.cos(k*Math.PI/12),Z=p.z+j*.15*Math.sin(k*Math.PI/12)
 if(allowed(X,Z)){p.x=X;p.z=Z;break scan}}}
 p.y=ground(p.x,p.z)+1.56;anchor=p.clone()
 C.fov=C.aspect<1?83:68;C.updateProjectionMatrix();draw()
 }
 function paint(){
 let d=V(-Math.sin(yaw)*Math.cos(tilt),Math.sin(tilt),-Math.cos(yaw)*Math.cos(tilt))
 C.position.copy(p);let aim8=poses();aim8.copy(p).addScaledVector(d,4);C.lookAt(aim8)
 reflectWater();
 r.render(scene,C)
 }
 draw=()=>active?paint():orbit()
 go=i=>{let restore=active;active=false;jump(i);active=restore;if(active)start()}
 function move(dt){
 let x=joy[0]+Number(held.has('KeyD')||held.has('ArrowRight'))-Number(held.has('KeyA')||held.has('ArrowLeft')),z=joy[1]+Number(held.has('KeyW')||held.has('ArrowUp'))-Number(held.has('KeyS')||held.has('ArrowDown')),s=dt*(zone===4||zone===5?2.5:4.5)/Math.max(1,Math.hypot(x,z))
 yaw+=(Number(held.has('KeyQ'))-Number(held.has('KeyE')))*dt*1.8
 let dx=s*(Math.cos(yaw)*x-Math.sin(yaw)*z),dz=s*(-Math.sin(yaw)*x-Math.cos(yaw)*z),n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.09))
 for(let j=0;j<n;j++){if(allowed(p.x+dx/n,p.z))p.x+=dx/n;if(allowed(p.x,p.z+dz/n))p.z+=dz/n}
 p.y+=(ground(p.x,p.z)+1.56-p.y)*Math.min(1,dt*15)
 draw()
 }
 function tick(t){anim=0;if(!active||!(held.size||joy[0]||joy[1]))return
 if(t-prev>=30){move(Math.min(.082,(t-prev)*.001));prev=t}
 anim=requestAnimationFrame(tick)}
 function wake8(){if(!anim){prev=performance.now()-20;anim=requestAnimationFrame(tick)}}
 function stop(){held.clear();joy=[0,0];look=null;cancelAnimationFrame(anim);anim=0}
 window.walk8=on=>{stop();active=on
 if(zone!==0)r.setPixelRatio(Math.min(on?1:1.25,devicePixelRatio))
 if(on)start();else go(idx)}
 window.joy8=(x,z)=>{joy=[x,z];wake8()}
 window.key8=(code,on)=>{if(!active||!['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(code))return;on?held.add(code):held.delete(code);wake8()}
 window.addEventListener('keydown',e=>window.key8(e.code,true));window.addEventListener('keyup',e=>window.key8(e.code,false))
 window.addEventListener('blur',stop);document.addEventListener('visibilitychange',stop)
 for(let type of ['pointerdown','pointermove','pointerup','pointercancel','wheel'])canvas.addEventListener(type,e=>{
 if(!active)return
 e.stopImmediatePropagation();e.preventDefault()
 if(type==='pointerdown'){canvas.setPointerCapture(e.pointerId);look=e}
 else if(type==='pointermove'&&look&&e.pointerId===look.pointerId){yaw-=(e.clientX-look.clientX)*.005;tilt=clamp(tilt-(e.clientY-look.clientY)*.004,-1.27,1.27);look=e;draw()}
 else if(type!=='pointermove')look=null
 },{capture:true,passive:false})
})()


;
;(function(){const area11=2,camera11=cam;
const snow={value:0},tm={value:0},seen=new WeakSet()
let flakes,stamp=0,tick,walking=false
const outdoor=[0,1,2,3,6,7].includes(area11)
// Local light spill fixed to practical fixtures. No camera-dependent switching.
{
 const places16=[[23, 2.15, 84.77, 8, 3.2]].map(([x,y,z,range,k])=>{
  let l=new T.PointLight(new T.Color(0xffb563).convertSRGBToLinear(),0,range*1.115,2.3)
  l.position.set(x,y,z);scene.add(l);return [l,k]})
 const before16=window.extraPhase
 window.extraPhase=t=>{before16?.(t);for(const [l,k] of places16)l.intensity=k*[.04,.48,.84][t]}
}

function frost(){
 scene.traverse(o=>{
  let m=o.material
  if(!o.isMesh||!m||m.userData?.festive||m.userData?.snowCap16||seen.has(m)||m.transparent||m.isShaderMaterial||m.isMeshBasicMaterial||o.userData.actor||!(m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial))return
  seen.add(m)
  let old=m.onBeforeCompile,key=m.customProgramCacheKey()
  m.customProgramCacheKey=()=>key+'-winter11'
  m.onBeforeCompile=function(h,...args){
   old.call(this,h,...args)
   h.uniforms.winter11=snow;h.uniforms.dusk18=emit7
   h.vertexShader='uniform float winter11; varying vec3 place11; varying float up11;\n'+h.vertexShader.replace('#include <project_vertex>',`
    vec4 pt11=vec4(transformed,1.);
    #ifdef USE_INSTANCING
      pt11=instanceMatrix*pt11;
    #endif
    place11=(modelMatrix*pt11).xyz;
    up11=inverseTransformDirection(transformedNormal,viewMatrix).y;
    #include <project_vertex>`)
   h.fragmentShader='uniform float dusk18;varying vec3 place11; varying float up11;uniform float winter11;\n'+h.fragmentShader.replace('#include <alphatest_fragment>',`
     #include <alphatest_fragment>
     if(winter11>.5){
      float plant=step(diffuseColor.r*1.19,diffuseColor.g);
      float top=mix(up11,abs(up11),plant);
      float cover=smoothstep(.09,.67,top+.19*plant);
      float weight=mix(.966,.991,plant)*cover;
      if(place11.y<-.39 || max(diffuseColor.r,diffuseColor.b)>1.1)weight=0.;
      vec3 frost16=mix(vec3(.257,.381,.571),mix(vec3(.556,.665,.804),vec3(.793,.851,.932),dusk18),smoothstep(.04,.98,top));
      float rim18=1.-smoothstep(.27,.96,top);
      frost16*=1.-.096*rim18;
      diffuseColor.rgb=mix(diffuseColor.rgb,frost16,weight);
     }`)
  }
  m.needsUpdate=true
 })
}
function snowflakes(){
 let g=new T.BufferGeometry(),pts=[],seed=134
 function rand(){return (seed=seed*16807%2147483647)/2147483647}
 for(let i=0;i<1850;i++)pts.push(rand()*26,rand()*16,rand()*26)
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 let m=new T.ShaderMaterial({uniforms:{tm},transparent:true,depthWrite:false,vertexShader:`
 uniform float tm;varying float fade;
 void main(){
 vec3 p=position;
 p.x+=.55*sin(tm*.75+p.y)+tm*.24;p.z+=.46*cos(tm*.56+p.x);
 p.y-=tm*(.57+.44*fract(position.x*.84));
 p=mod(p-cameraPosition+vec3(13.,8.,13.),vec3(26.,16.,26.))-vec3(13.,8.,13.);
 float d=length(p);
 fade=.89*smoothstep(.76,1.8,d)*(1.-smoothstep(9.,12.8,d))*(1.-smoothstep(6.,8.,abs(p.y)));
 gl_PointSize=clamp(24./max(d,.5),1.8,7.5);
 gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+p,1.);
 }`,fragmentShader:`varying float fade; void main(){float t=length(gl_PointCoord-.5);gl_FragColor=vec4(.96,.986,1.,fade*(1.-smoothstep(.16,.5,t)));}`})
 flakes=new T.Points(g,m);flakes.frustumCulled=false;flakes.renderOrder=15;scene.add(flakes)
}
function cycle(t){
 if(!snow.value||document.hidden||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 if(t-stamp>65){tm.value=t*.001;draw();stamp=t}
 tick=requestAnimationFrame(cycle)
}
window.art11=(on,avatar=0)=>{
 let yes=outdoor&&!!on
 if(yes&&!flakes){frost();snowflakes()}
 window.snow11=yes;snow.value=+yes
 if(flakes)flakes.visible=yes
 if(typeof last!=='undefined')last=''
 if(typeof riverKey!=='undefined')riverKey=''
 r.shadowMap.needsUpdate=true
 cancelAnimationFrame(tick)
 if(yes)tick=requestAnimationFrame(cycle)
 window.person11?.(avatar)
 draw()
}
document.addEventListener('visibilitychange',()=>{cancelAnimationFrame(tick);if(!document.hidden&&snow.value)tick=requestAnimationFrame(cycle)})

})();
};
