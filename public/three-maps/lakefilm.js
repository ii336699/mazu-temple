/* 雲湖片尾《還沒畫完的畫》（主委 12/27 02:16 選的那一個，大約一分半）。
   爺爺攤開一卷長長的畫，玩過的都在上面；捲到哪裡，墨就變成顏色、裡面的人就動起來。
   最後一格是空的，小盞把你畫在他旁邊，畫就變成真的渡口夕陽，地上有兩個影子。
   沒有用新模型：每一格都是遊戲裡真的那個地方、真的那幾個人，當場演、當場畫成水墨。
   做法：遊戲照常把那個地方畫到一張小圖（rt），再把小圖變成墨線和顏色，貼在一條長長的紙上往左捲（直式手機往下捲）。
   音樂是主委給雲湖的那一首（audio/lake.mp3）的前面 90 秒，畫面跟著音樂的時間走。
   env 由 lake.js 給；play(id) 看完或跳過回傳 true，「等一下再看」回傳 false */
window.LakeFilm=env=>{
const {X,T,H,G,F,S,cast,P,TREAD,snap}=env,{sin,cos,PI,abs,min,max,hypot,atan2,floor}=Math;
const cl=(x,a=0,b=1)=>min(b,max(a,x)),sm=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const BASE='film/',END=92.6,OUT=.0;
/* ---------- 紙、墨、顏色 ---------- */
/* 紙和墨的紋路：開始前算好一張 256×256、可以無縫接起來的雜訊圖，每一點只要查圖，手機比較省力 */
let NZ=null;const noise=()=>{if(NZ)return NZ;const N=256,out=new Uint8Array(N*N*4),chan=(base,oct,seed,spread)=>{const v=new Float32Array(N*N);let amp=1;for(let o=0;o<oct;o++,amp*=.55){const c=base<<o,g=new Float32Array(c*c*2);let r=seed*7919+o*104729+1;for(let i=0;i<c*c;i++){r=(r*16807)%2147483647;const a=r/2147483647*2*PI;g[i*2]=cos(a);g[i*2+1]=sin(a)}const s=c/N,f=t=>t*t*t*(t*(t*6-15)+10);for(let y=0;y<N;y++){const py=(y+.5)*s,iy=floor(py),fy=py-iy,wy=f(fy);for(let x=0;x<N;x++){const px=(x+.5)*s,ix=floor(px),fx=px-ix,wx=f(fx),d=(a,b)=>{const q=((iy+b)%c*c+(ix+a)%c)*2;return g[q]*(fx-a)+g[q+1]*(fy-b)};v[y*N+x]+=amp*mix(mix(d(0,0),d(1,0),wx),mix(d(0,1),d(1,1),wx),wy)}}}let m=0,q=0;for(const a of v)m+=a;m/=v.length;for(const a of v)q+=(a-m)**2;q=Math.sqrt(q/v.length);return v.map(a=>.5+(a-m)/q*spread)};
 [chan(4,4,3,.155),chan(4,4,11,.155),chan(16,3,29,.17),chan(64,2,53,.19)].forEach((v,k)=>{for(let i=0;i<v.length;i++)out[i*4+k]=cl(v[i])*255});
 NZ=new T.DataTexture(out,N,N,T.RGBAFormat);NZ.wrapS=NZ.wrapT=T.RepeatWrapping;NZ.magFilter=T.LinearFilter;NZ.minFilter=T.LinearMipmapLinearFilter;NZ.generateMipmaps=true;NZ.needsUpdate=true;return NZ};
const NOISE=`uniform sampler2D nz;
float fb( vec2 p ) { return texture2D( nz, p * .25 ).r; }
vec2 fb2( vec2 p ) { return texture2D( nz, p * .25 ).rg; }
float fine( vec2 p ) { return texture2D( nz, p * .0625 ).b; }
float grain( vec2 p ) { return texture2D( nz, p * .015625 ).a; }
vec3 paper( vec2 q ) { float f = fb( vec2( q.x * 5., q.y * 46. ) ) * .5 + fb( vec2( q.x * 42., q.y * 4. ) + .37 ) * .5; vec3 c = mix( vec3( .905, .855, .745 ), vec3( .960, .925, .840 ), .35 + .65 * f ); return c * ( .985 + .03 * grain( q * 210. ) ) * ( .97 + .05 * fb( q * 1.3 + 4. ) ); }
`;
/* 一格畫：a＝小圖，d＝深淺圖（遠近），k＝顏色擴散到多大，inkA＝墨線出來多少 */
const PAINT_V='varying vec2 u,q;uniform vec2 wh;uniform float at,tall;void main(){u=uv;vec2 l=position.xy*wh;q=tall>.5?vec2(at-l.y,l.x):vec2(at-l.x,l.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const PAINT_F=`varying vec2 u,q;uniform sampler2D a,d,ma,mb;uniform vec2 px,o,wh,scr,slide;uniform vec3 z;uniform float k,inkA,seed,edge,style,port,grow,see,who,deep;uniform vec3 pen[ 26 ];uniform float penN;
${NOISE}
float iz( vec2 t ) { return ( z.y - texture2D( d, t ).r * ( z.y - z.x ) ) / ( z.x * z.y ); }
float lum( vec3 c ) { return dot( c, vec3( .3, .55, .15 ) ); }
float drawn( vec2 p ) { float m = 0.; for ( int i = 0; i < 25; i ++ ) { if ( float( i ) >= penN ) break; vec2 g = pen[ i ].xy, h = pen[ i + 1 ].xy - g; float t = clamp( dot( p - g, h ) / max( dot( h, h ), 1e-5 ), 0., 1. ) , e = min( 1., penN - float( i ) ); t = min( t, e ); m = max( m, 1. - smoothstep( .050, .078, length( ( p - g - h * t ) * vec2( wh.x / wh.y, 1. ) ) ) ); } return m; }
// 一對一對看左右兩邊：兩邊都比較遠＝這裡是東西的邊邊；兩邊顏色差很多＝這裡有一條線
void look( vec2 w, vec2 v, float i0, inout float far, inout float diff, inout vec3 sum ) { vec3 e = texture2D( a, w + v ).rgb, f = texture2D( a, w - v ).rgb; far += smoothstep( .045, .16, 2. - ( iz( w + v ) + iz( w - v ) ) / i0 ); diff = max( diff, length( e - f ) ); sum += e + f; }
void main() {
	vec2 t = mix( u, gl_FragCoord.xy / scr + slide, port );
	vec2 n = fb2( q * 5.5 + seed ); float n1 = n.x, n2 = fine( q * 31. + seed * 3. );
	// 手畫的線不會筆直：取樣的地方輕輕晃一下
	vec2 w = t + ( fb2( q * 7.3 + seed + 9. ) - .5 ) * .0085 * style + ( texture2D( nz, q * 1.7 + 5. ).bg - .5 ) * .0022 * style;
	vec3 c0 = texture2D( a, w ).rgb, col = c0;
	if ( style > .001 ) {
	float i0 = iz( w ), far = 0., diff = 0., z0 = 1. / i0; vec3 sum = vec3( 0. ); vec2 s = px * ( .95 + 1.15 * n1 );
	look( w, s * vec2( 1., .41 ), i0, far, diff, sum ); look( w, s * vec2( .41, 1. ), i0, far, diff, sum ); look( w, s * vec2( - .41, 1. ), i0, far, diff, sum ); look( w, s * vec2( - 1., .41 ), i0, far, diff, sum );
	float air = smoothstep( 30., 170., z0 ), green = smoothstep( .012, .085, c0.g - max( c0.r, c0.b ) ), dark = smoothstep( - .025, .045, lum( sum ) * .125 - lum( c0 ) );
	float dry = .42 + .95 * smoothstep( .30, .66, fb( q * 11. + seed * 2. ) );
	float line = max( smoothstep( .06, .62, far * .25 ) * ( 1. - .62 * green ), smoothstep( .17, .50, diff ) * ( .30 + .70 * dark ) * .82 * ( 1. - .86 * green ) ) * min( 1., dry ) * ( 1. - .75 * air );
	// 水墨：抹開來看深淺，一層一層
	vec2 r = px * 5.5; vec3 b = ( c0 * 2. + texture2D( a, w + r * vec2( 1., 0. ) ).rgb + texture2D( a, w - r * vec2( 1., 0. ) ).rgb + texture2D( a, w + r * vec2( 0., 1. ) ).rgb + texture2D( a, w - r * vec2( 0., 1. ) ).rgb + texture2D( a, w + r * .7 ).rgb + texture2D( a, w - r * .7 ).rgb + texture2D( a, w + r * vec2( .7, - .7 ) ).rgb + texture2D( a, w - r * vec2( .7, - .7 ) ).rgb ) / 10.;
	float m = 1. - lum( b ) - ( n1 - .5 ) * .20 - ( n2 - .5 ) * .06;
	m = mix( m, ( floor( m * 4. ) + smoothstep( .12, .88, fract( m * 4. ) ) ) / 4., .6 ) * ( 1. - .34 * green );
	vec3 pap = paper( q ), ink = pap * mix( vec3( 1. ), vec3( .16, .155, .165 ), clamp( pow( max( m - .10, 0. ), 1.5 ) * 1.18 * deep * ( 1. - .74 * air ), 0., .94 ) );
	ink = mix( ink, vec3( .085, .075, .078 ), line * .90 );
	// 上色：顏料吃進紙裡，線還在，只是變淡
	vec3 wet = mix( c0, b, .50 ); float g = lum( wet ); wet = mix( vec3( g ), wet, 1.14 ); wet *= .95 + .20 * ( n1 - .5 ) + .10 * ( grain( q * 140. ) - .5 ); wet = mix( wet, wet * pap * 1.12, .60 );
	wet = mix( wet, vec3( .17, .115, .095 ), line * .56 );
	float rr = length( ( u - o ) * vec2( wh.x / wh.y, 1. ) ), f = k * 1.9 - rr - ( fb( q * 3.4 + seed * 5. ) - .5 ) * .62 - ( n2 - .5 ) * .05, on = smoothstep( - .035, .045, f );
	float rim = exp( - f * f * 420. ) * step( .001, k ) * ( 1. - smoothstep( .85, 1., k ) );
	vec3 art = mix( ink, wet, on ); art *= 1. - .20 * rim;
	// 還沒畫的地方是空白的紙。最後一格：先只有小盞，再一筆一筆把你畫出來
	float shown = inkA;
	if ( who > .5 ) { vec2 mm = vec2( texture2D( ma, w ).a, texture2D( mb, w ).a ); float body = max( smoothstep( .2, .8, mm.x ) * see, smoothstep( .2, .8, mm.y ) * drawn( t ) ); shown = max( body, on ); }
	col = mix( pap, art, shown );
	col = mix( c0, col, style );
	}
	// 畫的邊邊是暈開的，不是一個框
	vec2 e2 = min( u, 1. - u ) * wh; float e = min( e2.x, e2.y ), al = smoothstep( 0., edge, e - ( fb( q * 4.2 + seed ) - .28 ) * edge * 1.3 ) * smoothstep( 0., edge * .22, e );
	al = max( al, smoothstep( 0., .06, grow * 2.4 - length( gl_FragCoord.xy / scr.y - scr / scr.y * .5 ) - ( fb( q * 3. + 2. ) - .5 ) * .5 ) );
	gl_FragColor = vec4( col, al );
}`;

/* 長長的紙：q＝(沿著紙走多遠, 紙的上下)。上下包一條布邊，靠近捲軸的地方微微捲起來 */
const STRIP_V='varying vec2 q;uniform vec2 s;uniform float hp,tall;void main(){float a=mix(s.x,s.y,uv.x),b=(uv.y-.5)*hp;q=vec2(a,b);vec4 p=modelMatrix*vec4(tall>.5?vec3(b,-a,0.):vec3(-a,b,0.),1.);gl_Position=projectionMatrix*viewMatrix*p;}';
const STRIP_F=`varying vec2 q;uniform vec2 s;uniform float hp;
${NOISE}
void main() {
	float m = hp * .5 - abs( q.y ), b = hp * .058;
	vec3 c = paper( q );
	// 布邊：深綠的雲紋緞子，裡面夾一條金線
	vec2 g = q * 17. / hp; float w = sin( g.x * 2.1 + sin( g.y * 3.1 ) * 1.3 ) * sin( g.y * 6.3 + sin( g.x * 2.1 ) * 1.1 ), th = .5 + .5 * sin( ( q.x * 1.7 + q.y ) * 900. );
	vec3 silk = mix( vec3( .118, .262, .262 ), vec3( .225, .405, .385 ), smoothstep( .32, .50, abs( w ) ) ) * ( .90 + .12 * th );
	c = mix( c, silk, smoothstep( 0., .004, b - m ) ); c = mix( c, vec3( .77, .62, .34 ), smoothstep( .0052, .0022, abs( m - b * 1.0 ) ) );
	c *= mix( .52, 1., smoothstep( 0., .16, s.y - q.x ) ) * ( 1. + .10 * exp( - pow( ( s.y - q.x - .22 ) / .07, 2. ) ) );
	c *= mix( .80, 1., smoothstep( 0., .03, m ) );
	gl_FragColor = vec4( c, 1. );
}`;
/* 捲軸：一圈一圈的紙，兩頭是木頭和玉 */
const ROD_F=`varying vec2 u;uniform float w,h,hp,turn;
${NOISE}
void main() {
	float y = ( u.y - .5 ) * h, x = ( u.x - .5 ) * 2., a = abs( y ) - hp * .5, r = a < 0. ? 1. : a < .012 ? .70 : a < .028 ? .92 : .56 - .26 * smoothstep( .06, .115, a ) ;
	float k = x / r; if ( abs( k ) > 1. || a > .118 ) discard;
	float n = sqrt( 1. - k * k ), li = .30 + .78 * pow( max( 0., n * .80 - k * .42 ), 1.15 );
	float g = asin( k ) + turn; vec2 q = vec2( g * w * .5, y ) * 17. / hp;
	float cl = sin( q.x * 2.1 + sin( q.y * 3.1 ) * 1.3 ) * sin( q.y * 6.3 + sin( q.x * 2.1 ) * 1.1 );
	vec3 c = a < 0. ? mix( vec3( .118, .262, .262 ), vec3( .235, .42, .40 ), smoothstep( .32, .50, abs( cl ) ) ) : a < .012 ? vec3( .77, .62, .34 ) : a < .028 ? vec3( .30, .15, .10 ) : vec3( .62, .78, .66 );
	c = c * li + vec3( 1., .95, .82 ) * pow( max( 0., n * .86 - k * .5 ), 18. ) * ( a < 0. ? .10 : .45 );
	gl_FragColor = vec4( c, 1. );
}`;
/* 桌面：深色的木頭，中間亮一點 */
const DESK_F=`varying vec2 u;uniform vec2 scr;
${NOISE}
void main() { vec2 p = ( u - .5 ) * vec2( scr.x / scr.y, 1. ); float g = fb( vec2( p.x * 3.1 + fb( p * vec2( 1.6, 7. ) ) * 1.4, p.y * 31. ) ), l = smoothstep( 1.05, .05, length( p * vec2( .72, 1. ) ) ); vec3 c = mix( vec3( .130, .080, .050 ), vec3( .245, .155, .095 ), g ) * ( .42 + .85 * l ); gl_FragColor = vec4( c, 1. ); }`;
const FLAT_V='varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';

/* ---------- 演員：遊戲裡本來就有的人，另外叫一份出來演；真的那些人先收起來 ---------- */
const WHO={me:'xia',kid:'xiaozhan',yeye:'yeye',monk:'heshang',mei:'mei',lan:'lan',zhu:'zhu',ju:'ju',stone:'stone'};
let A=null,live=1;
const troupe=()=>{const a={};for(const k in WHO){const g=a[k]=F.make(WHO[k]);g.visible=false;X.scene.add(g)}a.ducks=Array.from({length:9},(_,i)=>{const g=F.make('duck',i?['#f6d25c','#f3c94a','#f8dc78'][i%3]:'#f7f2e6');g.scale.setScalar(i?.52:1);g.visible=false;X.scene.add(g);return g});return a};
const everyone=()=>Object.values(A).flat();
const put=(g,x,z,face,y)=>{g.visible=true;g.position.set(x,y??X.zone.ground(x,z),z);g.rotation.y=face;return g},face=(g,x,z)=>g.rotation.y=atan2(x-g.position.x,z-g.position.z);
/* 沿著一條線走：p＝幾個點，k＝走到幾成 */
const along=(g,p,k,y)=>{const n=p.length-1,f=cl(k)*n,i=min(n-1,floor(f)),t=f-i,x=mix(p[i][0],p[i+1][0],t),z=mix(p[i][1],p[i+1][1],t);g.visible=true;g.position.set(x,y??X.zone.ground(x,z),z);if(k>0&&k<1){const a=atan2(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1]),d=a-g.rotation.y;g.rotation.y+=atan2(sin(d),cos(d))*.2}g.userData.moving=k>0&&k<1&&live>.5};
const act=(g,k,t)=>{g.userData[k]=t};
/* 鏡頭：w 橫的、t 直的，[鏡頭 x,離地,z, 看 x,離地,z, 視角] */
const aim=(c,u=0,drift=[0,0,0])=>{const C=X.camera,y0=c.y??X.zone.ground(c[3],c[5]);C.position.set(c[0]+drift[0]*u,y0+c[1]+drift[1]*u,c[2]+drift[2]*u);C.fov=c[6]||46;C.lookAt(c[3]+drift[0]*u*.4,y0+c[4]+drift[1]*u*.4,c[5]+drift[2]*u*.4)};
/* 畫裡面玩的那三格：背景是那幅畫裡真的拍的一張（tools/yunhu/filmshot.py），人站在前面演。地上的影子另外接 */
let floorM=null;const STAGE=[-17,81];
const backdrop=(name,tall)=>{const tx=PIC[name],W=tall?lay.A/lay.L:lay.L/lay.A,r=tx&&tx.image?tx.image.width/tx.image.height:1.5;X.scene.getObjectByName('雲湖').visible=false;if(tx){const k=min(1,W/r);tx.repeat.set(k,1);tx.offset.set((1-k)/2,0);tx.updateMatrix();X.scene.background=tx}if(!floorM){const L=X.scene.userData.lakeSun;floorM=new T.Mesh(new T.PlaneGeometry(40,40),new T.ShaderMaterial({uniforms:L?L.uni:{},vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:'varying vec3 w;'+(L?L.wash:'float lkWash(vec3 a,vec3 b){return 1.;}')+'void main(){gl_FragColor=vec4(vec3(pow(lkWash(w,vec3(0.,1.,0.)),.4545)),1.);}',transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.ZeroFactor,blendDst:T.SrcColorFactor}));floorM.rotation.x=-PI/2;X.scene.add(floorM)}floorM.visible=true;floorM.position.set(STAGE[0],X.zone.ground(...STAGE)+.004,STAGE[1])};
const PIC={};

/* ---------- 一格一格 ----------
   at＝歌唱到第幾秒捲到這一格；cap＝紙上的題字；say＝[誰, 說什麼]，全部是玩的時候真的說過的話 */
const SHOTS=[
{k:'statue',at:7.0,cap:'木頭人',say:['小盞','你會動耶！'],w:[-18.6,1.35,62.2,-16.2,.72,59.0,44],t:[-19.3,1.45,63.3,-16.2,.70,59.0,50],
 on(){put(A.stone,-14.9,58.2,-1.2);put(A.kid,-15.2,59.9,2.2);A.kid.rotation.y=atan2(-15.2+17.6,59.9-57.6);act(A.kid,'cover',9)},
 go(u){along(A.me,[[-18.0,57.2],[-17.2,58.1]],(u-.2)/1.5);if(u>2.2){if(A.kid.userData.cover){A.kid.userData.cover=0;act(A.kid,'hop',2.2);act(A.kid,'laugh',2.5)}face(A.kid,A.me.position.x,A.me.position.z)}}},
{k:'find',at:13.2,cap:'找人',say:['小盞','那我以後要跟他們揮手。'],pic:'bian',cam:[0,1.55,0,0,1.15,-5,46],on(){},go(u){}},
{k:'paint',at:19.4,cap:'補顏色',say:['小盞','顏色一塊一塊跑回來！'],pic:'qianli',cam:[0,1.55,0,0,1.15,-5,46],on(){},go(u){}},
{k:'duck',at:25.9,cap:'小鴨上架',say:['小盞','我在外面都看到了！'],pic:'taiye',cam:[0,1.55,0,0,1.15,-5,46],on(){},go(u){}},
{k:'bell',at:31.3,cap:'敲鐘',say:['小盞','我想敲很久了！'],w:[48.6,1.6,-14.6,52.6,2.0,-18.6,50],t:[48.2,1.6,-13.8,52.4,2.1,-18.6,56],on(){},go(u){}},
{k:'stone',at:37.4,cap:'三塊石板',say:['小盞','謝謝你終於跟我玩了。'],w:[86.0,1.5,19.6,93.2,.8,17.6,50],t:[85.0,1.7,20.0,93.0,.9,17.6,54],on(){},go(u){}},
{k:'top',at:44.2,cap:'塔頂',say:['爺爺','這一條，是回家的路。'],w:[0,0,0,0,0,0,46],on(){},go(u){}},
{k:'tag',at:51.0,cap:'影子',say:['小盞','我第一次玩踩影子，第一次輸耶！'],w:[2.2,1.9,49.4,5.4,.35,44.2,46],t:[1.6,2.2,50.4,5.4,.35,44.2,52],on(){},go(u){}},
{k:'sing',at:58.4,cap:'梅蘭竹菊',say:['竹仙','每天晚上都可以。'],w:[50,1.5,24,53,.9,19,46],on(){},go(u){}},
{k:'blank',at:66.4,cap:'',w:[-2,1.6,42,-2,.9,36,46],on(){},go(u){}}];
const T_REAL=77.4,T_GROW=73.7;
/* ---------- 排版：橫的往左捲，直的往下捲。整個畫面高 2 ---------- */
let lay={};const layout=()=>{const as=innerWidth/innerHeight,tall=as<1.02,W=2*as,o=tall?{HP:W*.955,A:W*.855,G:.42,HL:.92}:{HP:1.50,A:1.235,G:.54,HL:1.62};o.L=tall?min(1.16,o.A*1.42):min(1.86,W*.74);o.as=as;o.tall=tall;o.W=W;return lay=o},S_AT=i=>lay.HL+i*(lay.L+lay.G)+lay.L/2;

/* ---------- 畫面：桌子、紙、捲軸、兩張小圖輪流 ---------- */
let R3=null;const quad=()=>new T.PlaneGeometry(1,1),shade=(u,f,v=FLAT_V,o={})=>new T.ShaderMaterial({uniforms:f.includes('sampler2D nz')?{...u,nz:{value:noise()}}:u,vertexShader:v,fragmentShader:f,transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide,...o});
function rig(){const L=layout(),R=X.renderer,dpr=min(R.getPixelRatio(),1.6),H1=innerHeight/2*dpr,sc=new T.Scene(),cam=new T.OrthographicCamera(-L.as,L.as,1,-1,-10,10),roll=new T.Group(),r={sc,cam,roll,L,kill:[]};
 const add=(m,z,to=roll)=>{m.position.z=z;m.renderOrder=Math.round(z*100)+600;m.frustumCulled=false;to.add(m);return m};sc.add(roll);
 r.desk=add(new T.Mesh(quad(),shade({scr:{value:new T.Vector2(innerWidth,innerHeight)}},DESK_F)),-5,sc);r.desk.scale.set(2*L.as+.01,2.01,1);
 r.soft=add(new T.Mesh(quad(),shade({hp:{value:L.HP}},'varying vec2 u;void main(){vec2 e=min(u,1.-u);gl_FragColor=vec4(0.,0.,0.,.42*smoothstep(0.,.5,min(e.x*14.,e.y*9.)));}')),-4);
 r.paper=add(new T.Mesh(quad(),shade({s:{value:new T.Vector2(-.4,1)},hp:{value:L.HP},tall:{value:+L.tall}},STRIP_F,STRIP_V)),-3);
 r.rodS=add(new T.Mesh(quad(),shade({},'varying vec2 u;void main(){float x=abs(u.x-.5)*2.,y=min(u.y,1.-u.y);gl_FragColor=vec4(.03,.02,.01,.55*(1.-smoothstep(.15,1.,x))*smoothstep(0.,.05,y));}')),.5);
 r.rod=add(new T.Mesh(quad(),shade({w:{value:.15},h:{value:L.HP+.25},hp:{value:L.HP},turn:{value:0}},ROD_F)),.6);
 /* 小圖：a 是現場，深淺圖拿來找墨線 */
 const pw=L.tall?L.A:L.L,ph=L.tall?L.L:L.A,rt=(w,h,depth)=>{const t=new T.WebGLRenderTarget(max(8,round(w)),max(8,round(h)),{minFilter:T.LinearFilter,magFilter:T.LinearFilter});t.texture.encoding=T.sRGBEncoding;if(depth&&(R.capabilities.isWebGL2||R.extensions.get('WEBGL_depth_texture'))){t.depthTexture=new T.DepthTexture(t.width,t.height);t.depthTexture.type=T.UnsignedIntType}r.kill.push(t);return t},round=Math.round;
 r.rt=[0,1].map(()=>rt(pw*H1,ph*H1,true));r.full=rt(innerWidth*dpr,innerHeight*dpr,true);r.ma=rt(innerWidth*dpr*.5,innerHeight*dpr*.5);r.mb=rt(innerWidth*dpr*.5,innerHeight*dpr*.5);
 r.scr=new T.Vector2(innerWidth*R.getPixelRatio(),innerHeight*R.getPixelRatio());
 r.page=[0,1].map(j=>{const m=add(new T.Mesh(quad(),shade({a:{value:null},d:{value:null},ma:{value:r.ma.texture},mb:{value:r.mb.texture},px:{value:new T.Vector2(ph/pw,1).multiplyScalar(1/(L.tall?900:760))},o:{value:new T.Vector2(.5,.4)},wh:{value:new T.Vector2(pw,ph)},scr:{value:r.scr},slide:{value:new T.Vector2()},z:{value:V(.1,900,0)},k:{value:0},inkA:{value:1},seed:{value:j},edge:{value:L.A*.17},style:{value:1},port:{value:0},grow:{value:0},see:{value:1},who:{value:0},pen:{value:Array.from({length:26},()=>V())},penN:{value:0},deep:{value:1},at:{value:0},tall:{value:+L.tall}},PAINT_F,PAINT_V)),-2+j*.1);m.scale.set(pw,ph,1);m.visible=false;return m});
 /* 紙上的題字和小印章 */
 const ink=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;r.kill.push(t);return t},BR='"YunhuBrush","Noto Serif TC",serif',plate=(t,w,h)=>{const m=add(new T.Mesh(quad(),new T.MeshBasicMaterial({map:t,transparent:true,depthTest:false,depthWrite:false,toneMapped:false,fog:false})),-1.5);m.scale.set(w,h,1);r.kill.push(m.material);return m};
 const seal=(g,x,y,w,txt)=>{g.fillStyle='#a8301f';g.beginPath();const q=w*.09;g.moveTo(x+q,y);g.lineTo(x+w-q*.6,y+q*.2);g.lineTo(x+w,y+w-q);g.lineTo(x+w-q,y+w);g.lineTo(x+q*.4,y+w-q*.3);g.lineTo(x,y+q);g.closePath();g.fill();g.fillStyle='#f3e9d2';g.textAlign='center';g.textBaseline='middle';g.font=(w*.74)+'px '+BR;g.fillText(txt,x+w/2,y+w*.54)};
 const put_=(m,s,t)=>{L.tall?m.position.set(t,-s,m.position.z):m.position.set(-s,t,m.position.z);return m};r.put=put_;
 r.caps=SHOTS.map((q,i)=>{if(!q.cap)return null;const n=q.cap.length,t=ink(150,150*n+110,g=>{g.fillStyle='#211b19';g.textAlign='center';g.textBaseline='middle';g.font='138px '+BR;[...q.cap].forEach((c,j)=>g.fillText(c,75,78+j*146));seal(g,46,150*n+30,58,'盞')}),k=(L.tall?.108:.150)/150,w=150*k,h=(150*n+110)*k,s=S_AT(i)-L.L/2-L.G/2;return put_(plate(t,w,h),s+(L.tall?.02:-.03),L.tall?L.A/2-w*.7:L.A/2-h/2-.03)});
 {const n=L.tall?.30:.52,t=ink(420,820,g=>{g.fillStyle='#1d1715';g.textAlign='center';g.textBaseline='middle';g.font='380px '+BR;g.fillText('雲',210,215);g.fillText('湖',210,600)});r.head=put_(plate(t,L.tall?.62:n,L.tall?1.21:n*820/420),L.HL*(L.tall?.40:.46),0);if(L.tall){r.head.scale.set(.36,.36*820/420,1)}}
 /* 筆：竹子的，沾了墨 */
 {const t=ink(128,900,g=>{const b=g.createLinearGradient(44,0,84,0);b.addColorStop(0,'#8a5c2c');b.addColorStop(.35,'#d8a765');b.addColorStop(1,'#6e451f');g.fillStyle=b;g.fillRect(48,0,32,700);g.fillStyle='#5a3417';for(const y of [150,330,520])g.fillRect(46,y,36,6);g.fillStyle='#3a2417';g.fillRect(45,690,38,34);const k=g.createLinearGradient(40,724,88,880);k.addColorStop(0,'#cfc3ae');k.addColorStop(.35,'#4b4240');k.addColorStop(1,'#100d0d');g.fillStyle=k;g.beginPath();g.moveTo(46,724);g.bezierCurveTo(34,790,50,850,64,896);g.bezierCurveTo(80,850,94,790,82,724);g.closePath();g.fill()});r.brush=add(new T.Group(),1,sc);const m=new T.Mesh(quad(),new T.MeshBasicMaterial({map:t,transparent:true,depthTest:false,depthWrite:false,toneMapped:false,fog:false}));m.renderOrder=900;const h=L.tall?.62:.86;m.scale.set(h*128/900,h,1);m.position.y=h/2;r.brush.add(m);r.brush.rotation.z=-.42;r.brush.visible=false;r.kill.push(m.material)}
 return r}
const unrig=()=>{if(!R3)return;for(const k of R3.kill){k.depthTexture?.dispose?.();k.dispose()}R3.sc.traverse(o=>{o.geometry?.dispose?.();o.material?.dispose?.()});R3=null};

/* ---------- 播放 ---------- */
const CSS=`#lkFilm{position:fixed;inset:0;z-index:2147483000;overflow:hidden;color:#fff6de;font-family:"Noto Serif TC","Songti TC","PMingLiU",serif;text-align:center;letter-spacing:.06em;touch-action:none;user-select:none;-webkit-user-select:none}
#lkFilm [hidden]{display:none!important}
#lkFilm .veil{position:absolute;inset:0;background:#efe6d0;pointer-events:none}
#lkFilm .line{position:absolute;left:5%;right:5%;bottom:calc(3.4vh + env(safe-area-inset-bottom));font-size:clamp(17px,3vh,30px);line-height:1.5;font-weight:600;text-shadow:0 1px 2px #000,0 2px 10px #0a0604,0 0 18px #0a0604;opacity:0;transition:opacity .45s;pointer-events:none}
#lkFilm .line b{display:block;font-size:.72em;color:#ffd98a;letter-spacing:.2em}
#lkFilm nav{position:absolute;right:max(12px,env(safe-area-inset-right));top:calc(12px + env(safe-area-inset-top));display:flex;gap:8px}
#lkFilm button{font:600 14px/1 inherit;font-family:inherit;color:#fff3d6;background:#1d140ecc;border:1px solid #d8b77a88;border-radius:18px;padding:10px 15px;letter-spacing:.06em;cursor:pointer}
#lkFilm .ask{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(86vw,430px);box-sizing:border-box;padding:30px 24px 24px;background:#f6ecd3;color:#33241a;border:1px solid #b8935a;outline:5px solid #f6ecd366;box-shadow:0 18px 60px #0008;display:flex;flex-direction:column;gap:12px}
#lkFilm .ask strong{font-size:27px;letter-spacing:.2em}#lkFilm .ask p{margin:0 0 8px;font-size:16px;line-height:1.9}
#lkFilm .ask button{padding:14px;font-size:16px;border-radius:26px;background:#8f3a2b;color:#fff4dc;border-color:#8f3a2b}#lkFilm .ask button.q{background:none;color:#5d4633;border-color:#b8935a}
#lkFilm .title{position:absolute;left:0;right:0;top:13vh;opacity:0;transition:opacity 1.6s;pointer-events:none;text-shadow:0 2px 14px #1a0d06cc,0 0 3px #1a0d06aa}
#lkFilm .title strong{display:block;font:400 clamp(40px,8.4vh,84px)/1.25 "YunhuBrush","Noto Serif TC",serif;letter-spacing:.14em;padding-left:.14em}#lkFilm .title small{font-size:clamp(14px,2.3vh,21px);letter-spacing:.42em;padding-left:.42em}
#lkFilm .seal{position:absolute;right:max(6vw,26px);bottom:calc(9vh + env(safe-area-inset-bottom));width:clamp(66px,11.5vh,112px);aspect-ratio:1/1.72;opacity:0;transform:scale(1.9) rotate(5deg);pointer-events:none}#lkFilm .seal.on{opacity:.96;transform:scale(1) rotate(-2deg);transition:transform .16s cubic-bezier(.5,0,.9,.4),opacity .08s}
#lkFilm .seal canvas{width:100%;height:100%}
#lkFilm .last{position:absolute;left:0;right:0;bottom:calc(5vh + env(safe-area-inset-bottom));display:flex;gap:12px;justify-content:center;opacity:0;pointer-events:none;transition:opacity .8s}#lkFilm .last.on{opacity:1;pointer-events:auto}#lkFilm .last button{font-size:16px;padding:14px 24px;border-radius:26px}
body.lkfilm>*:not(#stage):not(#lkFilm):not(script):not(style){visibility:hidden!important}`;
/* 話什麼時候說 */
const TALK=SHOTS.filter(q=>q.say).map((q,i)=>[q.at+2.1,(SHOTS[i+1]||q).at-.15,...q.say]).concat([[68.0,69.9,'小盞','咦？這邊怎麼空空的？'],[70.0,72.2,'爺爺','還沒畫完啊。這一格，留給你畫。'],[72.3,74.6,'小盞','那我要畫他！畫在我旁邊！'],[79.4,82.6,'小盞','你看！地上有兩個影子！']]);
let on=null,ready=null;
const pic=n=>new Promise(r=>new T.TextureLoader().load(BASE+n+'.webp?v=1',t=>{t.encoding=T.sRGBEncoding;t.generateMipmaps=false;t.minFilter=T.LinearFilter;PIC[n]=t;r()},undefined,()=>r()));
/* 先把字、背景、演員準備好（問要不要開音樂的時候就在下載） */
const prepare=()=>ready||(ready=(async()=>{const f=typeof FontFace==='function'?new FontFace('YunhuBrush','url('+BASE+'brush.woff2?v=1)').load().then(f=>document.fonts.add(f)).catch(()=>{}):0;noise();A=troupe();await Promise.all([f,...['bian','qianli','taiye'].map(pic)]);for(let i=0;i<200&&Object.keys(WHO).some(k=>k!=='stone'&&!A[k].userData.real);i++)await env.wait(50)})());
async function play(id,o={}){if(on)return true;
 const el=document.createElement('section');el.id='lkFilm';el.setAttribute('aria-label','還沒畫完的畫');el.innerHTML='<style>'+CSS+'</style><div class="veil" style="opacity:0"></div><div class="title"><small>雲　湖</small><strong>還沒畫完的畫</strong></div><div class="seal"></div><div class="line" aria-live="polite"><b></b><span></span></div><nav hidden><button data-f="snd"></button><button data-f="hold">暫停</button><button data-f="skip">跳過</button></nav><div class="last"><button data-f="again">再看一次</button><button data-f="end">回到雲湖</button></div><div class="ask"><strong>還沒畫完的畫</strong><p>接下來是一段有音樂的動畫，<br>大約一分半。</p><button data-f="yes">開啟音樂觀看</button><button class="q" data-f="mute">靜音觀看</button><button class="q" data-f="later">等一下再看</button></div>';document.body.append(el);
 const $=q=>el.querySelector(q),C=X.camera,old={fov:C.fov,near:C.near,aspect:C.aspect,bg:X.scene.background,lock:H.lock,cam:H.cam,sky:H.sky,phase:window.LakePhase??0,seen:cast.list.map(n=>[n,n.G.visible])};
 let pick,answer=new Promise(r=>pick=r);const press=k=>{if(k==='skip'||k==='end')return on&&(on.over=1);if(k==='again')return on&&(on.t=0,on.shot=-9,on.tail=0,seek(0),$('.last').classList.remove('on'));if(k==='hold'){if(!on)return;on.hold=!on.hold;$('[data-f=hold]').textContent=on.hold?'繼續':'暫停';on.hold?au.pause():sing();return}if(k==='snd'){au.muted=!au.muted;label();return}pick(k)};
 el.addEventListener('click',e=>{const b=e.target.closest('button');if(b)press(b.dataset.f)});
 const au=new Audio('audio/lake.mp3?v=1');au.preload='auto';au.playsInline=true;const label=()=>$('[data-f=snd]').textContent=au.muted?'開啟音樂':'靜音',sing=()=>{const p=au.play();if(p)p.catch(()=>{on&&(on.mute=1)})},seek=t=>{try{au.currentTime=t}catch{}sing()};
 const soon=prepare();let k=window.LakeQuick||o.dev!=null?'mute':await answer;
 if(k==='later'){el.remove();return false}
 $('.ask').remove();au.muted=k==='mute';au.volume=.72;label();if(k==='yes'){const p=au.play();if(p)p.then(()=>{if(!on){au.pause();au.currentTime=0}}).catch(()=>{})}
 $('.veil').style.cssText='opacity:1;transition:opacity .5s';await soon;await env.wait(window.LakeQuick?1:520);
 on={t:o.dev??0,shot:-9,over:0,hold:o.dev!=null,mode:'real',tail:0,el,$,au,dev:o.dev!=null};document.body.classList.add('lkfilm');window.LakeSound?.duck?.(0,.4);H.lock=true;R3=rig();stamp($('.seal'));$('nav').hidden=o.dev!=null;cast.list.forEach(n=>n.G.visible=false);
 const kid0=cast.byName('小盞');const wasFollow=kid0&&kid0.follow;if(kid0)kid0.follow=false;
 H.cam={fix:1,apply(dt){try{frame(dt)}catch(e){console.error(e);on&&(on.over=1)}}};H.film=draw;if(o.dev==null)seek(0);
 const onSize=()=>{if(!on)return;unrig();R3=rig();on.shot=-9};addEventListener('resize',onSize);
 try{while(!on.over){await env.wait(60);if(id!=null)env.alive(id);if(window.LakeQuick)on.over=1}return true}
 finally{removeEventListener('resize',onSize);$('.veil').style.cssText='opacity:1;transition:opacity .35s';const v0=au.volume;for(let i=0;i<8&&!window.LakeQuick;i++){au.volume=v0*(1-(i+1)/8);await new Promise(r=>setTimeout(r,45))}au.pause();au.removeAttribute('src');au.load?.();
  clean();on=null;H.film=null;H.cam=old.cam;H.sky=old.sky;window.LakeFilmSky=old.phase;setTimeout(()=>{if(!on)window.LakeFilmSky=null},250);H.lock=old.lock;X.scene.background=old.bg;C.fov=old.fov;C.near=old.near;C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix();old.seen.forEach(([n,v])=>{n.G.visible=v});if(kid0)kid0.follow=wasFollow;unrig();document.body.classList.remove('lkfilm');window.LakeSound?.duck?.(1,1.4);dispatchEvent(new Event('resize'));$('.veil').style.opacity=0;setTimeout(()=>el.remove(),420)}}
/* 右下角的紅印章：雲湖 */
function stamp(box){const c=document.createElement('canvas');c.width=200;c.height=344;const g=c.getContext('2d');g.fillStyle='#b02c1c';g.beginPath();for(let i=0;i<=64;i++){const a=i/64*2*PI,x=cos(a),y=sin(a),e=.13,X_=Math.sign(x)*abs(x)**e,Y_=Math.sign(y)*abs(y)**e;g.lineTo(100+X_*(94+2.2*sin(i*2.7)),172+Y_*(166+2.4*sin(i*3.9)))}g.fill();g.fillStyle='#f6ead0';g.textAlign='center';g.textBaseline='middle';g.font='150px "YunhuBrush","Noto Serif TC",serif';g.fillText('雲',100,96);g.fillText('湖',100,250);g.strokeStyle='#f6ead0';g.lineWidth=5;g.strokeRect(17,17,166,310);g.globalCompositeOperation='destination-out';for(let i=0;i<150;i++){const x=(i*61.7)%200,y=(i*97.3)%344,r=.6+((i*13)%7)*.35;g.beginPath();g.arc(x,y,r,0,7);g.fill()}box.replaceChildren(c)}
const clean=()=>{for(const g of everyone())g.visible=false;for(const q of SHOTS)q.off?.();if(floorM)floorM.visible=false;const w=X.scene.getObjectByName('雲湖');if(w)w.visible=true};
const roll2=x=>{x=cl(x);return x*x*(3-2*x)};
/* 每一格：歌唱到哪裡，就演到哪裡 */
function frame(dt){const f=on,au=f.au;if(!f)return;
 if(!f.hold){f.t+=min(dt,.1);if(!au.paused&&au.readyState>2&&!f.mute){const d=au.currentTime-f.t;if(abs(d)>.14)f.t=au.currentTime;else f.t+=d*.08}}
 const t=f.t,$=f.$;if(!f.dev&&t>END-3.2&&!au.paused)au.volume=.72*cl((END-t)/3.2);
 for(const n of cast.list)n.G.visible=false;
 let i=-1;while(i+1<SHOTS.length&&t>=SHOTS[i+1].at)i++;
 const q=SHOTS[i],u=q?t-q.at:t,real=t<5.2||t>=T_REAL;f.mode=real?'real':'roll';
 if(i!==f.shot){for(const g of everyone()){g.visible=false;Object.assign(g.userData,{cover:0,hop:0,laugh:0,wave:0,speak:0,moving:false,sad:0,shy:0})}SHOTS[f.shot]?.off?.();const w=X.scene.getObjectByName('雲湖');w.visible=true;X.scene.background=f.sky0||(f.sky0=X.scene.background);if(floorM)floorM.visible=false;f.shot=i;if(q){window.LakeFilmSky=H.sky=q.sky??0;if(q.pic)backdrop(q.pic,lay.tall);q.on(lay.tall)}else{window.LakeFilmSky=H.sky=.55;table.on()}}
 /* 顏色散開以前，畫裡的人是不動的 */live=!q||real?1:sm(2.0,3.1,u);const now=performance.now()/1000;
 if(q){const c=lay.tall?(q.t||q.w||q.cam):(q.w||q.cam);X.camera.near=.08;aim(q.pic?at0(c):c,u,q.drift||[0,0,0]);q.go(u-2.0,dt*live,lay.tall)}else table.go(t,dt);
 if(t>=T_REAL)finale(t,dt);
 X.camera.aspect=real||i===SHOTS.length-1?lay.as:lay.tall?lay.A/lay.L:lay.L/lay.A;X.camera.updateProjectionMatrix();X.camera.updateMatrixWorld();
 for(const g of everyone())if(g.visible)F.animate(g,now,dt*live);
 roll(t,i,u);
 /* 字幕、紙色的過場、片名、印章 */
 const L=TALK.find(l=>t>=l[0]&&t<l[1]),le=$('.line');if(f.line!==L){f.line=L;le.style.opacity=L?1:0;if(L){le.children[0].textContent=L[2];le.children[1].textContent=L[3]}}
 $('.veil').style.transition='none';$('.veil').style.opacity=max(1-sm(.1,.9,t),sm(4.7,5.2,t)*(1-sm(5.2,5.9,t)),sm(END-1.5,END-.1,t)).toFixed(3);
 $('.title').style.opacity=t>85.6?1:0;const sl=$('.seal');if(t>84.5!==sl.classList.contains('on')){sl.classList.toggle('on',t>84.5);if(t>84.5&&!f.dev){G.tok?.(70);G.buzz?.(24)}}
 if(t>=END&&!f.tail){f.tail=1;au.pause();$('.last').classList.add('on');f.hold=true;$('nav').hidden=true}else if(t<END&&f.tail===0&&!f.dev)$('nav').hidden=false}
const at0=c=>{const [a,b]=STAGE,o=[...c];o[0]+=a;o[2]+=b;o[3]+=a;o[5]+=b;return o};
/* 紙捲到哪、捲軸在哪、顏色散開多少 */
function roll(t,i,u){const r=R3,L=lay;if(!r)return;let foc=L.HL*.46,rod=L.HL*.92;for(let j=0;j<SHOTS.length;j++){const a=SHOTS[j].at,c0=j?S_AT(j-1):L.HL*.46,d0=j?S_AT(j-1)+L.L/2+L.G*.36:L.HL*.92;foc+=(S_AT(j)-c0)*roll2((t-a)/2.0);rod+=(S_AT(j)+L.L/2+L.G*.36-d0)*roll2((t-a+.3)/1.75)}
 r.foc=foc;L.tall?r.roll.position.set(0,foc,0):r.roll.position.set(foc,0,0);const s0=-.42;r.paper.material.uniforms.s.value.set(s0,rod);
 const place=(m,s,w,h)=>{r.put(m,s,0);L.tall?m.scale.set(h,w,1):m.scale.set(w,h,1)};place(r.soft,(s0+rod)/2+.02,rod-s0+.16,L.HP+.16);const w=(L.tall?.105:.150)*(1.18-.30*cl(rod/S_AT(SHOTS.length-1)));place(r.rod,rod,w,L.HP+.25);place(r.rodS,rod-.03,w*2.1,L.HP+.1);r.rod.rotation.z=0;r.rod.material.uniforms.turn.value=rod*7;r.rod.material.uniforms.w.value=w;if(L.tall){r.rod.rotation.z=PI/2;r.rod.scale.set(w,L.HP+.25,1);r.rodS.rotation.z=PI/2;r.rodS.scale.set(w*2.1,L.HP+.1,1)}
 const last=SHOTS.length-1;for(const j of [0,1]){const k=[i,i-1].find(v=>v>=0&&v%2===j),m=r.page[j];m.visible=k!=null&&k<=last;if(!m.visible)continue;const U=m.material.uniforms,b=k===last,rt=b?r.full:r.rt[j];r.put(m,S_AT(k),0);U.a.value=rt.texture;U.d.value=rt.depthTexture||null;U.at.value=S_AT(k);U.seed.value=k*1.37+.4;U.port.value=b?1:0;U.who.value=b?1:0;
  const v=t-SHOTS[k].at;if(!b){U.k.value=sm(0,1,(v-1.95)/2.1)*(v>1.95?1:0);U.grow.value=0;U.style.value=1;U.inkA.value=1;const o=SHOTS[k].o||[.5,.42];U.o.value.set(...o)}else{const x=(L.tall?0:foc-S_AT(k)),y=(L.tall?foc-S_AT(k):0);U.slide.value.set(-x/(2*L.as),-y/2);U.k.value=sm(0,1,(t-T_GROW)/2.2)*(t>T_GROW?1:0);U.grow.value=roll2((t-T_GROW-.5)/2.5)*1.25;U.style.value=1-sm(75.9,T_REAL-.1,t);U.o.value.set(.5,.42);U.penN.value=25*sm(71.0,73.9,t)}}
 if(i===last&&t<T_REAL)pen(t);else r.brush.visible=false}
/* 小盞拿筆畫你：先頭、再身體、再腳 */
function pen(t){const r=R3,U=r.page[last_()%2].material.uniforms,g=A.me,C=X.camera,v=V(),box=[1,1,0,0];const h=g.userData.body?.userData?.h||1.3;for(const [a,b] of [[-.34,0],[.34,0],[-.34,h+.06],[.34,h+.06]]){v.set(a,b,0);v.applyQuaternion(C.quaternion).setY(b);v.add(g.position).project(C);const x=v.x*.5+.5,y=v.y*.5+.5;box[0]=min(box[0],x);box[1]=min(box[1],y);box[2]=max(box[2],x);box[3]=max(box[3],y)}
 for(let i=0;i<26;i++){const k=i/25,s=i%2?1:-1,w=.30+.20*sin(k*PI*.9);U.pen.value[i].set(mix(box[0],box[2],.5+s*w),mix(box[3],box[1],k),0)}
 const n=U.penN.value,i=min(24,floor(n)),a=U.pen.value[i],b=U.pen.value[i+1],f=n-i,x=mix(a.x,b.x,f),y=mix(a.y,b.y,f),k=sm(70.5,71.0,t)*(1-sm(73.9,74.5,t));r.brush.visible=k>.001;const lift=(1-k)*.5;r.brush.position.set((x*2-1)*lay.as+lift*.7,y*2-1+lift,1);r.brush.children[0].material.opacity=k}
const last_=()=>SHOTS.length-1;
/* 只畫一個人的形狀：最後一格要先只有小盞，再把你畫出來 */
function mask(R,rt,g){const sc=X.scene,vis=sc.children.map(o=>o.visible),bg=sc.background,L=sc.userData.lakeSun,c=R.getClearColor(new T.Color()),al=R.getClearAlpha();sc.children.forEach(o=>{o.visible=o===g||o.isLight});sc.background=null;if(L)L.hold=1;R.setClearColor(0,0);R.setRenderTarget(rt);R.clear();R.render(sc,X.camera);R.setRenderTarget(null);if(L)L.hold=0;R.setClearColor(c,al);sc.background=bg;sc.children.forEach((o,i)=>o.visible=vis[i])}
function draw(R,sc,C){const f=on,r=R3;if(!f||!r||f.mode==='real')return R.render(sc,C);const i=f.shot,b=i===last_(),rt=b?r.full:r.rt[max(0,i)%2];if(i>=0){R.setRenderTarget(rt);R.clear();R.render(sc,C);R.setRenderTarget(null);if(b&&f.t<T_REAL-1){mask(R,r.ma,A.kid);mask(R,r.mb,A.me)}for(const m of r.page)m.material.uniforms.z.value.set(C.near,C.far,0)}
 R.render(r.sc,r.cam)}
/* 開頭：茶亭的桌上，爺爺把畫攤開 */
const table={on(){},go(t,dt){aim([59,1.6,-63.2,59,.9,-65.9,46])}};
/* 結尾：真的渡口 */
function finale(t,dt){}
return {play,prepare,dev:{put,act,along,face,aim,F,X,T,WHO,hide:()=>{for(const g of everyone())g.visible=false},SHOTS,TALK,get A(){return A},get on(){return on},at(t){if(on){on.t=t}},get R3(){return R3},lay:()=>lay},END};
};
