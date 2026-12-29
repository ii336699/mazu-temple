/* 雲湖的影子（主委 12/27 00:59「這地圖全部改成小盞那種影子」）。
   整張地圖只有一種影子：同一個太陽照出來的，邊邊清楚、腳邊最深，人、樹、房子、石頭都一樣，方向也一樣。
   做法是同一個太陽畫三張影子圖：
     近：玩家附近不會動的東西。走了一段路、太陽移了、門開了才重畫，平常不用畫
     人：人、鴨子、手上的道具。每一格都畫（只有幾萬個面），影子才會跟腳步對得上
     遠：整張地圖不會動的東西。太陽移了才重畫
   地面先看「近」，出了範圍才看「遠」，再跟「人」比，誰深就用誰的，所以兩個影子疊在一起不會變兩倍黑。
   只有同時有三盞會投影的平行光（就是這裡）才走這一段，別張地圖照舊。 */
(()=>{'use strict';
const T=window.THREE,C=T&&T.ShaderChunk;if(!C||window.LakeSun)return;
const RANGE=249,BACK=165;
/* 讀一點影子圖：x＝太陽照得到多少（0～1），y＝擋住的東西比這裡高幾公尺。
   先看六個點，全亮或全暗就收工；剛好在邊邊才看滿十六點，邊才會滑順 */
const TAP=`
float lkZ( vec4 v ) { return dot( v, vec4( 5.93718141317368e-8, 1.519918441772461e-5, 3.8909912109375e-3, .99609375 ) ); }
vec2 lkTap( sampler2D m, vec2 size, vec3 c, float tall ) {
	vec2 t = 1. / size, q = c.xy * size - .5, f = fract( q ), b = ( floor( q ) + .5 ) * t;
	vec4 k = vec4( lkZ( texture2D( m, b - t ) ), lkZ( texture2D( m, b + t * vec2( 2., - 1. ) ) ), lkZ( texture2D( m, b + t * vec2( - 1., 2. ) ) ), lkZ( texture2D( m, b + 2. * t ) ) );
	vec2 j = vec2( lkZ( texture2D( m, b ) ), lkZ( texture2D( m, b + t ) ) );
	float lo = min( min( min( k.x, k.y ), min( k.z, k.w ) ), min( j.x, j.y ) );
	if ( lo >= c.z ) return vec2( 1., 0. );
	float s = 0.;
	if ( max( max( max( k.x, k.y ), max( k.z, k.w ) ), max( j.x, j.y ) ) >= c.z ) {
		vec4 z = vec4( c.z ), w = vec4( 1. - f.x, 1., 1., f.x );
		s = ( ( 1. - f.y ) * dot( w, step( z, vec4( k.x, lkZ( texture2D( m, b + t * vec2( 0., - 1. ) ) ), lkZ( texture2D( m, b + t * vec2( 1., - 1. ) ) ), k.y ) ) )
			+ dot( w, step( z, vec4( lkZ( texture2D( m, b + t * vec2( - 1., 0. ) ) ), j.x, lkZ( texture2D( m, b + t * vec2( 1., 0. ) ) ), lkZ( texture2D( m, b + t * vec2( 2., 0. ) ) ) ) ) )
			+ dot( w, step( z, vec4( lkZ( texture2D( m, b + t * vec2( - 1., 1. ) ) ), lkZ( texture2D( m, b + t * vec2( 0., 1. ) ) ), j.y, lkZ( texture2D( m, b + t * vec2( 2., 1. ) ) ) ) ) )
			+ f.y * dot( w, step( z, vec4( k.z, lkZ( texture2D( m, b + t * vec2( 0., 2. ) ) ), lkZ( texture2D( m, b + t * vec2( 1., 2. ) ) ), k.w ) ) ) ) / 9.;
	}
	return vec2( smoothstep( .18, .82, s ), ( c.z - lo ) * tall ); // 邊再收一點，才會俐落
}
float lkEdge( vec3 c, float a ) { vec2 e = min( c.xy, 1. - c.xy ); return c.z < 1. ? smoothstep( 0., a, min( e.x, e.y ) ) : 0.; }
`;
/* 影子裡剩幾成亮：腳邊最深，越高的東西落下來的越淡一點（跟原來小盞那個影子一樣）。k＝腳邊、高處、多高算高處 */
const INK='float lkInk( float h, vec3 k ) { return mix( k.x, k.y, smoothstep( 0., k.z, h ) ); }\n';
C.shadowmap_pars_fragment+=`
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS == 3
${TAP}${INK}
// 不動的東西：x＝太陽照得到多少，y＝影子裡剩幾成亮
vec2 lkStill( vec3 ink ) {
	vec3 n = vDirectionalShadowCoord[ 0 ].xyz, w = vDirectionalShadowCoord[ 2 ].xyz;
	n.z += directionalLightShadows[ 0 ].shadowBias; w.z += directionalLightShadows[ 2 ].shadowBias;
	vec2 s = vec2( 1., 0. );
	float e = lkEdge( n, .05 );
	if ( e > 0. ) s = lkTap( directionalShadowMap[ 0 ], directionalLightShadows[ 0 ].shadowMapSize, n, directionalLightShadows[ 0 ].shadowRadius );
	if ( e < 1. && lkEdge( w, .01 ) > 0. ) s = mix( lkTap( directionalShadowMap[ 2 ], directionalLightShadows[ 2 ].shadowMapSize, w, directionalLightShadows[ 2 ].shadowRadius ), s, e );
	return vec2( s.x, mix( lkInk( s.y, ink ), 1., s.x ) );
}
vec2 lkMen( vec3 ink ) {
	vec3 p = vDirectionalShadowCoord[ 1 ].xyz;
	p.z += directionalLightShadows[ 1 ].shadowBias;
	float g = lkEdge( p, .06 );
	if ( g <= 0. ) return vec2( 1. );
	vec2 a = lkTap( directionalShadowMap[ 1 ], directionalLightShadows[ 1 ].shadowMapSize, p, directionalLightShadows[ 1 ].shadowRadius );
	a.x = mix( 1., a.x, g );
	return vec2( a.x, mix( lkInk( a.y, ink ), 1., a.x ) );
}
#endif
`;
/* 打光：太陽那盞照影子圖減掉；環境光也一起壓，壓到「影子裡剩幾成亮」剛好是上面算的數字，
   所以白天、黃昏、晚上的影子一樣清楚。背對太陽的面本來就沒有太陽，不會再變暗 */
{const s=C.lights_fragment_begin,a=s.indexOf('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )'),b=s.indexOf('#if ( NUM_RECT_AREA_LIGHTS > 0 )'),old=s.slice(a,b),end='#if defined( RE_IndirectSpecular )',i=s.indexOf(end);
if(a<0||b<a||i<b){console.warn('LakeSun：影子的程式接不上，照舊');return}
C.lights_fragment_begin=s.slice(0,a)+`
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS == 3 && defined( RE_Direct )
	#define LAKE_SUN
	float lkSky = 1.;
	DirectionalLight directionalLight = directionalLights[ 0 ];
	getDirectionalDirectLightIrradiance( directionalLight, geometry, directLight );
	if ( receiveShadow ) {
		// 影子的太陽比真的太陽高一點（見下面 aim），背陽的山坡上也看得到清楚的影子
		float lkA = smoothstep( 0., .2, dot( geometry.normal, directionalLights[ 2 ].direction ) ), lkB = smoothstep( 0., .2, dot( geometry.normal, directionalLights[ 1 ].direction ) );
		vec2 lkS = lkA > 0. ? lkStill( directionalLights[ 1 ].color ) : vec2( 1. ), lkP = lkB > 0. ? lkMen( directionalLights[ 1 ].color ) : vec2( 1. );
		const vec3 W = vec3( .2126, .7152, .0722 );
		float lit = min( lkS.x, lkP.x ), sunL = saturate( dot( geometry.normal, directLight.direction ) ) * dot( directLight.color, W ), sky = 0.;
		#if NUM_HEMI_LIGHTS > 0
			sky += dot( mix( hemisphereLights[ 0 ].groundColor, hemisphereLights[ 0 ].skyColor, .5 * dot( geometry.normal, hemisphereLights[ 0 ].direction ) + .5 ), W );
		#endif
		#if NUM_DIR_LIGHTS > 3
			sky += saturate( dot( geometry.normal, directionalLights[ 3 ].direction ) ) * dot( directionalLights[ 3 ].color, W );
		#endif
		lkSky = clamp( ( min( mix( 1., lkS.y, lkA ), mix( 1., lkP.y, lkB ) ) * ( sky + sunL ) - lit * sunL ) / max( sky, .0001 ), 0., 1. );
		directLight.color *= lit;
	}
	RE_Direct( directLight, geometry, material, reflectedLight );
	#pragma unroll_loop_start
	for ( int i = 3; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalDirectLightIrradiance( directionalLight, geometry, directLight );
		directLight.color *= lkSky;
		RE_Direct( directLight, geometry, material, reflectedLight );
	}
	#pragma unroll_loop_end
#else
${old}
#endif
`+s.slice(b,i)+`#if defined( LAKE_SUN ) && defined( RE_IndirectDiffuse )
	irradiance *= lkSky;
#endif
`+s.slice(i)}

/* scene：這張地圖；root：不會動的東西全部在這個群組裡；sun：walker.js 放的那個太陽 */
// The renderer outlives a visit. Keep the dispatcher outside the scene
// factory so its closure retains only the renderer's original method.
function installLakeShadow(s){
 if(s.lake70)return;
 const go=s.lake70=s.render;
 s.render=function(l,sc,cam){
  const Q=sc&&sc.userData&&sc.userData.lakeSun;
  return Q?Q.hold||Q.draw(this,go,cam):go.call(this,l,sc,cam);
 };
}
window.LakeSun=(scene,root,sun)=>{
 const phone=!!window.matchMedia?.('(pointer: coarse)')?.matches,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),{abs,round,min,max,hypot}=Math;
 const light=(n,k)=>{const l=new T.DirectionalLight(0xffffff,k);l.name=n;scene.add(l,l.target);return l};
 const men=light('人的影子',1),far=light('遠處的影子',0);
 /* 這盞的顏色不會拿去照東西，拿來放：腳邊幾成亮、高處幾成亮、多高算高處 */const ink=men.color.setRGB(.26,.46,2.4);
 const setup=(l,W,H,w,h,nb,b)=>{const s=l.shadow;l.castShadow=true;s.autoUpdate=false;s.needsUpdate=false;s.mapSize.set(w,h);s.normalBias=nb;s.bias=-b/RANGE;Object.assign(s.camera,{left:-W,right:W,top:H,bottom:-H,near:1,far:RANGE+1});s.camera.updateProjectionMatrix()};
 /* l 是畫面在用的那張；b 是後台正在畫的下一張，畫好了才換上去 */
 const lamp=(l,back,...o)=>{setup(l,...o);let b=null;if(back){b=light('後台的影子',0);setup(b,...o);b.visible=false}const [W,H,w,h]=o;return {l,b,W,H,w,h,u:0,v:0,d:V(0,-1,0),n:0,ok:false,job:null}};
 const N=phone?lamp(sun,1,16,11,1536,1280,.026,.011):lamp(sun,1,24,14,2048,1536,.026,.01),M=phone?lamp(men,0,11,8,1536,1024,.016,.008):lamp(men,0,20,12,2048,1024,.02,.008),F=phone?lamp(far,1,94,70,1024,1024,.16,.05):lamp(far,1,94,70,2048,2048,.09,.03),HERE=V(16,8,4),CAP=phone?110000:240000;
 /* d＝影子用的太陽：方位跟真的太陽一樣，高度最低停在 29 度（跟白天一樣，一公尺高的影子大約 1.8 公尺長），黃昏才不會拖成一長條；
    e＝人的影子用的：站在背陽的山坡上再抬高一點，不然整個人的影子會不見 */
 const d=V(-.3,.5,-.8).normalize(),e=d.clone(),ax=V(),ay=V(),p=V(),q=V(),up=V(0,1,0),LOW=Math.tan(29/57.2958),all=new T.Layers();all.mask=-1;
 const crowd={visible:true,layers:all,children:[]},part={visible:true,layers:all,children:[]},eye={layers:new T.Layers()};let frame=0,still=[],tick=0,R=null,go=null,lift=0,was=0;
 /* 影子圖用的是上次畫的那個方向；真的在照的太陽，方向每一格都對 */
 const S={hold:0,ink,N,M,F,phone,sm:null,
  aim(v){const h=hypot(v.x,v.z);d.set(v.x,max(v.y,h*LOW),v.z).normalize();far.position.copy(d)},
  /* 一公尺高的人，影子落在哪裡 */get flat(){return [-e.x/e.y,-e.z/e.y]},
  dirty(){N.ok=false},on(r){R=r;const s=r.shadowMap;if(S.sm!==s){S.sm=s;N.ok=F.ok=false;N.job=F.job=null;installLakeShadow(s);}},
  draw(s,f,cam){if(!s.enabled||!R)return;frame++;go=f;/* 玩家自己那個「只有影子」的身體，畫面上看不到，three.js 就不會幫他算骨頭（影子會整個不見），這裡補算 */if(S.me&&S.me.visible){let k=null;S.me.traverse(o=>{if(o.isSkinnedMesh&&o.skeleton!==k){k=o.skeleton;k.update()}})}axes(d);eye.layers.mask=cam.layers.mask|32;/* 第 5 層：只有影子，畫面上看不到（玩家自己的影子） */
   /* 看哪裡：玩家前面幾公尺；低頭看地上，就是看到的那一塊 */const E=cam.matrixWorld.elements,fx=-E[8],fy=-E[9],fz=-E[10],h=max(.3,cam.position.y-(S.ground?S.ground(cam.position.x,cam.position.z):0)),run=fy<-.02?min(60,h/-fy):60,t=min(run,max(8,h*1.2)),k=run<8?1:hypot(fx,fz)||1;
   q.set(fx/k,run<8?fy:0,fz/k);p.copy(cam.position).addScaledVector(q,t);if(run>=8)p.y-=h;
   scan();const u=p.dot(ax),v=p.dot(ay),du=abs(u-N.u),dv=abs(v-N.v);
   /* 遠：太陽移了才畫，分好幾格慢慢畫，畫面不會頓一下 */if(!F.ok)F.job=null,cook(F,HERE,1,true);else if(F.job)cook(F);else if(F.d.dot(d)<.9999985)cook(F,HERE,1);
   /* 近：一口氣跑到範圍外面（瞬移、換鏡頭）才當場畫完 */if(!N.ok||du>N.W*.55||dv>N.H*.6)N.job=null,cook(N,p,16,true);else if(N.job)cook(N);else if(N.d.dot(d)<.99999988||du>N.W*.15||dv>N.H*.2||S.moved)cook(N,p,16);
   slope(cam);axes(e);place(M,M.l,p,1,e);crowd.children=scene.children.filter(o=>o!==root&&!o.isLight&&o.visible&&!o.userData.still);shoot(M,M.l,crowd,true,e);M.d.copy(e);
   S.uni.lkTall.value.set(N.l.shadow.radius,M.l.shadow.radius,F.l.shadow.radius);s.needsUpdate=false},moved:false};
 /* 把影子圖的框對準 c。只停在整格上，框跟著人走的時候影子的邊才不會抖 */
 const axes=n=>{ax.crossVectors(up,n).normalize();ay.crossVectors(n,ax)};
 /* 玩家腳下的地如果背著太陽往下斜，人的影子用的太陽就抬高：跟地面至少差 22 度。慢慢變，走上坡下坡看不出來 */
 function slope(cam){const g=S.ground,t=performance.now(),h=hypot(d.x,d.z),x=cam.position.x,z=cam.position.z,a=d.x/h,b=d.z/h,el=Math.atan2(d.y,h),rise=r=>(g(x+a*r,z+b*r)-g(x-a*r,z-b*r))/(2*r),k=g?Math.atan(min(rise(1.2),rise(4))):0,w=max(0,min(.96,k+.384)-el),dt=(t-was)/1000;was=t;lift+=(w-lift)*(dt>1.5||!M.n?1:min(1,dt*1.6));const c=Math.cos(el+lift)/h;e.set(d.x*c,Math.sin(el+lift),d.z*c)}
 function place(L,l,c,step,n=d){const a=2*L.W/L.w*step,b=2*L.H/L.h*step,g=l.target.position;l.at=[round(c.dot(ax)/a)*a,round(c.dot(ay)/b)*b];g.set(0,0,0).addScaledVector(ax,l.at[0]).addScaledVector(ay,l.at[1]).addScaledVector(n,c.dot(n));l.position.copy(g).addScaledVector(n,BACK);l.target.updateMatrixWorld();l.updateMatrixWorld()}
 function shoot(L,l,what,wipe,n=d){const s=S.sm,c=R.clear;l.shadow.radius=RANGE*n.y;l.shadow.needsUpdate=true;s.needsUpdate=true;if(!wipe)R.clear=()=>{};try{go.call(s,[l],what,eye)}finally{R.clear=c}L.n++}
 const tris=o=>{const g=o.geometry,n=g.index?g.index.count:g.attributes.position?g.attributes.position.count:0;return min(n,g.drawRange.count)/3*(o.isInstancedMesh?o.count:1)},shown=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true};
 /* 後台畫一張：第一次叫的時候定好框和要畫的東西，之後每一格畫一份，最後一份畫完就換上去 */
 function cook(L,c,step,now){if(!L.job){place(L,L.b,c,step);const s=L.b.shadow;s.updateMatrices(L.b);const f=s.getFrustum(),bits=[];let a=null,sum=0;for(const {o} of still){if(!shown(o)||o.frustumCulled&&!f.intersectsObject(o))continue;const t=tris(o);if(!t)continue;if(!a||!now&&sum+t>CAP){bits.push(a=[]);sum=0}a.push(o);sum+=t}
   L.job={bits:bits.length?bits:[[]],i:0,d:d.clone(),tall:RANGE*d.y}}
  const J=L.job;do{part.children=J.bits[J.i];shoot(L,L.b,part,!J.i,J.d);J.i++}while(now&&J.i<J.bits.length);
  if(J.i>=J.bits.length){const x=L.l.shadow,y=L.b.shadow,m=x.map;x.map=y.map;y.map=m;x.matrix.copy(y.matrix);x.radius=J.tall;[L.u,L.v]=L.b.at;L.d.copy(J.d);L.job=null;L.ok=true}}
 /* 門、鐘這些本來不動的東西動了、收起來、多出來，近的那張就要重畫 */
 function scan(){let more=false;if(tick--<=0){tick=120;const old=new Map(still.map(m=>[m.o,m.s]));still=[];const add=o=>{if(o.isMesh&&o.castShadow)still.push({o,s:old.get(o)})};root.traverse(add);for(const o of scene.children)if(o.userData.still)o.traverse(add);more=old.size>0&&still.some(m=>m.s===undefined)}
  S.moved=more;for(const m of still){const e=m.o.matrixWorld.elements,s=(shown(m.o)?1:0)+e[0]+e[1]*1.7+e[2]*2.3+e[4]*2.9+e[5]*3.1+e[6]*3.7+e[8]*4.1+e[9]*4.3+e[10]*4.7+e[12]*5.3+e[13]*5.9+e[14]*6.1;if(m.s===undefined)m.s=s;else if(abs(s-m.s)>.002){S.moved=true;if(!N.job)m.s=s}}}
 /* 草、山上的水墨是自己的顏色，不吃光，所以另外教它們看影子圖。這些數字大家共用同一份 */
 const U=S.uni={lkK:{value:ink},lkTall:{value:V(1,1,1)},lkD:{value:d},lkE:{value:e}};[N,M,F].forEach((L,i)=>{U['lkMap'+i]={get value(){const m=L.l.shadow.map;return m?m.texture:null}};U['lkMat'+i]={value:L.l.shadow.matrix};U['lkSize'+i]={value:L.l.shadow.mapSize}});
 const HEAD='uniform sampler2D lkMap0,lkMap1,lkMap2;uniform vec3 lkTall,lkK,lkD,lkE;uniform vec2 lkSize0,lkSize1,lkSize2;\n'+TAP+INK;
 /* 水墨：w＝世界座標，n＝世界法線，回傳影子裡剩幾成亮 */S.wash='uniform mat4 lkMat0,lkMat1,lkMat2;\n'+HEAD+`float lkWash( vec3 w, vec3 n ) {
	float a = smoothstep( 0., .2, dot( n, lkD ) ), b = smoothstep( 0., .2, dot( n, lkE ) ), s = 1.;
	if ( a > 0. ) {
		vec3 c = ( lkMat0 * vec4( w + n * .04, 1. ) ).xyz; float e = lkEdge( c, .05 ); vec2 t = vec2( 1., 0. );
		if ( e > 0. ) t = lkTap( lkMap0, lkSize0, c, lkTall.x );
		if ( e < 1. ) { vec3 f = ( lkMat2 * vec4( w + n * .12, 1. ) ).xyz; if ( lkEdge( f, .01 ) > 0. ) t = mix( lkTap( lkMap2, lkSize2, f, lkTall.z ), t, e ); }
		s = mix( 1., mix( lkInk( t.y, lkK ), 1., t.x ), a );
	}
	if ( b > 0. ) { vec3 c = ( lkMat1 * vec4( w + n * .03, 1. ) ).xyz; float e = lkEdge( c, .06 ); if ( e > 0. ) { vec2 t = lkTap( lkMap1, lkSize1, c, lkTall.y ); s = min( s, mix( 1., mix( lkInk( t.y, lkK ), 1., t.x ), b * e ) ); } }
	return s;
}
`;
 /* 草：一片草看它的根，根在影子裡整片一起暗 */
 S.plant=(sh,foot)=>{Object.assign(sh.uniforms,U);
  sh.vertexShader='uniform mat4 lkMat0,lkMat1,lkMat2;varying vec3 vLk0,vLk1,vLk2;\n'+sh.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
	{ vec4 lkP = modelMatrix * vec4( ${foot}, 1. ); vLk0 = ( lkMat0 * lkP ).xyz; vLk1 = ( lkMat1 * lkP ).xyz; vLk2 = ( lkMat2 * lkP ).xyz; }`);
  sh.fragmentShader='varying vec3 vLk0,vLk1,vLk2;\n'+HEAD+`float lkOne( sampler2D m, vec3 c, float t ) { float z = lkZ( texture2D( m, c.xy ) ); return z >= c.z ? 1. : lkInk( ( c.z - z ) * t, lkK ); }
`+sh.fragmentShader.replace('#include <alphamap_fragment>',`#include <alphamap_fragment>
	{ float lkS = lkEdge( vLk0, .02 ) > 0. ? lkOne( lkMap0, vLk0, lkTall.x ) : lkEdge( vLk2, .01 ) > 0. ? lkOne( lkMap2, vLk2, lkTall.z ) : 1.; if ( lkEdge( vLk1, .01 ) > 0. ) lkS = min( lkS, lkOne( lkMap1, vLk1, lkTall.y ) ); diffuseColor.rgb *= lkS; }`)};
 /* 地上哪裡有樹蔭（踩影子要知道）：一次看好一塊地，從 (x0,z0) 起 40×30 公尺、每 25 公分一點，之後問 (x,z) 有沒有被樹擋住 */
 S.mask=(x0,z0)=>{const W=160,H=120,n=W*H,a=.25;try{const P=new Float32Array(n*3),Q=new Float32Array(n*2);for(let j=0,k=0;j<H;j++)for(let i=0;i<W;i++,k++){const x=x0+(i+.5)*a,z=z0+(j+.5)*a;P.set([x,S.ground(x,z)+.03,z],k*3);Q.set([(i+.5)/W*2-1,(j+.5)/H*2-1],k*2)}
  const g=new T.BufferGeometry(),b=new Uint8Array(n*4),rt=new T.WebGLRenderTarget(W,H),old=R.getRenderTarget(),sc=new T.Scene();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('at',new T.BufferAttribute(Q,2));
  const m=new T.ShaderMaterial({uniforms:{...U,lkE:{value:V(0,-1,0)}},vertexShader:'attribute vec2 at;varying vec3 w;void main(){w=position;gl_Position=vec4(at,0.,1.);gl_PointSize=1.;}',fragmentShader:'varying vec3 w;'+S.wash+'void main(){gl_FragColor=vec4(vec3(lkWash(w,vec3(0.,1.,0.))),1.);}',depthTest:false,depthWrite:false}),o=new T.Points(g,m);o.frustumCulled=false;sc.add(o);
  R.setRenderTarget(rt);R.clear();R.render(sc,new T.Camera());R.readRenderTargetPixels(rt,0,0,W,H,b);R.setRenderTarget(old);rt.dispose();g.dispose();m.dispose();
  return (x,z)=>{const i=Math.floor((x-x0)/a),j=Math.floor((z-z0)/a);return i>=0&&j>=0&&i<W&&j<H&&b[(j*W+i)*4]<205}}catch(e){console.warn('樹蔭看不出來',e);return ()=>false}};
 scene.userData.lakeSun=S;return S};
})();
