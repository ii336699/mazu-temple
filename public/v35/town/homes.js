/* 自動產生：零件在 tools/homes/，改那邊再跑 build.py，不要直接改這個檔 */
window.MZ_HOMES=function(T,opt){'use strict';
const GL1=!!(opt&&opt.gl1);
/* 圓角方塊：three.js r128 的範例程式；新地圖自己有，舊地圖沒有才用這份 */
if(!T.RoundedBoxGeometry){const THREE=T;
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

		constructor( width = 1, height = 1, depth = 1, segments = 2, radius = 0.1, indexed35 = false ) {

			// ensure segments is odd so we have a plane connecting the rounded corners
			segments = segments * 2 + 1; // ensure radius isn't bigger than shortest side

			radius = Math.min( width / 2, height / 2, depth / 2, radius );
			super( 1, 1, 1, segments, segments, segments ); // if we just have one segment we're the same as a regular box

			if ( segments === 1 ) return;
			// Keep the original six face grids for merged map geometry. Leave the
   // default for other users of the shared Three.js constructor unchanged.
   if ( !indexed35 ) {
   const geometry2 = this.toNonIndexed();
			this.index = null;
			this.attributes.position = geometry2.attributes.position;
			this.attributes.normal = geometry2.attributes.normal;
			this.attributes.uv = geometry2.attributes.uv;
   }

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

}

/* ===== 建模工具：直接把形狀寫進一塊大陣列，一戶合成一個模型 ===== */
const PI=Math.PI, A='A', Bc='B', C='C', Dc='D';
const cream=0xffebbf, milk=0xfff5db, wood=0x904729, dark=0x4a2f2c, iron=0x3b4045, silver=0xc3ccd0, gold=0xf3ad3c, red=0xc8372b, gl=0x7fb0bd, stoneC=0xb8ad9b, brickC=0xb5533a, jade=0x3f8f78, leafG=0x559741, bamboo=0xc9ae62;
const FH=2.7, GH=2.85, SIZES=[[4,4],[4,4],[4,4]]; /* 小、中、大外面占地一樣（12/28 主委「改成一樣大」）：每一戶的院子才會一樣，差別在屋裡和樓層 */
const lin=(()=>{const m=new Map();return h=>{let c=m.get(h);if(!c){c=new T.Color(h).convertSRGBToLinear();m.set(h,c);}return c;};})();
let W=0,Q=0,I=0,P=new Float32Array(3e5),N=new Float32Array(3e5),K=new Float32Array(3e5),U=new Float32Array(3e5),X=new Uint32Array(3e5);
let ctx={A:0xffffff,B:0xffffff,C:0xffffff,D:wood,wl:0}, cur=new T.Matrix4(), swap=false;
const need=(v,i)=>{const g=(a,n)=>{if(n<=a.length)return a;const b=new a.constructor(Math.max(n,a.length*2));b.set(a);return b;};P=g(P,(W+v)*3);N=g(N,(W+v)*3);K=g(K,(W+v)*3);U=g(U,(W+v)*3);X=g(X,I+i);};
const prim=new Map(),pr=(k,f)=>{let g=prim.get(k);if(!g){const o=f();g={p:o.attributes.position.array,n:o.attributes.normal.array,i:o.index.array};prim.set(k,g);}return g;};
const eu=new T.Euler(0,0,0,'ZYX'),mt4=new T.Matrix4(),mv=new T.Matrix4();
/* 玻璃：40＝窗玻璃（看得到一點屋內），41＝其他玻璃（只反光） */
/* 43＝燈：晚上自己發亮。燈罩的顏色直接認得；其他顏色的燈用 glow() 包起來 */
let GLOW=0;const glow=f=>{GLOW=43;f();GLOW=0;};
const GLASS=new Map([[0xffe9a0,43],[0xffe27a,43],[0x7fb0bd,40],[0x8fc4d1,40],[0xaed6de,41],[0xa8d6de,41],[0x9fcdd6,41],[0x9fd3dc,41],[0xdbe9ec,41]]);
/* pat：0 素面；其他＝圖樣編號；-1＝跟著這層樓的牆面走 */
function emit(g,sx,sy,sz,x,y,z,a,b,d,c,pat,shade){
  const nv=g.p.length/3;need(nv,g.i.length);
  eu.set(a,b,d,'ZYX');mt4.makeRotationFromEuler(eu);mt4.setPosition(x,y,z);mv.multiplyMatrices(cur,mt4);const e=mv.elements,l=Math.hypot(e[0],e[1],e[2])||1;
  const k=lin(typeof c==='string'?ctx[c]:c),pt=pat<0?ctx.wl:pat||GLOW||GLASS.get(c)||0;
  for(let i=0;i<nv;i++){const j=i*3,o=(W+i)*3,px=g.p[j]*sx,py=g.p[j+1]*sy,pz=g.p[j+2]*sz;let nx=g.n[j]/sx,ny=g.n[j+1]/sy,nz=g.n[j+2]/sz;const q=Math.hypot(nx,ny,nz)*l||1;nx/=q;ny/=q;nz/=q;
    const wx=P[o]=e[0]*px+e[4]*py+e[8]*pz+e[12],wy=P[o+1]=e[1]*px+e[5]*py+e[9]*pz+e[13],wz=P[o+2]=e[2]*px+e[6]*py+e[10]*pz+e[14];
    const mx=N[o]=e[0]*nx+e[4]*ny+e[8]*nz,my_=N[o+1]=e[1]*nx+e[5]*ny+e[9]*nz,mz=N[o+2]=e[2]*nx+e[6]*ny+e[10]*nz;
    const s=shade?shade(py,sy):1;K[o]=k.r*s;K[o+1]=k.g*s;K[o+2]=k.b*s;
    const ax=Math.abs(mx),ay=Math.abs(my_),az=Math.abs(mz);let u=ax>az&&ax>ay*.9?2:0,v=ay*.9>ax&&ay>az?2:1;if(swap&&ay>.3){u=v;v=0;}U[o]=u*3+v;U[o+2]=pt;}
  for(let i=0;i<g.i.length;i++)X[I+i]=W+g.i[i];W+=nv;I+=g.i.length;
}
const BOX=()=>pr('b',()=>new T.BoxGeometry(1,1,1));
/* 圓角方塊：大件才用 */
const B=(c,x,y,z,w,h,l,f=0,a=0,b=0,d=0,pat=0)=>f?emit(pr(`r${w.toFixed(2)},${h.toFixed(2)},${l.toFixed(2)},${f}`,()=>new T.RoundedBoxGeometry(w,h,l,1,f,true)),1,1,1,x,y,z,a,b,d,c,pat):emit(BOX(),w,h,l,x,y,z,a,b,d,c,pat);
const S=(c,x,y,z,w,h,l,a=0,q=8)=>emit(pr('s'+q,()=>new T.SphereGeometry(1,q,q<8?4:6)),w,h,l,x,y,z,0,0,a,c,0);
const blob=(c,x,y,z,w,h,l,t=1)=>emit(pr('s7',()=>new T.SphereGeometry(1,7,4)),w,h,l,x,y,z,0,x*3,0,c,0,(Y,s)=>t*(.74+.38*Y/s));
/* 圓柱：t 上半徑、u 下半徑 */
const D=(c,x,y,z,t,u,h,a=0,b=0,n=10,pat=0)=>{const r=Math.max(t,u),e=(t/r).toFixed(2),f=(u/r).toFixed(2);emit(pr(`c${e},${f},${n}`,()=>new T.CylinderGeometry(+e,+f,1,n)),r,h,r,x,y,z,a,0,b,c,pat);};
const hemi=(c,x,y,z,r,h,pat=0)=>emit(pr('h',()=>new T.SphereGeometry(1,16,6,0,PI*2,0,PI/2)),r,h,r,x,y,z,0,0,0,c,pat);
const ring=(c,x,y,z,r,t,a=0,b=0,arc=PI*2)=>emit(pr(`t${(t/r).toFixed(2)},${arc.toFixed(2)}`,()=>new T.TorusGeometry(1,t/r,4,t/r>.2?14:11,arc)),r,r,r,x,y,z,a,b,0,c,0);
const _a=new T.Vector3(),_b=new T.Vector3(),_up=new T.Vector3(0,1,0),_qq=new T.Quaternion();
function bar(c,x,y,z,X1,Y1,Z1,t,u=t,n=5){_a.set(X1-x,Y1-y,Z1-z);const L=_a.length();_qq.setFromUnitVectors(_up,_a.divideScalar(L));const e=new T.Euler().setFromQuaternion(_qq,'ZYX');const r=Math.max(t,u);emit(pr(`c${(u/r).toFixed(2)},${(t/r).toFixed(2)},${n}`,()=>new T.CylinderGeometry(+(u/r).toFixed(2),+(t/r).toFixed(2),1,n)),r,L,r,(x+X1)/2,(y+Y1)/2,(z+Z1)/2,e.x,e.y,e.z,c,0);}
/* 任意三角面 */
function tri(c,pts,pat=0){const p=new Float32Array(pts.flat()),n=new Float32Array(p.length);for(let i=0;i<p.length;i+=9){_a.set(p[i+3]-p[i],p[i+4]-p[i+1],p[i+5]-p[i+2]);_b.set(p[i+6]-p[i],p[i+7]-p[i+1],p[i+8]-p[i+2]);_a.cross(_b).normalize();for(let j=0;j<9;j+=3){n[i+j]=_a.x;n[i+j+1]=_a.y;n[i+j+2]=_a.z;}}emit({p,n,i:[...Array(p.length/3).keys()]},1,1,1,0,0,0,0,0,0,c,pat);}
const quad=(c,a,b,e,f,pat)=>tri(c,[a,b,e,a,e,f],pat);
/* 平面圖形拉出厚度；pts＝[x,y] 逆時針，凸的 */
function ext(c,pts,z0,z1,pat=0,ax='z'){const f=(p,z)=>ax==='z'?[p[0],p[1],z]:[z,p[1],-p[0]],t=[];for(let i=1;i<pts.length-1;i++){t.push(f(pts[0],z1),f(pts[i],z1),f(pts[i+1],z1),f(pts[0],z0),f(pts[i+1],z0),f(pts[i],z0));}pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length];t.push(f(p,z0),f(q,z0),f(q,z1),f(p,z0),f(q,z1),f(p,z1));});tri(c,t,pat);}
const arcP=(r,a0,a1,n,cx=0,cy=0,sy=1)=>Array.from({length:n+1},(_,i)=>{const a=a0+(a1-a0)*i/n;return[cx+r*Math.cos(a),cy+r*sy*Math.sin(a)];});
function at(x,y,z,r,fn,s=1,sy=s,sz=s){const o=cur;cur=o.clone().multiply(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromAxisAngle(_up,r),new T.Vector3(s,sy,sz)));fn();cur=o;}
const each=(n,f)=>{for(let i=0;i<n;i++)f(i,i-(n-1)/2);};
let sd=7;const rnd=()=>((sd=sd*16807%2147483647)/2147483647);
/* ---- 植物：葉子是一片一片的，不是球 ----
   葉片朝 +z、葉尖朝下，沿中脈微微折起，所以每片都有明暗 */
const flat=(f)=>{const p=new Float32Array(f.flat()),n=new Float32Array(p.length);for(let i=0;i<p.length;i+=9){const a=new T.Vector3(p[i+3]-p[i],p[i+4]-p[i+1],p[i+5]-p[i+2]),b=new T.Vector3(p[i+6]-p[i],p[i+7]-p[i+1],p[i+8]-p[i+2]).cross(a).normalize().multiplyScalar(-1);if(b.z<0)b.negate();for(let q=0;q<9;q+=3){n[i+q]=b.x;n[i+q+1]=b.y;n[i+q+2]=b.z;}}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(n,3));g.setIndex([...Array(p.length/3).keys()]);return g;};
const LEAFG={
 ivy:()=>flat([[0,0,0],[-.52,-.2,-.1],[-.27,-.5,-.02],[0,0,0],[-.27,-.5,-.02],[0,-1,-.06],[0,0,0],[0,-1,-.06],[.27,-.5,-.02],[0,0,0],[.27,-.5,-.02],[.52,-.2,-.1]].map(q=>[q[0],q[1],q[2]+(q[0]===0?.07:0)])),
 leaf:()=>flat([[0,0,.0],[-.34,-.46,-.08],[0,-1,-.02],[0,0,.0],[0,-1,-.02],[.34,-.46,-.08]]),
 bract:()=>flat([[0,0,0],[-.44,-.34,.1],[-.36,-.78,.13],[0,0,0],[-.36,-.78,.13],[0,-1.02,.05],[0,0,0],[0,-1.02,.05],[.36,-.78,.13],[0,0,0],[.36,-.78,.13],[.44,-.34,.1]]),
 petal:()=>flat([[0,0,0],[-.42,-.55,.12],[0,-1,.02],[0,0,0],[0,-1,.02],[.42,-.55,.12]])};
const leaf1=(k,c,x,y,z,s,a=0,b=0,d=0,sh=1)=>emit(pr('L'+k,LEAFG[k]),s,s,s,x,y,z,a,b,d,c,0,sh===1?null:()=>sh);
const GREEN=[0x4f8f45,0x6ba84a,0x3f7d48,0x86b24d,0x5c9a48];
/* 一叢葉子：裡面一顆小暗球擋住縫，外面包一圈葉片 */
function puff(c,x,y,z,w,h,l,t=1){ emit(pr('s5',()=>new T.SphereGeometry(1,5,3)),w*.66,h*.68,l*.66,x,y,z,0,x*3,0,c,0,()=>.55*t);const n=Math.round(Math.min(26,Math.max(12,34*Math.sqrt(w*l)+30*h*.6))),s=Math.min(.24,.5*Math.cbrt(w*h*l)+.035);
  for(let i=0;i<n;i++){const v=1-(i+.5)/n*1.72,q=Math.sqrt(1-v*v),a=i*2.39996+x*5+z*3,nx=Math.cos(a)*q,nz=Math.sin(a)*q;leaf1('leaf',c,x+nx*w*.72,y+v*h*.78+s*.35,z+nz*l*.72,s*(.85+.35*rnd()),-Math.asin(v)*.75-.42,Math.atan2(nx,nz),(rnd()-.5)*.9,t*(.76+.22*v+.2*rnd()));} }
/* 一朵小花：五片花瓣朝外開 */
function bloom5(c,x,y,z,s,b=0,a=-.3,core=0xffe46f,n=5){at(x,y,z,b,()=>{for(let i=0;i<n;i++){const d=i*PI*2/n;leaf1('petal',c,Math.sin(d)*s*.1,-Math.cos(d)*s*.1,0,s,a,0,d,.9+.12*(i%2));}if(core)leaf1('leaf',core,0,s*.24,s*.16,s*.5);});}
/* 一條藤：pts 是莖走過的點，葉子左右輪流長。o.lay＝平躺在棚架上 */
function vine(pts,o={}){ const {g=.1,s=.15,r=.013,cols=GREEN,kind='ivy',stem=0x6b4a2c,lay=0,sp=.055,fl=null}=o;let acc=0,n=0;
  for(let i=1;i<pts.length;i++){const p=pts[i-1],q=pts[i],L=Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]);if(L<.001)continue;bar(stem,...p,...q,r*(1-.45*i/pts.length),r*(1-.45*(i-1)/pts.length),4);
    while(acc<L){const t=acc/L,e=n%2?1:-1,x=p[0]+(q[0]-p[0])*t,y=p[1]+(q[1]-p[1])*t,z=p[2]+(q[2]-p[2])*t,dx=(q[0]-p[0])/L,dy=(q[1]-p[1])/L,k=s*(.72+.5*rnd())*(1-.3*i/pts.length);
      if(lay)leaf1(kind,cols[rnd()*cols.length|0],x+e*sp*.6,y+.03+.03*rnd(),z+(rnd()-.5)*sp*2,k,-PI/2+.25+.35*rnd(),rnd()*6.28,0,.9+.25*rnd());
      else leaf1(kind,cols[rnd()*cols.length|0],x-dy*e*sp,y+dx*e*sp+k*.3,z+.02+.03*rnd(),k,-.18-.42*rnd(),(rnd()-.5)*.9,e*(.35+.55*rnd()),.84+.3*rnd());
      if(fl&&n%fl[1]===fl[1]-1)bloom5(fl[0],x-dy*e*sp*1.4,y+dx*e*sp*1.4,z+.08+.04*rnd(),fl[2]||.07,(rnd()-.5)*.8);n++;acc+=g*(.8+.4*rnd());}
    acc-=L;} }
/* 往上爬、左右搖擺的莖 */
const climb=(x,y0,y1,z,amp,ph,drift=0)=>{const n=Math.max(3,Math.round((y1-y0)/.2)),o=[];for(let i=0;i<=n;i++){const t=i/n;o.push([x+drift*t*t+amp*Math.sin(t*5.2+ph)*(.35+.65*t),y0+(y1-y0)*t,z+.012*Math.sin(i*2+ph)]);}return o;};
/* 往下垂的枝條 */
const droop=(x,y,z,L,out=.1,sway=0)=>Array.from({length:5},(_,i)=>{const t=i/4;return[x+sway*t*t,y+.05*Math.sin(t*3.1)-L*t*t*.9-L*.1*t,z+out*Math.sin(t*1.9)];});
/* 九重葛的花串：三片紙一樣的苞片一組 */
const bract=(c,x,y,z,s,yaw=(rnd()-.5)*1.5,til=-.45)=>{const r0=rnd()*2;at(x,y,z,yaw,()=>{for(let i=0;i<3;i++)leaf1('bract',c,0,0,0,s,til,0,r0+i*2.094,.86+.12*i);leaf1('leaf',0xfff4cf,0,s*.16,s*.34,s*.3);});};
/* ---- 貓：頭、耳朵、眼睛、嘴、鬍鬚都分開做 ---- */
const ball=(c,x,y,z,a,b,e,r=0)=>emit(pr('s14',()=>new T.SphereGeometry(1,14,9)),a,b,e,x,y,z,0,0,r,c,0);
function catHead(x,y,z,yaw,c,mark,s=1){at(x,y,z,yaw,()=>{ball(c,0,0,0,.135,.112,.112);for(const k of[-1,1])ball(c,k*.062,-.034,.04,.07,.06,.07);
  for(const k of[-1,1]){const p=[[k*.125,.045],[k*.035,.1],[k*.112,.215]],f=(q,z0)=>[q[0],q[1],z0];tri(c,[f(p[0],.035),f(p[1],.035),f(p[2],.0),f(p[1],-.05),f(p[0],-.05),f(p[2],0),f(p[0],-.05),f(p[0],.035),f(p[2],0),f(p[1],.035),f(p[1],-.05),f(p[2],0)]);tri(0xf2a9a0,[[k*.108,.07,.041],[k*.057,.1,.041],[k*.104,.172,.02]]);}
  for(const k of[-1,1])ball(milk,k*.026,-.045,.1,.036,.029,.03);ball(0xe88f8a,0,-.018,.128,.013,.009,.009);
  for(const k of[-1,1]){ball(0xf4d35a,k*.053,.018,.099,.028,.03,.014);ball(0x1d1a1c,k*.053,.018,.111,.012,.025,.006);ball(0xffffff,k*.053+.008,.031,.115,.006,.006,.004);for(const q of[-1,0,1])bar(0xfff8ea,k*.05,-.04+q*.008,.115,k*.17,-.035+q*.03,.09,.0026,.0018,3);}
  if(mark)for(const k of[-1,0,1])B(mark,k*.03,.085-.006*Math.abs(k),.066,.012,.055,.02,0,-.75);},s);}
/* 紫藤花穗：上寬下尖 */
const raceme=(x,y,z,L,c=0xb48ad6)=>{bar(0x6f9a4a,x,y,z,x,y-L,z,.008,.004,4);for(let i=0;i<24;i++){const t=i/23,a=i*2.4,q=.1*(1-t*.85);leaf1('petal',i%4===3?0xe2cdf2:c,x+q*Math.cos(a),y-L*t,z+q*Math.sin(a),.135*(1-.5*t),-.7,Math.atan2(Math.cos(a),Math.sin(a)),0,.88+.24*(1-t));}};
/* 一整面短葉子，給綠籬用 */
function leafy(W1,H1,T1,n,cols,s=.16){B(0x3a7441,0,H1/2-.03,0,W1,H1-.08,T1*.72);for(let i=0;i<n;i++){const u=((i*.61803)%1-.5)*W1,v=((i*.38197*1.7+.13)%1),f=i%5;if(f===4)leaf1('leaf',cols[i%cols.length],u,H1-.04,(rnd()-.5)*T1*.7,s*(.8+.4*rnd()),-PI/2+.45,rnd()*6.28,0,1.05+.15*rnd());else{const k=f<2?1:-1;at(u,.12+v*(H1-.1),k*T1*.36,k>0?0:PI,()=>leaf1('leaf',cols[i%cols.length],0,.05,0,s*(.8+.4*rnd()),-.35-.3*rnd(),(rnd()-.5)*.8,(rnd()-.5)*1.1,.74+.3*v+.12*rnd()));}}}
/* 自然的灌木籬：幾團高低胖瘦不一的葉叢，葉子順著葉叢表面亂長，偶爾冒出一枝；bloom 是每一段平均開幾朵花 */
function hedge(cols,H1,bloom=0,fc=0){const E1=[];for(let k=0;k<3;k++)E1.push([(k-1)*.36+(rnd()-.5)*.14,.27+.07*rnd(),H1*(.40+.16*rnd()),.17+.06*rnd(),(rnd()-.5)*.08]);
  for(const [x,rx,ry,rz,z] of E1)blob(0x376f3e,x,-ry*.12,z,rx*.93,ry*1.02,rz*.92);
  const on=(e,a,v)=>{const [x,rx,ry,rz,z]=e,c=Math.sqrt(1-v*v);return[x+rx*c*Math.sin(a),ry*.9+ry*v,z+rz*c*Math.cos(a),Math.atan2(Math.sin(a)/rx,Math.cos(a)/rz),v];};
  for(let i=0;i<96;i++){const e=E1[rnd()*3|0],q=on(e,rnd()*6.28,-.75+1.72*rnd()),c=cols[rnd()*cols.length|0];if(q[1]<.03)continue;at(q[0],q[1],q[2],q[3],()=>leaf1('leaf',c,(rnd()-.5)*.04,0,.01,.12+.1*rnd(),-.25-1.05*Math.max(0,q[4])-.35*rnd(),(rnd()-.5)*1.1,(rnd()-.5)*2.4,.72+.34*Math.min(1,q[1]/H1)+.14*rnd()));}
  if(rnd()<.45){const e=E1[rnd()*3|0],x=e[0]+(rnd()-.5)*.2,y=e[2]*1.75;for(let i=0;i<4;i++)leaf1('leaf',cols[i%cols.length],x,y+i*.045,e[4],.13,-.5,i*2.2,.3*(i%2?1:-1),1.08);}
  for(let n=Math.floor(bloom+rnd());n-->0;){const q=on(E1[rnd()*3|0],(rnd()<.6?0:PI)+(rnd()-.5)*1.5,.05+.7*rnd());at(q[0],q[1],q[2],q[3],()=>{bloom5(fc,0,0,.05,.1+.035*rnd(),0,-.35-.5*q[4],0);B(0xffd45a,0,.01,.1,.018,.018,.09);});}}
function flowers(x,y,z,w,c,box=Bc){if(box!=null)B(box,x,y,z,w,.24,.38);const n=Math.round(w/.2);each(n,(i,u)=>{const X=x+u*w/n;for(let j=0;j<5;j++)leaf1('leaf',GREEN[(i+j)%5],X+(rnd()-.5)*.14,y+.2+.12*rnd(),z+(j-2)*.075,.17+.05*rnd(),-.5-.9*rnd()+(j<2?1.6:0),(rnd()-.5)*2.2,(rnd()-.5)*1.2,.82+.3*rnd());bloom5(c||[0xff9670,0xffe46f,0xff8a9a][i%3],X+(rnd()-.5)*.06,y+.31+.06*rnd(),z+.12+.05*rnd(),.095,(rnd()-.5)*.9,-.45,c===0xffe46f||(!c&&i%3===1)?0xf08a3a:0xffe46f);if(i%2)bloom5(c||[0xffe46f,0xff8a9a][i>>1&1],X,y+.36,z-.06,.085,(rnd()-.5)*2,-.9);});}
function begin(){W=I=0;TXT=[];cur.identity();sd=7;swap=false;}
/* 壓小：方向 4 位元組、顏色 4 位元組（開根號存，暗色才不會一階一階），一戶的記憶體不到原本一半 */
function finishN(){const g=new T.BufferGeometry(),n=new Int8Array(W*4),c=new Uint8Array(W*4),q=v=>Math.max(0,Math.min(255,Math.round(Math.sqrt(Math.max(0,v))*204)));for(let i=0;i<W;i++){const a=i*3,b=i*4;n[b]=Math.round(N[a]*127);n[b+1]=Math.round(N[a+1]*127);n[b+2]=Math.round(N[a+2]*127);n[b+3]=U[a];c[b]=q(K[a]);c[b+1]=q(K[a+1]);c[b+2]=q(K[a+2]);c[b+3]=Math.max(0,U[a+2]);}
  const ni=new T.InterleavedBuffer(n,4),ci=new T.InterleavedBuffer(c,4);g.setAttribute('position',new T.BufferAttribute(P.slice(0,W*3),3));g.setAttribute('normal',new T.InterleavedBufferAttribute(ni,3,0,true));g.setAttribute('aF',new T.InterleavedBufferAttribute(ni,1,3,true));g.setAttribute('aC',new T.InterleavedBufferAttribute(ci,3,0,true));g.setAttribute('aL',new T.InterleavedBufferAttribute(ci,1,3,true));
  g.setIndex(new T.BufferAttribute(W<65536?Uint16Array.from(X.subarray(0,I)):X.slice(0,I),1));return g;}
function finish(){const g=new T.BufferGeometry();for(const [k,a] of [['position',P],['normal',N],['aC',K],['aT',U]])g.setAttribute(k,new T.BufferAttribute(a.slice(0,W*3),3));g.setIndex(new T.BufferAttribute(W<65536?Uint16Array.from(X.subarray(0,I)):X.slice(0,I),1));return g;}

/* ===== 匾額和招牌上的字（12/28 主委「招牌跟匾額系統先做」） =====
   玩家打什麼字就畫什麼字。全鎮共用一張「字表」圖，同一個字只畫一次；每一戶的字合成一個小模型，跟著那一戶的房子走 */
const TXTN=[3,4]; /* 匾額三個字、招牌四個字 */
const TXT0=['平安居','歡迎光臨']; /* 還沒打字的時候 */
const TXTC=[0xfff5db,0xffd45a,0xffffff,0x2b2422,0xc8372b,0x306257,0x2f5f8f,0xff9db0]; /* 字的顏色 */
const SIGNC=[0xb12a22,0x306257,0x2f5f8f,0x5a2a1c,0x3b3f46,0xe0862e,0xf2c65e,0xfff5db,0xe58aa0,0x7a5a9a]; /* 招牌中間的顏色 */
const FRAMEC=[0xf3ad3c,0xfff5db,0x5a2a1c,0xc8372b,0x306257,0x2f5f8f,0x3b3f46,0xc3ccd0,0xe58aa0]; /* 招牌邊框的顏色 */
/* 可以用的字：中文、注音、日文、英文、數字、幾個記號。編碼用四位，罕見字也可以 */
const TXTOK=/[\u3400-\u9fff\uf900-\ufaff\u{20000}-\u{323af}\u3100-\u312f\u3041-\u30ffA-Za-z0-9々・&!?！？♥♡★☆♪]/u;
const cleanT=(s,n)=>[...String(s||'').normalize('NFC')].filter(c=>TXTOK.test(c)).slice(0,n).join('');
/* 大家都看得到，所以不雅的字不能用。src/worker.js 也有同一份，改的時候兩邊一起改 */
const TXTBAD=/幹你|幹您|幹妳|幹林|幹爆|操你|操妳|操他|肏|屌|雞掰|機掰|雞巴|機巴|雞歪|機歪|靠北|靠杯|靠腰|他媽|她媽|你媽|妳媽|王八|混蛋|白[痴癡]|智障|腦殘|低能|賤人|賤貨|婊|妓|淫|做愛|性交|強[姦暴奸]|口交|陰莖|陰道|龜頭|射精|屁眼|支那|fuck|shit|sex|porn|cunt|dick/i;
const badT=s=>TXTBAD.test(s);

const GLYPH=(()=>{ let cv=null,x=null,tex=null,n=10,px=1024,due=0;const ix=new Map(),live=new Set(),mats=[];
  const FONT='"LXGW WenKai TC","BiauKai","DFKai-SB","Kaiti TC","Noto Serif TC","Songti TC",serif';
  function sheet(){ cv=document.createElement('canvas');cv.width=cv.height=px;x=cv.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,px,px);if(tex)tex.dispose();tex=new T.CanvasTexture(cv);tex.anisotropy=4;for(const m of mats){m.alphaMap=tex;m.needsUpdate=true;} }
  function put(ch,i){ const s=px/n,u=(i%n+.5)*s,v=((i/n|0)+.5)*s;x.fillStyle='#000';x.fillRect(u-s/2,v-s/2,s,s);x.save();x.beginPath();x.rect(u-s/2+1,v-s/2+1,s-2,s-2);x.clip();x.fillStyle=x.strokeStyle='#fff';x.lineWidth=s*.022;x.lineJoin='round';x.font=`700 ${Math.round(s*.86)}px ${FONT}`;x.textAlign='center';x.textBaseline='alphabetic';
    /* 量出這個字真正的範圍再放到正中間：每支手機的字型高低都不一樣 */
    const m=x.measureText(ch),a=m.actualBoundingBoxAscent,b=m.actualBoundingBoxDescent,l=m.actualBoundingBoxLeft,r=m.actualBoundingBoxRight,ok=a+b>0&&l+r>0,cjk=ch.codePointAt(0)>0x2e80,X=ok?u+(l-r)/2:u,Y=ok&&!cjk?v+(a-b)/2:v+s*.86*.38;x.fillText(ch,X,Y);x.strokeText(ch,X,Y);x.restore(); }
  function uv(g){ const L=g.userData.ch,a=g.attributes.uv.array;L.forEach((c,k)=>{const i=ix.get(c),u=(i%n)/n,v=1-(i/n|0)/n,e=1.5/px,q=[u+e,v-1/n+e,u+1/n-e,v-1/n+e,u+1/n-e,v-e,u+e,v-e];a.set(q,k*8);});g.attributes.uv.needsUpdate=true; }
  /* 字型是網路字型，要用到的字先下載好再畫；太慢就先用手機內建的，下載到了再重畫 */
  function draw(L){ const go=()=>{for(const c of L)put(c,ix.get(c));tex.needsUpdate=true;api.on();};let done=0;const f=document.fonts&&document.fonts.load?document.fonts.load('700 96px "LXGW WenKai TC"',L.join('')).catch(()=>{}):Promise.resolve();f.then(()=>{done=1;go();});setTimeout(()=>{if(!done)go();},1500); }
  const wait=new Set();
  function want(chars){ let big=false;for(const c of chars)if(!ix.has(c)){ix.set(c,ix.size);wait.add(c);}if(!wait.size&&cv)return;
    while(ix.size>n*n){big=true;if(px<2048){px=2048;n=20;}else n*=2;}if(!cv||big){sheet();for(const c of ix.keys())wait.add(c);for(const g of live)uv(g);}
    if(!due)due=setTimeout(()=>{due=0;const L=[...wait];wait.clear();if(L.length)draw(L);},30); }
  const api={on(){},want,uv,live,mat(env){const m=new T.MeshLambertMaterial({color:0xffffff,vertexColors:true,transparent:true,depthWrite:false,alphaTest:.04,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});m.userData.noSnow=1;if(tex)m.alphaMap=tex;mats.push(m);
    /* 晚上字也看得到 */
    m.onBeforeCompile=h=>{h.uniforms.hmLamp=env.lamp;h.fragmentShader='uniform float hmLamp;\n'+h.fragmentShader.replace('#include <envmap_fragment>','outgoingLight+=diffuseColor.rgb*.75*hmLamp;\n#include <envmap_fragment>');};m.customProgramCacheKey=()=>'mzh-text';return m;}};return api; })();
let TXT=[];
/* 在目前的位置寫一排字：size 字的大小、gap 兩個字中心的距離、down 直的寫 */
function write(s,c,size,gap,down){ const L=[...s],e=cur.elements,k=lin(c);L.forEach((ch,i)=>{const o=(i-(L.length-1)/2)*gap,X=down?0:o,Y=down?-o:0,h=size/2;TXT.push({ch,k,n:[e[8],e[9],e[10]],p:[[X-h,Y-h],[X+h,Y-h],[X+h,Y+h],[X-h,Y+h]].map(([a,b])=>[e[0]*a+e[4]*b+e[12],e[1]*a+e[5]*b+e[13],e[2]*a+e[6]*b+e[14]])});}); }
/* 把模型 ms 的字換成 L（沒有字就拿掉） */
function setText(ms,L,mat){ let t=ms.userData.txt;if(t){GLYPH.live.delete(t.geometry);t.geometry.dispose();if(!L||!L.length){ms.remove(t);ms.userData.txt=null;return;}}if(!L||!L.length)return;
  const n=L.length,g=new T.BufferGeometry(),P1=new Float32Array(n*12),N1=new Float32Array(n*12),C1=new Float32Array(n*12),X1=new Uint16Array(n*6);L.forEach((q,i)=>{for(let j=0;j<4;j++){P1.set(q.p[j],i*12+j*3);N1.set(q.n,i*12+j*3);C1.set([q.k.r,q.k.g,q.k.b],i*12+j*3);}X1.set([0,1,2,0,2,3].map(v=>v+i*4),i*6);});
  g.setAttribute('position',new T.BufferAttribute(P1,3));g.setAttribute('normal',new T.BufferAttribute(N1,3));g.setAttribute('color',new T.BufferAttribute(C1,3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*8),2));g.setIndex(new T.BufferAttribute(X1,1));g.userData.ch=L.map(q=>q.ch);GLYPH.want(g.userData.ch);GLYPH.uv(g);GLYPH.live.add(g);g.computeBoundingSphere();
  if(t)t.geometry=g;else{t=tagM(new T.Mesh(g,mat));t.name='住宅・字';t.matrixAutoUpdate=false;ms.add(t);t.updateMatrixWorld(true);ms.userData.txt=t;} }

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

/* ===== 所有設計。每一筆：n 名稱、g 分類、c [木頭,石頭]、f 近看的做法 ===== */
const TW='台灣味', WS='木頭和石頭', OT='其他';
let w=4.2,d=4,m=2.1; /* 目前這棟房子的寬、深、半寬 */

/* ---- 牆面 ---- */
const WALL=[
 ['粉牆',WS,4,6,0,0xffe3b2],['木板牆',WS,16,0,1,0xc98f5a],['石砌牆',WS,0,18,2,0xc9c0b0],['直條木牆',WS,16,0,18,0xb07a48],['石片牆',WS,0,18,15,0x9a968c],
 ['紅磚牆',TW,0,14,3,0xb5533a],['閩式斗砌磚',TW,0,18,4,0xc0583c],['二丁掛磁磚',TW,0,14,5,0xb98a66],['馬賽克磁磚',TW,0,14,6,0x8fb3a8],['白方磁磚',TW,0,12,7,0xf1ece0],['直條磁磚',TW,0,14,8,0x7fa08c],
 ['洗石子',TW,0,16,9,0xb9b1a2],['磨石子',TW,0,16,10,0xcfc6b4],['老花磚',TW,0,20,11,0xe9b9a4],['菱形花磚',TW,0,20,22,0xe6c98f],['水泥牆',TW,0,10,12,0xbdb8ae],['鐵皮浪板',TW,2,10,13,0x7ea3a0],
 ['竹編牆',TW,10,0,14,0xd9b978],['竹管厝',TW,12,0,23,0xc9ae62],['部落石板牆',TW,0,20,15,0x5f6468],['咾咕石牆',TW,0,20,16,0xd8cfba],['日式雨淋板',TW,18,0,17,0x7a5a44],['土埆厝',TW,2,6,19,0xc79a68],['花格磚牆',TW,0,18,21,0xc8693f],['六角磁磚',TW,0,14,20,0xcfd8cf]
].map(q=>({n:q[0],g:q[1],c:[q[2],q[3]],l:q[4],def:q[5]}));

/* ---- 窗戶：原點在窗子中心，樓板在 -1.45 ---- */
const cas=(W,H,y=0)=>B(cream,0,y,0,W+.24,H+.22,.2), mun=(W,H,nx,ny,y=0,c=Bc,z=.17)=>{for(let i=1;i<nx;i++)B(c,(i/nx-.5)*W,y,z,.055,H,.05);for(let j=1;j<ny;j++)B(c,0,y+(j/ny-.5)*H,z+.004,W,.055,.05);};
const pane=(W,H,y=0,nx=2,ny=2,c=Bc,g=gl)=>{B(c,0,y,.07,W+.08,H+.08,.15);B(g,0,y,.135,W-.07,H-.07,.05);mun(W-.05,H-.05,nx,ny,y,c);}, sill=W=>B(cream,0,-.9,.12,W+.36,.13,.4);
const tall=(W,nx,ny,g)=>{cas(W,2.3,-.28);pane(W,2.3,-.28,nx,ny,Bc,g);B(stoneC,0,-1.42,.16,W+.3,.1,.34);};
const archP=(W,H,y)=>[...arcP(W/2,0,PI,8,0,y+H/2),[-W/2,y-H/2],[W/2,y-H/2]];
const archWin=(W,H,y,x=0,g=gl)=>at(x,0,0,0,()=>{ext(cream,archP(W+.24,H+.1,y-.05),-.1,.1);ext(Bc,archP(W+.06,H+.02,y),-.05,.15);ext(g,archP(W-.12,H-.08,y+.03),0,.17);});
const FT='落地窗';
const WIN=[
 ['格子凸窗',OT,4,1,()=>{cas(1.22,1.5);pane(1.22,1.5,0,3,1);B(Bc,0,.34,.18,1.2,.06,.06);sill(1.22);}],
 ['圓窗',OT,4,1,()=>{D(cream,0,0,0,.78,.78,.2,PI/2,0,18);D(Bc,0,0,.07,.7,.7,.16,PI/2,0,18);D(gl,0,0,.14,.57,.57,.06,PI/2,0,18);B(Bc,0,0,.18,.06,1.12,.05);B(Bc,0,0,.18,1.12,.06,.05);}],
 ['拱窗',OT,4,3,()=>{archWin(1.1,1.1,-.2);B(cream,0,.02,.19,.055,1.5,.05);B(cream,0,.28,.19,.98,.055,.05);sill(1.1);}],
 ['百葉窗',OT,6,1,()=>{cas(.86,1.4);pane(.86,1.4,0,2,2,cream);for(const k of[-1,1]){B(Bc,k*.7,0,.07,.38,1.5,.09);each(7,(i,u)=>B(Bc,k*.7,u*.2,.13,.31,.07,.05,0,.5));}sill(1.4);}],
 ['木格窗',OT,5,0,()=>{B(wood,0,0,.02,1.46,1.56,.2);B(0xf7e6bd,0,0,.13,1.28,1.36,.04);mun(1.28,1.36,6,4);sill(1.3);}],
 ['大玻璃落地窗',FT,6,4,()=>tall(1.5,2,1)],
 ['格子落地窗',FT,8,3,()=>tall(1.46,4,5)],
 ['拱形落地窗',FT,6,6,()=>{archWin(1.36,1.72,-.56);B(cream,0,-.36,.19,.055,2.1,.05);B(cream,0,.28,.19,1.24,.06,.05);B(stoneC,0,-1.42,.16,1.7,.1,.34);}],
 ['百葉落地門',FT,9,2,()=>{cas(.94,2.3,-.28);pane(.94,2.3,-.28,2,3,cream);for(const k of[-1,1]){B(Bc,k*.72,-.28,.09,.4,2.3,.08);each(11,(i,u)=>B(Bc,k*.72,-.28+u*.195,.145,.32,.07,.05,0,.5));}}],
 ['紙門落地窗',FT,9,0,()=>{B(wood,0,-.28,.02,1.7,2.46,.2);B(0xfaf0d6,0,-.28,.12,1.52,2.24,.05);mun(1.52,2.24,6,6,-.28,wood,.15);B(wood,0,-.28,.16,.1,2.3,.08);}],
 ['落地凸窗',FT,10,5,()=>{B(Bc,0,-1.36,.28,1.66,.2,.66);B(Bc,0,.9,.28,1.76,.16,.74);B(C,0,1.02,.28,1.86,.1,.84);B(gl,0,-.23,.28,1.5,2.1,.52);for(const x of[-.75,0,.75])B(Bc,x,-.23,.55,.08,2.12,.07);B(Bc,0,.35,.55,1.5,.07,.06);for(const k of[-1,1])B(Bc,k*.76,-.23,.05,.07,2.12,.1);}],
 ['窗簾落地窗',FT,7,3,()=>{tall(1.5,2,1);for(const k of[-1,1])each(4,(i,u)=>D(0xf6d9c2,k*(.56-i*.1),-.28,.17,.05,.06,2.1,0,0,6));B(wood,0,.86,.24,1.7,.07,.07);}],
 ['鐵窗花',TW,4,5,()=>{cas(1.2,1.4);pane(1.2,1.4);each(5,(i,u)=>B(iron,u*.27,0,.32,.025,1.46,.025));for(const y of[-.72,0,.72])B(iron,0,y,.32,1.24,.03,.03);for(const [a,b] of [[-.27,.36],[.27,.36],[0,-.36]]){ring(iron,a,b,.33,.17,.018);for(let i=0;i<5;i++)S(iron,a+.09*Math.cos(i*1.26),b+.09*Math.sin(i*1.26),.33,.05,.05,.02,0,5);}}],
 ['白鐵窗籠',TW,2,8,()=>{cas(1.2,1.4);pane(1.2,1.4);const z=.52;for(const y of[-.78,-.3,.2,.74])B(silver,0,y,z,1.42,.03,.03);each(9,(i,u)=>B(silver,u*.175,-.02,z,.022,1.52,.022));for(const k of[-1,1]){for(const y of[-.78,.74])B(silver,k*.7,y,.28,.03,.03,.5);B(silver,k*.7,-.02,.28,.022,1.5,.022);}B(silver,0,-.8,.28,1.42,.03,.5);B(0x86a9a0,0,.82,.32,1.5,.04,.62,0,.16);flowers(-.2,-.7,.3,.7,0xff8a9a,brickC);}],
 ['海棠花窗',TW,2,8,()=>{for(const [r,c,z] of [[.5,cream,.05],[.42,Bc,.1],[.34,0x27404a,.14]]){for(let i=0;i<4;i++)D(c,.36*Math.cos(i*PI/2),.36*Math.sin(i*PI/2),z,r,r,.12,PI/2,0,14);B(c,0,0,z,r*1.5,r*1.5,.12);}for(const a of[-1,1])for(const u of[-.3,0,.3]){const q=u?.3:.42;bar(jade,u*.6-q,-q*a,.22,u*.6+q,q*a,.22,.03);};}],
 ['綠釉竹節窗',TW,0,8,()=>{B(brickC,0,0,0,1.5,1.4,.22,0,0,0,0,3);B(0x27333a,0,0,.08,1.24,1.12,.1);each(6,(i,u)=>{D(jade,u*.2,0,.16,.055,.055,1.12,0,0,7);for(const y of[-.36,0,.36])D(jade,u*.2,y,.16,.08,.08,.07,0,0,7);});sill(1.2);}],
 ['書卷窗',TW,2,8,()=>{B(cream,0,0,.03,1.3,1.2,.2);for(const k of[-1,1]){D(cream,k*.68,0,.08,.15,.15,1.36,0,0,9);D(red,k*.68,0,.08,.16,.16,.1,0,0,9);}B(0x27404a,0,0,.1,1.04,.92,.1);mun(1.04,.92,4,3,0,red,.17);}],
 ['八角窗',TW,4,5,()=>{at(0,0,0,0,()=>{for(const [r,c,z,h] of [[.82,brickC,0,.2],[.7,Bc,.06,.18],[.57,gl,.12,.1]])ext(c,arcP(r,PI/8,PI/8+PI*2,8).slice(0,8),z-h/2,z+h/2);});for(const a of[0,PI/4,PI/2,-PI/4])B(Bc,0,0,.19,.05,1.1,.04,0,0,0,a);ring(Bc,0,0,.19,.24,.035);}],
 ['花磚框窗',TW,3,8,()=>{B(0xe9b9a4,0,0,.0,1.72,1.72,.16,0,0,0,0,11);pane(1.14,1.14,0,2,2);B(cream,0,0,.03,1.3,1.3,.14);}],
 ['花格磚窗',TW,0,8,()=>{B(cream,0,0,0,1.48,1.48,.18);B(0xc8693f,0,0,.08,1.25,1.25,.14,0,0,0,0,21);}],
 ['三拉木窗',TW,7,0,()=>{B(wood,0,.08,.0,1.72,1.3,.2);for(const k of[-1,0,1]){B(gl,k*.54,.24,.11,.44,.74,.05);B(0xd9c28d,k*.54,-.34,.11,.44,.28,.05);B(wood,k*.54,-.17,.13,.5,.06,.07);}B(wood,0,.24,.14,1.62,.04,.05);sill(1.5);}],
 ['三連拱窗',OT,6,6,()=>{for(const k of[-1,0,1])archWin(.42,1.0,-.1,k*.54);sill(1.5);}],
 ['彩色玻璃窗',OT,4,5,()=>{cas(1.2,1.5);B(iron,0,0,.07,1.28,1.58,.15);const c=[0xe0634d,0xf3bd4a,0x4c9d8b,0x5b8fc2,0xf0dfb8,0xb678b8];for(let i=0;i<3;i++)for(let j=0;j<4;j++)B(c[(i*2+j*5)%6],(i-1)*.39,(j-1.5)*.36,.14,.34,.31,.06,0,0,0,0,42);sill(1.2);}],
 ['菱格窗',OT,5,2,()=>{cas(1.2,1.4);pane(1.2,1.4,0,1,1);for(const s of[-1,1])for(const u of[-.3,0,.3])B(Bc,u,0,.17,.035,u?.86:1.5,.035,0,0,0,s*.7);B(Bc,0,.68,.18,1.2,.09,.06);B(Bc,0,-.68,.18,1.2,.09,.06);sill(1.2);}],
 ['大觀景窗',OT,4,5,()=>{B(iron,0,0,.04,1.76,1.6,.2);B(0x8fc4d1,0,0,.13,1.64,1.48,.05);B(iron,.36,0,.17,.045,1.5,.04);B(cream,0,-.88,.14,1.9,.1,.42);}]
].map(q=>({n:q[0],g:q[1],c:[q[2],q[3]],f:q[4]}));

/* ---- 大門：原點在門檻中央 ---- */
const step=()=>B(stoneC,0,.08,.42,1.6,.16,.62,0,0,0,0,2), jamb=(W=1.3,H=2.4,c=Bc)=>{B(c,0,H/2,.02,W,H,.22);step();}, knob=(x=.38)=>S(gold,x,1.05,.24,.06,.06,.06,0,6);
const leaf=(W=1.06,H=2.2,c=Dc,pat=0)=>B(c,0,H/2+.02,.09,W,H,.16,0,0,0,0,pat);
const DOOR=[
 ['圓窗木門',OT,5,1,()=>{jamb();leaf();D(cream,0,1.62,.18,.36,.36,.05,PI/2,0,16);D(gl,0,1.62,.2,.29,.29,.05,PI/2,0,16);for(const k of[-1,1])B(Bc,k*.24,.62,.18,.36,.62,.04);knob();}],
 ['三格窗門',OT,5,1,()=>{jamb();leaf();for(const k of[-1,0,1])B(gl,k*.29,1.52,.17,.2,.95,.04);for(const k of[-1,1])B(Bc,k*.24,.6,.18,.38,.56,.04);knob();}],
 ['玻璃門',OT,4,1,()=>{jamb();leaf();B(gl,0,1.22,.17,.84,1.8,.04);mun(.84,1.8,3,3,1.22,cream,.2);knob(.47);}],
 ['石拱門',WS,4,8,()=>{ext(stoneC,archP(1.5,1.86,.93),-.12,.17,2);ext(Dc,archP(1.06,1.8,.9),0,.2,18);for(const y of[.55,1.5])B(iron,-.1,y,.21,.72,.07,.03);knob();step();}],
 ['朱紅雙扇門',TW,8,3,()=>{B(cream,0,1.24,0,1.56,2.48,.24);for(const k of[-1,1]){B(0xb12a22,k*.33,1.14,.1,.64,2.2,.12);ring(gold,k*.14,1.12,.2,.08,.02);S(gold,k*.14,1.2,.19,.05,.05,.04,0,6);for(let i=0;i<3;i++)for(let j=0;j<4;j++)S(gold,k*(.16+i*.17),.4+j*.5+(j>1?.18:0),.165,.03,.03,.025,0,5);}B(0x7f1d18,0,2.36,.1,1.4,.2,.18);for(const k of[-1,1])D(gold,k*.34,2.36,.22,.07,.07,.08,PI/2,0,6);B(stoneC,0,.1,.16,1.6,.2,.3,0,0,0,0,2);}],
 ['三合院板門',TW,8,1,()=>{jamb(1.34,2.4,wood);for(const k of[-1,1]){B(Dc,k*.29,1.13,.1,.56,2.2,.13,0,0,0,0,18);B(red,k*.29,1.32,.175,.2,1.1,.02);for(let i=0;i<4;i++)B(gold,k*.29,.95+i*.25,.19,.1,.1,.01);}B(red,0,2.3,.15,.9,.18,.03);B(iron,0,1.02,.19,.3,.05,.05);}],
 ['鐵捲門',TW,1,8,()=>{B(cream,0,1.24,0,1.6,2.48,.2);each(13,(i)=>B(i%2?silver:0xaab5ba,0,.1+i*.165,.1,1.42,.155,.07+.02*(i%2)));B(0x8d999e,0,2.34,.2,1.6,.34,.38);B(iron,0,.62,.17,.16,.07,.05);}],
 ['綠紗門',TW,6,0,()=>{jamb(1.24,2.38,0x3f7d63);B(0xa9c4ae,0,1.52,.12,.94,1.24,.05);B(0x4f9474,0,.48,.12,.94,.6,.06);each(5,(i,u)=>B(0xa9c4ae,u*.17,.48,.155,.05,.42,.02));B(0x3f7d63,0,1.5,.15,.05,1.24,.03);B(0x3f7d63,0,1.5,.15,.94,.05,.03);knob(.45);}],
 ['鐵花門',TW,1,9,()=>{B(cream,0,1.2,0,1.36,2.4,.18);B(0x26343a,0,1.14,.06,1.1,2.16,.08);for(const x of[-.54,-.27,0,.27,.54])B(iron,x,1.14,.15,.035,2.18,.035);for(const y of[.1,.8,1.5,2.2])B(iron,0,y,.15,1.1,.045,.045);for(const [x,y] of [[-.27,1.15],[.27,1.15],[0,1.85],[-.27,.45],[.27,.45]]){ring(gold,x,y,.17,.14,.018);S(gold,x,y,.17,.05,.05,.03,0,5);}step();}],
 ['白鐵大門',TW,0,9,()=>{B(0x8d999e,0,1.22,0,1.5,2.44,.18);for(const k of[-1,1]){B(silver,k*.35,1.14,.09,.66,2.2,.1);for(const y of[.5,1.25,1.88])B(0xe6ecee,k*.35,y,.15,.48,y>1.7?.4:.6,.03);ring(gold,k*.35,1.25,.17,.15,.02);B(iron,k*.08,1.1,.19,.04,.34,.05);}step();}],
 ['月洞門',TW,2,12,()=>{D(cream,0,1.24,.02,1.0,1.0,.2,PI/2,0,24);D(brickC,0,1.24,.05,.94,.94,.2,PI/2,0,24);D(Dc,0,1.24,.1,.8,.8,.2,PI/2,0,24);B(Bc,0,1.24,.21,.05,1.58,.04);for(const k of[-1,1]){B(gl,k*.3,1.4,.205,.34,.5,.03);ring(gold,k*.12,1.08,.22,.07,.018);}B(stoneC,0,.14,.3,1.7,.28,.6,0,0,0,0,2);}],
 ['洋樓柱門',TW,4,14,()=>{jamb(1.1,2.3);leaf(.9,2.1);B(gl,0,1.45,.17,.64,1.1,.04);mun(.64,1.1,2,3,1.45,cream,.19);for(const k of[-1,1]){D(milk,k*.72,1.2,.26,.11,.13,2.2,0,0,10);B(milk,k*.72,.14,.26,.32,.28,.32);B(milk,k*.72,2.3,.26,.32,.14,.32);}B(milk,0,2.44,.22,1.86,.16,.4);ext(milk,[[-.93,2.52],[.93,2.52],[0,2.92]],.06,.36);D(C,0,2.64,.38,.1,.1,.04,PI/2);}],
 ['竹門',TW,7,0,()=>{jamb(1.24,2.3,0x8a6b35);leaf(1.02,2.1,bamboo,23);for(const y of[.4,1.7])B(0x8a6b35,0,y,.2,1.02,.09,.05);bar(0x8a6b35,-.48,.42,.2,.48,1.68,.2,.04);ring(0x8a6b35,.38,1.05,.22,.07,.018);}],
 ['日式拉門',OT,8,0,()=>{B(wood,0,1.22,0,1.62,2.44,.2);for(const k of[-1,1]){at(k*.37,0,k*.03,0,()=>{B(wood,0,1.12,.1,.74,2.16,.05);B(0xfaf0d6,0,1.42,.12,.62,1.36,.03);mun(.62,1.36,3,5,1.42,wood,.14);B(wood,0,.4,.12,.6,.5,.03,0,0,0,0,18);});}step();}],
 ['暖簾門',OT,7,0,()=>{jamb(1.34,2.4,wood);leaf(1.1,2.2,Dc,18);B(gl,0,1.3,.17,.5,.7,.03);B(wood,0,2.3,.32,1.5,.06,.06);each(4,(i,u)=>{B(C,u*.33,1.98,.32,.31,.62,.03);D(milk,u*.33,2.0,.345,.09,.09,.01,PI/2,0,10);});}],
 ['雙開玻璃門',OT,6,3,()=>{cas(1.5,2.36,1.2);for(const k of[-1,1])at(k*.37,0,0,0,()=>{B(Bc,0,1.18,.08,.72,2.28,.13);B(gl,0,1.2,.13,.56,2.0,.05);mun(.56,2,2,5,1.2);B(gold,-k*.27,1.1,.2,.03,.3,.05);});step();}],
 ['荷蘭半截門',OT,6,1,()=>{jamb();B(Dc,0,.62,.1,1.06,1.14,.18);B(Dc,0,1.74,.06,1.06,1.0,.14);B(cream,0,1.22,.2,1.12,.08,.26);B(gl,0,1.76,.13,.66,.6,.04);mun(.66,.6,2,2,1.76,cream,.16);B(cream,0,.6,.2,.1,1.16,.02,0,0,0,.72);B(cream,0,.6,.2,.1,1.16,.02,0,0,0,-.72);knob();}],
 ['拱形雙門',OT,7,5,()=>{ext(cream,archP(1.56,1.66,.83),-.1,.1);ext(Dc,archP(1.32,1.64,.82),0,.17);B(dark,0,1.15,.18,.03,2.3,.02);for(const k of[-1,1]){B(gl,k*.33,1.5,.18,.36,.7,.03);B(Bc,k*.33,.6,.18,.42,.7,.04);knob(k*.1);}step();}],
 ['穀倉拉門',OT,8,1,()=>{B(iron,.2,2.5,.2,1.9,.06,.05);for(const x of[-.35,.35]){B(iron,x,2.38,.23,.06,.3,.04);D(iron,x,2.5,.24,.08,.08,.04,PI/2);}leaf(1.24,2.3,Dc,18);for(const y of[.14,1.2,2.24])B(cream,0,y,.2,1.24,.13,.04);for(const y of[.67,1.72])B(cream,0,y,.2,.11,1.4,.03,0,0,0,y<1?.84:-.84);B(iron,.48,1.45,.24,.05,.32,.05);step();}],
 ['百葉雙門',OT,7,0,()=>{jamb(1.4,2.4);for(const k of[-1,1]){B(Dc,k*.31,1.14,.09,.58,2.2,.12);each(12,(i,u)=>B(Dc,k*.31,1.16+u*.165,.16,.46,.07,.05,0,.5));knob(k*.09);}}],
 ['彩繪玻璃門',OT,5,5,()=>{jamb();leaf();const c=[0xe0634d,0xf3bd4a,0x4c9d8b,0x5b8fc2,0xb678b8];for(let i=0;i<3;i++)for(let j=0;j<5;j++)B(c[(i*2+j*3)%5],(i-1)*.24,.62+j*.34,.18,.2,.3,.03,0,0,0,0,42);knob(.45);}],
 ['貓咪小門',OT,5,1,()=>{jamb();leaf();B(gl,0,1.66,.17,.6,.56,.04);mun(.6,.56,2,2,1.66,cream,.2);B(dark,0,.38,.18,.36,.42,.03);ext(cream,archP(.44,.3,.32),.16,.19);ext(dark,archP(.34,.28,.33),.17,.2);for(const k of[-1,1])tri(cream,[[k*.04,.62,.2],[k*.2,.52,.2],[k*.19,.74,.2]]);knob();}],
 ['長把手木門',OT,7,2,()=>{jamb(1.34,2.44,iron);leaf(1.14,2.28,Dc,18);B(gl,-.36,1.2,.18,.14,1.9,.03);B(silver,.4,1.2,.26,.045,1.1,.045);for(const y of[.75,1.65])B(silver,.4,y,.21,.03,.03,.1);}],
 ['藍白邊窗門',OT,6,3,()=>{B(milk,0,1.22,0,1.72,2.44,.22);B(0x3f6f9c,0,1.13,.1,.86,2.2,.14);for(const y of[.55,1.2,1.82])for(const k of[-1,1])B(0x5486b3,k*.2,y,.18,.3,.46,.03);for(const k of[-1,1]){at(k*.65,0,0,0,()=>{B(gl,0,1.35,.1,.22,1.6,.05);mun(.22,1.6,1,4,1.35,milk);});}knob(.32);step();}]
].map(q=>({n:q[0],g:q[1],c:[q[2],q[3]],f:q[4]}));

/* ---- 欄杆：給陽台和圍籬共用，每段 L 公尺、高約 .85 ---- */
const rep=(L,g,f)=>{const n=Math.max(1,Math.round(L/g));each(n,(i,u)=>f(u*L/n,i,L/n));};
const RAIL={
 wood:L=>{rep(L,.3,x=>B(wood,x,.44,0,.06,.8,.06));B(wood,0,.88,0,L+.08,.09,.12);},
 stone:L=>{rep(L,.31,x=>D(milk,x,.4,0,.075,.1,.66,0,0,7));B(stoneC,0,.8,0,L+.1,.13,.24,0,0,0,0,2);},
 iron:L=>{rep(L,.2,x=>B(iron,x,.44,0,.026,.82,.026));rep(L,.62,x=>{ring(iron,x,.56,.02,.13,.02);ring(iron,x,.26,.02,.08,.018);});for(const y of[.1,.88])B(iron,0,y,0,L,.045,.045);},
 lattice:L=>{B(0xc8693f,0,.42,0,L,.76,.16,0,0,0,0,21);B(cream,0,.86,0,L+.08,.1,.26);},
 jade:L=>{B(brickC,0,.08,0,L,.16,.2,0,0,0,0,3);rep(L,.2,x=>{D(jade,x,.45,0,.05,.05,.62,0,0,6);D(jade,x,.45,0,.08,.08,.08,0,0,6);});B(cream,0,.84,0,L+.08,.12,.26);},
 mosaic:L=>{B(0x8fb3a8,0,.42,0,L,.84,.16,0,0,0,0,6);B(cream,0,.88,0,L+.06,.08,.24);},
 concrete:L=>{B(0xbdb8ae,0,.42,0,L,.84,.16,0,0,0,0,12);B(0xd2cdc2,0,.88,0,L+.06,.08,.22);},
 brick:L=>{B(brickC,0,.4,0,L,.8,.18,0,0,0,0,3);rep(L,.5,(x,i,s)=>B(brickC,x,.86,0,s*.55,.12,.18,0,0,0,0,3));},
 glass:L=>{B(0xaed6de,0,.45,0,L-.06,.74,.04);B(silver,0,.86,0,L,.06,.08);rep(L,1.2,x=>B(silver,x,.43,.01,.05,.86,.06));},
 column:L=>{rep(L,.36,x=>{B(milk,x,.42,0,.12,.72,.12);B(milk,x,.1,0,.18,.1,.18);B(milk,x,.74,0,.18,.07,.18);});B(milk,0,.84,0,L+.08,.12,.24);},
 cross:L=>{rep(L,.8,(x,i,s)=>{bar(wood,x-s/2,.1,0,x+s/2,.82,0,.035);bar(wood,x-s/2,.82,0,x+s/2,.1,0,.035);B(wood,x-s/2,.44,0,.08,.88,.08);});B(wood,L/2,.44,0,.08,.88,.08);B(wood,0,.88,0,L+.08,.08,.12);},
 slat:L=>{for(const y of[.14,.34,.54,.74])B(0xb07a48,0,y,.03,L,.13,.04);rep(L,1.1,x=>B(wood,x,.44,-.02,.09,.9,.07));B(wood,0,.9,0,L,.05,.14);},
 bamboo:L=>{rep(L,.13,x=>D(bamboo,x,.42,0,.05,.05,.8+.06*Math.sin(x*9),0,0,5));for(const y of[.22,.66])bar(0x8a6b35,-L/2,y,.06,L/2,y,.06,.035);},
 rope:L=>{rep(L,1,(x,i,s)=>{for(const y of[.45,.75]){const e=y-.12;bar(0xd9bd8a,x-s/2,y,0,x,e,0,.03);bar(0xd9bd8a,x,e,0,x+s/2,y,0,.03);}D(wood,x-s/2,.44,0,.07,.08,.9,0,0,7);});D(wood,L/2,.44,0,.07,.08,.9,0,0,7);},
 grid:L=>{B(wood,0,.88,0,L,.08,.1);B(wood,0,.08,0,L,.08,.08);rep(L,.17,x=>B(0xb07a48,x,.47,.02,.035,.76,.03));for(const y of[.27,.45,.63])B(0xb07a48,0,y,-.01,L,.035,.03);}
};
/* ---- 陽台：原點在樓板前緣，只有二、三樓能裝 ---- */
const slab=(dep,c=Bc)=>B(c,0,-.04,dep/2,w+.06,.18,dep), rails=(k,dep=1.05)=>{RAIL[k]&&at(0,.05,dep-.07,0,()=>RAIL[k](w));for(const s of[-1,1])at(s*(m-.02),.05,dep/2,PI/2,()=>RAIL[k](dep-.1));}, brk=(dep,c=wood)=>{for(const k of[-1,1])bar(c,k*(m-.3),-.6,.04,k*(m-.3),-.12,dep-.2,.055);};
const posts=(z,H,f)=>{for(const k of[-1,1])f(k*(m-.1),z,H);};
const BAL=[
 ['木欄杆陽台',WS,14,0,()=>{slab(1.1);rails('wood');brk(1.1);}],
 ['石欄杆陽台',WS,2,16,()=>{slab(1.1,stoneC);rails('stone');brk(1.1,stoneC);}],
 ['花台',OT,8,0,()=>{slab(.62);flowers(0,.16,.42,w-.1);brk(.62);}],
 ['門廊陽台',WS,20,4,()=>{slab(1.3);rails('wood',1.3);posts(1.2,0,(x,z)=>{B(Bc,x,1.1,z,.14,2.2,.14);bar(wood,x,1.7,z,x*.72,2.12,z,.05);});B(C,0,2.33,.62,w+.4,.12,1.6,0,.2);},1.2],
 ['鐵花陽台',TW,2,14,()=>{slab(1.05,cream);rails('iron');brk(1.05,iron);}],
 ['花格磚陽台',TW,0,18,()=>{slab(1.05,cream);rails('lattice');}],
 ['綠竹節陽台',TW,0,18,()=>{slab(1.05,cream);rails('jade');}],
 ['馬賽克矮牆',TW,0,16,()=>{slab(1.05,0x8fb3a8);rails('mosaic');}],
 ['鐵窗陽台',TW,2,16,()=>{slab(1,cream);rails('mosaic',1);const z=.93;for(const y of[1.25,1.65,2.1])B(silver,0,y,z,w,.03,.03);rep(w,.2,x=>B(silver,x,1.5,z,.022,1.24,.022));for(const k of[-1,1]){rep(.9,.22,x=>B(silver,k*(m-.02),1.5,.48+x,.022,1.24,.022));B(silver,k*(m-.02),2.1,.47,.03,.03,.94);}B(0x86a9a0,0,2.2,.52,w+.16,.05,1.2,0,.12,0,0,13);}],
 ['曬衣陽台',TW,6,8,()=>{slab(1.05,cream);rails('concrete');for(const k of[-1,1])B(silver,k*(m-.12),1.4,.8,.04,1.3,.04);bar(bamboo,-m,1.98,.8,m,1.98,.8,.025);[0xf4f1e6,0x6f9dc4,0xe58a86,0xf2c65e,0x8fbd8b].forEach((c,i)=>{const x=(i-2)*w*.17;B(c,x,1.66,.8,.34,.52,.03);if(i%2)for(const q of[-1,1])B(c,x+q*.2,1.8,.8,.14,.16,.03,0,0,0,q*.5);});}],
 ['洋樓拱廊',TW,2,24,()=>{slab(1.25,cream);rails('column',1.25);const n=w>4.6?3:2,s=w/n;each(n,(i,u)=>{const x=u*s;for(const [a,b] of [[0,PI/2],[PI/2,PI]]){const p=arcP(s*.4,a,b,5,x,1.5);for(let j=0;j<5;j++){const q=[p[j],p[j+1],[p[j+1][0],2.3],[p[j][0],2.3]];ext(cream,q[0][0]>q[1][0]?[q[1],q[0],q[3],q[2]]:q,1.06,1.24);}}});for(let i=0;i<=n;i++){const x=-m+i*s,X1=x-Math.sign(x)*s*.05;B(cream,X1,1.15,1.15,s*.2,2.3,.22);B(milk,X1,1.5,1.15,s*.24,.1,.28);}B(Bc,0,2.38,.64,w+.2,.16,1.34);},1.15],
 ['磨石子陽台',TW,0,18,()=>{slab(1.05,0xcfc6b4);at(0,.05,.98,0,()=>B(0xcfc6b4,0,.36,0,w,.72,.16,0,0,0,0,10));for(const k of[-1,1])at(k*(m-.02),.05,.5,PI/2,()=>B(0xcfc6b4,0,.36,0,.95,.72,.16,0,0,0,0,10));B(iron,0,.92,.98,w,.05,.05);rep(w,1,x=>B(iron,x,.84,.98,.04,.16,.04));}],
 ['紅磚陽台',TW,0,18,()=>{slab(1.05,cream);rails('brick');}],
 ['玻璃陽台',OT,2,12,()=>{slab(1.1,cream);rails('glass',1.1);}],
 ['白柱陽台',OT,2,16,()=>{slab(1.1,cream);rails('column',1.1);}],
 ['交叉木陽台',WS,14,0,()=>{slab(1.1);rails('cross',1.1);brk(1.1);}],
 ['橫木條陽台',WS,14,0,()=>{slab(1.1);rails('slat',1.1);brk(1.1);}],
 ['竹欄陽台',TW,10,0,()=>{slab(1.05,0x8a6b35);rails('bamboo');brk(1.05,0x8a6b35);}],
 ['麻繩陽台',OT,10,0,()=>{slab(1.1);rails('rope',1.1);brk(1.1);}],
 ['木格柵陽台',OT,14,0,()=>{slab(1.05);rails('grid');brk(1.05);}],
 ['半圓鐵陽台',OT,2,14,()=>{for(const k of[-1,1]){const X0=k*w*.235;for(let i=0;i<=10;i++){const a=PI*i/10,x=X0+.84*Math.cos(a),z=.84*Math.sin(a);B(iron,x,.44,z,.028,.86,.028);if(i<10){const b=PI*(i+1)/10;for(const y of[.1,.86])bar(iron,x,y,z,X0+.84*Math.cos(b),y,.84*Math.sin(b),.025);}}for(let i=0;i<8;i++){const a=PI*(i+.5)/8;tri(cream,[[X0,.02,0],[X0+.86*Math.cos(a+.2),.02,.86*Math.sin(a+.2)],[X0+.86*Math.cos(a-.2),.02,.86*Math.sin(a-.2)],[X0,-.12,0],[X0+.86*Math.cos(a-.2),-.12,.86*Math.sin(a-.2)],[X0+.86*Math.cos(a+.2),-.12,.86*Math.sin(a+.2)]]);}}}],
 ['藤架陽台',OT,20,0,()=>{slab(1.3);rails('cross',1.3);posts(1.2,0,(x,z)=>B(wood,x,1.15,z,.12,2.3,.12));rep(w,.42,x=>B(wood,x,2.36,.62,.07,.1,1.5));B(wood,0,2.28,1.2,w+.3,.1,.1);
   for(const z of[.25,.6,.95,1.25])vine(Array.from({length:12},(_,i)=>[(i/11-.5)*(w+.2),2.42,z+.09*Math.sin(i*1.3+z*9)]),{lay:1,g:.085,s:.18,kind:'leaf',r:.018,sp:.1});
   for(const k of[-1,1])vine(Array.from({length:14},(_,i)=>[k*(m-.1)+.085*Math.cos(i*1.25),i*.175,1.2+.085*Math.sin(i*1.25)]),{g:.13,s:.13,kind:'leaf',r:.018});rep(w,.33,(x,i)=>raceme(x,2.3,1.12+.12*Math.sin(i*2.3),.34+.16*Math.abs(Math.sin(i*1.7)),i%3===2?0xc9a4e2:0xa97cd0));},1.2],
 ['小窗台陽台',OT,8,2,()=>{for(const k of[-1,1])at(k*w*.235,0,0,0,()=>{B(cream,0,-.02,.2,1.7,.14,.46);at(0,.03,.38,0,()=>RAIL.iron(1.6));for(const q of[-1,1])at(q*.8,.03,.2,PI/2,()=>RAIL.iron(.34));});}],
 ['日式簷廊',OT,20,2,()=>{slab(1.2,wood);at(0,.05,1.12,0,()=>{B(wood,0,.6,0,w,.07,.07);B(wood,0,.32,0,w,.05,.05);});posts(1.12,0,(x,z)=>B(wood,x,1.1,z,.12,2.2,.12));B(wood,0,.06,.6,w,.05,1.18,0,0,0,0,18);B(0x4a525a,0,2.3,.66,w+.5,.12,1.7,0,.24,0,0,24);},1.12]
].map(q=>({n:q[0],g:q[1],c:[q[2],q[3]],f:q[4],post:q[5]}));

/* ---- 雨遮：每層樓都能裝，原點在樓板 ---- */
const cloth=(c1,c2,n=12,f)=>each(n,(i,u)=>{const x=u*w/n,c=i%2?c1:c2;B(c,x,2.5,.52,w/n+.005,.08,1.06,0,.28);if(f)f(x,c,w/n);else B(c,x,2.25,1.02,w/n+.005,.2,.05);});
const tilted=(c,pat,t=.1,over=.24,a=.3,y=2.52,dep=1)=>B(c,0,y,.42,w+over,t,dep,0,a,0,0,pat);
const AWN=[
 ['條紋布棚',OT,4,0,()=>cloth(milk,C)],
 ['木簷',WS,7,0,()=>{tilted(Bc,18,.1,.1,.2);for(const k of[-1,1])bar(wood,k*(m-.25),1.95,.06,k*(m-.25),2.42,.72,.055);}],
 ['瓦簷',WS,5,5,()=>{tilted(wood,0,.08,.2,.32,2.46);tilted(C,24,.1,.26,.32,2.55);B(Bc,0,2.72,.02,w+.3,.13,.13);}],
 ['鐵皮雨遮',TW,1,6,()=>{tilted(C,13,.05,.2,.24);rep(w,1.3,x=>bar(iron,x,2.2,.04,x,2.4,.78,.022));B(C,0,2.36,.9,w+.2,.1,.03);}],
 ['採光浪板',TW,1,6,()=>{tilted(0xa9d4d6,13,.04,.2,.2);rep(w,1,x=>B(silver,x,2.47,.44,.04,.05,.98,0,.2));B(silver,0,2.36,.9,w+.2,.05,.05);}],
 ['帆布捲簾',TW,4,0,()=>{D(silver,0,2.5,.34,.08,.08,w,0,PI/2,8);each(8,(i,u)=>B(i%2?0x3f7fa8:milk,u*w/8,2.12,.44,w/8+.005,.76,.03,0,-.12));B(wood,0,1.73,.49,w,.06,.06);}],
 ['水泥雨庇',TW,0,8,()=>{B(0xcac4b8,0,2.55,.42,w+.12,.16,.94,0,0,0,0,12);B(0xdcd6ca,0,2.58,.9,w+.16,.2,.06);}],
 ['紅瓦小簷',TW,3,8,()=>{tilted(cream,0,.08,.16,.34,2.46);tilted(0xb5442e,24,.1,.2,.34,2.54);B(cream,0,2.74,.02,w+.24,.12,.14);for(const k of[-1,1])B(cream,k*(m+.1),2.55,.42,.09,.16,1.02,0,.34);}],
 ['竹簾',TW,5,0,()=>{for(const k of[-1,1])at(k*w*.235,0,0,0,()=>{D(bamboo,0,2.44,.3,.08,.08,1.5,0,PI/2,7);B(0xd8bd7a,0,2.1,.32,1.46,.66,.03,0,0,0,0,14);});for(const k of[-1,1])at(k*w*.235,0,0,0,()=>{B(bamboo,0,1.76,.33,1.5,.06,.06);});}],
 ['白鐵雨遮',TW,0,8,()=>{tilted(silver,0,.04,.16,.16);B(0xaab5ba,0,2.4,.9,w+.18,.13,.03);rep(w,1,x=>{B(silver,x,2.5,.42,.03,.04,.96,0,.16);bar(silver,x,2.12,.04,x,2.4,.72,.02);});}],
 ['燕尾小簷',TW,3,10,()=>{tilted(0xb5442e,24,.1,.1,.36,2.5);for(let i=0;i<8;i++){const f=u=>2.7+.34*Math.abs(u)**4,a=(i/4-1),b=((i+1)/4-1);bar(cream,a*(m+.25),f(a),.02,b*(m+.25),f(b),.02,.08);}for(const k of[-1,1])bar(red,k*(m+.24),3.03,.02,k*(m+.46),3.2,.02,.06,.02);}],
 ['素色布棚',OT,4,0,()=>cloth(C,C,8)],
 ['波浪布棚',OT,5,0,()=>cloth(milk,C,10,(x,c,s)=>{D(c,x,2.32,1.02,s/2,s/2,.05,PI/2,0,10);})],
 ['圓筒布棚',OT,5,0,()=>{for(let i=0;i<6;i++){const a=i*PI/12,b=(i+1)*PI/12,r=.8;quad(i%2?milk:C,[-m-.03,2.0+r*Math.cos(b)*.8,r*Math.sin(b)],[m+.03,2.0+r*Math.cos(b)*.8,r*Math.sin(b)],[m+.03,2.0+r*Math.cos(a)*.8,r*Math.sin(a)],[-m-.03,2.0+r*Math.cos(a)*.8,r*Math.sin(a)]);}B(C,0,1.93,.8,w+.06,.16,.03);for(const k of[-1,1]){const p=arcP(.8,0,PI/2,5);for(let i=0;i<5;i++)tri(C,k>0?[[m+.03,2,0],[m+.03,2+p[i+1][1]*.8,p[i+1][0]],[m+.03,2+p[i][1]*.8,p[i][0]]]:[[-m-.03,2,0],[-m-.03,2+p[i][1]*.8,p[i][0]],[-m-.03,2+p[i+1][1]*.8,p[i+1][0]]]);}}],
 ['木格遮陽',WS,8,0,()=>{B(wood,0,2.46,.95,w+.1,.09,.08);rep(w,.24,x=>B(0xb07a48,x,2.53,.5,.06,.09,1.0));for(const k of[-1,1])bar(wood,k*(m-.15),2.0,.05,k*(m-.15),2.42,.8,.045);}],
 ['花台雨遮',OT,7,2,()=>{B(cream,0,2.46,.36,w+.06,.12,.74);flowers(0,2.6,.42,w-.1);}],
 ['茅草簷',TW,7,0,()=>{tilted(0xc9a45e,25,.24,.24,.36,2.52);B(0xa9854a,0,2.24,.88,w+.24,.16,.1,0,0,0,0,25);}],
 ['金屬百葉',OT,1,7,()=>{for(let j=0;j<6;j++)B(silver,0,2.54-j*.012,.14+j*.155,w+.06,.03,.15,0,.5);for(const k of[-1,1])B(0x8d999e,k*m,2.52,.5,.05,.14,1);}],
 ['短暖簾',OT,3,0,()=>{B(wood,0,2.48,.22,w,.06,.06);const n=w>4.6?10:8;each(n,(i,u)=>{B(C,u*w/n,2.24,.22,w/n-.03,.46,.03);if(i%2)D(milk,u*w/n,2.26,.245,.1,.1,.01,PI/2);});}],
 ['三角彩旗',OT,2,0,()=>{for(let i=0;i<12;i++){const f=u=>2.5-.34*(1-u*u),a=i/6-1,b=(i+1)/6-1,c=[0xe0634d,0xf3bd4a,0x4c9d8b,0x5b8fc2][i%4],X0=a*m,X1=b*m,z=.2;bar(milk,X0,f(a),z,X1,f(b),z,.012);const p=[[X0+.04,f(a),z],[(X0+X1)/2,(f(a)+f(b))/2-.32,z],[X1-.04,f(b),z]];tri(c,[...p,p[0],p[2],p[1]]);}}],
 ['玻璃雨庇',OT,0,8,()=>{tilted(0xa8d6de,0,.04,.06,.06,2.42,.96);rep(w,1.4,x=>{bar(iron,x,2.85,.02,x,2.44,.8,.018);B(iron,x,2.4,.44,.04,.05,.92);});}],
 ['藤蔓棚',OT,6,0,()=>{B(wood,0,2.46,.8,w+.1,.08,.08);rep(w,.5,x=>B(wood,x,2.52,.42,.05,.07,.86));for(const z of[.12,.4,.68])vine(Array.from({length:12},(_,i)=>[(i/11-.5)*w,2.58,z+.07*Math.sin(i*1.5+z*8)]),{lay:1,g:.08,s:.18,r:.015,sp:.09});
   rep(w,.24,(x,i)=>vine(droop(x,2.55,.8,.16+.42*Math.abs(Math.sin(i*2.7)),.07,.05*Math.sin(i)),{g:.085,s:.13,r:.008,fl:i%3===1?[0xfff0f4,4,.075]:null}));}],
 ['石板簷',TW,0,8,()=>{tilted(0x5f6468,15,.1,.2,.28);for(const k of[-1,0,1])B(wood,k*(m-.2),2.42,.36,.1,.12,.78);}]
].map(q=>({n:q[0],g:q[1],c:[q[2],q[3]],f:q[4]}));

/* ---- 屋頂：原點在最上層的頂，前緣 z=0，房子往 -z ---- */
const gab=(rise,ax,ov=.02)=>{const p=ax==='x'?[[-m,0],[m,0],[0,rise]]:null;if(p){ext(A,p,-d+ov,-ov,-1);}else for(const k of[-1,1])ext(A,[[0,0],[d,0],[d/2,rise]],k*m-(k>0?.1:0),k*m+(k>0?0:.1),-1,'x');};
/* 前後兩面坡（屋脊左右向） */
function sideG(rise,{ov=.5,sd2=.35,pat=24,c=C,t=.14,ribs=0,rc=Bc,ridge=1,g=1}={}){ const a=Math.atan(rise/(d/2)),L=(d/2+ov)/Math.cos(a);if(g)gab(rise,'z');
  for(const k of[-1,1]){const zc=-d/2+k*(d/2+ov)/2,yc=rise-(d/2+ov)/2*Math.tan(a)+t/2/Math.cos(a)+.02;B(c,0,yc,zc,w+sd2*2,t,L,0,k*a,0,0,pat);if(ribs)rep(w+sd2*2,.42,x=>bar(c,x,rise+t+.06,-d/2,x,rise+t+.06-(d/2+ov)*Math.tan(a),-d/2+k*(d/2+ov),.07));}
  if(ridge)bar(rc,-m-sd2-.04,rise+t+.08,-d/2,m+sd2+.04,rise+t+.08,-d/2,.14,.14,7);return rise+t+.2; }
/* 左右兩面坡（山牆朝前） */
function frontG(rise,{ov=.42,fz=.42,pat=24,c=C,t=.14,g=1,ridge=1}={}){ const a=Math.atan(rise/m),L=(m+ov)/Math.cos(a);if(g)gab(rise,'x');swap=true;
  for(const k of[-1,1])B(c,k*(m+ov)/2,rise-(m+ov)/2*Math.tan(a)+t/2/Math.cos(a)+.02,-d/2,L,t,d+fz*2,0,0,0,-k*a,pat);swap=false;
  for(const k of[-1,1])for(const z of[fz+.02,-d-fz-.02])B(Bc,k*(m+ov)/2,rise-(m+ov)/2*Math.tan(a)+.03,z,L+.04,.22,.1,0,0,0,-k*a);if(ridge)bar(c,0,rise+t+.04,-d-fz,0,rise+t+.04,fz,.12,.12,7);return rise+t+.15; }
function hip(r,e,{pat=24,c=C,y=-.1,ww=w,dd=d,rg=null,lines=1}={}){ const x=ww/2+e,z0=(dd-d)/2+e,z1=-d-(dd-d)/2-e,zc=-d/2,g=rg??Math.max(.02,(ww-dd)/2+.25),P0=[[-x,y,z0],[x,y,z0],[x,y,z1],[-x,y,z1]],R1=[-g,r,zc],R2=[g,r,zc];
  quad(c,P0[0],P0[1],R2,R1,pat);quad(c,P0[2],P0[3],R1,R2,pat);swap=true;tri(c,[P0[1],P0[2],R2],pat);tri(c,[P0[3],P0[0],R1],pat);swap=false;B(Bc,0,y-.05,zc,x*2,.14,z0-z1);if(lines)for(const [a,b] of [[P0[0],R1],[P0[3],R1],[P0[1],R2],[P0[2],R2],[R1,R2]])if(Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])>.1)bar(Bc,...a,...b,.09);return r; }
const deck=(c=C,pat=0)=>{B(Bc,0,.06,-d/2,w+.36,.2,d+.36);B(c,0,.18,-d/2,w+.1,.06,d+.1,0,0,0,0,pat);}, around=(f)=>{at(0,.2,-.08,0,()=>f(w));at(0,.2,-d+.08,0,()=>f(w));for(const k of[-1,1])at(k*(m-.08),.2,-d/2,PI/2,()=>f(d));};
const paraA=(h=.7)=>around(L=>{B(A,0,h/2,0,L,h,.2,0,0,0,0,-1);B(C,0,h+.04,0,L+.12,.1,.32);});
const swallow=(y,z,L,c=cream,up=.62)=>{const f=u=>y+up*Math.abs(u)**3.2,n=12;for(let i=0;i<n;i++){const a=i/n*2-1,b=(i+1)/n*2-1;bar(c,a*L,f(a),z,b*L,f(b),z,.11,.11,6);bar(brickC,a*L*.97,f(a)-.17,z,b*L*.97,f(b)-.17,z,.09,.09,5);}for(const k of[-1,1])for(const q of[-.09,.09])bar(c,k*L,y+up,z+q*.4,k*(L+.42),y+up+.36,z+q*2,.07,.015);};
const ROOF=[
 ['瓦片斜頂',WS,14,8,0x306257,'g',()=>{B(Bc,0,.02,-d/2,w+.1,.16,d+.1);sideG(1.5,{ribs:1});rep(w,.7,x=>{for(const k of[-1,1])B(wood,x,-.28,-d/2+k*(d/2+.26),.1,.11,.42);});}],
 ['正面山牆',WS,14,8,0x306257,'f',()=>{const r=1.45;B(Bc,0,.06,.05,w,.16,.18);frontG(r);for(const k of[-1,1])B(Bc,k*m*.45,r*.3,.05,.11,r*.55,.12);D(Bc,0,r*.44,.05,.4,.4,.16,PI/2,0,16);D(gl,0,r*.44,.12,.31,.31,.05,PI/2,0,16);for(const q of[0,1])B(cream,0,r*.44,.16,q?.58:.05,q?.05:.58,.04);}],
 ['平頂木欄杆',WS,12,6,0x306257,'p',()=>{deck();around(RAIL.wood);for(const x of[-1,1])for(const z of[-.08,-d+.08])B(stoneC,x*(m-.08),.66,z,.24,.92,.24,0,0,0,0,2);}],
 ['平頂女兒牆',WS,4,14,0x306257,'p',()=>{deck(stoneC,2);paraA();B(A,0,1.06,-.08,1.9,.34,.24,0,0,0,0,-1);B(C,0,1.27,-.08,2.1,.1,.36);each(3,(i,u)=>B(Bc,u*.42,.62,.05,.17,.17,.07,0,0,0,PI/4));}],
 ['四坡尖頂',WS,18,10,0x306257,'h',()=>{hip(1.75,.5);for(const k of[-1,1])S(gold,k*Math.max(.02,(w-d)/2+.25),1.95,-d/2,.12,.18,.12,0,7);}],
 ['燕尾脊',TW,14,18,0xb5442e,'g',()=>{B(brickC,0,.04,-d/2,w+.1,.2,d+.1,0,0,0,0,3);sideG(1.3,{ridge:0,sd2:.2,ribs:1});swallow(1.55,-d/2,m+.3,cream,.5);for(const k of[-1,1]){const x=k*(m+.03);D(cream,x,.72,-d/2,.34,.34,.08,0,PI/2,12);D(jade,x+k*.05,.72,-d/2,.22,.22,.06,0,PI/2,8);}for(const u of[-.5,0,.5])D([red,jade,red][u*2+1],u*w*.55,1.42,-d/2+.12,.1,.1,.06,PI/2,0,8);}],
 ['馬背山牆',TW,12,18,0xb5442e,'g',()=>{sideG(1.15,{sd2:.02,ridge:0});bar(cream,-m,1.42,-d/2,m,1.42,-d/2,.12,.12,7);for(const k of[-1,1]){const n=14,H=u=>u<.62?.3+.95*u/.62:1.25+.42*Math.sqrt(1-((1-u)/.38)**2);const x0=k*(m+.04)-.11,x1=x0+.22;for(let i=0;i<n;i++){const z=t=>-d-.12+(d+.24)*t,a=i/n,b=(i+1)/n,h=t=>H(1-Math.abs(t*2-1)),q=[[-z(a),0],[-z(b),0],[-z(b),h(b)],[-z(a),h(a)]].reverse();ext(A,q,x0,x1,-1,'x');bar(cream,k*(m+.04),h(a)+.03,z(a),k*(m+.04),h(b)+.03,z(b),.13,.13,5);}D(jade,k*(m+.17),.95,-d/2,.24,.24,.06,0,PI/2,8);}}],
 ['紅瓦硬山',TW,12,16,0xa8452f,'g',()=>{sideG(1.35,{sd2:.0,ribs:1,rc:cream});for(const k of[-1,1]){const a=Math.atan(1.35/(d/2)),L=(d/2+.4)/Math.cos(a);for(const q of[-1,1])B(cream,k*(m+.06),1.35-(d/2+.4)/2*Math.tan(a)+.16,-d/2+q*(d/2+.4)/2,.2,.3,L,0,q*a);}rep(w,.45,x=>{for(const z of[.42,-d-.42])D(brickC,x,.02,z,.1,.1,.12,PI/2,0,8);});}],
 ['日式黑瓦',TW,18,12,0x4a525a,'h',()=>{const t=.62;hip(1.02,.62,{rg:m*.62,lines:0});at(0,.62,0,0,()=>{const D2=d;const a=Math.atan(1.02/(d*.3)),L=(d*.36)/Math.cos(a);for(const k of[-1,1])B(C,0,1.02-(d*.36)/2*Math.tan(a)+.08,-D2/2+k*d*.18,w*.74,.13,L,0,k*a,0,0,24);for(const k of[-1,1]){const x=k*w*.335;tri(milk,k>0?[[x,.0,-D2/2+d*.28],[x,0,-D2/2-d*.28],[x,1.0,-D2/2]]:[[x,0,-D2/2-d*.28],[x,.0,-D2/2+d*.28],[x,1.0,-D2/2]]);}bar(0x3b4147,-w*.4,1.2,-D2/2,w*.4,1.2,-D2/2,.14,.14,7);for(const k of[-1,1])B(0x3b4147,k*w*.4,1.28,-D2/2,.12,.36,.34);});}],
 ['鐵皮加蓋',TW,4,16,0x5f9a8e,'s',()=>{deck(0xbdb8ae,12);around(L=>{B(A,0,.3,0,L,.6,.16,0,0,0,0,-1);});for(const x of[-1,1])for(const [z,h] of [[-.15,1.75],[-d+.15,1.3]])B(iron,x*(m-.12),.2+h/2,z,.08,h,.08);B(C,0,1.86,-d/2,w+.5,.06,d+.7,0,-.11,0,0,13);B(iron,0,1.94,-.15,w,.07,.06);B(iron,0,1.5,-d+.15,w,.07,.06);B(0x86a9a0,-m*.45,.95,-d+.12,w*.5,1.1,.05,0,0,0,0,13);}],
 ['圓拱鐵皮',TW,4,16,0x7ea3a0,'b',()=>{B(Bc,0,.05,-d/2,w+.16,.16,d+.16);const r=m+.1,p=arcP(r,0,PI,12,0,.08,.62);swap=false;ext(A,arcP(m-.05,0,PI,12,0,.08,.6),-d+.05,-.05,-1);swap=true;for(let i=0;i<12;i++)quad(C,[p[i][0],p[i][1],.3],[p[i][0],p[i][1],-d-.3],[p[i+1][0],p[i+1][1],-d-.3],[p[i+1][0],p[i+1][1],.3],13);swap=false;for(const z of[.3,-d-.3])for(let i=0;i<12;i++)bar(Bc,...p[i],z,...p[i+1],z,.05);D(gl,0,.68,0,.32,.32,.1,PI/2,0,14);ring(Bc,0,.68,.05,.33,.04);}],
 ['單斜木頂',WS,14,4,0x8a5a3a,'s',()=>{ext(A,[[0,0],[d,0],[d,.35],[0,1.35]],-m,m,-1,'x');B(C,0,.98,-d/2,w+.6,.14,d+1,0,Math.atan(-1/d)*-1,0,0,18);B(Bc,0,1.32,.42,w+.6,.18,.08);each(3,(i,u)=>{B(cream,u*w*.29,.72,.02,w*.24,.56,.08);B(gl,u*w*.29,.72,.05,w*.21,.46,.08);});}],
 ['茅草頂',TW,16,2,0xc9a45e,'h',()=>{for(const [y,e,r] of [[-.22,.62,1.62],[0,.5,1.82],[.2,.36,2.0]])hip(r,e,{pat:25,y,lines:0});for(const k of[-1,0,1])bar(wood,k*.28-.3,1.86,-d/2-.35,k*.28+.3,2.3,-d/2+.35,.05);bar(0xa9854a,-.7,2.05,-d/2,.7,2.05,-d/2,.17,.17,7);}],
 ['部落石板頂',TW,8,20,0x62686c,'g',()=>{sideG(.95,{pat:15,t:.18,ridge:0,ov:.6});each(7,(i,u)=>B(0x51575b,u*w/6.4,1.22,-d/2,w/6.8,.1,.7,0,0,0,(i%2-.5)*.06,15));for(const k of[-1,1])B(wood,k*(m+.2),.55,-d/2,.12,1.2,.12);}],
 ['老虎窗斜頂',OT,20,10,0x7b3d31,'g',()=>{sideG(1.7,{ribs:0});for(const k of[-1,1])at(k*w*.24,.36,-.12,0,()=>{B(A,0,.42,-.45,.94,.84,1.0,0,0,0,0,-1);ext(A,[[-.47,.84],[.47,.84],[0,1.2]],-.9,.04,-1);B(Bc,0,.42,.06,.66,.68,.06);B(gl,0,.42,.09,.54,.56,.05);mun(.54,.56,2,2,.42,Bc,.12);for(const q of[-1,1])B(C,q*.31,1.06,-.42,.78,.09,1.14,0,0,0,-q*.64);});}],
 ['雙折穀倉頂',OT,18,8,0x944229,'f',()=>{const p=[[-m,0],[m,0],[m*.66,.95],[0,1.6],[-m*.66,.95]];ext(A,p,-d+.02,-.02,-1);swap=true;for(const k of[-1,1])for(const [a,b] of [[[m+.12,-.12],[m*.66,.98]],[[m*.7,.93],[0,1.64]]]){const L=Math.hypot(b[0]-a[0],b[1]-a[1]);B(C,k*(a[0]+b[0])/2,(a[1]+b[1])/2+.06,-d/2,L+.06,.13,d+.7,0,0,0,-k*Math.atan2(b[1]-a[1],a[0]-b[0]),24);}swap=false;B(Bc,0,.05,.03,w,.14,.14);B(cream,0,.72,.0,.96,.9,.1);B(gl,0,.72,.04,.8,.74,.08);mun(.8,.74,2,2,.72,Bc,.09);}],
 ['洋樓山頭',TW,6,24,0x9a4a38,'p',()=>{deck(stoneC,2);paraA(.55);const p=[[-1.55,0],[1.55,0],[1.5,.55],[1.05,.72],[.86,1.12],[0,1.62],[-.86,1.12],[-1.05,.72],[-1.5,.55]];ext(A,p,-.2,.02,-1);p.slice(2).forEach((q,i)=>{const n=p[i+3];if(n)bar(cream,q[0],q[1]+.2-.2,-.08,n[0],n[1],-.08,.1,.1,6);});D(cream,0,.86,.03,.42,.42,.08,PI/2,0,18);D(C,0,.86,.06,.33,.33,.08,PI/2,0,18);for(let i=0;i<8;i++)S(gold,.24*Math.cos(i*PI/4),.86+.24*Math.sin(i*PI/4),.11,.05,.05,.03,0,5);S(cream,0,1.78,-.08,.15,.2,.15,0,8);for(const k of[-1,1]){B(cream,k*(m-.12),.95,-.1,.3,.5,.3);S(cream,k*(m-.12),1.32,-.1,.17,.2,.17,0,8);for(const x of[.75,1.2])B(cream,k*x,.3,.04,.12,.42,.06);}}],
 ['空中花園',OT,12,10,0x9cc46a,'p',()=>{deck(0x9cc46a,27);around(L=>{B(wood,0,.24,0,L,.48,.3,0,0,0,0,18);rep(L,.42,(x,i)=>{puff([leafG,0x81ab3b,0x3f7d48][i%3],x,.58,0,.27,.26,.26);if(i%2)S([0xff8a9a,0xffe46f][i%4>1?1:0],x,.82,.06,.08,.08,.08,0,5);});});at(m*.35,.2,-d*.6,0,()=>{B(wood,0,.4,0,1.1,.07,.6);for(const x of[-.45,.45])B(wood,x,.2,0,.08,.4,.5);});at(-m*.4,.2,-d*.55,0,()=>{B(stoneC,0,.16,0,.9,.32,.9,0,0,0,0,2);for(let i=0;i<5;i++)puff(i%2?leafG:0x6ba84a,.25*Math.cos(i*2.4),.5+.1*i,.25*Math.sin(i*2.4),.34,.28,.34);});}],
 ['涼亭露台',OT,20,6,0x8a5a3a,'p',()=>{deck(0xb07a48,28);around(RAIL.cross);for(const x of[-1,1])for(const z of[-.2,-d+.2])B(wood,x*(m-.2),1.2,z,.14,2.1,.14);for(const z of[-.2,-d+.2])B(wood,0,2.26,z,w+.3,.14,.12);rep(w+.2,.42,x=>B(C,x,2.38,-d/2,.09,.12,d+.5));}],
 ['溫室玻璃頂',OT,10,18,0xfff5db,'f',()=>{const r=1.5;frontG(r,{c:0xa8d6de,pat:0,t:.06,g:0,ridge:0});ext(0x9fcdd6,[[-m,0],[m,0],[0,r]],-d+.02,-.02);const a=Math.atan(r/m);for(let i=0;i<=5;i++){const z=.3-i*(d+.6)/5;for(const k of[-1,1])bar(C,k*(m+.42),-.42*Math.tan(a)+.12,z,0,r+.12,z,.045);}for(const k of[-1,1])for(const u of[.35,.7])bar(C,k*(m+.42)*(1-u),r*u+.0+(u-1)*.42*Math.tan(a)*0+.14,.32,k*(m+.42)*(1-u),r*u+.14,-d-.32,.035);bar(C,0,r+.14,-d-.4,0,r+.14,.4,.09);for(const x of[-.5,0,.5])B(C,x*w*.6,r*(1-Math.abs(x)*1.2)/2,.02,.06,r*(1-Math.abs(x)*1.2),.05);B(C,0,.05,0,w,.12,.12);}],
 ['四角攢尖亭',TW,18,12,0x3c6971,'h',()=>{const n=5,f=t=>[ (m+.62)*(1-t),-.12+2.5*t**1.7],g2=t=>(d/2+.62)*(1-t);for(let i=0;i<n;i++){const a=i/n*.97,b=(i+1)/n*.97,[x0,y0]=f(a),[x1,y1]=f(b),z0=g2(a),z1=g2(b),c=-d/2;quad(C,[-x0,y0,c+z0],[x0,y0,c+z0],[x1,y1,c+z1],[-x1,y1,c+z1],24);quad(C,[x0,y0,c-z0],[-x0,y0,c-z0],[-x1,y1,c-z1],[x1,y1,c-z1],24);swap=true;quad(C,[x0,y0,c+z0],[x0,y0,c-z0],[x1,y1,c-z1],[x1,y1,c+z1],24);quad(C,[-x0,y0,c-z0],[-x0,y0,c+z0],[-x1,y1,c+z1],[-x1,y1,c-z1],24);swap=false;for(const k of[-1,1])for(const q of[-1,1])bar(cream,k*x0,y0,c+q*z0,k*x1,y1,c+q*z1,.07);}for(const k of[-1,1])for(const q of[-1,1])bar(cream,k*(m+.6),-.1,-d/2+q*(d/2+.6),k*(m+.86),.16,-d/2+q*(d/2+.86),.06,.02);B(Bc,0,-.14,-d/2,w+1.1,.12,d+1.1);D(gold,0,2.36,-d/2,.1,.2,.3,0,0,8);S(red,0,2.62,-d/2,.16,.18,.16,0,8);}],
 ['圓頂',OT,8,22,0x4f8f86,'b',()=>{deck(stoneC,2);around(L=>B(cream,0,.16,0,L,.32,.2));const r=Math.min(m,d/2)-.18;D(cream,0,.62,-d/2,r,r,.9,0,0,18);for(let i=0;i<8;i++){const a=i*PI/4+PI/8;at(Math.sin(a)*(r+.01),.64,-d/2+Math.cos(a)*(r+.01),a,()=>{B(Bc,0,0,0,.42,.62,.05);B(gl,0,0,.03,.32,.52,.05);});}D(Bc,0,1.1,-d/2,r+.1,r+.1,.12,0,0,18);hemi(C,0,1.14,-d/2,r+.02,r*.86,0);S(gold,0,1.3+r*.86,-d/2,.12,.26,.12,0,8);}],
 ['蝴蝶頂',OT,14,8,0x59606a,'s',()=>{ext(A,[[-m,0],[0,0],[0,.35],[-m,1.15]],-d+.02,-.02,-1);ext(A,[[0,0],[m,0],[m,1.15],[0,.35]],-d+.02,-.02,-1);swap=true;for(const k of[-1,1])B(C,k*(m+.4)/2,.86,-d/2,(m+.45)/Math.cos(.365),.13,d+.9,0,0,0,k*.365,18);swap=false;B(Bc,0,.5,.44,.3,.16,.1);for(const k of[-1,1]){const p=[[k*.3,.5],[k*(m-.2),.5],[k*(m-.2),1.02],[k*.3,.52]];ext(gl,k>0?p:p.reverse(),-.05,.03);}}],
 ['大窗閣樓',OT,16,10,0x455a73,'f',()=>{const r=2.05;frontG(r);const k=.74;ext(cream,[[-m*k-.1,.1],[m*k+.1,.1],[0,r*k+.22]],-.05,.05);ext(gl,[[-m*k,.17],[m*k,.17],[0,r*k+.1]],0,.09);for(const x of[-.35,0,.35])B(Bc,x*w*.6,.1+r*k*(1-Math.abs(x)*1.55)/2,.1,.06,r*k*(1-Math.abs(x)*1.55),.05);B(Bc,0,.66,.1,w*.5,.06,.05);}],
 ['雙重簷',TW,22,16,0x306257,'h',()=>{hip(.72,.62,{rg:m*.5});B(A,0,.95,-d/2,w*.62,.7,d*.62,0,0,0,0,-1);each(4,(i,u)=>B(gl,u*w*.14,1.0,-d/2+d*.31,.34,.36,.06));at(0,1.32,0,0,()=>{hip(1.15,.5,{ww:w*.62,dd:d*.62});for(const k of[-1,1])S(gold,k*.3,1.3,-d/2,.1,.16,.1,0,7);});for(const k of[-1,1])for(const q of[0,1])bar(gold,k*(m+.6),-.08,q?.6:-d-.6,k*(m+.8),.14,q?.8:-d-.8,.05,.015);}]
].map(q=>({n:q[0],g:q[1],c:[q[2],q[3]],def:q[4],far:q[5],f:q[6]}));
const FLAT=i=>[2,3,16,17,18].includes(i);
const RTOP=[1.72,1.62,.2,.2,1.75,2.0,1.45,1.55,1.85,2.0,1.4,1.4,2.2,1.25,1.95,1.75,.2,.2,.2,1.7,2.8,3.0,1.3,2.25,2.5];
/* 屋頂上的東西：放在平頂上，或騎在屋脊上 */
const TOPDEC=[
 ['煙囪',0,8,0,()=>{B(stoneC,0,.3,0,.56,1.9,.54,0,0,0,0,2);B(cream,0,1.28,0,.7,.13,.68);B(dark,0,1.4,0,.4,.14,.38);}],
 ['風向雞',2,1,0,()=>{D(iron,0,.5,0,.03,.04,1.1,0,0,6);B(iron,0,.8,0,.62,.04,.04);S(gold,-.02,1.12,0,.17,.14,.06,0,8);S(gold,.13,1.25,0,.08,.09,.05,0,7);ext(red,[[-.36,1.34],[-.2,1.0],[-.08,1.12]],-.02,.02);ext(gold,[[.2,1.24],[.3,1.22],[.2,1.29]],-.02,.02);}],
 ['木桶水塔',12,2,1,()=>{for(const x of[-.3,.3])for(const z of[-.3,.3])B(wood,x,.2,z,.1,.4,.1);D(0xb0713d,0,.85,0,.5,.55,.95,0,0,12);for(const y of[.55,1.15])D(iron,0,y,0,.555,.565,.07,0,0,12);D(Bc,0,1.5,0,.06,.62,.36,0,0,12);}],
 ['不鏽鋼水塔',0,12,1,()=>{for(const x of[-.35,.35])for(const z of[-.35,.35])B(iron,x,.22,z,.06,.44,.06);D(silver,0,.95,0,.52,.52,1.0,0,0,16);for(const y of[.6,.95,1.3])D(0xe3eaec,0,y,0,.545,.545,.06,0,0,16);hemi(silver,0,1.45,0,.52,.26);D(0x8d999e,0,1.72,0,.13,.13,.08,0,0,10);bar(silver,.5,1.3,.1,.62,.1,.1,.025);}],
 ['太陽能板',0,14,1,()=>{for(const k of[-1,1])at(k*.55,0,0,0,()=>{B(silver,0,.5,0,1.0,.05,1.3,0,.45);B(0x274a78,0,.535,0,.92,.04,1.22,0,.45);for(const u of[-.3,0,.3])B(0x86a9cf,0,.56-u*.44,u*.98,.92,.012,.025,0,.45);B(iron,0,.35,-.45,.06,.7,.06);});}],
 ['魚骨天線',0,3,0,()=>{D(silver,0,.75,0,.02,.025,1.6,0,0,5);B(silver,0,1.4,0,1.1,.025,.025);each(7,(i,u)=>B(silver,u*.17,1.4,0,.018,.018,.62-.04*i));}],
 ['鴿舍',12,0,1,()=>{for(const x of[-.5,.5])for(const z of[-.3,.3])B(wood,x,.35,z,.08,.7,.08);B(0x86a9a0,0,1.05,0,1.24,.8,.8);each(4,(i,u)=>{B(cream,u*.3,1.05,.41,.24,.6,.03);B(dark,u*.3,1.05,.42,.18,.5,.03);});B(C,0,1.55,.05,1.44,.07,1.05,0,.16,0,0,13);for(const x of[-.3,.35]){S(milk,x,1.7,.2,.1,.08,.14,0,6);S(milk,x,1.8,.3,.06,.06,.06,0,6);}}],
 ['屋頂小花圃',8,2,1,()=>{for(const k of[-1,1])at(0,0,k*.35,0,()=>flowers(0,.13,0,1.4,null,wood));}],
 ['曬衣架',5,0,1,()=>{for(const k of[-1,1])B(silver,k*.75,.8,0,.05,1.6,.05);bar(bamboo,-.85,1.55,0,.85,1.55,0,.025);[0xf4f1e6,0x6f9dc4,0xe58a86,0xf2c65e].forEach((c,i)=>B(c,(i-1.5)*.38,1.2,0,.32,.6,.03));}],
 ['星星燈架',4,1,0,()=>{D(iron,0,.5,0,.03,.04,1.1,0,0,6);for(let i=0;i<5;i++)ext(0xffe27a,[[0,0],[.12*Math.cos(1.57+i*1.2566-.63),.12*Math.sin(1.57+i*1.2566-.63)],[.32*Math.cos(1.57+i*1.2566),.32*Math.sin(1.57+i*1.2566)],[.12*Math.cos(1.57+i*1.2566+.63),.12*Math.sin(1.57+i*1.2566+.63)]].map(p=>[p[0],p[1]+1.3]),-.05,.05);}],
 ['曬太陽的貓',2,0,0,()=>{const c=0x8d8580,k=0x5e5753;ball(c,-.06,.13,0,.27,.135,.15);ball(c,-.22,.13,.0,.15,.14,.16);ball(milk,.13,.09,.03,.1,.075,.1);for(const z of[-.05,.06]){bar(c,.12,.05,z,.3,.035,z+.02,.036,.034,7);ball(milk,.32,.034,z+.02,.04,.03,.034);}
   for(const [x,a,b] of [[-.27,.139,.157],[-.15,.136,.15],[-.03,.139,.153],[.07,.124,.135]])ball(k,x,.136,0,.014,a,b);catHead(.2,.24,.02,.95,c,k);const t=[[-.34,.1,-.02],[-.43,.05,.08],[-.38,.04,.19],[-.24,.04,.23],[-.12,.05,.22]];for(let i=1;i<5;i++)bar(i%2?c:k,...t[i-1],...t[i],.034,.032,7);for(const p of t)ball(c,...p,.033,.033,.033);}]
].map(q=>({n:q[0],g:OT,c:[q[1],q[2]],flat:q[3],f:q[4]}));

/* ---- 牆上的裝飾：每層樓各自挑。q＝{fl 樓層, win 窗的 x, dx 門的 x, k 門在哪邊} ---- */
const wins=(q,f)=>q.win.forEach(x=>at(x,1.5,0,0,f)), pair=(q,y,f)=>{for(const k of[-1,1])at(q.fl?k*(m-.2):q.dx+k*.88,y,0,0,()=>f(k));}, mid=(q,y,f)=>at(q.fl?0:q.dx-q.k*.88,y,0,0,f), cor=(q,y,f)=>at(-q.k*(m-.17),y,0,0,f), side=(q,y,z,f)=>at(q.k*(m+.02),y,z,q.k*PI/2,f), belt=(y,f)=>at(0,y,.03,0,f);
const swag=(y0,dip,n,f)=>{for(let i=0;i<n;i++){const u=(i+.5)/n*2-1,s=Math.abs(((i+.5)/n*3)%1*2-1);f(u*m,y0-dip*(1-s*s),i);}};
const signK=q=>!q.fl&&q.F&&q.F.d>>4&1?-q.k:q.k; /* 一樓有信箱的話，招牌掛另一邊，字才不會被信箱擋住 */
const DEC=[
 ['壁燈',OT,1,1,q=>mid(q,1.8,()=>{B(iron,0,.22,.1,.07,.34,.24);B(0xffe9a0,0,0,.22,.18,.24,.2);for(const a of[-1,1])B(gold,a*.1,0,.22,.03,.27,.23);B(iron,0,.17,.22,.29,.08,.27);B(iron,0,-.15,.22,.25,.06,.23);})],
 ['窗台花',OT,4,0,q=>wins(q,()=>flowers(0,-.78,.32,1.4))],
 ['爬藤',OT,2,0,q=>{const k=q.k,H=2.62;for(let i=0;i<3;i++)vine(climb(-k*(m-.1-i*.1),0,H-.25*i,.06,.07,i*2,k*.12),{g:.085,s:.17});
   /* 沿著樓板橫著長過去，再垂幾條下來 */
   const X0=-k*(m-.15),h2=Array.from({length:9},(_,i)=>[X0+k*i*.2,H-.12+.05*Math.sin(i*1.4),.07]);vine(h2,{g:.08,s:.16});for(const [a,l] of [[.35,.42],[.75,.62],[1.15,.3],[1.5,.5]])vine(droop(X0+k*a,H-.12,.08,l,.06,k*.05),{g:.085,s:.13});
   /* 轉角繞到側面的牆 */
   at(-k*(m+.0),0,0,-k*PI/2,()=>{for(let i=0;i<4;i++)vine(climb(-k*(.1+i*.22),0,[H,2.2,1.65,1.0][i],.06,.08,i*1.7+1,-k*.16),{g:.09,s:.17});});}],
 ['紅燈籠',TW,2,0,q=>pair(q,1.95,()=>{B(iron,0,.42,.16,.05,.05,.42);glow(()=>{D(0xe0442e,0,0,.34,.2,.2,.3,0,0,10);S(0xe0442e,0,0,.34,.26,.24,.26,0,9);});for(const y of[-.21,.21])D(gold,0,y,.34,.14,.14,.06,0,0,8);D(gold,0,-.4,.34,.02,.05,.24,0,0,5);})],
 ['門口信箱',OT,3,0,q=>q.fl||at(q.dx+q.k*.9,0,.95,0,()=>{B(wood,0,.5,0,.1,1,.1);B(C,0,1.08,.03,.36,.3,.5);B(cream,0,1.1,.29,.24,.05,.02);B(gold,.2,1.2,.05,.04,.22,.06);})],
 ['冷氣機',TW,0,5,q=>side(q,2.05,-.75,()=>{B(0xdfe3df,0,0,.22,.86,.56,.4);D(iron,-.14,0,.43,.2,.2,.02,PI/2,0,12);for(let i=0;i<3;i++)B(0x9aa4a4,.27,-.14+i*.14,.43,.2,.04,.02);for(const k of[-1,1])B(iron,k*.3,-.32,.2,.05,.06,.42);bar(cream,.4,-.2,.05,.4,-1.4,.05,.03);})],
 ['春聯',TW,1,0,q=>q.fl?wins(q,()=>{for(const k of[-1,1])B(red,k*.86,.1,.12,.17,1.1,.02);}):pair(q,1.2,()=>{B(red,0,.0,.14,.2,1.5,.02);each(5,(i,u)=>B(gold,0,u*.27,.155,.09,.12,.01));})],
 ['八卦鏡',TW,1,1,q=>mid(q,2.35,()=>{D(gold,0,0,.1,.24,.24,.06,PI/2,0,8);D(red,0,0,.13,.2,.2,.05,PI/2,0,8);D(0xdbe9ec,0,0,.16,.11,.11,.05,PI/2,0,14);})],
 ['木匾額',TW,4,0,q=>at(0,q.eave?2.25:q.fl?2.4:2.6,q.eave?.13:.03,0,()=>{B(gold,0,0,.1,1.72,.54,.08);B(0x5a2a1c,0,0,.13,1.6,.43,.07);const s=(q.F&&q.F.q)||TXT0[0];at(0,0,.168,0,()=>write(s,gold,.4,.5));},q.eave?.84:1)],
 ['直式招牌',TW,3,3,q=>at(signK(q)*(m-.05),1.55,0,0,()=>{const F=q.F||{},s=F.s||TXT0[1],n=[...s].length;B(iron,.0,.7,.3,.05,.05,.6);B(iron,0,-.5,.3,.05,.05,.6);glow(()=>{B(F.sf>=0?F.sf:gold,0,.08,.6,.13,1.72,.68);B(F.sc>=0?F.sc:C,0,.08,.6,.18,1.58,.54);});for(const k of[-1,1])at(k*.093,.08,.6,k*PI/2,()=>write(s,F.st>=0?F.st:milk,Math.min(.47,1.5/n),Math.min(.5,1.5/n),1));})],
 ['電錶箱',TW,0,3,q=>side(q,1.35,-.35,()=>{for(const k of[-1,1]){B(0xc8cdc8,k*.17,0,.08,.28,.4,.16);D(0x9fc4cc,k*.17,.06,.17,.09,.09,.03,PI/2,0,10);}bar(0x9aa4a4,0,.2,.05,0,1.2,.05,.025);})],
 ['盆栽架',TW,4,0,q=>wins(q,()=>{B(iron,0,-.98,.3,1.4,.04,.5);for(const k of[-1,1])bar(iron,k*.6,-1.25,.05,k*.6,-1,.5,.02);each(4,(i,u)=>{D([brickC,0x5b8fc2,brickC,jade][i],u*.33,-.84,.32,.12,.09,.22,0,0,8);puff(i%2?leafG:0x81ab3b,u*.33,-.64,.32,.15,.17,.15);});})],
 ['曬衣桿',TW,2,0,q=>wins(q,()=>{bar(bamboo,-.8,-.78,.62,.8,-.78,.62,.022);for(const k of[-1,1])bar(iron,k*.66,-.8,.05,k*.66,-.76,.66,.018);[0xf4f1e6,0xe58a86,0x6f9dc4].forEach((c,i)=>B(c,(i-1)*.42,-1.04,.62,.3,.46,.025));})],
 ['小耳朵',TW,0,4,q=>side(q,2.2,-d+.8,()=>{bar(iron,0,-.2,0,0,0,.3,.03);emit(pr('h',()=>new T.SphereGeometry(1,16,6,0,PI*2,0,PI/2)),.36,.16,.36,0,0,.34,-1.0,0,0,silver,0);bar(iron,0,0,.34,0,.22,.7,.015);S(iron,0,.22,.7,.05,.05,.05,0,5);})],
 ['九重葛',TW,4,0,q=>{const pk=[0xd92f7d,0xe85a9e,0xc2246c,0xf07fb2],k=q.k;
   /* 一樓從牆角長出木質的主幹，往上爬到簷下再散開 */
   if(!q.fl){for(const [a,r] of [[0,.035],[1.8,.022]])vine(climb(-k*(m-.16),0,2.5,.09,.05,a),{g:.42,s:.15,kind:'leaf',r,stem:0x7a5a3e});}
   at(0,q.fl?2.08:2.52,.03,0,()=>{for(const z of[.08,.22])vine(Array.from({length:15},(_,i)=>[(i/14-.5)*w,.04+.05*Math.sin(i*1.9+z*20),z]),{g:.13,s:.15,kind:'leaf',r:.017,stem:0x7a5a3e});
   /* 拱出去再垂下來的枝條，花開在枝條外半段，越往末端越密 */
   rep(w,.38,(x,i)=>{const L=.32+.5*Math.abs(Math.sin(i*2.3+.8)),sw=.16*Math.sin(i*2.9),o=.3+.1*Math.sin(i*1.7),P1=t=>[x+sw*t,.08+.16*Math.sin(Math.min(1,t*2.2)*PI*.5)-L*t*t*1.25,.1+o*Math.sin(t*1.75)],pts=[0,.2,.4,.6,.8,1].map(P1);for(let j=1;j<6;j++)bar(0x6f7a3c,...pts[j-1],...pts[j],.011,.009,4);
     for(let j=0;j<4;j++){const p=P1(.08+j*.13);leaf1('leaf',GREEN[(i+j)%5],p[0]+(j%2?.05:-.05),p[1]+.06,p[2]+.03,.15,-.8,(rnd()-.5)*2,(j%2?1:-1)*.6,.9+.2*rnd());}
     for(let j=0;j<13;j++){const t=.2+.8*j/12,p=P1(t),e=.05+.045*t;bract(pk[(i*2+j+(j>>2))%4],p[0]+(rnd()-.5)*2.6*e,p[1]+(rnd()-.5)*1.7*e,p[2]+(rnd()-.3)*1.6*e,.115+.025*rnd());}});
   rep(w,.24,(x,i)=>{bract(pk[i%4],x,.16+.05*Math.sin(i*2),.16+.07*Math.sin(i*3.1),.13,undefined,-1.0);});});}],
 ['彩色燈串',OT,1,1,q=>belt(2.62,()=>{swag(0,.32,24,(x,y,i)=>glow(()=>S([0xffd45a,0xff7a6a,0x7fd0c0,0x8fb4ff][i%4],x,y,.12,.055,.07,.055,0,5)));})],
 ['廟會燈排',TW,4,0,q=>belt(2.5,()=>{B(iron,0,.12,.2,w,.03,.03);rep(w,.5,(x,i)=>{glow(()=>S(i%2?0xffd45a:0xe0442e,x,-.1,.2,.17,.16,.17,0,8));D(gold,x,.06,.2,.08,.08,.04,0,0,6);D(gold,x,-.26,.2,.08,.08,.04,0,0,6);});})],
 ['花磚腰帶',TW,0,6,()=>belt(.62,()=>{B(0xe9b9a4,0,0,.03,w+.02,.36,.05,0,0,0,0,11);})],
 ['浮雕花飾',TW,0,8,()=>belt(2.5,()=>{B(cream,0,0,.03,w,.34,.07);rep(w,.6,(x,i)=>{for(let j=0;j<6;j++)S(i%2?0xe58a86:0x6f9dc4,x+.09*Math.cos(j*1.05),.09*Math.sin(j*1.05),.09,.05,.05,.03,0,5);S(gold,x,0,.1,.05,.05,.03,0,5);for(const k of[-1,1])S(jade,x+k*.2,-.03,.08,.09,.035,.03,k*.5,5);});})],
 ['水管',TW,0,2,q=>at(q.k*(m-.03),0,.12,0,()=>{D(0x9aa4a4,0,1.35,0,.05,.05,2.7,0,0,7);for(const y of[.5,1.4,2.3])D(iron,0,y,0,.07,.07,.06,0,0,7);})],
 ['燕子窩',TW,1,0,q=>at(q.fl?.0:q.dx-q.k*.88,2.5,0,0,()=>{S(0x9a7a56,0,0,.14,.22,.15,.16,0,8);for(const k of[-1,0,1]){S(0x2f3a4a,k*.1,.12,.2,.05,.05,.05,0,6);S(0xf3a03c,k*.1,.11,.255,.018,.015,.02,0,5);}})],
 ['門牌',TW,0,1,q=>pair(q,1.55,k=>{if(k>0){B(0x2f6f9c,0,.35,.16,.3,.2,.03);each(3,(i,u)=>B(milk,u*.08,.35,.18,.045,.1,.01));}})],
 ['風鈴',OT,1,1,q=>wins(q,()=>{bar(milk,.45,.86,.35,.45,.6,.35,.008);hemi(0x9fd3dc,.45,.42,.35,.12,.17);B(0xe58a86,.45,.2,.35,.1,.26,.01);})],
 ['鳥籠',OT,3,0,q=>cor(q,1.9,()=>{B(iron,0,.42,.2,.04,.04,.44);for(let i=0;i<8;i++){const a=i*PI/4;bar(bamboo,.17*Math.cos(a),-.2,.4+.17*Math.sin(a),.17*Math.cos(a),.12,.4+.17*Math.sin(a),.01);bar(bamboo,.17*Math.cos(a),.12,.4+.17*Math.sin(a),0,.32,.4,.01);}D(bamboo,0,-.2,.4,.18,.18,.03,0,0,10);S(0x7fc05a,0,-.03,.4,.06,.08,.06,0,6);})],
 ['晴天娃娃',OT,1,0,q=>wins(q,()=>{S(milk,-.45,.55,.32,.11,.11,.11,0,8);D(milk,-.45,.34,.32,.05,.16,.28,0,0,8);B(red,-.45,.46,.32,.16,.03,.16);for(const k of[-1,1])S(iron,-.45+k*.04,.57,.42,.013,.018,.01,0,5);})],
 ['花圈',OT,2,0,q=>(q.fl?mid(q,1.7,wreath):at(q.dx,1.7,.12,0,wreath))],
 ['木百葉飾板',WS,5,0,q=>wins(q,()=>{for(const k of[-1,1]){B(Bc,k*.92,0,.05,.26,1.5,.07);each(7,(i,u)=>B(Bc,k*.92,u*.2,.1,.2,.06,.04,0,.5));}})],
 ['石砌牆角',WS,0,8,()=>{for(const k of[-1,1])each(7,(i,u)=>B(stoneC,k*(m-.12-(i%2)*.05),1.33+u*.37,.043,.36+(i%2)*.12,.34,.18,0,0,0,0,2));}],
 ['吊盆',OT,3,0,q=>pair(q,2.0,()=>{B(iron,0,.42,.2,.03,.03,.4);for(const x of[-.1,.1])bar(milk,x,.02,.36,0,.42,.36,.008);D(brickC,0,-.06,.36,.17,.12,.18,0,0,9);for(let i=0;i<9;i++){const a=i*.698;leaf1('leaf',GREEN[i%5],.08*Math.sin(a),.08,.36+.08*Math.cos(a),.2,-.9,a,0,.9+.2*rnd());}
   for(let i=0;i<8;i++){const a=i*.785;at(0,0,.36,a,()=>vine(droop(0,.04,.13,.24+.26*Math.abs(Math.sin(i*2.1)),.1),{g:.075,s:.09,r:.006,cols:[0x6ba84a,0x86b24d,0x5c9a48]}));if(i%2)bloom5(i%4===1?0xff8a9a:0xfff0f4,.16*Math.sin(a),.05,.36+.16*Math.cos(a),.075,a);}})],
 ['窗邊的貓',OT,1,0,q=>q.win.slice(0,1).forEach(x=>at(x,.66,.22,0,()=>{const c=0xe8963f,k=0xb9641f;
   ball(c,0,.12,-.03,.135,.13,.13);ball(c,0,.24,.0,.095,.15,.09);ball(milk,0,.235,.05,.06,.115,.052);for(const e of[-1,1]){ball(c,e*.085,.07,.05,.06,.07,.1);D(c,e*.04,.1,.085,.026,.03,.2,0,0,8);ball(milk,e*.042,.016,.105,.036,.022,.045);}
   for(const [y,a,b] of [[.13,.139,.128],[.21,.113,.094],[.29,.095,.084]])ball(k,0,y,-.035,a,.013,b);catHead(0,.44,.03,.25,c,k);
   const t=[[.1,.05,-.04],[.21,.02,.02],[.27,-.09,.06],[.27,-.22,.07],[.21,-.32,.07],[.13,-.33,.07]];for(let i=1;i<6;i++){bar(i===5?milk:i%2?c:k,...t[i-1],...t[i],.03,.028,7);ball(i===5?milk:i%2?c:k,...t[i],.029,.029,.029);}},1.12))]
].map(q=>({n:q[0],g:q[1],c:[q[2],q[3]],f:q[4]}));
function wreath(){for(let i=0;i<10;i++){const a=i*.628;puff(i%2?0x3f7d48:0x5f9c47,.24*Math.cos(a),.24*Math.sin(a),.1,.1,.1,.07);if(i%3===0)S(red,.24*Math.cos(a),.24*Math.sin(a),.17,.035,.035,.03,0,5);}for(const k of[-1,1])S(red,k*.09,-.24,.16,.1,.06,.04,k*.4,6);}

/* ---- 圍籬：一段一公尺，原點在中間，正面朝 +z ---- */
const F1=k=>()=>RAIL[k](1);
const FENCE=[
 ['白木籬',WS,10,0,['b',milk,.6],()=>{each(4,(i,u)=>{B(milk,u*.25,.4,0,.14,.72,.05);B(milk,u*.25,.76,0,.1,.1,.05,0,0,0,PI/4);});for(const y of[.24,.56])B(milk,0,y,-.04,1.01,.08,.05);}],
 ['石矮牆',WS,0,16,['b',stoneC,.66],()=>{B(stoneC,0,.3,0,1.01,.6,.26,0,0,0,0,2);B(0xcfc5b2,0,.63,0,1.02,.09,.34);}],
 ['綠籬',OT,4,0,['b',0x4f8f45,.76],()=>hedge([0x4f8f45,0x5f9f48,0x47873f,0x6ba84a,0x3f7d48],.8)],
 ['原木柵欄',WS,12,0,['b',wood,.62],()=>{B(wood,-.46,.42,0,.13,.84,.13);for(const y of[.3,.62])bar(0xa8683a,-.52,y,0,.52,y,0,.055);}],
 ['紅磚矮牆',TW,0,14,['b',brickC,.72],()=>{B(brickC,0,.32,0,1.01,.64,.22,0,0,0,0,3);each(4,(i,u)=>B(brickC,u*.25,.69,0,.21,.1,.26,0,0,0,0,3));}],
 ['花格磚牆',TW,0,16,['b',0xc8693f,.9],F1('lattice')],
 ['咾咕石牆',TW,0,16,['b',0xd8cfba,.72],()=>{B(0xd8cfba,0,.34,0,1.01,.68,.32,0,0,0,0,16);for(const x of[-.3,.1,.36])S(0xcfc4ac,x,.7,0,.16,.1,.15,0,7);}],
 ['竹籬笆',TW,8,0,['b',bamboo,.8],F1('bamboo')],
 ['綠竹節欄杆',TW,0,16,['b',jade,.9],F1('jade')],
 ['鐵花圍欄',TW,1,14,['b',iron,.5],F1('iron')],
 ['馬賽克矮牆',TW,0,14,['b',0x8fb3a8,.9],F1('mosaic')],
 ['空心磚牆',TW,0,10,['b',0xb9b7b0,.76],()=>{for(let j=0;j<4;j++)each(3,(i,u)=>{const x=u*.333+(j%2?.08:-.08);B(0xb3b1aa,x,.1+j*.19,0,.315,.18,.2);B(0x77756f,x,.1+j*.19,.101,.2,.09,.004);});}],
 ['洗石子牆',TW,0,12,['b',0xb9b1a2,.74],()=>{B(0xb9b1a2,0,.35,0,1.01,.7,.2,0,0,0,0,9);B(cream,0,.73,0,1.02,.07,.26);}],
 ['白牆瓦頂',TW,2,18,['b',0xf1ece0,1.0],()=>{B(0xf1ece0,0,.42,0,1.01,.84,.2);B(stoneC,0,.08,0,1.01,.16,.24,0,0,0,0,2);for(const k of[-1,1])B(0x4a525a,0,.92,k*.13,1.02,.06,.32,0,k*.42,0,0,24);bar(0x4a525a,-.51,1.02,0,.51,1.02,0,.05);}],
 ['朱槿花籬',TW,5,0,['b',0x3f7d48,.86],()=>hedge([0x3f7d48,0x4f8f45,0x47873f,0x5f9f48],.88,1.1,0xe0457a)],
 ['日式竹垣',OT,9,0,['b',bamboo,.95],()=>{B(0xd8bd7a,0,.46,0,1.01,.86,.05,0,0,0,0,23);for(const y of[.2,.55,.9])bar(0x8a6b35,-.51,y,.05,.51,y,.05,.04);}],
 ['交叉木欄',WS,10,0,['b',wood,.6],F1('cross')],
 ['橫木板牆',WS,14,0,['b',0xb07a48,.9],F1('slat')],
 ['直木板牆',WS,14,0,['b',0xb07a48,1.0],()=>{B(0xb07a48,0,.5,0,1.01,1.0,.07,0,0,0,0,18);B(wood,0,1.02,0,1.02,.06,.14);}],
 ['麻繩圍欄',OT,6,0,['b',0xd9bd8a,.4],F1('rope')],
 ['矮木樁',WS,5,0,['b',wood,.34],()=>each(6,(i,u)=>D([wood,0xa8683a][i%2],u*.167,.17+.03*(i%3),0,.08,.085,.36+.06*(i%3),0,0,7))],
 ['石片疊牆',WS,0,14,['b',0x8d8a80,.6],()=>{B(0x9a968c,0,.3,0,1.01,.6,.3,0,0,0,0,15);each(3,(i,u)=>B(0x8d8a80,u*.33,.63,0,.31,.07,.34,0,0,u*.05));}],
 ['盆栽排排站',OT,4,2,['b',brickC,.5],()=>each(3,(i,u)=>{D([brickC,0x5b8fc2,cream][i],u*.33,.16,0,.15,.11,.32,0,0,9);puff(i%2?leafG:0x81ab3b,u*.33,.46,0,.19,.22,.19);S([0xff8a9a,0xffe46f,0xd8417f][i],u*.33,.6,.1,.07,.07,.06,0,5);})],
 ['彩色木籬',OT,10,0,['b',0x7fbcc4,.7],()=>{each(5,(i,u)=>B([0xe58a86,0xf2c65e,0x8fbd8b,0x7fbcc4,0xc79ad9][i],u*.2,.38,0,.15,.68+.08*(i%2),.05));for(const y of[.24,.54])B(milk,0,y,-.04,1.01,.07,.05);}]
].map(q=>({n:q[0],g:q[1],c:[q[2],q[3]],far:q[4],f:q[5]}));
/* ---- 地面 ---- */
const GND=[['草地',OT,0,0,27,0x9cc46a],['石板地',WS,0,6,2,0xcdbf9f],['泥土地',OT,0,0,0,0xb98d5f],['白砂地',OT,0,4,9,0xeadfc4],
 ['紅磚地',TW,0,8,3,0xb5533a],['老花磚地',TW,0,12,11,0xe9b9a4],['菱形花磚地',TW,0,12,22,0xe6c98f],['六角磚地',TW,0,10,20,0xc97f63],['磨石子地',TW,0,10,10,0xcfc6b4],['洗石子地',TW,0,8,9,0xb9b1a2],['水泥地',TW,0,4,12,0xc4bfb4],['馬賽克地',TW,0,10,6,0x9fc0b6],['咾咕石地',TW,0,8,16,0xd8cfba],['紅方磚地',TW,0,8,29,0xb9614a],
 ['木棧板',WS,10,0,28,0xb07a48],['深色木棧板',WS,10,0,28,0x7a5440],['人字石片地',WS,0,8,15,0x9a968c],['枕木草地',WS,6,0,1,0x9aa866],['碎石地',WS,0,5,16,0xaaa79c],['苔蘚地',OT,0,2,27,0x6f9b52],['黃土地',TW,0,0,19,0xcf9f64],['青石板地',WS,0,8,29,0x8fa0a0],['竹蓆地',TW,5,0,14,0xd9c08a],['花田草地',OT,3,0,27,0xc3d06a]
].map(q=>({n:q[0],g:q[1],c:[q[2],q[3]],l:q[4],def:q[5]}));

/* ---- 院子擺設（樹不在這裡，樹全部用森林的） ---- */
const fig=(c,x,y,z)=>S(c,x,y,z,.1,.1,.1,0,6);
const ITEM=[
 ['花叢',OT,2,0,0xff8a9a,['o',.45,.5],()=>{for(let i=0;i<11;i++){const a=i*2.4,r=.13*Math.sqrt(i),x=r*Math.cos(a),z=r*Math.sin(a),h=.3+.13*Math.sin(i*5);B(0x5c9440,x,h/2,z,.02,h,.02);for(let j=0;j<4;j++)leaf1('leaf',GREEN[(i+j)%5],x,.13+.05*j,z,.2,-1.0+.12*j,a+j*1.6,0,.85+.25*rnd());at(x,h+.03,z,a,()=>{for(let j=0;j<6;j++)leaf1('petal',A,0,0,0,.13,-1.15,j*1.047,0,.92+.1*(j%2));S(gold,0,.03,0,.035,.03,.035,0,5);});}}],
 ['向日葵',OT,2,0,0xf0b23c,['o',.35,1.3],()=>{for(const [x,z,h] of [[-.22,.1,1.3],[.2,.18,1.05],[.05,-.22,1.5]]){B(0x5c9440,x,h/2,z,.05,h,.05);S(0x6ba84a,x+.12,h*.45,z,.15,.05,.09,.4,5);S(0x6ba84a,x-.12,h*.6,z,.15,.05,.09,-.4,5);D(A,x,h,z+.05,.24,.24,.05,PI/2-.2,0,12);D(0x6b3d22,x,h,z+.09,.12,.12,.06,PI/2-.2,0,9);}}],
 ['菜圃',TW,4,0,0,['b',0x7dbb4a,.36],()=>{B(wood,0,.12,0,.94,.24,.94);B(0x5a3b28,0,.23,0,.84,.06,.84);for(let i=0;i<9;i++){const x=(i%3-1)*.27,z=((i/3|0)-1)*.27;S(i%3===1?0xef7f3a:0x7dbb4a,x,.33,z,.11,.12,.11,0,6);S(0x5c9f3f,x,.42,z,.08,.08,.08,0,5);}}],
 ['踏腳石',WS,0,2,0,['b',stoneC,.08],()=>{for(const [x,z,r] of [[-.2,.2,.25],[.23,.05,.23],[-.08,-.27,.22]])D(stoneC,x,.035,z,r,r*1.06,.07,0,0,9,2);}],
 ['長椅',WS,5,0,0,['b',wood,.45],()=>{for(const k of[-1,1]){B(iron,k*.36,.2,0,.07,.4,.36);B(iron,k*.36,.6,-.18,.06,.5,.06);}for(const z of[-.13,0,.13])B(wood,0,.42,z,.94,.05,.11);for(const y of[.6,.76])B(wood,0,y,-.18,.94,.1,.04);}],
 ['石燈籠',WS,0,6,0,['b',stoneC,1.3,.45],()=>{B(stoneC,0,.08,0,.5,.16,.5,0,0,0,0,2);D(stoneC,0,.42,0,.1,.13,.55,0,0,8);B(stoneC,0,.74,0,.44,.1,.44);B(0xffe9a0,0,.92,0,.24,.26,.24);for(const x of[-.13,.13])for(const z of[-.13,.13])B(stoneC,x,.92,z,.07,.28,.07);D(stoneC,0,1.18,0,.05,.46,.26,0,0,4);S(stoneC,0,1.36,0,.07,.1,.07,0,6);}],
 ['小水池',WS,0,8,0,['b',0x4da6b5,.12],()=>{D(0x4da6b5,0,.05,0,.42,.42,.06,0,0,14);each(10,i=>{const a=i*.628;S(stoneC,.43*Math.cos(a),.08,.43*Math.sin(a),.13,.1,.12,0,6);});D(0x5c9f3f,.13,.09,.08,.12,.12,.02,0,0,9);S(0xf6a7c1,.13,.13,.08,.06,.05,.06,0,6);for(const k of[-1,1])S(0xf08a4a,-.12,.085,k*.1,.08,.01,.035,0,6);}],
 ['鳥屋',WS,4,0,0xffe3b2,['b',0xffe3b2,1.9,.35],()=>{D(wood,0,.75,0,.05,.06,1.5,0,0,7);B(A,0,1.65,0,.36,.36,.36);for(const k of[-1,1])B(C,k*.13,1.9,0,.36,.06,.5,0,0,0,-k*.7);D(iron,0,1.67,.19,.08,.08,.03,PI/2,0,10);}],
 ['機車',TW,2,8,0x5f9a8e,['b',0x5f9a8e,.9],()=>{for(const z of[-.36,.38])ring(iron,0,.2,z,.16,.05,0,PI/2);B(A,0,.42,-.2,.26,.3,.52);B(dark,0,.62,-.16,.26,.1,.56);B(A,0,.28,.14,.28,.08,.34);B(A,0,.55,.36,.3,.6,.12,0,-.25);bar(silver,0,.75,.33,0,.98,.26,.025);bar(iron,-.26,.98,.24,.26,.98,.24,.025);S(0xffe9a0,0,.82,.41,.09,.08,.05,0,7);for(const k of[-1,1])S(silver,k*.28,1.1,.24,.06,.05,.02,0,6);}],
 ['腳踏車',TW,1,6,0xc8372b,['b',0xc8372b,.8],()=>{for(const z of[-.36,.36])ring(iron,0,.27,z,.24,.025,0,PI/2);for(const p of [[.62,-.1,.27,-.36],[.62,-.1,.27,.05],[.27,.05,.27,-.36],[.62,-.1,.62,.24],[.27,.05,.62,.24],[.72,.22,.27,.36]])bar(A,0,p[0],p[1],0,p[2],p[3],.025);B(dark,0,.74,-.12,.12,.06,.22);bar(silver,-.2,.8,.2,.2,.8,.2,.018);B(bamboo,0,.72,.42,.26,.2,.2,0,0,0,0,14);}],
 ['石桌石椅',TW,0,12,0,['b',0xcfc6b4,.6],()=>{D(0xcfc6b4,0,.3,0,.1,.16,.6,0,0,10,10);D(0xcfc6b4,0,.62,0,.32,.32,.08,0,0,16,10);each(4,i=>{const a=i*PI/2+.78;D(0xcfc6b4,.42*Math.cos(a),.18,.42*Math.sin(a),.12,.1,.36,0,0,10,10);});}],
 ['荷花大缸',TW,0,8,0,['o',.45,.7],()=>{D(0x6b4a3a,0,.3,0,.42,.3,.6,0,0,14);D(0x7d5846,0,.6,0,.46,.46,.07,0,0,14);D(0x3f7f86,0,.62,0,.4,.4,.05,0,0,14);for(const [x,z,r] of [[-.14,.1,.16],[.16,-.08,.14],[.05,.22,.1]])D(0x5c9f3f,x,.66,z,r,r,.02,0,0,9);B(0x5c9f3f,.02,.8,-.04,.025,.3,.025);for(let i=0;i<6;i++)S(0xf6a7c1,.02+.08*Math.cos(i*1.05),1.0,-.04+.08*Math.sin(i*1.05),.07,.11,.07,0,5);}],
 ['大陶甕',TW,0,5,0,['o',.3,.7],()=>{for(const [x,z,s] of [[-.18,.05,1],[.24,-.1,.72]]){S(0x7a4a34,x,.32*s,z,.28*s,.32*s,.28*s,0,10);D(0x65392a,x,.63*s,z,.16*s,.17*s,.1*s,0,0,10);D(red,x,.7*s,z,.18*s,.18*s,.05*s,0,0,10);}}],
 ['石磨',TW,1,8,0,['b',stoneC,.6],()=>{D(stoneC,0,.2,0,.4,.42,.4,0,0,12,9);D(stoneC,0,.5,0,.3,.3,.2,0,0,14,9);D(dark,.0,.61,.12,.05,.05,.02,0,0,8);bar(wood,.1,.55,0,.52,.55,0,.03);D(wood,.48,.68,0,.03,.03,.26,0,0,6);}],
 ['水井',TW,3,12,0,['b',stoneC,.6],()=>{D(stoneC,0,.32,0,.42,.44,.64,0,0,14,2);D(0x27404a,0,.645,0,.32,.32,.02,0,0,14);for(const k of[-1,1])B(wood,k*.38,.95,0,.08,1.3,.08);for(const k of[-1,1])B(C,0,1.68,k*.2,.98,.06,.5,0,k*.6,0,0,24);bar(wood,-.4,1.3,0,.4,1.3,0,.05);D(0xb0713d,.05,.95,0,.11,.09,.2,0,0,9);bar(0xd9bd8a,.05,1.28,0,.05,1.05,0,.012);}],
 ['曬衣竿',TW,4,0,0,['b',0xf4f1e6,1.3,.2],()=>{for(const k of[-1,1])B(silver,k*.45,.8,0,.04,1.6,.04);bar(bamboo,-.55,1.55,0,.55,1.55,0,.025);[0xf4f1e6,0x6f9dc4,0xe58a86].forEach((c,i)=>B(c,(i-1)*.31,1.24,0,.27,.54,.03));}],
 ['稻草人',TW,3,0,0,['b',0xc9a45e,1.5,.35],()=>{B(wood,0,.75,0,.06,1.5,.06);B(0x5b8fc2,0,1.05,0,.4,.5,.2);bar(0x5b8fc2,-.48,1.2,0,.48,1.2,0,.07);S(0xe2c07a,0,1.48,0,.17,.18,.17,0,8);D(bamboo,0,1.68,0,.03,.36,.18,0,0,12);for(const k of[-1,1]){S(iron,k*.06,1.5,.155,.02,.025,.02,0,5);puff(0xe2c07a,k*.5,1.18,0,.08,.05,.08);}}],
 ['古早涼床',TW,7,0,0,['b',bamboo,.4],()=>{B(bamboo,0,.36,0,.96,.07,.7,0,0,0,0,23);for(const x of[-.42,.42])for(const z of[-.28,.28])D(0x8a6b35,x,.17,z,.035,.04,.34,0,0,6);B(0xc8372b,-.32,.45,0,.18,.12,.4);D(0xd8bd7a,.2,.42,.05,.16,.16,.02,0,0,10);}],
 ['鞦韆',WS,10,0,0,['b',wood,1.6,.5],()=>{for(const k of[-1,1]){bar(wood,k*.46,0,-.32,k*.42,1.62,0,.045);bar(wood,k*.46,0,.32,k*.42,1.62,0,.045);bar(0xd9bd8a,k*.24,1.58,0,k*.24,.45,.06,.014);}bar(wood,-.52,1.62,0,.52,1.62,0,.055);B(0xb07a48,0,.43,.06,.6,.05,.24);}],
 ['溜滑梯',OT,8,4,0xf2c65e,['b',0xf2c65e,.8],()=>{B(A,0,.62,.12,.42,.05,1.0,0,.72);for(const k of[-1,1])B(A,k*.22,.69,.12,.04,.16,1.0,0,.72);for(const k of[-1,1])B(red,k*.2,.6,-.4,.05,1.2,.05);each(4,i=>B(red,0,.2+i*.24,-.42,.4,.04,.05));B(A,0,.96,-.33,.42,.05,.2);}],
 ['陽傘桌',OT,6,2,0xe58a86,['o',.55,1.7],()=>{D(silver,0,.85,0,.025,.025,1.7,0,0,6);D(milk,0,.6,0,.3,.3,.04,0,0,14);for(let i=0;i<8;i++){const a=i*PI/4,b=a+PI/4,r=.58;tri(i%2?milk:A,[[0,1.8,0],[r*Math.sin(a),1.48,r*Math.cos(a)],[r*Math.sin(b),1.48,r*Math.cos(b)],[0,1.77,0],[r*Math.sin(b),1.45,r*Math.cos(b)],[r*Math.sin(a),1.45,r*Math.cos(a)]]);}for(const k of[-1,1])D(wood,k*.4,.18,.05,.13,.11,.36,0,0,9);}],
 ['吊床',WS,8,0,0x7fbcc4,['b',0x7fbcc4,.6],()=>{for(const k of[-1,1])bar(wood,k*.38,0,0,k*.5,1.0,0,.05);const n=6;for(let i=0;i<n;i++){const f=u=>.9-.5*(1-u*u),a=i/n*2-1,b=(i+1)/n*2-1;for(const s of[1,-1])quad(i%2?milk:A,...(s>0?[[a*.46,f(a),.22],[b*.46,f(b),.22],[b*.46,f(b),-.22],[a*.46,f(a),-.22]]:[[a*.46,f(a)-.02,-.22],[b*.46,f(b)-.02,-.22],[b*.46,f(b)-.02,.22],[a*.46,f(a)-.02,.22]]),0);}}],
 ['狗屋',WS,8,0,0xffe3b2,['b',0xffe3b2,.7],()=>{B(A,0,.28,0,.64,.56,.7,0,0,0,0,18);ext(A,[[-.32,.56],[.32,.56],[0,.84]],-.34,.34,18);ext(dark,archP(.32,.26,.2),.35,.37);for(const k of[-1,1])B(C,k*.2,.74,0,.52,.06,.88,0,0,0,-k*.72,24);S(0xc98f5a,.0,.18,.42,.13,.12,.12,0,8);S(iron,0,.19,.54,.03,.025,.02,0,5);}],
 ['小雞與雞舍',TW,8,0,0,['b',0xb07a48,.7],()=>{for(const x of[-.3,.3])for(const z of[-.22,.12])B(wood,x,.14,z,.06,.28,.06);B(0xb07a48,0,.5,-.05,.74,.46,.5,0,0,0,0,1);B(dark,-.12,.48,.21,.24,.28,.02);B(C,0,.78,-.03,.88,.06,.72,0,.2,0,0,24);bar(wood,-.12,.32,.22,-.12,.02,.46,.05);for(const [x,z] of [[.28,.38],[.08,.42]]){S(milk,x,.13,z,.1,.09,.12,0,7);S(milk,x,.24,z+.07,.055,.06,.055,0,6);S(red,x,.3,z+.07,.02,.035,.03,0,5);S(gold,x,.235,z+.13,.02,.015,.03,0,5);}}],
 ['烤肉架',TW,1,6,0,['b',iron,.6],()=>{for(const k of[-1,1])for(const z of[-.14,.14])B(iron,k*.32,.24,z,.04,.48,.04);B(iron,0,.52,0,.76,.16,.4);B(0xe8622f,0,.605,0,.66,.01,.32);each(6,(i,u)=>B(silver,0,.64,u*.055,.7,.012,.012));for(const [x,c] of [[-.22,0xb5533a],[0,0xe2a23a],[.2,0x7dbb4a]])S(c,x,.67,.03,.08,.03,.09,0,6);}],
 ['風車',OT,3,0,0xe0634d,['b',milk,1.3,.3],()=>{B(wood,0,.55,0,.05,1.1,.05);D(gold,0,1.12,.08,.05,.05,.06,PI/2,0,8);for(let i=0;i<6;i++){const a=i*PI/3,c=[0xe0634d,0xf3bd4a,0x4c9d8b,0x5b8fc2,0xb678b8,0xf28f5c][i],q=[[0,1.12,.07],[.34*Math.cos(a),1.12+.34*Math.sin(a),.07],[.24*Math.cos(a+.8),1.12+.24*Math.sin(a+.8),.13]];tri(c,[...q,q[0],q[2],q[1]]);}}],
 ['路燈',WS,0,6,0,['b',iron,2.4,.16],()=>{D(iron,0,.12,0,.12,.16,.24,0,0,8);D(iron,0,1.15,0,.04,.055,2.1,0,0,8);D(iron,0,2.2,0,.17,.1,.06,0,0,8);D(0xffe9a0,0,2.36,0,.15,.1,.28,0,0,8);D(iron,0,2.55,0,.03,.21,.12,0,0,8);}],
 ['酒桶盆栽',WS,3,0,0,['o',.36,.8],()=>{D(0xb0713d,0,.26,0,.32,.28,.52,0,0,14);for(const y of[.1,.42])D(iron,0,y,0,.315,.315,.05,0,0,14);for(let i=0;i<5;i++){puff(i%2?leafG:0x6ba84a,.16*Math.cos(i*1.26),.6,.16*Math.sin(i*1.26),.18,.17,.18);S([0xff8a9a,0xffe46f][i%2],.2*Math.cos(i*1.26),.75,.2*Math.sin(i*1.26),.07,.06,.07,0,5);}}],
 ['花拱門',WS,8,0,0xf6a9c0,['b',0x5f9c47,2.1,.3],()=>{for(const k of[-1,1])for(const z of[-.14,.14])B(milk,k*.44,.85,z,.05,1.7,.05);for(const k of[-1,1])each(5,i=>B(milk,k*.44,.25+i*.33,0,.04,.04,.28));const p=arcP(.44,0,PI,8,0,1.7);for(let i=0;i<8;i++)for(const z of[-.14,.14])bar(milk,...p[i],z,...p[i+1],z,.028);
   for(let v=0;v<3;v++){const path=[],n=30;for(let i=0;i<=n;i++){const u=i/n,[x,y]=u<.33?[-.46,u/.33*1.7]:u>.67?[.46,(1-u)/.33*1.7]:[-.46*Math.cos((u-.33)/.34*PI),1.7+.46*Math.sin((u-.33)/.34*PI)],a=i*.9+v*2.1;path.push([x+.06*Math.cos(a)*Math.sign(x||1),y,.17*Math.sin(a)]);}vine(path,{g:.085,s:.13,kind:'leaf',r:.012,fl:[A,5,.085]});}
   for(let i=0;i<14;i++){const u=i/13,a=u*PI,x=-.5*Math.cos(a),y=u<.2||u>.8?1.0+.6*Math.min(u,1-u)*5:1.7+.5*Math.sin(a);for(const z of[-1,1])bloom5(A,x,y,z*.2,.1,z>0?(rnd()-.5):PI);}}],
 ['沙坑',OT,3,2,0,['b',0xeadfc4,.2],()=>{for(const k of[-1,1]){B(wood,k*.44,.1,0,.08,.2,.96);B(wood,0,.1,k*.44,.8,.2,.08);}B(0xeadfc4,0,.12,0,.82,.06,.82,0,0,0,0,9);D(0xe0d0a8,-.12,.24,-.08,.1,.16,.2,0,0,8);D(0xe0634d,.2,.24,.12,.1,.08,.18,0,0,9);bar(0x5b8fc2,.02,.18,.26,.18,.2,.3,.02);}],
 ['藤椅',TW,5,0,0,['b',0xc9a45e,.6],()=>{B(0xc9a45e,0,.34,0,.56,.12,.54,0,0,0,0,14);B(0xc9a45e,0,.66,-.25,.56,.56,.08,0,-.16,0,0,14);for(const k of[-1,1]){B(0xc9a45e,k*.28,.5,0,.07,.07,.52);bar(0xa9854a,k*.25,0,.22,k*.27,.5,.22,.03);bar(0xa9854a,k*.25,0,-.22,k*.27,.3,-.22,.03);}B(0xe58a86,0,.43,.02,.46,.08,.44);}]
].map(q=>({n:q[0],g:q[1],c:[q[2],q[3]],col:q[4],far:q[5],f:q[6]}));

/* 這些東西自己決定畫不畫，遊戲的分區、合併、雪都不要動它 */
const tagM=o=>{Object.assign(o.userData,{mzReg:'g',noMerge:1,noSnow:1,noPick:1});o.raycast=()=>{};return o;};
/* ===== 樹：全部是森林地圖的樹。樹幹、枝條、樹冠、葉片的做法照搬 v35/forest.js ===== */
const FOREST=(()=>{ const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
/* 以下整段照搬森林地圖 v35/forest.js 的樹木程式，沒有改造型 */
const blend=(a,b,t)=>a+(b-a)*t;
const ss=(a,b,t)=>{const q=clamp((t-a)/(b-a),0,1);return q*q*(3-2*q);};
const TAU=2*Math.PI;
function seeded(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);}

function geo(p,i,u,c){
  const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(p,3));
  if(i)o.setIndex(i);if(u)o.setAttribute('uv',new T.Float32BufferAttribute(u,2));if(c)o.setAttribute('color',new T.Float32BufferAttribute(c,3));
  o.computeVertexNormals();return o;
 }
function barkV24(T,top,bottom,height,lean,phase){
 const g=new T.CylinderGeometry(top,bottom,height,9,5),v=g.attributes.position,C=[]
 for(let i=0;i<v.count;i++){
 let a=Math.atan2(v.getX(i),v.getZ(i)),t=.5+v.getY(i)/height
 let ridge=Math.cos(5*a+phase+1.12*t),root=Math.pow(1-t,6)
 let r=1+root*(.61+.47*ridge)+.048*ridge+.084*Math.sin(3*a-t*6)-.122*Math.sin(t*3.14)
 v.setXYZ(i,v.getX(i)*r+lean*t-.137*Math.sin(6.28*t),v.getY(i),v.getZ(i)*r+bottom*.172*Math.sin(t*6))
 let shade=.65+.38*Math.sin(t*3.9)+.093*ridge+.035*Math.cos(3*a+phase)
 C.push(shade*1.04,shade,shade*(1+.32*root))
 }
 g.computeVertexNormals();g.setAttribute('color',new T.Float32BufferAttribute(C,3));return g
}
function colorize(g,f){const p=g.attributes.position,c=[];for(let i=0;i<p.count;i++)c.push(...f(p.getX(i),p.getY(i),p.getZ(i)));g.setAttribute('color',new T.Float32BufferAttribute(c,3));return g;}
function bladePatch(kind,far=false){
  const p=[],n=[],ix=[];const count=far?5:kind==='fern'?9:kind==='reed'?9:7, rows=far?2:kind==='fern'?7:4;
  for(let j=0;j<count;j++){
   const a=j*2.399963,b=Math.sin(a),c=Math.cos(a),l=.29+.24*(.5+.5*Math.sin(j*8)),h=kind==='reed'?.68+.40*(j%3)/2:kind==='fern'?.26+.19*Math.cos(j*8):.28+.37*(.5+.5*Math.cos(j*5));
   for(let i=0;i<=rows;i++){
    const t=i/rows,d=l*t*(kind==='reed'?.42:1),Y=h*(1.59*t-(kind==='fern'?.71:.58)*t*t),
     width=(kind==='fern'?(.105*Math.sin(Math.PI*t)*(.66+.34*Math.cos(9*t*TAU))) : .046*(1-t)**.7)*((i===rows)?0:1);
    const base=p.length/3;
    for(let k=-1;k<=1;k++){
     const w=k*width;p.push(b*d+c*w,Y-.47*Math.abs(w),c*d-b*w);n.push(.40+.57*t,.45+.48*t,.35+.55*t);
    }
    if(i)ix.push(base-3,base,base-2,base-2,base,base+1,base-2,base+1,base-1,base-1,base+1,base+2);
   }
  }
  const g=geo(p,ix);g.setAttribute('color',new T.Float32BufferAttribute(n,3));return g;
 }
function canopyPrint(){
  const n=256,data=new Uint8Array(n*n*4),rnd=seeded(143201);
  function stroke(ch,x,y,len,width,angle,value,curl){
   const s=Math.sin(angle),c=Math.cos(angle),r=Math.ceil(Math.max(len,width)+2);
   for(let j=Math.floor(y)-r;j<=y+r;j++)for(let i=Math.floor(x)-r;i<=x+r;i++){
    const dx=i-x,dy=j-y,u=(c*dx+s*dy)/len;
    if(Math.abs(u)>1)continue;
    const v=(-s*dx+c*dy)/width+curl*(1-u*u);
    const edge=1-u*u-v*v*(ch?1.1-.43*u:1.+.48*u*u);
    if(edge<0)continue;
    const k=((j&255)*n+(i&255))*4+ch;
    const half=ch?.91+.14*u+.08*v:(v>0?1.1:.86)+.097*u;
    const rim=Math.min(1,edge*4);
    data[k]=Math.min(255,Math.round(value*half*(.73+.27*rim)));
    data[k+2]=Math.max(0,Math.min(255,(value-135)*2.4*(.68+.32*u)*rim));
   }
  }
  for(let k=0;k<n*n;k++)data[4*k]=data[4*k+1]=64;
  for(let pass=0;pass<3;pass++){
   for(let i=0;i<68;i++){
    const x=rnd()*n,y=rnd()*n,a=rnd()*Math.PI*2,r=17-pass*3+rnd()*5;
    const tone=73+pass*34+43*rnd();
    for(let j=0;j<5;j++){
     const b=a+(j-2)*.93+.3*rnd(),q=r*(.73+.31*rnd());
     stroke(0,x+Math.cos(b)*q*.8,y+Math.sin(b)*q*.8,q,q*(.44+.26*rnd()),b,tone+41*rnd()-17,rnd()*.39-.18);
    }
   }
   for(let i=0;i<112;i++){
    const x=n*rnd(),y=n*rnd(),a=rnd()*6.28,r=11-pass*2.4+rnd()*5,tone=65+36*pass+53*rnd();
    for(let j=0;j<5;j++){
     const b=a+j*1.25664+.22*rnd();
     stroke(1,x+Math.cos(b)*r*.77,y+Math.sin(b)*r*.77,r,r*(.69+.22*rnd()),b,tone+38*rnd()-16,.04);
    }
    stroke(1,x,y,r*.34,r*.31,a,tone*.65,0);
   }
  }
  // Repeat the same rounded five-lobe outline that breaks up the outer edge.
  // Let a few smaller leaves peek through between the larger clusters.
  for(let ch=0;ch<2;ch++)for(let i=0;i<104;i++){
   const x=rnd()*n,y=rnd()*n,a=rnd()*Math.PI*2,r=11+12*rnd();
   const value=86+110*rnd(),c=Math.cos(a),s=Math.sin(a);
   for(let j=Math.floor(y-r);j<=y+r;j++)for(let k=Math.floor(x-r);k<=x+r;k++){
    const u=(c*(k-x)+s*(j-y))/r,v=(c*(j-y)-s*(k-x))/r*1.16;
    const d=Math.min(u*u+v*v+.093,(u+.48)**2+(v-.09)**2,(u-.46)**2+(v-.19)**2,
      (u+.38)**2+(v+.4)**2+.045,(u-.25)**2+(v+.38)**2,(u+.08)**2+(v-.49)**2);
    if(d>.188)continue;
    const idx=4*((j&255)*n+(k&255))+ch;
    const col=value*(.96+.135*v+.056*u-.067*d);
    data[idx]=col;data[idx+2]=Math.max(0,(col-126)*1.83);
   }
  }
  // B stores a periodic field of five-lobed maple leaves. The old broadleaf
  // highlight is derived from R, freeing this channel without a second texture.
  for(let k=2;k<data.length;k+=4)data[k]=64;
  for(let i=0;i<162;i++){
   const x=rnd()*n,y=rnd()*n,r=14+11*rnd(),a=rnd()*Math.PI*2;
   const c=Math.cos(a),s=Math.sin(a),tone=89+120*rnd();
   for(let j=Math.floor(y-r);j<=y+r;j++)for(let k=Math.floor(x-r);k<=x+r;k++){
    const u=(c*(k-x)+s*(j-y))/r,v=1.07*(c*(j-y)-s*(k-x))/r;
    const t=Math.atan2(u,v),d=Math.hypot(u,v);
    if(d>.37+.49*Math.max(0,Math.cos(5*t))**2+.06*Math.cos(10*t))continue;
    data[4*((j&255)*n+(k&255))+2]=tone*(.97+.15*v-.07*d*d)+(u>0?7:-7);
   }
  }
  const tex=new T.DataTexture(data,n,n,T.RGBAFormat);
  tex.name='北岸｜葉叢、楓葉與櫻瓣';tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
  tex.generateMipmaps=true;tex.needsUpdate=true;
  return tex;
 }
function crownBody(){
  const points=[],idx=[],n=8;
  for(let j=0;j<3;j++)for(let i=0;i<n;i++){
   const a=TAU*i/n+.18*j,r=[.55,.868,.64][j]*(1+.126*Math.sin(3*a+j)+.048*Math.cos(5*a-j));
   points.push(Math.cos(a)*r,[-.58,-.11,.46][j]+.105*Math.sin(5*a+2*j),Math.sin(a)*r);
   const k=j*n+i,l=j*n+(i+1)%n;
   if(j)idx.push(k-n,k,l,l,l-n,k-n);
   if(j===2)idx.push(k,3*n,l,i,(i+1)%n,3*n+1);
  }
  points.push(.16,.77,.03,-.18,-.76,.07);
  return colorize(geo(points,idx),(x,y,z)=>{
   const f=.78+.33*y+.103*Math.sin(x*6+y*4+z*5);
   return [f*(.98+.26*y),f,f*(1.07-.41*y)];
  });
 }
function fork(){
  const g=new T.CylinderGeometry(.19,.66,1,6,3,true),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
   const t=p.getY(i)+.5;p.setX(i,p.getX(i)+.48*Math.sin(t*3.142));p.setZ(i,p.getZ(i)-.25*Math.sin(t*6.28));
  }
  g.computeVertexNormals();return colorize(g,(x,y)=>[.72+.13*y,.70+.16*y,.65+.17*y]);
 }
function shrub(fine){
  const P=[],I=[],C=[],R=seeded(43199);
  function pt(x,y,z,l){
   P.push(x,y,z);C.push(l*(.84+.21*y),l,l*(1.14-.38*y));
   return P.length/3-1;
  }
  for(const [x,z,rx,rz,h] of [[-.09,-.12,.58,.5,.75],[-.46,.14,.38,.33,.43],[.394,.08,.43,.411,.51],[.032,.326,.33,.31,.32]]){
   const n=9,b=P.length/3;
   for(let j=0;j<4;j++)for(let i=0;i<n;i++){
    const a=i*TAU/n+.17*j+x,r=[.71,1,.76,.38][j]*(1+.064*Math.cos(3*a+z));
    pt(x+rx*r*Math.cos(a),[-.32,.26*h,.71*h,.948*h][j]+.019*Math.sin(4*a),z+rz*r*Math.sin(a),[.23,.49,.85,1.06][j]+.06*R());
    const q=b+j*n+i,l=b+j*n+(i+1)%n;
    if(j)I.push(q-n,q,l,l,l-n,q-n);
    if(j===3)I.push(q,b+4*n,l);
   }
   pt(x,h,z,1.14);
  }
  // Short rounded tips following the surface, with no exposed twig cards.
  if(fine)for(const [x,z,rx,rz,h] of [[-.09,-.12,.58,.5,.75],[-.46,.14,.38,.33,.43],[.394,.08,.43,.411,.51],[.032,.326,.33,.31,.32]]){
   for(let j=0;j<Math.round(54*h);j++){
    const a=j*2.4+x,t=.14+.83*R(),rad=Math.sqrt(1-t*t),s=.073+.039*R(),dx=Math.cos(a),dz=Math.sin(a);
    const u=x+rx*rad*dx,v=z+rz*rad*dz,y=h*(.23+.74*t);
    const l=.41+.72*t+R()*.14,b=pt(u-.03*dx,y-.038,v-.03*dz,l*.67);
    for(const [f,w,r] of [[.32,-.55,.8],[.81,-.44,1],[1,0,1.1],[.82,.42,1],[.31,.54,.88]])
     pt(u+s*(dx*f-w*dz),y+s*(.74*f+.19*w),v+s*(dz*f+w*dx),l*r);
    I.push(b,b+1,b+2,b,b+2,b+3,b,b+3,b+4,b,b+4,b+5);
   }
  }
  const g=geo(P,I);g.setAttribute('color',new T.Float32BufferAttribute(C,3));
  const N=g.attributes.normal;
  for(let i=0;i<N.count;i++){
   const k=i*3,v=new T.Vector3(P[k],.14+P[k+1],P[k+2]).normalize();
   N.setXYZ(i,v.x,v.y,v.z);
  }
  return g;
 }
function bloom(distant=false){
  const p=[],ix=[],cs=[];
  const tri=(A,B,C,ar)=>{let k=p.length/3;p.push(...A,...B,...C);ix.push(k,k+1,k+2);cs.push(...ar,...ar,...ar);};
  for(let j=0;j<5;j++){const a=j*TAU/5,bb=(r,b,h)=>[r*Math.sin(a+b),h,r*Math.cos(a+b)];
   if(distant){
    tri([0,.318,0],bb(.124,-.45,.35),bb(.124,.45,.35),[.96,.89,.81]);continue;
   }
   tri(bb(.034,-.42,.316),bb(.111,-.46,.347),bb(.139,0,.357),[.94,.89,.84]);
   tri(bb(.034,-.42,.316),bb(.139,0,.357),bb(.111,.46,.347),[.87,.78,.68]);
   tri(bb(.034,-.42,.316),bb(.111,.46,.347),bb(.034,.42,.316),[.93,.86,.77]);
   tri([0,.334,0],bb(.044,-.63,.326),bb(.044,.63,.326),[1,.64,.27]);
  }
  for(let j=0;j<3;j++){const a=j*TAU/3,A=[.017*Math.cos(a),0,.017*Math.sin(a)],B=[.014*Math.cos(a+TAU/3),0,.014*Math.sin(a+TAU/3)],C=[0,.334,0];
   tri(A,B,C,[.28,.49,.18]);if(distant)continue;
   tri([0,.115,0],[.065*Math.cos(a-.34),.181,.065*Math.sin(a-.34)],[.11*Math.cos(a),.195,.11*Math.sin(a)],[.36,.57,.22]);
   tri([0,.115,0],[.11*Math.cos(a),.195,.11*Math.sin(a)],[.065*Math.cos(a+.34),.17,.065*Math.sin(a+.34)],[.36,.57,.22]);
  }
  const g=geo(p,ix);g.setAttribute('color',new T.Float32BufferAttribute(cs,3));return g;
 }
function slateGeometry(){const g=new T.SphereGeometry(1,9,6),v=g.attributes.position;
  for(let k=0;k<v.count;k++){const x=v.getX(k),y=v.getY(k),z=v.getZ(k),ang=Math.atan2(z,x),d=1+.147*Math.sin(3*ang+1.1)+.058*Math.cos(5*ang-4*y);
   v.setXYZ(k,x*d+.15*y,Math.max(-.46,y)*(1+.15*x)+.06*Math.sin(3*ang)*Math.max(0,y),z*d-.11*y);}
  g.computeVertexNormals();return colorize(g,(x,y,z)=>{let base=.66+.28*Math.max(0,y)+.044*Math.sin(3*x+2*z),moss=ss(.38,.89,y+.20*Math.sin(6*x)*Math.sin(5*z));return [base*(1-.18*moss),base+.023+.075*moss,base*(.97-.29*moss)];});
 }
const leafTone30=`
  vec3 leafTone30(vec3 pigment,float lum,float mapleKind,float frost,float height){
    vec3 low=pigment*vec3(.21,.31,.45)+vec3(.004,.009,.029);
    vec3 high=mix(pigment*1.41,vec3(1.,.89,.46),.28);
    if(pigment.r>pigment.g)high=mapleKind>.5?
      mix(pigment,vec3(1.,.51,.054),.47):mix(pigment,vec3(1.,.74,.78),.49);
    if(mapleKind>.5)low=pigment*vec3(.38,.25,.17)+vec3(.024,.003,.001);
    vec3 shade=lum<.5?mix(low,pigment,lum*2.):mix(pigment,high,2.*lum-1.);
    vec3 frostTip=mix(vec3(.39,.46,.61),vec3(.626,.713,.813),clamp(lum,0.,1.));
    return mix(shade,frostTip,frost*smoothstep(-.14,.72,height));
  }
 `;
const treePalette=[0x548b62,0x6e9b57,0x408464,0x88ac64,0x518767,0x7da45d];
 const groveTones=[treePalette,[0x448363,0x528f65,0x3c7260,0x71a872],[0x79a459,0x86af60,0x64985d,0xa6bd6b],[0x5c906c,0x709e69,0x4b8463,0x91b46c]];
 const petalPalette=[0xe48aaa,0xe88b98,0xd7829b,0xf4adad];
 const goldPalette=[0x91562a,0xb87930,0xd3983f,0xe9b955,0xeecc72];
 
const maple=[[0xa33420,0xcc4921,0xe76724,0xffb042],[0x902511,0xb72e19,0xd14d22,0xf47c28],[0xbc4821,0xe56e19,0xf09427,0xffcc53]];
 const ledgeMaple=[0xc73917,0x9e2716,0xe76c18,0xffb63b,0xed5215];
 
 const farCrown=(()=>{const p=[],ix=[],n=6;for(let j=0;j<2;j++)for(let i=0;i<n;i++){const a=TAU*i/n+.4*j,r=[.76,.8][j]*(1+.1*Math.sin(3*a+j));p.push(Math.cos(a)*r,[-.34,.3][j],Math.sin(a)*r);const k=j*n+i,l=j*n+(i+1)%n;if(j)ix.push(k-n,k,l,l,l-n,k-n,k,2*n,l,i,(i+1)%n,2*n+1);}p.push(.05,.77,.03,0,-.7,0);return colorize(geo(p,ix),(x,y,z)=>{const f=.78+.33*y;return[f*(.98+.26*y),f,f*(1.07-.41*y)];});})();
 const crown=crownBody();
 const geos={trunk:barkV24(T,.15,.36,1,.11,.6),bough:fork(),root:colorize(new T.CylinderGeometry(.12,1.04,1,8,3),(_,y)=>[.69-.17*y,.64-.17*y,.57-.15*y]),crown,far:farCrown,farTrunk:colorize(new T.CylinderGeometry(.15,.4,1,5,1),(_,y)=>[.8,.76,.72]),brush:shrub(false),fern:bladePatch('fern'),reed:bladePatch('reed'),flower:bloom()};
 const blossom=[[0xe98ca1,0xef9aaa,0xd77895,0xffc8bd],[0xedacc0,0xf5c0c1,0xe29aaa,0xffe4d8],[0xd86986,0xe18597,0xc95e82,0xf5b7b9]];
 const cliff=[0xe76c18,0xc73917,0x9e2716,0xffb63b];
 return {geos,print:canopyPrint(),leafTone30,seeded,TAU,groveTones,petalPalette,goldPalette,maple,blossom,cliff}; })();
/* 葉色也只用森林裡有的配色 */
const LEAF=[['青綠',FOREST.groveTones[0]],['墨綠',FOREST.groveTones[1]],['嫩綠',FOREST.groveTones[2]],['灰綠',FOREST.groveTones[3]],['粉櫻',FOREST.blossom[0]],['淡櫻',FOREST.blossom[1]],['緋櫻',FOREST.blossom[2]],['桃花',FOREST.petalPalette],['金葉',FOREST.goldPalette],['赤楓',FOREST.maple[0]],['深紅楓',FOREST.maple[1]],['橙楓',FOREST.maple[2]],['岩邊楓',FOREST.cliff]];
/* sweep、breadth 是森林程式裡樹形的兩個數字：歪多少、展多開 */
const tk=(n,leaf,o={},c=[5,0])=>({n,leaf,c,...o});
const TREE=[
 tk('森林闊葉樹',0,{sw:.11,br:.95}),tk('寬冠綠樹',1,{sw:.13,br:1.22}),tk('嫩葉樹',2,{sw:.24,br:1.03}),tk('歪脖子綠樹',3,{sw:.44,br:1.14}),tk('高瘦綠樹',0,{sw:.11,br:.95,s:1.12}),
 tk('森林松樹',0,{pine:1}),tk('墨綠松',1,{pine:1}),tk('嫩綠松',2,{pine:1}),tk('山頂小松',3,{pine:1,s:.72}),
 tk('老綠樹',0,{hero:1,s:1.22},[10,0]),tk('老墨綠樹',1,{hero:1,s:1.22},[10,0]),
 tk('泉邊粉櫻',4,{sw:.24,br:1.14},[6,0]),tk('淡櫻',5,{sw:.33,br:1.03},[6,0]),tk('緋櫻',6,{sw:.24,br:.95},[6,0]),tk('桃花樹',7,{sw:.44,br:1.14},[6,0]),tk('老櫻花樹',4,{hero:1,s:1.22},[12,0]),
 tk('赤楓',9,{sw:.24,br:1.14},[6,0]),tk('深紅楓',10,{sw:.33,br:1.03},[6,0]),tk('橙楓',11,{sw:.13,br:1.22},[6,0]),tk('岩邊楓',12,{sw:.44,br:.95},[6,0]),tk('老楓樹',9,{hero:1,s:1.22},[12,0]),
 tk('金葉樹',8,{gold:1,s:1.2},[14,0]),tk('小金葉樹',8,{sw:.28,br:1.03},[7,0]),
 tk('森林灌木',0,{pl:'brush'},[2,0]),tk('蕨叢',2,{pl:'fern'},[1,0]),tk('蘆葦',2,{pl:'reed'},[1,0]),tk('森林小黃花',8,{pl:'flower'},[1,0]),tk('森林小粉花',4,{pl:'flower'},[1,0])
];
const NT=TREE.length; /* 東西的編號：0～NT-1 是樹，後面是擺設 */
/* 一棵樹 → 一串零件 [種類,x,y,z,寬,高,深,顏色,rx,ry,rz,楓]。邏輯照森林的 tree() */
function growTree(k,leaf,scale,seed){ const K=TREE[k],out=[],TAU=FOREST.TAU,rn=FOREST.seeded(seed*7919+k*131+17),pal=LEAF[leaf][1],mp=leaf>=9?1:0;
  const add=(b,x,y,z,a,h,e,c,rx=0,ry=0,rz=0)=>out.push([b,x,y,z,a,h,e,c,rx,ry,rz,mp]);
  if(K.pl){ const s=scale*1.05;rn();if(K.pl==='brush')for(const [x,z,q] of [[0,0,.62],[.3,.2,.42],[-.28,.18,.4]])add('brush',x*s*1.5,q*s*.3,z*s*1.5,q*s*1.3,q*s*1.2,q*s*1.2,pal[(q*10|0)%pal.length],0,rn()*TAU,0);
    else for(let i=0;i<(K.pl==='flower'?7:4);i++){const a=i*2.4,r=.13*Math.sqrt(i)*1.4,q=K.pl==='flower'?.95+.3*rn():.75+.25*rn();add(K.pl,r*Math.cos(a)*s,0,r*Math.sin(a)*s,q*s,q*s*1.1,q*s,K.pl==='flower'?(leaf===8?0xffda93:pal[3]):K.pl==='fern'?0x78a44c:0x8db34a,0,rn()*TAU,0);}
    return out; }
  const s=scale*(K.s||1)*.5,y=-.05,a=rn()*TAU,h=(K.pine?5.48:5.87)*s*(.91+.2*rn()),bark=K.gold?0x765039:0x795143,sweep=K.gold?.28:K.hero?.42:K.sw,breadth=K.hero||K.gold?1.0:K.br;
  const tapered=(b,f,t,r,c)=>{const v=new T.Vector3(t[0]-f[0],t[1]-f[1],t[2]-f[2]),L=v.length(),e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()));add(b,(f[0]+t[0])/2,(f[1]+t[1])/2,(f[2]+t[2])/2,r,L,r,c,e.x,e.y,e.z);};
  const tw=s*(K.pine?.69:.89);add('trunk',0,y+h*.36,0,tw,h*.72,tw,bark,0,a,0);
  if(K.hero||K.gold)for(let j=0;j<6;j++){const q=a+j*2.39996,L=s*(.75+.33*Math.cos(a+j*4));tapered('root',[0,y+.51*s,0],[Math.cos(q)*L,.024,Math.sin(q)*L],(.25+.035*Math.cos(j))*s,bark);}
  if(K.pine){for(let i=0;i<5;i++){const r=s*(1.39-i*.233)*(.89+.22*rn()),j=i*1.25+a,yp=y+h*(.46+.126*i)+(rn()-.5)*s*.24;add('crown',.2*s*Math.sin(j),yp,.17*s*Math.cos(j),r,h*(.135-.001*i),r*(.88+.21*rn()),pal[[2,0,0,1,3][i]],0,j,0);}return out;}
  const n=K.gold?10:K.hero?8:6;
  for(let i=0;i<n;i++){const g=a+i*2.39996,r=s*(i===0?.17:(.87+.55*rn())*breadth+(i===1?sweep:0)),dx=Math.cos(g)*r+s*sweep*Math.cos(a),dz=Math.sin(g)*r-s*sweep*Math.sin(a),ht=h*(i===0?.96:.63+.21*rn()+(i===2?.085:0)),q=s*(i===0?1.32:.83+.37*rn());
    if(i&&i<5){const t=.36+.105*i,tx=(.11*t-.137*Math.sin(6.28*t))*.89*s,tz=.36*.172*Math.sin(6*t)*.89*s;tapered('bough',[tx*Math.cos(a)+tz*Math.sin(a),y+h*.72*t,tz*Math.cos(a)-tx*Math.sin(a)],[dx,y+ht-.17*s,dz],(.34-.023*i)*s,bark);}
    add('crown',dx,y+ht,dz,q*(1.13+rn()*.24),q*(1.02+rn()*.24),q*1.15,pal[Math.min(pal.length-1,i===0?3:i>3?2:i%2)],0,g,0);}
  return out; }

/* env：白天晚上的明暗、下雪；小鎮和改造畫面各有一份 */
const DITHER='float hmNoise(){return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));}\n';
const CUTV=`uniform vec3 hmEye;uniform vec4 hmAt;varying float hmF;
  float hmCut(vec3 p){if(hmAt.w<.5)return 1.;vec3 b=hmAt.xyz-hmEye;float l=max(.01,length(b)),u=clamp(dot(p-hmEye,b)/(l*l),0.,max(0.,1.-.9/l));return smoothstep(.6,1.35,distance(p,hmEye+b*u));}
`,CUTF='varying float hmF;\n'+DITHER,CUTD='if(hmF<.995&&hmF<=hmNoise())discard;\n';
const cutMat=(o,env,k)=>{const m=new T.MeshLambertMaterial(o);m.onBeforeCompile=h=>{h.uniforms.hmEye=env.eye;h.uniforms.hmAt=env.at;h.vertexShader=CUTV+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nhmF=hmCut((instanceMatrix*vec4(position,1.)).xyz);');h.fragmentShader=CUTF+h.fragmentShader.replace('#include <color_fragment>',CUTD+'#include <color_fragment>');};m.customProgramCacheKey=()=>'mzh-'+k;return m;};
const CROWNMAT=(bush,env)=>{ const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});m.onBeforeCompile=h=>{h.uniforms.leafPaint={value:FOREST.print};h.uniforms.hmDay=env.day;h.uniforms.hmSnow=env.snow;h.uniforms.hmEye=env.eye;h.uniforms.hmAt=env.at;
  h.vertexShader=CUTV+'varying vec4 crown30;varying vec4 printPoint;varying vec3 printWeight;attribute float maple;\n'+h.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vec3 pos18=(instanceMatrix*vec4(position,1.)).xyz,n18=normalize(mat3(instanceMatrix)*normal);hmF=hmCut(pos18);
   float floral=step(instanceColor.g*1.15,instanceColor.r)*step(instanceColor.g*.87,instanceColor.b)*step(.32*instanceColor.r,instanceColor.b);
   vec3 w18=n18*n18;w18*=w18;w18*=w18;printWeight=w18/max(.001,dot(w18,vec3(1.)));
   printPoint=vec4(pos18*${bush?'1.47':'.79'},floral);crown30=vec4(instanceColor,position.y);
   if(maple>.5){printPoint=vec4(position*.42+instanceMatrix[3].xyz*.24,2.);vec3 ax=normal*normal;ax*=ax;ax*=ax;printWeight=ax/max(.001,dot(ax,vec3(1.)));}`);
  h.fragmentShader=CUTF+'varying vec4 crown30;varying vec4 printPoint;varying vec3 printWeight;uniform sampler2D leafPaint;uniform vec3 hmDay;uniform float hmSnow;\n'+FOREST.leafTone30+h.fragmentShader.replace('#include <color_fragment>',CUTD+`#include <color_fragment>
   vec3 p18=printPoint.xyz;vec4 ink=texture2D(leafPaint,p18.zy+vec2(.25,.48))*printWeight.x+texture2D(leafPaint,p18.xz+vec2(.61,.17))*printWeight.y+texture2D(leafPaint,p18.xy)*printWeight.z;
   vec2 paint=mix(vec2(ink.r,max(0.,(ink.r-.494)*1.83)),ink.ga,step(.5,printPoint.w));paint.x=smoothstep(.14,.96,paint.x);
   vec3 leafLight=mix(vec3(.112,.108,.028),vec3(.24,.118,.11),step(.5,printPoint.w));vec3 inner=diffuseColor.rgb*(.25+1.07*paint.x)+paint.y*leafLight;
   ${bush?'inner=mix(diffuseColor.rgb,inner,.46);':''}diffuseColor.rgb=inner;`).replace('#include <fog_fragment>',`if(printPoint.w>1.5){float l30=clamp(.48+.445*crown30.w+1.04*(ink.b-.51),0.,1.);gl_FragColor=linearToOutputTexel(vec4(leafTone30(crown30.rgb,l30,1.,hmSnow,crown30.w)*.94*hmDay,1.));}
   #include <fog_fragment>`);};
  m.customProgramCacheKey=()=>bush?'mzh-bush':'mzh-crown';return m; };
const TMATS=env=>({crown:CROWNMAT(false,env),brush:CROWNMAT(true,env),wood:cutMat({vertexColors:true},env,'wood'),blade:cutMat({vertexColors:true,side:T.DoubleSide},env,'blade')});
const TM=(q,k)=>k==='crown'||k==='far'?q.crown:k==='brush'?q.brush:k==='fern'||k==='reed'||k==='flower'?q.blade:q.wood;
/* 葉片：森林的面向鏡頭小葉，一團一次畫 */
function leafLayer(env,count,seed,inner,outer){ const rand=FOREST.seeded(seed),p=[],u=[],tint=[],ix=[];
  for(let j=0;j<count;j++){const a=j*2.399963+seed,v=(j+.5)*2/count-1,r=Math.sqrt(1-v*v),b=.974+.08*Math.sin(5*a+v*4)+.055*Math.sin(9*a-v*7)+.105*(rand()-.5),x=Math.cos(a)*r*b,y=v*b*.89,z=Math.sin(a)*r*b,sz=(.143+.166*rand())*(inner>20?1.24:.92),k=p.length/3,lum=.17*Math.sin(a*6+v*3)+.09*(j%3-1);
    for(const [du,dv] of [[-1,-1],[1,-1],[1,1],[-1,1]]){p.push(x,y,z);u.push(du*sz,dv*sz);tint.push(lum,.5+.5*Math.cos(a*9),0);}ix.push(k,k+1,k+2,k,k+2,k+3);}
  const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('petalTint',new T.Float32BufferAttribute(tint,3));g.setIndex(ix);
  const mat=new T.ShaderMaterial({fog:true,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),hmDay:env.day,hmSnow:env.snow,hmEye:env.eye,hmAt:env.at,band:{value:new T.Vector2(inner,outer)}},vertexShader:FOREST.leafTone30+CUTV+`attribute float mapleKind;attribute vec4 twig;attribute vec3 spread,pigment,petalTint;uniform vec2 band;uniform vec3 hmDay;uniform float hmSnow;varying float mapleLeaf;varying vec2 leaf;varying vec3 shade;
   #include <fog_pars_vertex>
   void main(){float c=cos(twig.w),s=sin(twig.w);vec3 q=position*spread;q.xz=mat2(c,-s,s,c)*q.xz;vec3 root=twig.xyz;mapleLeaf=mapleKind;vec4 p=modelViewMatrix*vec4(root+q,1.);float phi=dot(q+root,vec3(8.71,19.34,16.8));float a=sin(phi),b=cos(phi);vec2 shape=uv*vec2(1.,.78+.19*sin(phi*.63));
   float fade=1.-smoothstep(band.x+petalTint.y*3.,band.y,length(root-cameraPosition))*hmCut(root+q);hmF=1.;p.xy+=mat2(b,a,-a,b)*shape*min(spread.x,spread.z)*fade;float lum=clamp(.49+.49*position.y-.125*cos(twig.w+position.z)*position.x+petalTint.x*.61,0.,1.);shade=leafTone30(pigment,lum,mapleKind,hmSnow,position.y)*hmDay;leaf=sign(uv);gl_Position=projectionMatrix*p;vec4 mvPosition=p;
   #include <fog_vertex>
   }`,
   fragmentShader:`varying float mapleLeaf;varying vec2 leaf;varying vec3 shade;
   #include <fog_pars_fragment>
   void main(){vec2 q=leaf*vec2(1.,1.07);float d=dot(q,q);float r=min(dot(q-vec2(-.48,.09),q-vec2(-.48,.09)),dot(q-vec2(.46,.19),q-vec2(.46,.19)));float z=dot(q-vec2(-.38,-.4),q-vec2(-.38,-.4));float k=min(dot(q-vec2(.25,-.38),q-vec2(.25,-.38)),dot(q-vec2(-.08,.49),q-vec2(-.08,.49)));
   if(mapleLeaf>.5){float th=atan(q.x,q.y);float lobe=.37+.49*pow(max(0.,cos(th*5.)),2.)+.06*cos(th*10.);if(length(q)>lobe)discard;}else if(d>.095&&min(min(r,k),z+.045)>.188)discard;
   gl_FragColor=vec4(shade*(.86+.16*q.y+.11*(1.-d)),1.);
   #include <encodings_fragment>
   #include <fog_fragment>
   }`});
  return{g,mat,outer}; }
const LEAVES=[[13,881,30,42],[21,117,22,32],[70,287,14,21]],TREEFAR=45; /* 葉子在 42 公尺前就慢慢縮到沒有，之後才換成遠看的樹，所以看不出來 */
/* 樹的桶子：不管幾棵，每種零件只畫一次 */
function TreeSet(sc,shadow,env){ const mats=TMATS(env),map=new Map(),leaves=LEAVES.map(a=>{const l=leafLayer(env,...a);l.mesh=new T.Mesh(l.g,l.mat);tagM(l.mesh);l.mesh.frustumCulled=false;sc.add(l.mesh);l.cap=0;l.n=0;return l;});
  const grow=(b,k)=>{const cap=b.cap?b.cap*2:64,src=FOREST.geos[k],g=new T.BufferGeometry();g.setIndex(src.index);for(const n in src.attributes)g.setAttribute(n,src.attributes[n]);const mp=new T.InstancedBufferAttribute(new Float32Array(cap),1);g.setAttribute('maple',mp);const ms=tagM(new T.InstancedMesh(g,TM(mats,k),cap));ms.instanceColor=new T.InstancedBufferAttribute(new Float32Array(cap*3),3);if(b.mesh){ms.instanceMatrix.array.set(b.mesh.instanceMatrix.array);ms.instanceColor.array.set(b.mesh.instanceColor.array);mp.array.set(b.mp.array);sc.remove(b.mesh);b.mesh.dispose();}ms.instanceMatrix.usage=ms.instanceColor.usage=mp.usage=T.DynamicDrawUsage;ms.frustumCulled=false;ms.castShadow=shadow&&['trunk','crown','far','brush','farTrunk'].includes(k);ms.receiveShadow=shadow;sc.add(ms);b.mesh=ms;b.mp=mp;b.cap=cap;b.tri=src.index.count/3;};
  return{map,leaves,mats,begin(){for(const b of map.values())b.n=0;for(const l of leaves)l.n=0;},
   add(r,l,dist){ const far=l>0;for(const q of r){let k=q.k;if(far){if(k==='bough'||k==='root')continue;if(k==='crown')k='far';if(k==='trunk')k='farTrunk';}let b=map.get(k);if(!b){b={n:0,cap:0};map.set(k,b);}if(b.n>=b.cap)grow(b,k);b.mesh.instanceMatrix.array.set(q.m,b.n*16);b.mesh.instanceColor.array.set(q.c,b.n*3);b.mp.array[b.n]=q.p;b.n++;
     if(q.r)for(const L of leaves)if(dist<L.outer){if(L.n>=L.cap){const cap=L.cap?L.cap*2:64,a=new Float32Array(cap*11);if(L.a)a.set(L.a);L.a=a;L.cap=cap;L.ib=new T.InstancedInterleavedBuffer(a,11,1);L.ib.usage=T.DynamicDrawUsage;for(const [n,s,o] of [['twig',4,0],['spread',3,4],['pigment',3,7],['mapleKind',1,10]])L.g.setAttribute(n,new T.InterleavedBufferAttribute(L.ib,s,o));}L.a.set(q.r,L.n*11);L.n++;}} },
   end(){for(const b of map.values()){b.mesh.count=b.n;b.mesh.visible=b.n>0;if(b.n)for(const [a,s] of [[b.mesh.instanceMatrix,16],[b.mesh.instanceColor,3],[b.mp,1]]){a.updateRange.count=b.n*s;a.needsUpdate=true;}}for(const l of leaves){l.g.instanceCount=l.n;l.mesh.visible=l.n>0;if(l.n){l.ib.updateRange.count=l.n*11;l.ib.needsUpdate=true;}}} }; }
const _tm=new T.Matrix4(),_tq=new T.Quaternion(),_te=new T.Euler();
function treeRecs(list,X0,Y,Z0,rot){ const c=Math.cos(rot),s=Math.sin(rot);return list.map(q=>{const x=X0+q[1]*c+q[3]*s,z=Z0+q[3]*c-q[1]*s;_te.set(q[8],q[9],q[10]);_tq.setFromEuler(_te);_tq.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),rot));_tm.compose(new T.Vector3(x,Y+q[2],z),_tq,new T.Vector3(q[4],q[5],q[6]));const k=lin(q[7]);
  return{k:q[0],m:Float32Array.from(_tm.elements),c:Float32Array.of(k.r,k.g,k.b),p:q[11],r:q[0]==='crown'?Float32Array.of(x,Y+q[2],z,q[9]+rot,q[4],q[5],q[6],k.r,k.g,k.b,q[11]):null};}); }

/* ===== 不是木頭、石頭的東西用平安幣買 =====
   木頭、竹子、石頭、磚、水泥：用材料。鐵、玻璃、布、磁磚、電器、花草樹木：用錢 */
const MONEY=[
 [WALL,{鐵皮浪板:3500,二丁掛磁磚:4000,馬賽克磁磚:4000,白方磁磚:3500,直條磁磚:4000,老花磚:5000,菱形花磚:5000,六角磁磚:4000}],
 [WIN,{大玻璃落地窗:4500,窗簾落地窗:5000,鐵窗花:3000,白鐵窗籠:3500,花磚框窗:3500,大觀景窗:4500}],
 [DOOR,{玻璃門:3000,鐵捲門:4500,鐵花門:4000,白鐵大門:5500,雙開玻璃門:4500}],
 [BAL,{花台:3000,鐵花陽台:5000,綠竹節陽台:4500,馬賽克矮牆:4500,鐵窗陽台:6000,玻璃陽台:5000,半圓鐵陽台:4500,小窗台陽台:3000}],
 [AWN,{條紋布棚:3000,鐵皮雨遮:3000,採光浪板:3000,帆布捲簾:3000,白鐵雨遮:3500,素色布棚:3000,波浪布棚:3500,圓筒布棚:3500,花台雨遮:3500,金屬百葉:3500,短暖簾:3000,三角彩旗:3000,玻璃雨庇:4500}],
 [ROOF,{鐵皮加蓋:7000,圓拱鐵皮:7000}],
 [TOPDEC,{風向雞:2000,不鏽鋼水塔:8000,太陽能板:15000,魚骨天線:1000,屋頂小花圃:3000,曬衣架:2000}],
 [DEC,{壁燈:2000,窗台花:2000,爬藤:3000,冷氣機:6000,八卦鏡:1000,電錶箱:1000,盆栽架:2000,曬衣桿:2000,小耳朵:4000,彩色燈串:3000,花磚腰帶:3000,水管:1000,燕子窩:1000,門牌:1000,風鈴:1000,晴天娃娃:1000,花圈:2000,吊盆:2000}],
 [FENCE,{綠籬:3000,綠竹節欄杆:4000,鐵花圍欄:4500,馬賽克矮牆:4000,朱槿花籬:4000,盆栽排排站:3000}],
 [GND,{老花磚地:5000,菱形花磚地:5000,六角磚地:4000,馬賽克地:4000,苔蘚地:3000}],
 [ITEM,{花叢:1000,向日葵:1000,機車:15000,腳踏車:7000,荷花大缸:3000,大陶甕:2000,曬衣竿:2000,溜滑梯:7000,陽傘桌:4000,吊床:3000,烤肉架:4000,風車:1000,路燈:3000}]];
/* 先不開放，之後當任務獎勵（12/28 14:05 主委）：前六樣是主委指定的，後十二樣是挑出來比較漂亮的。
   改造畫面看不到，拿到獎勵（存檔 hm.rw 有它的 key）才會出現；第一個免費，想多擺再照這裡的價錢買。
   木匾額可以打三個字、直式招牌可以打四個字和換色：在 text.js。測試網址先讓大家用得到這兩樣 */
const REWARD=[[DEC,{窗邊的貓:3000,九重葛:4000,木匾額:4000,直式招牌:4000,紅燈籠:2000,春聯:1000,廟會燈排:4000}],
 [WIN,{彩色玻璃窗:6000}],[DOOR,{彩繪玻璃門:6000}],[BAL,{洋樓拱廊:8000}],[AWN,{藤蔓棚:4500}],[ROOF,{溫室玻璃頂:12000,空中花園:12000}],
 [TOPDEC,{星星燈架:3000,曬太陽的貓:4000}],[GND,{花田草地:4000}],[ITEM,{花拱門:5000,小水池:5000}]];
for(const [T1,rw] of [[MONEY,0],[REWARD,1]])for(const [L,M] of T1)for(const n in M){const q=L.find(e=>e.n===n);if(!q)throw Error('沒有這個設計：'+n);q.c=[0,0,M[n]];if(rw)q.rw=1;}
{const P1={1:1000,2:1000,5:2000,6:3000,7:3000,10:4000,12:5000,14:6000};for(const q of TREE)q.c=[0,0,P1[q.c[0]]||2000];}
/* 刪掉的（主委 12/28「鳥籠刪除」）：編號留著，存檔裡的其他編號才不會跑掉 */
for(const [L,n] of [[DEC,'鳥籠']]){const q=L.find(e=>e.n===n);q.del=1;q.c=[0,0];q.f=()=>{};}
/* 木頭、石頭的數量加倍（12/28 主委） */
for(const L of [WALL,WIN,DOOR,BAL,AWN,ROOF,TOPDEC,DEC,FENCE,GND,ITEM])for(const q of L)if(!q.c[2])q.c=[q.c[0]*2,q.c[1]*2];
[['WALL',WALL],['WIN',WIN],['DOOR',DOOR],['BAL',BAL],['AWN',AWN],['ROOF',ROOF],['TOP',TOPDEC],['DEC',DEC],['FENCE',FENCE],['GND',GND],['ITEM',ITEM],['TREE',TREE]].forEach(([k,L])=>L.forEach((q,i)=>q.key=k+i));

/* 天后大廈：格局一樣，便宜三分之一（四捨五入到千），因為不能改外觀、沒有院子 */
const HP=[20000,40000,60000],APTP=[13000,27000,40000],priceOf=(k,apt)=>(apt?APTP:HP)[k],LOAN_DAYS=30,WARN=[7,3,1];

/* ===== 地塊 ===== */
const PLOTS=[[41,-2.7,-105,1,7.2,6.0,6.63,5.67,2,-4.61,6.88,7.22],[42,4.6,-105,1,7.2,6.0,5.96,5.36,2,2.14,6.42,6.91],[43,11.9,-105,1,7.2,6.0,6.46,5.59,2,9.48,8.06,7.14],[44,19.2,-105,1,7.2,6.0,6,7,2,18.5,8.7,7.35],[45,36.55,-105,1,7.2,6.0,7.22,5.34,1,36.63,8.76,5.25],[46,43.87,-105,1,7.2,6.0,6.95,5.32,2,44.77,7.33,5.25],[47,51.19,-105,1,7.2,6.0,7.06,5.52,1,52.21,7.34,5.25],[48,58.51,-105,1,7.2,6.0,5.39,5.48,1,59.4,6.83,5.25],[49,-2.79,-111,0,7.2,6.0,5.97,5.45,1,-4.37,7.37,6.4],[50,4.49,-111,0,7.2,6.0,5.64,5.35,2,3.1,7.22,6.3],[51,11.77,-111,0,7.2,6.0,5.66,5.76,2,9.86,6.11,6.71],[52,19.05,-111,0,7.2,6.0,7.05,5.33,1,17.32,8.62,6.28],[53,36.75,-111,0,7.2,6.0,6.65,5.55,1,36.39,8.27,6.5],[54,44.07,-111,0,7.2,6.0,7.37,5.63,2,44.54,7.83,6.58],[55,51.39,-111,0,7.2,6.0,5.65,5.28,2,51.56,6.0,6.23],[56,58.71,-111,0,7.2,6.0,7.05,5.53,1,58.93,8.55,6.48],[57,69.31,-105,1,7.2,6.0,5.8,6.2,2,69.45,7.6,7.75],[58,76.62,-105,1,7.2,6.0,5.8,6.2,2,76.7,6.7,7.75],[59,83.94,-105,1,7.2,6.0,5.8,6.2,2,83.85,7.4,7.75],[60,69.31,-111,0,7.2,6.0,5.8,6.2,2,69.45,7.6,7.15],[61,76.62,-111,0,7.2,6.0,5.8,6.2,2,76.7,6.7,7.15],[62,83.94,-111,0,7.2,6.0,5.8,6.2,2,83.85,7.4,7.15],[63,91.26,-105,1,7.2,6.0,5.8,6.2,1,91.35,7.4,7.75],[64,98.57,-105,1,7.2,6.0,5.8,6.2,1,98.5,6.7,7.75],[65,105.89,-105,1,7.2,6.0,5.8,6.2,2,105.75,7.6,7.75],[66,119.44,-105,1,7.2,6.0,5.8,6.2,1,119.25,7.6,7.75],[67,126.76,-105,1,7.2,6.0,5.8,6.2,2,126.95,7.6,7.75],[68,91.26,-111,0,7.2,6.0,5.8,6.2,1,91.35,7.4,7.15],[69,98.57,-111,0,7.2,6.0,5.8,6.2,1,98.5,6.7,7.15],[70,105.89,-111,0,7.2,6.0,5.8,6.2,2,105.75,7.6,7.15],[71,119.44,-111,0,7.2,6.0,5.8,6.2,1,119.25,7.6,7.15],[72,126.76,-111,0,7.2,6.0,5.8,6.2,2,126.95,7.6,7.15],[73,91.18,-73,1,7.2,6.0,5.8,5.4,1,91.25,7.6,6.35],[74,98.5,-73,1,7.2,6.0,5.8,5.4,1,98.5,6.7,6.35],[75,105.82,-73,1,7.2,6.0,5.8,5.4,2,105.75,7.6,6.35],[76,119.44,-73,1,7.2,6.0,5.8,5.4,1,119.25,7.6,6.35],[77,126.76,-73,1,7.2,6.0,5.8,5.4,2,126.95,7.6,6.35],[78,92.05,-81,0,7.2,6.0,5.8,6.2,1,91.75,6.6,7.75],[79,99.33,-81,0,7.2,6.0,5.8,6.2,1,98.5,6.7,7.75],[80,106.61,-81,0,7.2,6.0,5.8,6.2,2,105.75,7.6,7.75],[81,119.44,-81,0,7.2,6.0,5.8,6.2,1,119.25,7.6,7.75],[82,126.76,-81,0,7.2,6.0,5.8,6.2,2,126.95,7.6,7.75],[83,91.18,-55,1,7.2,6.0,5.8,6,1,91.25,7.6,6.95],[84,98.5,-55,1,7.2,6.0,5.8,6,1,98.5,6.7,6.95],[85,105.82,-55,1,7.2,6.0,5.8,6,2,105.75,7.6,6.95],[86,119.44,-55,1,7.2,6.0,5.8,6,1,119.25,7.6,6.95],[87,126.76,-55,1,7.2,6.0,5.8,6,2,126.95,7.6,6.95],[88,91.18,-61,0,7.2,6.0,5.8,5.4,1,91.25,7.6,6.35],[89,98.5,-61,0,7.2,6.0,5.8,5.4,1,98.5,6.7,6.35],[90,105.82,-61,0,7.2,6.0,5.8,5.4,2,105.75,7.6,6.35],[91,119.44,-61,0,7.2,6.0,5.8,5.4,1,119.25,7.6,6.35],[92,126.76,-61,0,7.2,6.0,5.8,5.4,2,126.95,7.6,6.35],[93,-17.22,-84,1,7.2,6.0,5.4,5.6,2,-17.2,7.5,6.55],[94,-9.9,-84,1,7.2,6.0,5.4,5.6,2,-9.9,6.9,6.55],[95,-2.58,-84,1,7.2,6.0,5.4,5.6,2,-2.6,7.5,6.55],[96,-17.22,-90,0,7.2,6.0,5.4,5.6,2,-17.2,7.5,7.15],[97,-9.9,-90,0,7.2,6.0,5.4,5.6,2,-9.9,6.9,7.15],[98,-2.58,-90,0,7.2,6.0,5.4,5.6,2,-2.6,7.5,7.15],[99,-17.3,-105,1,7.2,6.0,5.2,6,2,-17.45,7.0,7.55],[100,-10.0,-105,1,7.2,6.0,5.2,6,2,-11.0,5.7,7.55],[101,-17.35,-111,0,7.2,6.0,5.2,6,2,-17.45,7.0,6.95],[102,-10.07,-111,0,7.2,6.0,5.2,6,2,-11.0,5.7,6.95],[0,-92.52,-67,0,7.2,6.0,7,6,1,-92.62,9.45,6.85],[1,-82.88,-67,0,7.2,6.0,9,7,2,-82.2,11.2,7.35],[2,-73.24,-67,0,7.2,6.0,7,6,1,-71.9,9.2,7.35],[3,-63.6,-67,0,7.2,6.0,7,6,1,-62.6,9.2,7.35],[4,-53.96,-67,0,7.2,6.0,7,6,1,-53.3,9.2,7.35],[5,-44.32,-67,0,7.2,6.0,7,6,1,-44.0,9.2,7.35],[6,-34.68,-67,0,7.2,6.0,7,6,1,-34.58,9.45,6.85],[7,-92.38,-61,1,7.2,6.0,9,7,2,-91.62,11.45,7.35],[8,-82.45,-61,1,7.2,6.0,7,6,1,-81.2,9.2,7.25],[9,-72.53,-61,1,7.2,6.0,7,6,1,-71.9,9.2,7.25],[10,-62.6,-61,1,7.2,6.0,9,7,2,-61.6,11.2,7.35],[11,-52.67,-61,1,7.2,6.0,7,6,1,-51.3,9.2,7.25],[12,-42.75,-61,1,7.2,6.0,7,6,1,-42.0,9.2,7.25],[13,-32.82,-61,1,7.2,6.0,7,6,1,-32.58,9.45,7.25],[14,-92.38,-87,0,7.2,6.0,9,7,2,-91.62,11.45,7.35],[15,-82.45,-87,0,7.2,6.0,7,6,1,-81.2,9.2,7.35],[16,-72.53,-87,0,7.2,6.0,7,6,1,-71.9,9.2,7.35],[17,-62.6,-87,0,7.2,6.0,7,6,1,-62.6,9.2,6.85],[18,-52.67,-87,0,7.2,6.0,9,7,2,-52.3,11.2,7.35],[19,-42.75,-87,0,7.2,6.0,7,6,1,-42.0,9.2,7.35],[20,-32.82,-87,0,7.2,6.0,7,6,1,-32.58,9.45,7.35],[21,-92.38,-81,1,7.2,6.0,9,7,2,-91.62,11.45,7.35],[22,-82.45,-81,1,7.2,6.0,7,6,1,-81.2,9.2,6.85],[23,-72.53,-81,1,7.2,6.0,7,6,1,-71.9,9.2,7.35],[24,-62.6,-81,1,7.2,6.0,7,6,1,-62.6,9.2,7.35],[25,-52.67,-81,1,7.2,6.0,7,6,1,-53.3,9.2,7.35],[26,-42.75,-81,1,7.2,6.0,7,6,1,-44.0,9.2,7.35],[27,-32.82,-81,1,7.2,6.0,9,7,2,-33.58,11.45,7.35],[28,-92.38,-107,0,7.2,6.0,7,6,1,-92.62,9.45,7.25],[29,-82.45,-107,0,7.2,6.0,7,6,1,-83.2,9.2,7.25],[30,-72.53,-107,0,7.2,6.0,9,7,2,-72.9,11.2,7.35],[31,-62.6,-107,0,7.2,6.0,7,6,1,-62.6,9.2,7.25],[32,-52.67,-107,0,7.2,6.0,7,6,1,-53.3,9.2,7.25],[33,-42.75,-107,0,7.2,6.0,7,6,1,-44.0,9.2,7.25],[34,-32.82,-107,0,7.2,6.0,9,7,2,-33.58,11.45,7.35],[35,-92.46,-101,1,7.2,6.0,7,6,1,-92.62,9.45,6.85],[36,-82.68,-101,1,7.2,6.0,7,6,1,-83.2,9.2,7.35],[37,-72.9,-101,1,7.2,6.0,7,6,1,-73.9,9.2,7.35],[38,-63.12,-101,1,7.2,6.0,9,7,2,-63.6,11.2,7.35],[39,-53.34,-101,1,7.2,6.0,7,6,1,-53.18,9.45,6.85],[103,-43.56,-101,1,7.2,6.0,5.8,6,2,-43.56,7.2,6.0],[104,-33.78,-101,1,7.2,6.0,5.8,6,1,-33.78,7.2,6.0],[105,-92.38,-119.6,1,7.2,6.0,5.8,6,1,-92.38,7.2,6.0],[106,-82.45,-119.6,1,7.2,6.0,5.8,6,2,-82.45,7.2,6.0],[107,-72.53,-119.6,1,7.2,6.0,5.8,6,1,-72.53,7.2,6.0],[108,-62.6,-119.6,1,7.2,6.0,5.8,6,2,-62.6,7.2,6.0],[109,-52.67,-119.6,1,7.2,6.0,5.8,6,1,-52.67,7.2,6.0],[110,-42.75,-119.6,1,7.2,6.0,5.8,6,1,-42.75,7.2,6.0],[111,-32.82,-119.6,1,7.2,6.0,5.8,6,2,-32.82,7.2,6.0],[112,67.5,-94.6,1,7.2,6.0,5.8,6,2,67.5,7.2,6.0],[113,74.85,-94.6,1,7.2,6.0,5.8,6,1,74.85,7.2,6.0],[114,82.2,-94.6,1,7.2,6.0,5.8,6,2,82.2,7.2,6.0],[115,89.55,-94.6,1,7.2,6.0,5.8,6,1,89.55,7.2,6.0],[116,96.9,-94.6,1,7.2,6.0,5.8,6,2,96.9,7.2,6.0],[117,104.25,-94.6,1,7.2,6.0,5.8,6,1,104.25,7.2,6.0],[118,75.2,-55,1,7.2,6.0,5.8,6,1,75.2,7.2,6.0],[119,82.6,-55,1,7.2,6.0,5.8,6,2,82.6,7.2,6.0],[120,75.2,-59.4,0,7.2,6.0,5.8,6,2,75.2,7.2,6.0],[121,82.6,-59.4,0,7.2,6.0,5.8,6,1,82.6,7.2,6.0],[122,84,-123.6,1,7.2,6.0,5.8,6,2,84,7.2,6.0],[123,91.3,-123.6,1,7.2,6.0,5.8,6,1,91.3,7.2,6.0],[124,98.6,-123.6,1,7.2,6.0,5.8,6,2,98.6,7.2,6.0],[125,105.9,-123.6,1,7.2,6.0,5.8,6,1,105.9,7.2,6.0],[126,119.44,-123.6,1,7.2,6.0,5.8,6,1,119.44,7.2,6.0],[127,126.76,-123.6,1,7.2,6.0,5.8,6,2,126.76,7.2,6.0],[128,119.44,-94.6,1,7.2,6.0,5.8,6,1,119.44,7.2,6.0],[129,126.76,-94.6,1,7.2,6.0,5.8,6,2,126.76,7.2,6.0],
[40,85.31,-81,0,6.25,7.0,5.5,5.4,2,85.25,5.5,5.4]].map(p=>({lot:p[0],x:p[1],z:p[2],back:p[3],w:p[4],d:p[5],ow:p[6],od:p[7],fl:p[8],o:[p[9],p[10],p[11]]})); /* 每塊地都是 7.2×6（40 號夾在照相館和隔壁中間，是 6.25×7，格子一樣 42 格）；o＝改之前的位置和大小，原本那棟房子已經不在了，走路要放行 */
const AT=new Map(PLOTS.map((p,i)=>[p.lot,i]));
const WALLC=[0xffe3b2,0xaccfcc,0xffc499,0xf1ece0,0xffdd93,0xb8d1ac,0xfab19e,0xd5e1df,0xc98f5a,0x8a5a3a,0xb5533a,0xc9c0b0,0x8fb3a8,0x5f6468];
const TRIMC=[0xbf4831,0x426474,0x874136,0x477576,0x643b32,0x565674,0x395545,0x904729,0xfff5db,0x3b3f46,0x306257,0xc8372b];
const ROOFC=[0x306257,0x7b3d31,0xb5442e,0x944229,0x474f64,0x4a525a,0x395545,0x673445,0x3c6971,0xd98a3a,0x5f9a8e,0xc9a45e];
const DOORC=[0x904729,0x643b32,0xb12a22,0x3f7d63,0x3f6f9c,0xd98a3a,0xfff5db,0x3b3f46,0xb07a48,0x673445];
const ITC=[0xff8a9a,0xf0b23c,0xe0457a,0xfff5db,0xb98ad6,0x5b8fc2,0x5f9a8e,0xe05a3a,0x7dbb4a,0xffe3b2];
const MAXI=24, MAXT=8, TREENEAR=45, SNAME=['木頭','石頭'];
const flr=(m0,ca,w0,b,a,d0)=>({m:m0,ca,w:w0,b,a,d:d0,q:'',s:'',sc:-1,st:-1,sf:-1,ws:0,wk:0,sm:[-1,-1,-1,-1,-1]}); /* w 正面的窗、ws 兩側、wk 後面（0＝原本的小窗）；q 匾額的字、s 招牌的字、sc 招牌板子的顏色、st 招牌字的顏色、sf 招牌邊框的顏色（-1＝原本的） */
const base0=()=>({s:0,f:2,mir:0,hx:-9,hz:-9,roof:0,cc:0x306257,door:1,cd:0x904729,cb:0x643b32,top:0,fence:1,gnd:0,fl:[flr(2,0xc9c0b0,0,0,2,0b10001),flr(1,0xc98f5a,0,1,0,0),flr(1,0xc98f5a,0,0,0,0)],it:[]});
/* 這層樓的某個部位，如果勾了「跟幾樓一樣」就去拿那一層的 */
const res=(o,i,c)=>{let j=i;for(let n=0;n<3;n++){const t=o.fl[j].sm[c];if(t<0||t>=o.f)break;j=t;}return o.fl[j];};
const FIELD=[['m','ca'],['w','ws','wk'],['b'],['a'],['d','q','s','sc','st','sf']];
const own=(o,i,c)=>{const r=res(o,i,c);for(const k of FIELD[c])o.fl[i][k]=r[k];o.fl[i].sm[c]=-1;return o.fl[i];};
function link(o,i,c,t){ let j=t;for(let n=0;n<3;n++){if(j===i){own(o,t,c);break;}const q=o.fl[j].sm[c];if(q<0||q>=o.f)break;j=q;}o.fl[i].sm[c]=t; }
const grid=p=>({nx:Math.floor(p.w-.2),nz:Math.floor(p.d+.01)});
const cellPos=(p,i,j)=>{const g=grid(p);return[i-g.nx/2+.5,-(p.d-g.nz)/2-.5-j];};
function clampH(p,o){ const [W1,D1]=SIZES[o.s],mx=Math.max(0,p.w/2-W1/2-.2),z0=-(p.d-D1-.35);o.hx=Math.max(-mx,Math.min(mx,o.hx));o.hz=Math.max(z0,Math.min(-.75,o.hz));return o; }
const STEP=TREE.length+3;
function hitsHouse(p,o,i,j){ if(o.gone)return false;const [W1,D1]=SIZES[o.s],[x,z]=cellPos(p,i,j);return x>o.hx-W1/2-.38&&x<o.hx+W1/2+.38&&z<o.hz+.35&&z>o.hz-D1-.4; }
/* 加蓋：新的樓層跟下面那一層一樣（12/28 22:35 主委「大房子了外觀卻沒變三樓」） */
function raise(o,n){ for(;o.f<n;o.f++)Object.assign(o.fl[o.f],JSON.parse(JSON.stringify(o.fl[o.f-1])),{sm:[0,1,2,3,4].map(()=>o.f-1)});return o; }
const doorX=o=>(o.mir?-1:1)*SIZES[o.s][0]*.25;
function freeCell(p,o,i,j,t){ if(hitsHouse(p,o,i,j))return'房子占著這一格';const [x,z]=cellPos(p,i,j);if(t!==STEP&&Math.abs(x-o.hx-doorX(o))<.75&&z>o.hz)return'這裡是門口的走道';return''; }
const isTree=t=>t<NT, big=t=>isTree(t)&&!TREE[t].pl, treesOf=o=>o.it.filter(t=>big(t[0])).length, spec=t=>isTree(t)?TREE[t]:ITEM[t-NT];
const worldOf=(p,x,z)=>p.back?[p.x-x,p.z-z]:[p.x+x,p.z+z];
/* ===== 價目：用掉的材料＝現在這棟的總和，拆掉就還 ===== */
function pieces(o,f){ if(!o.gone){for(let i=0;i<o.f;i++){f(WALL[res(o,i,0).m]);{const q=res(o,i,1);f(WIN[q.w]);if(q.ws)f(WIN[q.ws-1]);if(q.wk)f(WIN[q.wk-1]);}const bl=res(o,i,2).b,aw=res(o,i,3).a,dm=res(o,i,4).d;if(i&&bl)f(BAL[bl-1]);if(aw)f(AWN[aw-1]);DEC.forEach((q,n)=>{if(dm>>n&1&&!(i&&n===4))f(q);});}
  f(ROOF[o.roof]);f(DOOR[o.door]);TOPDEC.forEach((q,n)=>{if(o.top>>n&1)f(q);});if(o.fence)f(FENCE[o.fence-1]);f(GND[o.gnd]);for(const t of o.it)f(spec(t[0]));} }
/* 房子本體是用錢買的；材料只算加蓋的樓層和換上去的設計 */
const UPW=40,UPS=32;
function cost(o){ let a=o.gone?0:(o.f-1)*UPW,b=o.gone?0:(o.f-1)*UPS;pieces(o,q=>{a+=q.c[0];b+=q.c[1];});return[a,b]; }
const uses=o=>{const u={};pieces(o,q=>{if(q.c[2]){const e=u[q.key]=u[q.key]||[0,q.c[2]];e[0]++;}});return u;};
/* 還沒付的錢＝比「曾經買過的數量」多出來的部分 */
const owe=(o,bk)=>{let t=0;const u=uses(o);for(const k in u)t+=Math.max(0,u[k][0]-(bk[k]||0))*u[k][1];return t;};
const grant=(o,bk)=>{const u=uses(o);for(const k in u)bk[k]=Math.max(bk[k]||0,u[k][0]);};

/* ===== 近看：整戶合成一個模型 ===== */
const TSLOT=[[-.36,.86],[0,.5],[-.1,.76],[.3,.74],[-.24,.32],[.36,.5],[.3,.3],[0,.13],[0,.52],[-.4,.5],[.17,.5]];
function setSize(s){[w,d]=SIZES[s];m=w/2;}
function drawHouse(o){ setSize(o.s);const k=o.mir?-1:1,dx=k*w*.25,wx=-k*w*.232,top=GH+FH*(o.f-1);ctx.B=o.cb;ctx.C=o.cc;ctx.D=o.cd;
  for(let i=0;i<o.f;i++){ const y=i?GH+FH*(i-1):0,H=i?FH:GH,W0=res(o,i,0),L=WALL[W0.m].l,q={fl:i,win:i?[-w*.235,w*.235]:[wx],dx,k};ctx.A=W0.ca;ctx.wl=L;
    at(0,y,0,0,()=>{ B(A,0,H/2,-d/2,w,H,d,0,0,0,0,-1);
      if(i)B(Bc,0,.02,-d/2,w+.12,.16,d+.12);else B(stoneC,0,.2,-d/2,w+.12,.42,d+.12,0,0,0,0,2);
      for(const s of[-1,1])for(const z of[.01,-d-.01])B(Bc,s*(m-.08),H/2,z,.18,H,.14);
      const wy=i?1.47:1.5; const wn=res(o,i,1),small=()=>{B(cream,0,-.7,.06,1.4,.1,.2);pane(1.0,1.12,0,2,2);},side=wn.ws?WIN[wn.ws-1].f:small,rear=wn.wk?WIN[wn.wk-1].f:small;
      for(const s of[-1,1]){at(s*m,wy,-d*.52,s*PI/2,side);at(s*w*.23,wy,-d,PI,rear);}for(const x of q.win)at(x,wy,0,0,WIN[wn.w].f);if(!i)at(dx,0,0,0,DOOR[o.door].f);
      const bl=i?res(o,i,2).b:0;if(bl){const b0=BAL[bl-1];b0.f();if(b0.post){const lo=i>1&&BAL[res(o,i-1,2).b-1]?.post?-FH+2.2:-y;for(const s of[-1,1]){B(Bc,s*(m-.1),lo/2,b0.post,.16,-lo,.16);if(lo===-y)B(stoneC,s*(m-.1),-y+.2,b0.post,.34,.4,.34,0,0,0,0,2);}}}
      const aw=res(o,i,3).a;if(aw)at(0,i?-.12:0,0,0,AWN[aw-1].f);
      const dm=res(o,i,4).d;q.F=res(o,i,4);q.eave=i===o.f-1&&!FLAT(o.roof);/* 最上面那層有屋簷，匾額要掛低一點才看得到 */DEC.forEach((e,n)=>{if(dm>>n&1)at(0,i?-.03:0,0,0,()=>e.f(q));});
      /* 每一戶門邊都有一盞門燈（掛了壁燈或紅燈籠就用那個） */
      if(!i&&!(dm&5))at(dx-k*.98,q.eave&&dm>>8&1?1.76:2.02,0,0,()=>{B(iron,0,.16,.1,.05,.2,.2);B(iron,0,.12,.17,.24,.05,.24);B(0xffe9a0,0,-.02,.17,.16,.24,.16);B(iron,0,-.16,.17,.2,.04,.2);}); }); }
  at(0,top,0,0,()=>{ROOF[o.roof].f();const fl0=FLAT(o.roof),far=ROOF[o.roof].far;TOPDEC.forEach((e,n)=>{if(!(o.top>>n&1)||e.flat&&!fl0)return;const [u,v]=TSLOT[n];if(fl0)at(k*u*w,.2,-v*d,0,e.f);else if(n===0)at(-k*w*.29,RTOP[o.roof]*.42,-d*.74,0,e.f);else at(k*u*w*(far==='h'?.35:far==='f'?0:.9)+(far==='f'?0:0),RTOP[o.roof]-.05,far==='f'?-d*(.5+u):-d/2,0,e.f);});}); }
function fenceRuns(p,o){ const x=p.w/2-.16,zb=-p.d+.16,g=o.hx+doorX(o);return[[-x,zb,x,zb,PI],[-x,-.16,-x,zb,-PI/2],[x,-.16,x,zb,PI/2],[-x,-.16,g-.75,-.16,0],[g+.75,-.16,x,-.16,0]].map(r=>[...r,Math.hypot(r[2]-r[0],r[3]-r[1])]).filter(r=>r[5]>.35&&(r[4]!==0||r[2]>r[0])); }
const itemCol=t=>t[5]||spec(t[0]).col||0xffffff;
function bake(p,o){ begin();const G=GND[o.gone?0:o.gnd];B(G.def,0,-.02,-p.d/2,p.w-.06,.08,p.d-.06,0,0,0,0,G.l);const pl=-o.hz-.45;if(pl>.3&&!o.gone)B(0xcfc5b2,o.hx+doorX(o),.03,-pl/2,1.05,.06,pl,0,0,0,0,2);
  if(!o.gone)at(o.hx,0,o.hz,0,()=>drawHouse(o));else at(o.hx+doorX(o),0,-.9,0,()=>{B(wood,0,.55,0,.1,1.1,.1);B(0xb07a48,0,1.05,.04,1.3,.62,.08);B(milk,0,1.05,.09,1.12,.46,.02);B(red,0,1.05,.105,.7,.1,.01);});
  if(o.gone)return finishN();
  if(o.fence)for(const [x0,z0,x1,z1,r,L] of fenceRuns(p,o)){const n=Math.max(1,Math.round(L));for(let i=0;i<n;i++){const t=(i+.5)/n;at(x0+(x1-x0)*t,0,z0+(z1-z0)*t,r,FENCE[o.fence-1].f,L/n,1,1);}}
  for(const t of o.it){if(isTree(t[0]))continue;const [x,z]=cellPos(p,t[1],t[2]);ctx.A=itemCol(t);ctx.wl=0;at(x,.02,z,t[3]*PI/4,spec(t[0]).f,[.78,1,1.25][t[4]]);}
  return finishN(); }

/* ===== 遠看：全鎮共用的簡單零件 ===== */
const FGEO={};{ const mk=(k,f)=>{begin();ctx.A=0xff0000;ctx.B=0x00ff00;ctx.C=0x0000ff;ctx.wl=99;f();FGEO[k]=finish();};
  mk('box',()=>B(A,0,.5,0,1,1,1,0,0,0,0,-1));
  mk('gable',()=>{for(const s of[-1,1])tri(A,s>0?[[.46,0,.46],[.46,0,-.46],[.46,.95,0]]:[[-.46,0,-.46],[-.46,0,.46],[-.46,.95,0]],-1);quad(C,[-.5,-.04,.5],[.5,-.04,.5],[.5,1,0],[-.5,1,0]);quad(C,[.5,-.04,-.5],[-.5,-.04,-.5],[-.5,1,0],[.5,1,0]);quad(C,[.5,-.04,.5],[-.5,-.04,.5],[-.5,.9,0],[.5,.9,0]);quad(C,[-.5,-.04,-.5],[.5,-.04,-.5],[.5,.9,0],[-.5,.9,0]);});
  mk('hip',()=>{const a=[-.5,0,.5],b=[.5,0,.5],c=[.5,0,-.5],e=[-.5,0,-.5],r=[-.12,1,0],s=[.12,1,0];quad(C,a,b,s,r);quad(C,c,e,r,s);tri(C,[b,c,s,e,a,r]);quad(B&&Bc,b,a,e,c);});
  mk('arch',()=>{const p=arcP(.5,0,PI,8,0,0,2);ext(A,p,-.47,.47,-1);for(let i=0;i<8;i++)quad(C,[p[i][0]*1.03,p[i][1]*1.03,.5],[p[i][0]*1.03,p[i][1]*1.03,-.5],[p[i+1][0]*1.03,p[i+1][1]*1.03,-.5],[p[i+1][0]*1.03,p[i+1][1]*1.03,.5]);});
  const q=(c,x,y,a,b,z)=>quad(c,[x-a/2,y-b/2,z],[x+a/2,y-b/2,z],[x+a/2,y+b/2,z],[x-a/2,y+b/2,z],c===C?41:0);
  mk('win',()=>{q(Bc,0,0,1.16,1.12,.04);q(C,0,0,.94,.92,.06);q(Bc,0,0,.07,.92,.07);q(Bc,0,.14,.94,.05,.075);});
  mk('door',()=>{q(Bc,0,1.2,1.34,2.4,.05);q(A,0,1.12,1.06,2.2,.08);q(C,0,1.6,.6,.7,.1);});
  mk('blob',()=>blob(A,0,.5,0,.5,.5,.5)); }
const _p=new T.Vector3(),_q=new T.Quaternion(),_s=new T.Vector3(),_e=new T.Euler(),_m=new T.Matrix4();
const BALF=[wood,stoneC,leafG,wood,iron,0xc8693f,jade,0x8fb3a8,0x8fb3a8,0xbdb8ae,milk,0xcfc6b4,brickC,0xaed6de,milk,wood,0xb07a48,bamboo,wood,wood,iron,wood,iron,wood];
const AWNF={5:0xa9d4d6,6:0x3f7fa8,7:0xcac4b8,8:0xb5442e,10:silver,11:0xb5442e,17:0xc9a45e,18:silver,21:0xa8d6de,22:leafG,23:0x5f6468};
function farParts(p,o){ const out=[];setSize(o.s);const k=o.mir?-1:1,dx=k*w*.25;
  const put=(key,x,y,z,sx,sy,sz,ca,pat=0,r=0,rx=0,cc=o.cc,cb=o.cb)=>{let X0=x,Z0=z;if(p.back){X0=-X0;Z0=-Z0;r+=PI;}_e.set(rx,r,0,'YXZ');_m.compose(_p.set(p.x+X0,y,p.z+Z0),_q.setFromEuler(_e),_s.set(sx,sy,sz));const a=lin(ca),b=lin(cb),c=lin(cc);out.push({k:key,m:Float32Array.from(_m.elements),c:Float32Array.of(a.r,a.g,a.b,pat,b.r,b.g,b.b,c.r,c.g,c.b,p.x,p.z)});};
  const H=(key,x,y,z,...r)=>put(key,o.hx+x,y,o.hz+z,...r);let y=0;if(o.gone){put('box',0,-.06,-p.d/2,p.w-.06,.08,p.d-.06,GND[0].def,GND[0].l);return out;}
  for(let i=0;i<o.f;i++){const h0=i?FH:GH,W0=res(o,i,0),wq=res(o,i,1),wi=wq.w,ft=WIN[wi].g===FT,HW=(j,x,z,r)=>{const f=j&&WIN[j-1].g===FT,b=j?f?[1.5,2.3]:[1.24,1.44]:[1,1.1];H('win',x,y+1.5+(f?-.28:0),z,b[0],b[1],1,0xffffff,0,r,0,gl);};H('box',0,y,-d/2,w,h0,d,W0.ca,WALL[W0.m].l);
    for(const x of i?[-w*.235,w*.235]:[-k*w*.232])H('win',x,y+1.5+(ft?-.28:0),0,ft?1.5:1.24,ft?2.3:1.44,1,0xffffff,0,0,0,gl);
    for(const s of[-1,1]){HW(wq.ws,s*m,-d*.52,s*PI/2);HW(wq.wk,s*w*.23,-d,PI);}
    if(!i)H('door',dx,0,0,1,1,1,o.cd,0,0,0,gl);const bl=i?res(o,i,2).b:0,aw=res(o,i,3).a,dm=res(o,i,4).d;
    if(bl){H('box',0,y-.13,.5,w+.06,.18,1.05,o.cb);H('box',0,y+.2,1,w,.6,.07,BALF[bl-1]);}if(aw)H('box',0,y+2.4,.42,w+.2,.1,1,AWNF[aw]??o.cc,0,0,.3);
    if(dm&2)for(const x of i?[-w*.235,w*.235]:[-k*w*.232])H('box',x,y+.55,.3,1.4,.4,.36,leafG);if(dm&4)H('box',-k*(m-.17),y,.06,.42,h0,.14,0x4f8f45);if(dm>>14&1)H('box',0,y+2.1,.14,w,.5,.24,0xd8417f);if(dm&8)for(const s of[-1,1])H('blob',i?s*(m-.2):dx+s*.88,y+1.7,.34,.5,.5,.5,red);
    y+=h0;}
  const T0=res(o,o.f-1,0),pt=WALL[T0.m].l,f=ROOF[o.roof].far,h=RTOP[o.roof];
  if(f==='g')H('gable',0,y,-d/2,w+.7,h-.1,d+.9,T0.ca,pt);else if(f==='f')H('gable',0,y,-d/2,d+.9,h-.1,w+.8,T0.ca,pt,PI/2);else if(f==='h')H('hip',0,y-.1,-d/2,w+1.1,h,d+1.1,o.cc);else if(f==='b')H('arch',0,y,-d/2,w+.1,h*.95,d+.4,T0.ca,pt);
  else if(f==='s'){H('box',0,y,-d/2,w,h*.62,d,T0.ca,pt);H('box',0,y+h*.68,-d/2,w+.6,.1,d+.8,o.cc,0,0,.12);}else{H('box',0,y,-d/2,w+.2,.2,d+.2,o.cb);H('box',0,y+.2,-d/2,w,.62,d,T0.ca,pt);H('box',0,y+.82,-d/2,w+.12,.08,d+.12,o.cc);}
  if(o.top&1)H('box',-k*w*.32,y+.2,-d*.78,.55,h*.6+.9,.55,stoneC,2);if(o.top&12&&FLAT(o.roof))H('box',k*w*.3,y+.4,-d*.74,.9,1.2,.9,o.top&8?silver:0xb0713d);
  const G=GND[o.gnd];put('box',0,-.06,-p.d/2,p.w-.06,.08,p.d-.06,G.def,G.l);const pl=-o.hz-.45;if(pl>.3)put('box',o.hx+dx,0,-pl/2,1.05,.06,pl,0xcfc5b2,2);
  if(o.fence){const [,c,fh]=FENCE[o.fence-1].far;for(const [x0,z0,x1,z1,r,L] of fenceRuns(p,o))put('box',(x0+x1)/2,0,(z0+z1)/2,L,fh,o.fence===3||o.fence===15?.5:.12,c,0,r);}
  for(const t of o.it){if(isTree(t[0]))continue;const [x,z]=cellPos(p,t[1],t[2]),F=spec(t[0]).far,sc=[.78,1,1.25][t[4]];if(F[0]==='b')put('box',x,.02,z,(F[3]||.8)*sc,F[2]*sc,(F[3]||.7)*sc,t[5]&&spec(t[0]).col?t[5]:F[1],0,t[3]*PI/4);else put('blob',x,.02,z,F[1]*2*sc,F[2]*sc,F[1]*2*sc,itemCol(t));}
  return out; }
function treeParts(p,o,i0){ const out=[];if(o.gone)return out;for(const t of o.it){if(!isTree(t[0]))continue;const [cx,cz]=cellPos(p,t[1],t[2]),[X0,Z0]=worldOf(p,cx,cz),K0=TREE[t[0]];{const K9=K0.pl?.5:K0.hero||K0.gold?1.9:1.3,sc=[.72,1,1.32][t[4]];out.push({x:X0,z:Z0,r:K9*sc,h:(K0.pl?.8:K0.hero||K0.gold?5:4)*sc,q:treeRecs(growTree(t[0],t[5]?Math.min(t[5]-1,LEAF.length-1):K0.leaf,[.72,1,1.32][t[4]],i0*31+t[1]*7+t[2]*3),X0,.02,Z0,t[3]*PI/4+(p.back?PI:0))});}}return out; }
/* ===== 材質：小鎮一份、改造畫面一份 ===== */
let PATS=null;
const uS={value:PSCALE};
/* WebGL 1：從大張圖裡挑一格；離太遠時慢慢換成那種圖樣的平均顏色，才不會閃 */
const PATGL1=`uniform sampler2D hmPat;vec4 hmPt(vec3 u){vec2 t=u.xy*224.,dx=dFdx(t),dy=dFdy(t);float ld=.5*log2(max(max(dot(dx,dx),dot(dy,dy)),1e-6));vec2 c=vec2(mod(u.z,8.),floor(u.z/8.+.001)),p=(c*256.+16.+fract(u.xy)*224.)/vec2(2048.,1024.);
 #ifdef GL_EXT_shader_texture_lod
 vec4 q=texture2DLodEXT(hmPat,p,clamp(ld-.35,0.,3.4));
 #else
 vec4 q=texture2D(hmPat,p,-1.);
 #endif
 return mix(q,vec4(hmK4.w,hmW4.w,hmN4.w,1.),smoothstep(3.1,4.6,ld));}\n`;
const PATGL2='uniform mediump sampler2DArray hmPat;vec4 hmPt(vec3 u){return texture(hmPat,u);}\n';
const PATFRAG='vec3 k0=hmK;float lay=floor(hmU.z+.5);if(lay>.5&&lay<35.){vec4 q0=hmPt(vec3(hmU.xy,lay));k0*=q0.r*2.008;k0=mix(k0,vec3(.72,.67,.58),q0.g);k0=mix(k0,vec3(.03,.22,.17),q0.b);}diffuseColor.rgb*=k0;';
/* 晚上只有窗戶的玻璃（40）和彩色玻璃（42）會亮；陽台、雨庇這種後面沒有房間的玻璃（41）不亮（12/29 主委「玻璃陽台為啥晚上會發亮」） */
/* 玻璃：不是真的把街景再畫一次，而是照視角算出「這個方向的天空長怎樣」。
   近看的窗戶多一步：順著視線往屋裡推，看得到天花板、地板和後牆。晚上天空變暗，大部分的窗戶會亮起黃光 */
const GLASSFN=`uniform vec3 hmEye,hmDay;uniform float hmNight,hmLamp;
 vec3 skyAt(vec3 r){float h=r.y;vec3 c=mix(vec3(.62,.86,.93),vec3(.13,.45,.76),smoothstep(.05,.85,h));
  float a=atan(r.x,r.z);float cl=sin(a*3.1+h*5.)+.6*sin(a*7.3-h*9.+1.7)+.4*sin(a*13.+h*17.);c=mix(c,vec3(.95,.97,.98),smoothstep(.45,1.25,cl)*smoothstep(.04,.2,h)*.75);
  float tr=.03+.05*sin(a*9.)+.03*sin(a*23.+1.);c=mix(vec3(.10,.17,.09),c,smoothstep(tr-.012,tr+.012,h));return mix(vec3(.42,.36,.25),c,smoothstep(-.16,-.10,h))*mix(hmDay,vec3(.035,.05,.10),hmNight);}
 vec3 roomAt(vec3 p,vec3 n,vec3 d){vec3 t=normalize(vec3(n.z,0.,-n.x));float dz=max(.12,-dot(d,n)),du=dot(d,t),y=p.y<2.85?p.y:mod(p.y-2.85,2.7);
  float k=1.5/dz,s=1.;vec3 c=vec3(.30,.215,.13);float top=d.y>0.?(2.62-y)/d.y:9e3,bot=d.y<0.?(.05-y)/d.y:9e3;
  if(top<k){k=top;c=vec3(.36,.29,.20);}else if(bot<k){k=bot;c=vec3(.17,.085,.04);}
  else{float u=dot(p,t)+du*k,v=y+d.y*k;c*=.86+.14*step(.5,fract(u*1.6));vec2 f=abs(vec2(fract(u*.45)-.5,(v-1.65)*.55));c=mix(c,vec3(.12,.20,.19),step(f.x,.15)*step(f.y,.2));}
  return c*mix(1.,.45,clamp(k*dz/1.7,0.,1.));}
 float litAt(vec3 p){return .90+.10*sin(p.x*.23+p.z*.31);}
 /* 晚上的窗戶：屋裡開著燈，整片均勻的暖光，上面亮一點；不畫倒影，才不會有波紋 */
 vec3 glowAt(vec3 p){float y=p.y<2.85?p.y:mod(p.y-2.85,2.7);return mix(vec3(.96,.58,.24),vec3(1.,.84,.50),smoothstep(.5,2.1,y))*litAt(p);}
 /* 牆面被門燈和窗光照到的亮度 */
 float washAt(vec3 p,vec3 n){float s=1.-smoothstep(.45,.8,abs(n.y));return s*(.52*exp(-(p.y-1.9)*(p.y-1.9)*.42)+.20*smoothstep(8.5,3.,p.y))+(1.-s)*.07*smoothstep(2.6,.4,p.y);}`;
const GLASSUSE=far=>`float hmL=floor(hmU.z+.5);if(hmL<35.5)outgoingLight+=diffuseColor.rgb*vec3(1.,.70,.38)*washAt(hmW,normalize(hmN))*hmLamp;else if(hmL>42.5)outgoingLight=mix(outgoingLight,min(vec3(1.),hmK*1.25+vec3(.12,.07,.02)),hmLamp);else{vec3 V=normalize(hmEye-hmW),n=normalize(hmN);if(dot(n,V)<0.)n=-n;float nv=max(0.,dot(n,V)),fz=pow(1.-nv,4.),lampG=hmLamp*(abs(hmL-41.)<.5?.07:1.);
  ${far?'vec3 r=reflect(-V,n);outgoingLight=mix(hmK*.75*mix(hmDay,vec3(.10),hmNight),mix(vec3(.62,.86,.93),vec3(.13,.45,.76),clamp(r.y*.8+.45,0.,1.))*mix(hmDay,vec3(.035,.05,.10),hmNight),.42+.45*fz);outgoingLight=mix(outgoingLight,glowAt(hmW)*(1.-.35*fz),lampG);':`
  n=normalize(n+.012*vec3(sin(hmW.y*5.1+hmW.x*2.),sin(hmW.x*4.3+hmW.z*3.7),sin(hmW.y*3.9)));vec3 r=reflect(-V,n);r=normalize(vec3(r.x,r.y*.62+.40,r.z));
  float tint=step(41.5,hmU.z);vec3 dm=mix(hmDay,vec3(.12),hmNight);vec3 rm=hmU.z<40.5&&abs(n.y)<.3?roomAt(hmW,normalize(vec3(n.x,0.,n.z)),-V):hmK*.45;vec3 under=hmU.z<40.5&&abs(n.y)<.3?mix(rm*vec3(.62,.80,.92),hmK,.30)*dm:hmK*.85*dm;
    float sh=smoothstep(.0,.05,abs(fract(dot(hmW,vec3(.42,.36,.42))+dot(V.xz,vec2(.9,-.9)))-.5)-.36);
  vec3 L=normalize(vec3(-.55,.62,.56));float sp=max(0.,dot(r,L));
  outgoingLight=mix(under,skyAt(r),(.40+.52*fz)*(1.-.62*tint)*(1.-.45*hmNight))+vec3(.20,.23,.24)*sh*dm+vec3(1.,.90,.68)*(pow(sp,220.)*1.3+pow(sp,18.)*.10)*(1.-hmNight)*hmDay;
  outgoingLight=mix(outgoingLight,mix(glowAt(hmW)*(1.-.35*fz),hmK*vec3(1.05,.80,.52),tint*.8),lampG);if(abs(hmL-41.)<.5)outgoingLight=mix(outgoingLight,hmK*vec3(.34,.42,.56),.6*hmNight);`}}
 #include <envmap_fragment>`;
/* 遠近交換：靠近時細緻的房子一點一點浮出來，簡單的一點一點退掉，兩邊剛好互補，不會突然跳出來。band＝[開始, 結束] 公尺 */
/* far：遠看的零件；fade：近看的模型正在交換的那一段 */
const patMat=(far,env,fade=far)=>{const q=new T.MeshLambertMaterial({side:T.DoubleSide});if(GL1)q.extensions={derivatives:true,shaderTextureLOD:true};q.onBeforeCompile=h=>{h.uniforms.hmPat={value:PATS||(PATS=patterns())};h.uniforms.hmPS=uS;if(GL1)h.uniforms.hmAv={value:PAVG};h.uniforms.hmEye=env.eye;h.uniforms.hmDay=env.day;h.uniforms.hmNight=env.night;h.uniforms.hmLamp=env.lamp;h.uniforms.hmBand=env.band;
  const FD=fade?`hmF=clamp((hmBand.y-distance(hmEye.xz,${far?'iP':'modelMatrix[3].xz'}))/(hmBand.y-hmBand.x),0.,1.);`:'';
  h.vertexShader=`attribute vec3 aC;${far?'attribute vec3 aT;attribute vec4 iA;attribute vec3 iB;attribute vec3 iC;attribute vec2 iP;':'attribute float aF;attribute float aL;'}${fade?'varying float hmF;uniform vec2 hmBand;uniform vec3 hmEye;':''}varying vec4 hmK4;varying vec4 hmW4;varying vec4 hmN4;varying vec3 hmU;\n#define hmK hmK4.xyz\n#define hmW hmW4.xyz\n#define hmN hmN4.xyz\n${GL1?`uniform vec3 hmAv[${PN}];`:''}uniform float hmPS[${PN}];\n`+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+(far?`hmK=iA.rgb*aC.r+iB*aC.g+iC*aC.b;float ly=aT.z>50.?iA.w:aT.z;vec3 wp=(instanceMatrix*vec4(position,1.)).xyz;hmN=normalize(mat3(instanceMatrix)*(normal/max(vec3(.001),vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz)))));vec3 wn=abs(hmN);hmW=wp;vec2 uv0=wn.y>.6?wp.xz:wn.x>wn.z?wp.zy:wp.xy;hmU=vec3(uv0*(ly>35.?1.:hmPS[int(min(ly,29.)+.5)]),ly);${GL1?'vec3 av=hmAv[int(min(hmU.z,29.)+.5)];hmK4.w=av.r;hmW4.w=av.g;hmN4.w=av.b;':'hmK4.w=0.;hmW4.w=0.;hmN4.w=0.;'}${FD}`:`hmK=aC*aC*1.5625;float ly=floor(aL*255.+.5),cf=floor(aF*127.+.5),cu=floor(cf/3.+.01),cv=cf-cu*3.;hmW=(modelMatrix*vec4(position,1.)).xyz;hmN=mat3(modelMatrix)*normal;vec2 uv0=vec2(cu<.5?position.x:cu<1.5?position.y:position.z,cv<.5?position.x:cv<1.5?position.y:position.z);hmU=vec3(uv0*(ly>35.?1.:hmPS[int(min(ly,29.)+.5)]),ly);${GL1?'vec3 av=hmAv[int(min(hmU.z,29.)+.5)];hmK4.w=av.r;hmW4.w=av.g;hmN4.w=av.b;':'hmK4.w=0.;hmW4.w=0.;hmN4.w=0.;'}${FD}`));
  h.fragmentShader='varying vec4 hmK4;varying vec4 hmW4;varying vec4 hmN4;varying vec3 hmU;\n#define hmK hmK4.xyz\n#define hmW hmW4.xyz\n#define hmN hmN4.xyz\n'+(GL1?PATGL1:PATGL2)+(fade?'varying float hmF;\n'+DITHER:'')+GLASSFN+'\n'+h.fragmentShader.replace('#include <color_fragment>',(fade?`{float nz=hmNoise();if(${far?'hmF>nz':'hmF<=nz'})discard;}\n`:'')+PATFRAG).replace('#include <envmap_fragment>',GLASSUSE(far));};q.customProgramCacheKey=()=>far?'mzh-far':fade?'mzh-fade':'mzh-near';return q;};
const ENV=()=>({eye:{value:new T.Vector3()},day:{value:new T.Color(1,1,1)},night:{value:0},lamp:{value:0},snow:{value:0},band:{value:new T.Vector2(1e6,2e6)},at:{value:new T.Vector4(0,0,0,0)}});

function Buckets(sc,shadow,MATF){ const map=new Map();return{map,begin(){for(const b of map.values())b.n=0;},
  add(k,r){let b=map.get(k);if(!b||b.n>=b.cap){const cap=b?b.cap*2:64,g=new T.BufferGeometry(),s=FGEO[k];for(const n in s.attributes)g.setAttribute(n,s.attributes[n]);g.setIndex(s.index);const mat=new Float32Array(cap*16),col=new Float32Array(cap*12);if(b){mat.set(b.mat);col.set(b.col);sc.remove(b.mesh);b.mesh.dispose();}
    const ms=tagM(new T.InstancedMesh(g,MATF,cap));ms.instanceMatrix=new T.InstancedBufferAttribute(mat,16);ms.instanceMatrix.usage=T.DynamicDrawUsage;const ib=new T.InstancedInterleavedBuffer(col,12,1);ib.usage=T.DynamicDrawUsage;for(const [n,z,o] of [['iA',4,0],['iB',3,4],['iC',3,7],['iP',2,10]])g.setAttribute(n,new T.InterleavedBufferAttribute(ib,z,o));
    ms.frustumCulled=false;ms.castShadow=ms.receiveShadow=shadow;sc.add(ms);b={n:b?b.n:0,cap,mat,col,mesh:ms,ib,tri:s.index.count/3};map.set(k,b);}b.mat.set(r.m,b.n*16);b.col.set(r.c,b.n*12);b.n++;},
  end(){for(const b of map.values()){b.mesh.count=b.n;b.mesh.visible=b.n>0;if(b.n){b.mesh.instanceMatrix.updateRange.count=b.n*16;b.mesh.instanceMatrix.needsUpdate=true;b.ib.updateRange.count=b.n*12;b.ib.needsUpdate=true;}}}};}
const n36=(v,l)=>Math.max(0,Math.round(v)).toString(36).padStart(l,'0'),lim=(v,n)=>Math.max(0,Math.min(v|0,n-1));
function encode(o){ return'H4'+[o.s+(o.mir?3:0),o.f,o.roof,o.door,o.fence,o.gnd].map(v=>v.toString(36)).join('')+n36(o.top,3)+n36(o.cb,5)+n36(o.cc,5)+n36(o.cd,5)+n36((o.hx+10)*20,3)+n36((o.hz+10)*20,3)
  +o.fl.map(F=>n36(F.m,1)+n36(F.ca,5)+n36(F.w,1)+n36(F.b,1)+n36(F.a,1)+n36(F.d,6)+n36(F.sm.reduce((a,v)=>a*4+v+1,0),2)+n36(F.ws,1)+n36(F.wk,1)).join('')+o.it.map(t=>n36(t[0],2)+n36(t[1],1)+n36(t[2],1)+n36(t[3]*3+t[4],1)+n36(t[5],5)).join('')+codeT(o); }
/* 匾額和招牌的字接在外觀代碼後面，沒有的房子代碼不變：~ 樓層 q 三個字 ／ ~ 樓層 s 四個字 中間的顏色 字的顏色 邊框的顏色。一個字四碼，顏色五碼（zzzzz＝原本的） */
const n4=(s,n)=>{const L=[...s];return Array.from({length:n},(_,i)=>n36(L[i]?L[i].codePointAt(0):0,4)).join('');},nc=v=>v>=0?n36(v,5):'zzzzz';
const codeT=o=>o.fl.map((F,i)=>(F.d>>8&1&&F.q?'~'+i+'q'+n4(F.q,3):'')+(F.d>>9&1&&(F.s||F.sc>=0||F.st>=0||F.sf>=0)?'~'+i+'s'+n4(F.s,4)+nc(F.sc)+nc(F.st)+nc(F.sf):'')).join('');
function readT(o,L){ for(const t of L){const m=/^([012])(?:q([0-9a-z]{12})|s([0-9a-z]{16})([0-9a-z]{5})([0-9a-z]{5})([0-9a-z]{5})?)$/.exec(t);if(!m)return false;const F=o.fl[m[1]],tx=(c,n)=>{let s='';for(let i=0;i<n;i++){const v=parseInt(c.slice(i*4,i*4+4),36);if(v>32&&v<0x110000&&!(v>=0xd800&&v<0xe000))s+=String.fromCodePoint(v);}s=cleanT(s,n);return badT(s)?'':s;},co=c=>{const v=parseInt(c,36);return v<=0xffffff?v:-1;};if(m[2])F.q=tx(m[2],3);else{F.s=tx(m[3],4);F.sc=co(m[4]);F.st=co(m[5]);F.sf=m[6]?co(m[6]):-1;}}return true; }
function decode(s,p){ const [s0,...ex]=String(s).trim().split('~');s=s0;if(ex.length&&s[1]!=='4')return null;let q=2;const g=l=>parseInt(s.slice(q,q+=l),36),col=()=>Math.min(g(5),0xffffff);
  if(/^H(?:[23][0-9a-z]{81}|4[0-9a-z]{87})([0-9a-z]{10})*$/.test(s)){const v4=s[1]==='4',v3=v4||s[1]==='3',a=g(1),o=base0();o.s=v3?Math.min(2,a%3):a&1;o.mir=v3?(a>=3?1:0):a>>1&1;o.f=Math.max(1,lim(g(1),4));o.roof=lim(g(1),ROOF.length);o.door=lim(g(1),DOOR.length);o.fence=lim(g(1),FENCE.length+1);o.gnd=lim(g(1),GND.length);o.top=g(3)&(1<<TOPDEC.length)-1;o.cb=col();o.cc=col();o.cd=col();o.hx=g(3)/20-10;o.hz=g(3)/20-10;
    for(const F of o.fl){F.m=lim(g(1),WALL.length);F.ca=col();F.w=lim(g(1),WIN.length);F.b=lim(g(1),BAL.length+1);F.a=lim(g(1),AWN.length+1);F.d=g(6)&(2**DEC.length-1);let v=g(2);for(let c=4;c>=0;c--){F.sm[c]=v%4-1;v=v/4|0;}if(v4){F.ws=lim(g(1),WIN.length+1);F.wk=lim(g(1),WIN.length+1);}}
    while(q<s.length&&o.it.length<MAXI){const t=[lim(g(2),NT+ITEM.length),g(1),g(1)],v=g(1);t.push((v/3|0)%8,v%3,col());o.it.push(t);}if(!readT(o,ex))return null;return fit(o,p);}
  /* 第一版的代碼：換成新的寫法 */
  if(/^H1[0-9a-z]{33}([0-9a-z]{9})*$/.test(s)){const o=base0(),a=g(1);o.s=a&1;o.mir=a>>1&1;o.f=Math.max(1,lim(g(1),4));const mt=lim(g(1),4);o.roof=lim(g(1),5);const wn=lim(g(1),5);o.door=lim(g(1),4);const aw=lim(g(1),4),bl=lim(g(1),5);o.fence=lim(g(1),5);o.gnd=lim(g(1),4);const de=g(2),ca=col();o.cb=col();o.cc=col();o.hx=g(3)/20-10;o.hz=g(3)/20-10;o.top=(de&1)|(de>>6&1)<<1|(de>>7&1)<<2;
    const dm=(de>>1&1)|(de>>2&1)<<1|(de>>4&1)<<2|(de>>5&1)<<3|(de>>3&1)<<4;o.fl.forEach((F,i)=>{F.m=mt===3?(i?1:2):mt;F.ca=mt===3&&!i?0xc9c0b0:ca;F.w=wn;F.b=i===1?bl:0;F.a=i?0:aw;F.d=i?dm&0b110:dm;});const mp=[0,5,2,11,2,23,NT,NT+1,NT+2,NT+3,NT+4,NT+5,NT+6,NT+7];
    while(q<s.length&&o.it.length<MAXI){const t=[mp[lim(g(1),14)],g(1),g(1)],v=g(1),c=col();t.push((v/3|0)%8,v%3,isTree(t[0])||!spec(t[0]).col?0:c);o.it.push(t);}return fit(o,p);}
  return null; }
function fit(o,p){ clampH(p,o);const g=grid(p),seen=new Set();let nt=0;o.it=o.it.filter(t=>{const k=t[1]+','+t[2];if(big(t[0])&&++nt>MAXT)return false;if(t[1]>=g.nx||t[2]>=g.nz||seen.has(k)||freeCell(p,o,t[1],t[2],t[0]))return false;seen.add(k);return true;});return o; }

/* ===== 每塊地原本的樣子：只用木頭石頭的設計，所以不用錢。每戶不一樣，但永遠一樣 ===== */
const rng=n=>{let q=n*7907+13;return()=>((q=q*16807%2147483647)/2147483647);};
const FREEOF=L=>L.map((q,i)=>i).filter(i=>!L[i].c[2]&&!L[i].del);
const FREE={wall:FREEOF(WALL),win:FREEOF(WIN),door:FREEOF(DOOR),roof:FREEOF(ROOF),bal:FREEOF(BAL),awn:FREEOF(AWN),dec:FREEOF(DEC).filter(i=>i!==4),fence:FREEOF(FENCE),item:FREEOF(ITEM).filter(i=>i!==3)};
const GIFT=[0,1,2,3,5,7,11,12,16,18]; /* 每塊地附一棵樹、一叢灌木 */
function starter(i,tier){ const p=PLOTS[i],r=rng(p.lot+3),o=base0(),J=n=>r()*n|0,pick=L=>L[J(L.length)];o.s=tier||0;o.f=p.fl>1||J(5)<2||tier>1?2:1;o.mir=J(2);
  o.fl.forEach((F,n)=>{F.m=pick(FREE.wall);F.ca=J(3)?WALL[F.m].def:WALLC[J(8)];F.w=pick(FREE.win);F.b=n===1&&J(3)?1+pick(FREE.bal):0;F.a=!n&&J(3)?1+pick(FREE.awn):0;F.d=n?0:1<<4;for(let q=0;q<(n?1:2);q++)if(FREE.dec.length&&J(2))F.d|=1<<pick(FREE.dec);if(n){F.sm[0]=J(3)?n-1:-1;F.sm[1]=n-1;if(n>1){F.sm[2]=1;F.sm[4]=1;}}});
  o.roof=pick(FREE.roof);o.cc=J(3)?ROOF[o.roof].def:ROOFC[J(12)];o.door=pick(FREE.door);o.cd=DOORC[J(10)];o.cb=TRIMC[J(12)];o.fence=J(4)?1+pick(FREE.fence):0;o.gnd=0;o.top=0;o.hx=J(2)?-9:9;o.hz=-1.6-J(3)*.5;clampH(p,o);
  const g=grid(p),c=[],put=(t,s)=>{const k=c.findIndex(q=>!freeCell(p,o,q[0],q[1],t));if(k>=0){const q=c.splice(k,1)[0];o.it.push([t,q[0],q[1],J(8),s,0]);}};for(let a=0;a<g.nx;a++)for(let b=0;b<g.nz;b++)c.push([a,b]);for(let n=c.length-1;n>0;n--){const k=J(n+1);[c[n],c[k]]=[c[k],c[n]];}
  put(pick(GIFT),1);put(23,J(3));if(FREE.item.length&&J(2))put(NT+pick(FREE.item),1);return o; }

/* 基礎外觀（12/28 主委「玩家買房子後 要有一套基礎外觀」）：每個人買到的都是同一套，只有牆、屋頂、門的顏色照地塊輪流，整條街才不會一個顏色。
   粉牆、格子窗、木門、瓦頂、白木籬、門口信箱，院子一棵樹一叢灌木。小房子一層、中房子兩層、大房子三層，大的多一個木陽台 */
const BASEC=[[0xffe3b2,0x306257,0x904729],[0xf1ece0,0xb5442e,0x3f7d63],[0xaccfcc,0x7b3d31,0x643b32],[0xffc499,0x474f64,0x904729],[0xb8d1ac,0x944229,0xb07a48],[0xffdd93,0x3c6971,0x643b32]];
function basic(i,tier){ const p=PLOTS[i],o=base0(),t=tier||0,[a,b,c]=BASEC[i%BASEC.length];o.s=t;o.f=t+1;o.mir=i&1;o.fl=[flr(0,a,0,0,0,1<<4),flr(0,a,0,t>1?1:0,0,0),flr(0,a,0,0,0,0)];
  o.roof=0;o.cc=b;o.door=1;o.cd=c;o.cb=0x643b32;o.top=0;o.fence=1;o.gnd=0;o.hx=i&1?-9:9;o.hz=-2.1;clampH(p,o);
  const g=grid(p),put=(k,ok)=>{let best=null,bd=-1;for(let x=0;x<g.nx;x++)for(let z=0;z<g.nz;z++){if(freeCell(p,o,x,z,k)||o.it.some(q=>Math.abs(q[1]-x)+Math.abs(q[2]-z)<2))continue;const [u,v]=cellPos(p,x,z),far=Math.min(Math.abs(u-o.hx),3.6)-(ok?0:Math.abs(v+1))*.3-Math.abs(v+p.d*.35)*(ok?.2:0);if(far>bd){bd=far;best=[x,z];}}if(best)o.it.push([k,best[0],best[1],0,1,0]);};put(0,1);put(23,0);return o; }

/* ===== 小鎮：近的一戶合成一個模型，遠的全鎮共用簡單零件 ===== */
function Town(parent){ const G=new T.Group(),env=ENV(),MN=patMat(false,env),MNF=patMat(false,env,true),MF=patMat(true,env),MT=GLYPH.mat(env),BK=Buckets(G,true,MF),TS=TreeSet(G,true,env);G.name='天后小鎮・住宅';G.position.y=.045;G.matrixAutoUpdate=false;G.updateMatrix();parent.add(G);
  /* 每種材質先掛一個空的東西：新地圖載入時會替場景裡的材質加上調色和積雪，這樣後來才蓋的房子也有 */
  for(const m1 of [MN,MNF,MF,MT,...Object.values(TS.mats)]){const e=new T.BufferGeometry();e.setAttribute('position',new T.BufferAttribute(new Float32Array(9),3));const q=tagM(new T.Mesh(e,m1));q.visible=false;q.name='住宅・材質';G.add(q);}G.updateMatrixWorld(true);
  const homes=[],codes=[],far=[],trs=[],near=new Map(),C=PLOTS.map(p=>{const [x,z]=worldOf(p,0,-p.d/2);return[x,z];}),GR=new Map();
  PLOTS.forEach((p,i)=>{const [cx,cz]=C[i],a=Math.max(p.w/2,p.o[1]/2+Math.abs(p.o[0]-p.x))+1,b=Math.max(p.d/2,p.o[2]-p.d/2)+1;for(let x=Math.floor((cx-a)/8);x<=Math.floor((cx+a)/8);x++)for(let z=Math.floor((cz-b)/8);z<=Math.floor((cz+b)/8);z++){const k=x*1000+z;(GR.get(k)||GR.set(k,[]).get(k)).push(i);}});
  /* 門燈照在地上的光圈和燈旁邊的光暈：全鎮各一次畫完 */
  const LT=(()=>{const n=PLOTS.length,cv=document.createElement('canvas');cv.width=cv.height=96;const x=cv.getContext('2d'),g=x.createRadialGradient(48,48,0,48,48,48);for(const [r,a] of [[0,.95],[.3,.5],[.65,.14],[1,0]])g.addColorStop(r,`rgba(255,184,92,${a})`);x.fillStyle=g;x.fillRect(0,0,96,96);const tx=new T.CanvasTexture(cv);
    const mt=o=>{o.userData.noSnow=1;return o;},pm=mt(new T.MeshBasicMaterial({map:tx,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,fog:false})),hm=mt(new T.PointsMaterial({map:tx,size:1.7,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,fog:false}));
    const pg=new T.PlaneGeometry(6.4,5.4);pg.rotateX(-PI/2);const pool=tagM(new T.InstancedMesh(pg,pm,n)),hg=new T.BufferGeometry(),hp=new Float32Array(n*3);hg.setAttribute('position',new T.BufferAttribute(hp,3));const halo=tagM(new T.Points(hg,hm)),M=new T.Matrix4();pool.name='住宅・門口的光';halo.name='住宅・門燈光暈';
    for(const q of [pool,halo]){q.frustumCulled=false;q.visible=false;q.renderOrder=3;q.raycast=()=>{};G.add(q);}
    return{old:true,show(v){pool.visible=halo.visible=v>.02;if(!pool.visible)return;pm.opacity=.4*v;hm.opacity=.7*v;if(!this.old)return;this.old=false;for(let i=0;i<n;i++){const o=homes[i],p=PLOTS[i];if(!o||o.gone){M.makeScale(0,0,0);hp[i*3+1]=-99;}else{const k=o.mir?-1:1,X=o.hx+doorX(o),[a,b]=worldOf(p,X,o.hz+1.5),[c,d1]=worldOf(p,X-k*.98,o.hz+.36);M.makeTranslation(a,.075,b);hp.set([c,2,d1],i*3);}pool.setMatrixAt(i,M);}pool.instanceMatrix.needsUpdate=true;hg.attributes.position.needsUpdate=true;}};})();
  let dirty=true,lx=1e9,lz=0,ly=0,lyaw=9,SOL=[];const st={near:0,seen:0,bakes:0,ms:0};
  function solids(i){ const p=PLOTS[i],o=homes[i],b=[],c=[];if(!o.gone){const [W1,D1]=SIZES[o.s];b.push([o.hx-W1/2-.3,o.hx+W1/2+.3,o.hz-D1-.3,o.hz+.42]);}
    if(o.fence&&!o.gone)for(const [x0,z0,x1,z1] of fenceRuns(p,o))b.push([Math.min(x0,x1)-.2,Math.max(x0,x1)+.2,Math.min(z0,z1)-.2,Math.max(z0,z1)+.2]);
    if(!o.gone)for(const t of o.it){if(t[0]===STEP)continue;const [x,z]=cellPos(p,t[1],t[2]),K0=spec(t[0]);if(isTree(t[0])){if(!K0.pl)c.push([x,z,.36]);continue;}if(K0.far[2]>.25)c.push([x,z,.42*[.78,1,1.25][t[4]]]);}
    SOL[i]=[b,c]; }
  /* 自己的房子不會走進去，院子可以逛；回 undefined＝不是我管的地方 */
  function walk(x,z){ const L=GR.get(Math.floor(x/8)*1000+Math.floor(z/8));if(!L)return;for(const i of L){const p=PLOTS[i],u=p.back?p.x-x:x-p.x,v=p.back?p.z-z:z-p.z;if(Math.abs(u)>p.w/2||v>.62||v< -p.d)continue;const s=SOL[i];if(!s)return;for(const q of s[0])if(u>q[0]&&u<q[1]&&v>q[2]&&v<q[3])return false;for(const q of s[1])if((u-q[0])**2+(v-q[1])**2<q[2]*q[2])return false;return true;}
    for(const i of L){const p=PLOTS[i],v=p.back?p.z-z:z-p.z;if(Math.abs(x-p.o[0])<p.o[1]/2+.3&&v<.62&&v>-p.o[2])return true;} }
  function set(lot,code,tier,gone){ const i=AT.get(lot);if(i===undefined)return;const key=(code||'')+'|'+tier+'|'+(gone?1:0);if(codes[i]===key)return;codes[i]=key;let o=null;try{o=code?decode(code,PLOTS[i]):null;}catch(e){}if(!o)o=starter(i,tier);if(o.s!==tier){o.s=tier;o=fit(o,PLOTS[i]);}homes[i]=o;far[i]=farParts(PLOTS[i],o);trs[i]=treeParts(PLOTS[i],o,i);const n=near.get(i);if(n)n.old=true;if(!queue.includes(i))queue.push(i);solids(i);LT.old=true;dirty=true; }
  /* 每一戶的細緻模型載入時就全部蓋好，走路時不用再蓋（以前走近才蓋，所以會卡一下、跳出東西）。之後只有主人改了外觀才重蓋那一戶 */
  function bakeNear(i){ const t0=performance.now();let n=near.get(i);if(!n){const p=PLOTS[i];n={mesh:tagM(new T.Mesh(new T.BufferGeometry(),MN))};n.mesh.castShadow=n.mesh.receiveShadow=true;n.mesh.name='住宅・'+p.lot;n.mesh.position.set(p.x,0,p.z);n.mesh.rotation.y=p.back?PI:0;n.mesh.matrixAutoUpdate=false;n.mesh.updateMatrix();G.add(n.mesh);n.mesh.updateMatrixWorld(true);near.set(i,n);}
    n.mesh.geometry.dispose();const g=n.mesh.geometry=bake(PLOTS[i],homes[i]);setText(n.mesh,TXT,MT);g.computeBoundingSphere();tris+=g.index.count/3-(n.tri||0);n.tri=g.index.count/3;n.old=false;st.bakes++;st.ms=performance.now()-t0;st.tris=tris; }
  let tris=0,queue=[],lastJob=0;
  async function prep(pause){ let t0=performance.now();for(let i=0;i<PLOTS.length;i++){const n=near.get(i);if(homes[i]&&(!n||n.old))bakeNear(i);if(performance.now()-t0>14){if(pause)await pause();t0=performance.now();}}dirty=true; }
  /* 鏡頭：不可以跑進房子裡 */
  function camOK(x,y,z){ const L=GR.get(Math.floor(x/8)*1000+Math.floor(z/8));if(L)for(const i of L){const p=PLOTS[i],o=homes[i];if(!o||o.gone)continue;const [W1,D1]=SIZES[o.s],u=(p.back?p.x-x:x-p.x)-o.hx,v=(p.back?p.z-z:z-p.z)-o.hz;if(Math.abs(u)<W1/2+.55&&v<1.2&&v>-D1-.45&&y<GH+FH*(o.f-1)+RTOP[o.roof]*(1-Math.abs(u)/(W1/2+.6)*.5)+.5)return false;}return true; }
  const drop=(i,n)=>{G.remove(n.mesh);setText(n.mesh,null);n.mesh.geometry.dispose();tris-=n.tri||0;near.delete(i);};
  let lite=false,noT=new Set(); /* noT：擋在鏡頭前面、暫時不畫的那幾戶，院子的樹也一起不畫 */
  /* 多遠換成簡單的樣子：全鎮的房子越華麗，換得越近，手機要畫的量才不會一直變多 */
  const reach=full=>{const k=Math.min(1,Math.sqrt(700000/Math.max(1,tris))),a=(lite?66:84)*k;return full?[1e5,2e5]:[a,a+16*k];};
  function fill(cam,full){ const e=cam.matrixWorld.elements,fx=-e[8],fz=-e[10],fl=Math.hypot(fx,fz)||1,px=cam.position.x,pz=cam.position.z,high=cam.position.y>14,REACH=full?400:high?190:150,half=Math.atan(Math.tan(cam.fov*PI/360)*cam.aspect)+.42,down=fl<.55,[R0,R1]=reach(full);
    env.band.value.set(R0,R1);BK.begin();TS.begin();const L=[];st.near=st.seen=0;
    for(let i=0;i<PLOTS.length;i++){if(!homes[i])continue;const p=PLOTS[i],D0=Math.hypot(p.x-px,p.z-pz),D1=D0>REACH;if(!near.has(i)&&D0<R1+1.5)bakeNear(i);const n=near.get(i),ok=n&&n.tri;
      if(n){n.mesh.visible=!D1&&D0<R1+1.5;if(n.mesh.visible){st.near++;n.mesh.material=D0>R0-1.5?MNF:MN;const t1=n.mesh.userData.txt;if(t1)t1.visible=D0<=R0-1.5;}}
      if(D1)continue;st.seen++;if(!ok||D0>R0-1.5)for(const r of far[i])BK.add(r.k,r);
      if(!noT.has(p.lot))for(const t of trs[i]){const dx=t.x-px,dz=t.z-pz,D2=Math.hypot(dx,dz),a=D2<17||down?0:Math.acos(Math.max(-1,Math.min(1,(dx*fx+dz*fz)/(D2*fl))));if(D2<17||down||a<half+Math.asin(Math.min(1,4/D2)))L.push([t,Math.hypot(D2,cam.position.y-3)]);}}
    L.sort((a,b)=>a[1]-b[1]);let bud=lite?34:60;for(const [t,D2] of L)TS.add(t.q,D2<TREEFAR&&bud-->0?0:1,D2);
    BK.end();TS.end();dirty=false; }
  function frame(cam,phase,snow,full,at){ const e=cam.matrixWorld.elements,yaw=Math.atan2(-e[8],-e[10]),dy=Math.abs(Math.atan2(Math.sin(yaw-lyaw),Math.cos(yaw-lyaw)));env.eye.value.copy(cam.position);if(at)env.at.value.set(at.x,at.h,at.z,1);else env.at.value.w=0;const dk=Math.min(1,phase),nt=Math.max(0,phase-1);env.night.value=nt;{const q=Math.max(0,Math.min(1,(phase-.55)/.6));env.lamp.value=q*q*(3-2*q);LT.show(env.lamp.value);}env.day.value.setRGB((1-.06*dk)*(1-.74*nt),(1-.26*dk)*(1-.68*nt),(1-.34*dk)*(1-.40*nt));env.snow.value=snow||0;
    /* 有人改了外觀：一次重蓋一戶，隔一下再蓋下一戶 */
    if(queue.length&&performance.now()-lastJob>160){let i=-1;while(queue.length){const q=queue.shift(),n=near.get(q);if(!n||n.old){i=q;break;}} /* 載入時已經做好的不用再排隊 */if(i>=0){bakeNear(i);lastJob=performance.now();dirty=true;}}
    if(!dirty&&(cam.position.x-lx)**2+(cam.position.z-lz)**2+(cam.position.y-ly)**2<1&&dy<.17)return false;lx=cam.position.x;lz=cam.position.z;ly=cam.position.y;lyaw=yaw;fill(cam,full);return true; }
  /* 門口在哪裡：掛聖誕裝飾、我的家的光束要用 */
  /* 門口「某某的家」牌子的位置：自己的門旁邊、靠自己院子的那一側，在圍籬外面（12/28 22:35 主委「門牌歪掉了」：以前照舊房子的寬度算，插到隔壁門口去了） */
  function sign(lot){ const i=AT.get(lot),o=homes[i];if(!o)return null;const p=PLOTS[i],d=o.hx+doorX(o),m=p.w/2-.8,X=Math.max(-m,Math.min(m,d+(d>0?-1:1)*1.5)),[x,z]=worldOf(p,X,.45);return{x,z,ry:p.back?PI:0}; }
  function door(lot){ const i=AT.get(lot),o=homes[i];if(!o)return null;const p=PLOTS[i],[x,z]=worldOf(p,o.hx+doorX(o),o.hz+.06),s=p.back?-1:1;return{x,z,nx:0,nz:s,ry:p.back?PI:0}; }
  function roof(lot){ const i=AT.get(lot),o=homes[i];if(!o)return null;const p=PLOTS[i],[W1,D1]=SIZES[o.s],[x,z]=worldOf(p,o.hx,o.hz-D1/2);return{x,z,y:o.gone?1.2:GH+FH*(o.f-1)+RTOP[o.roof]+.4}; }
  return{group:G,mat:MN,prep,set,walk,camOK,frame,door,sign,roof,env,st,homes,near,codes,get dirty(){return dirty;},setLite(v){lite=!!v;dirty=true;},poke(){dirty=true;},hideTrees(L){if(L.length===noT.size&&L.every(l=>noT.has(l)))return;noT=new Set(L);dirty=true;},state:lot=>homes[AT.get(lot)],lots:()=>PLOTS.map(p=>p.lot),doors:()=>PLOTS.map(p=>door(p.lot)).filter(Boolean),free(){for(const [i,n] of near)drop(i,n);dirty=true;}}; }

/* ===== 屋內格局 ===== 一格一公尺。x 往右、z 往前（鏡頭那邊），原點在屋子中間；大門在最裡面那道牆 */
const TIER=[
 {n:'小房子',a:'小套房',w:6,d:6,dx:1.9,rooms:[['房間',0,0,6,6]],walls:[],fix:[]},
 /* 中房子 10×8＝80 平方公尺，跟改版前的大間一樣大（12/28 主委「中房子就改80」）：整間是一個大房間，只有角落隔出廁所 */
 {n:'中房子',a:'中套房',w:10,d:8,dx:3.5,rooms:[['房間',0,0,7,8],['門口',7,0,3,4],['廁所',7,4,3,4]],walls:[['z',7,4,8],['x',4,7,10,7.5,8.5]],
  fix:[['toilet',9.35,7.45,-PI/2,.42,.36],['basin',9.6,4.95,-PI/2,.45,.27],['tub',7.62,6.95,PI/2,.9,.46]]},
 {n:'大房子',a:'大套房',w:14,d:11,dx:-3,rooms:[['客廳',0,0,8,7],['廚房',0,7,8,4],['房間',8,3,6,8],['廁所',8,0,6,3]],walls:[['z',8,0,11,1,2,4.5,5.5],['x',7,0,8,3,8],['x',3,8,14]],
  fix:[['counter',.42,9,PI/2,1.75,.36],['fridge',.45,7.65,PI/2,.42,.4],['toilet',9.1,.5,0,.36,.42],['basin',10.6,.4,0,.45,.27],['tub',12.95,.62,0,.92,.46]]}];
/* 隔間的大小玩家可以自己調：pl＝[左右那道牆, 上下那道牆, …]（公尺）。每一格是 [名稱, 最小, 最大, 原本] */
const LAYR=[[],[['廁所寬度',2.6,4,3],['廁所深度',3.1,5,4]],[['客廳寬度',6,9.2,8],['客廳深度',5.2,7.2,7],['廁所深度',2.4,4,3]]];
const layOf=(k,pl)=>LAYR[k].map((r,i)=>{const v=Array.isArray(pl)?+pl[i]:NaN;return v>=r[1]-.001&&v<=r[2]+.001?Math.round(v*10)/10:r[3];});
function geo(k,pl){ const t=TIER[k],[X,Z,Y]=layOf(k,pl);
  if(k===1){const x=10-X,z=8-Z;return{...t,rooms:[['房間',0,0,x,8],['門口',x,0,X,z],['廁所',x,z,X,Z]],walls:[['z',x,z,8],['x',z,x,10,x+.5,x+1.5]],fix:[['toilet',9.35,7.45,-PI/2,.42,.36],['basin',9.6,z+.95,-PI/2,.45,.27],['tub',x+.62,6.95,PI/2,.9,.46]]};}
  if(k===2)return{...t,rooms:[['客廳',0,0,X,Z],['廚房',0,Z,X,11-Z],['房間',X,Y,14-X,11-Y],['廁所',X,0,14-X,Y]],walls:[['z',X,0,11,1,2,4.5,5.5],['x',Z,0,X,3,X],['x',Y,X,14]],fix:[['counter',.42,9,PI/2,1.75,.36],['fridge',1.5,Z+.52,0,.42,.4],['toilet',X+1.1,.5,0,.36,.42],['basin',X+(14-X)*.43,.4,0,.45,.27],['tub',12.95,.62,0,.92,.46]]};
  return t; }
/* 每一間的範圍 [x0,x1,z0,z1,名稱]，原點在屋子中間：算燈照到哪一間要用 */
const roomRects=(k,pl)=>{const t=geo(k,pl);return t.rooms.map(([n,x,z,a,b])=>[x-t.w/2,x+a-t.w/2,z-t.d/2,z+b-t.d/2,n]);};
const FIX={
 toilet:()=>{B(milk,0,.62,-.26,.46,.5,.2);D(milk,0,.2,.08,.2,.14,.4,0,0,12);D(milk,0,.42,.1,.25,.23,.08,0,0,14);D(0x9fc4cc,0,.465,.1,.17,.17,.01,0,0,14);B(cream,0,.9,-.26,.5,.05,.24);S(silver,.12,.94,-.24,.04,.02,.04,0,6);},
 basin:()=>{B(0xa8683a,0,.4,0,.8,.76,.5);B(milk,0,.8,0,.86,.08,.54);D(0x9fc4cc,0,.845,.03,.2,.2,.01,0,0,14);bar(silver,0,.84,-.18,0,1.02,-.18,.02);bar(silver,0,1.02,-.18,0,.98,-.02,.018);},
 tub:()=>{B(milk,0,.28,0,1.7,.56,.85);B(0x8fd0dc,0,.53,0,1.46,.08,.62);B(cream,0,.58,.39,1.74,.06,.1);B(cream,0,.58,-.39,1.74,.06,.1);for(const k of[-1,1])B(cream,k*.82,.58,0,.1,.06,.7);bar(silver,-.7,.6,-.36,-.7,.86,-.36,.022);S(0xf2c65e,.35,.6,.05,.09,.07,.07,0,7);S(0xf2c65e,.42,.67,.05,.05,.05,.05,0,6);},
 counter:()=>{const L1=3.4;B(0x8fb3a8,0,.42,0,L1,.84,.62);B(milk,0,.88,0,L1+.04,.07,.68);rep(L1,.6,(x,i,s)=>{B(0xa7c7bd,x,.42,.32,s-.05,.7,.02);B(silver,x,.68,.34,.16,.025,.02);});B(0x9fb0b6,.85,.92,.03,.6,.02,.4);bar(silver,.85,.92,-.2,.85,1.2,-.2,.022);bar(silver,.85,1.2,-.2,.85,1.14,0,.02);B(iron,-.8,.94,0,.7,.05,.5);for(const k of[-1,1])ring(silver,-.8+k*.17,.98,0,.1,.018,PI/2);D(red,-.63,1.08,0,.15,.13,.16,0,0,12);B(red,-.63,1.17,0,.32,.025,.06);},
 fridge:()=>{B(0xeef0ea,0,.88,0,.78,1.76,.72);B(0xcfd6d2,0,1.18,.365,.76,.02,.01);for(const y of[1.45,.8])B(silver,.28,y,.39,.04,.34,.04);B(0xe58a86,-.15,1.5,.367,.14,.12,.01);}};
/* 隔間和衛浴廚具，合成一個模型。隔牆學模擬市民：平常切到只剩踢腳高，看得到每一間；要看壁紙再升到全高 */
const WALLH=.26,WALLF=2.78,DOORH=2.1;
let ROOMMAT=null;
/* paper＝房間壁紙的材質：隔間的牆面貼一樣的壁紙（貼圖座標用公尺，花樣大小由房間那邊決定） */
function roomParts(k,paper,hi,pl){ const WH=hi?WALLF:WALLH,trim=0xf3ece0,cut=0x5a4234; const t=geo(k,pl);if(!t.walls.length)return null;begin();ctx.A=0xf3e3c8;ctx.B=wood;ctx.C=0x306257;ctx.D=wood;ctx.wl=0;const cx=-t.w/2,cz=-t.d/2,WP=[],WN=[],WU=[],WI=[];
  const face=(x0,z0,x1,z1,nx,nz,u0,u1,y0)=>{const o=WP.length/3;WP.push(x0,y0,z0,x1,y0,z1,x1,WH,z1,x0,WH,z0);for(let i=0;i<4;i++)WN.push(nx,0,nz);WU.push(u0,y0,u1,y0,u1,WH,u0,WH);WI.push(o,o+1,o+2,o,o+2,o+3);};
  /* e0/e1：這一頭是門洞，要包邊；y0：門洞上面那一段從多高開始 */
  const wl=(ax,q,a,b,e0,e1,y0=0)=>{const L1=b-a;if(L1<.02)return;const M=(a+b)/2,X=ax==='x',at1=(c,y,m,h,l,w)=>X?B(c,cx+m,y,cz+q,l,h,w):B(c,cx+q,y,cz+m,w,h,l);
    if(X){face(cx+a,cz+q+.07,cx+b,cz+q+.07,0,1,a,b,y0);face(cx+b,cz+q-.07,cx+a,cz+q-.07,0,-1,-b,-a,y0);}else{face(cx+q+.07,cz+b,cx+q+.07,cz+a,1,0,-b,-a,y0);face(cx+q-.07,cz+a,cx+q-.07,cz+b,-1,0,a,b,y0);}
    at1(cut,WH+.01,M,.02,L1+(y0?.2:0),.145);if(y0){at1(trim,y0,M,.08,L1+.12,.19);return;}
    at1(trim,.05,M,.1,L1,.17);if(e0)at1(trim,WH/2,a+.02,WH,.06,.19);if(e1)at1(trim,WH/2,b-.02,WH,.06,.19);};
  for(const [ax,q,a,b,...op] of t.walls){let s=a,h=false;for(let i=0;i<op.length;i+=2){wl(ax,q,s,op[i],h,true);if(hi)wl(ax,q,op[i],op[i+1],0,0,DOORH);s=op[i+1];h=true;}wl(ax,q,s,b,h,false);}
  for(const [n,x,z,w1,d1] of t.rooms){if(n!=='廁所')continue;B(0xcfe3e4,cx+x+w1/2,0,cz+z+d1/2,w1-.1,.012,d1-.1);for(let i=1;i<w1;i++)B(0xb5cfd2,cx+x+i,.003,cz+z+d1/2,.03,.012,d1-.12);for(let i=1;i<d1;i++)B(0xb5cfd2,cx+x+w1/2,.0028,cz+z+i,w1-.12,.012,.03);}
  for(const [f,x,z,r] of t.fix)at(cx+x,0,cz+z,r,FIX[f]);
  const g=finish(),c=g.attributes.aC;g.setAttribute('color',c);g.deleteAttribute('aC');g.deleteAttribute('aT');if(!ROOMMAT)ROOMMAT=new T.MeshStandardMaterial({vertexColors:true,roughness:.8,side:T.DoubleSide});const ms=new T.Mesh(g,ROOMMAT);ms.name='隔間';ms.userData.noSnow=1;
  const pg=new T.BufferGeometry();pg.setAttribute('position',new T.Float32BufferAttribute(WP,3));pg.setAttribute('normal',new T.Float32BufferAttribute(WN,3));pg.setAttribute('uv',new T.Float32BufferAttribute(WU,2));pg.setIndex(WI);
  const pm=new T.Mesh(pg,paper||ROOMMAT);pm.name='隔間壁紙';pm.userData.noSnow=1;pm.userData.uv0=WU.slice();ms.add(pm);ms.userData.paper=pm;return ms; }
/* 走路、擺家具要避開的地方 [x0,x1,z0,z1,高]，原點在屋子中間 */
const roomBlocks=(k,pl)=>{const t=geo(k,pl),cx=-t.w/2,cz=-t.d/2,out=[],w1=(ax,q,a,b)=>{if(b-a>.02)out.push(ax==='x'?[cx+a,cx+b,cz+q-.09,cz+q+.09,WALLF]:[cx+q-.09,cx+q+.09,cz+a,cz+b,WALLF]);};
  for(const [ax,q,a,b,...op] of t.walls){let s=a;for(let i=0;i<op.length;i+=2){w1(ax,q,s,op[i]);s=op[i+1];}w1(ax,q,s,b);}for(const [f,x,z,r,hw,hd] of t.fix){const s=Math.abs(Math.sin(r))>.5;out.push([cx+x-(s?hd:hw),cx+x+(s?hd:hw),cz+z-(s?hw:hd),cz+z+(s?hw:hd),f==='fridge'?1.8:.9]);}return out;};
const roomArea=k=>TIER[k].w*TIER[k].d;
/* 平面圖：大門畫在上面，跟進屋看到的一樣 */
const RCOL={房間:'#dcb27e',廁所:'#cfe3e4',門口:'#dcb27e',客廳:'#cf9a66',廚房:'#ead7b4'};
function plan(k,pl){ const t=geo(k,pl),u=10,p=t.rooms.map(([n,x,z,w1,d1])=>`<rect x="${x*u}" y="${z*u}" width="${w1*u}" height="${d1*u}" fill="${RCOL[n]}"/>`);let L='';const ln=(ax,q,a,b)=>{if(b>a)L+=ax==='x'?`<line x1="${a*u}" y1="${q*u}" x2="${b*u}" y2="${q*u}"/>`:`<line x1="${q*u}" y1="${a*u}" x2="${q*u}" y2="${b*u}"/>`;};const D0=t.w/2+t.dx;ln('x',0,0,D0-.55);ln('x',0,D0+.55,t.w);ln('z',0,0,t.d);ln('z',t.w,0,t.d);ln('x',t.d,0,t.w);
  for(const [ax,q,a,b,...op] of t.walls){let s=a;for(let i=0;i<op.length;i+=2){ln(ax,q,s,op[i]);s=op[i+1];}ln(ax,q,s,b);}
  return`<svg viewBox="-3 -3 146 ${t.d*u+6}" role="img" aria-label="${t.n}平面圖" style="width:100%;display:block"><g transform="translate(${(14-t.w)*u/2},0)">${p.join('')}<g stroke="#5a3020" stroke-width="3" stroke-linecap="round">${L}</g><g fill="#3a1d17" font-size="13" text-anchor="middle">${t.rooms.filter(q=>q[0]!=='門口').map(([n,x,z,w1,d1])=>`<text x="${(x+w1/2)*u}" y="${(z+d1/2)*u+4.5}">${n}</text>`).join('')}</g></g></svg>`; }

/* ===== 撿木頭、石頭：北岸森林的路邊，每天換位置；撿滿今天的份就沒了 ===== */
/* 每天木頭 6 堆、石頭 6 堆，一堆 1～3 個，平均各 10 個（12/28 主委） */
const GWOOD=6,GSTONE=6,GAMT=[1,1,1,2,2,3];
function Gather(parent,h,env){ const G=new T.Group(),MN=h.mat||patMat(false,env);G.name='路邊的木頭和石頭';parent.add(G);const mk=f=>{begin();f();const g=finishN();const ms=tagM(new T.InstancedMesh(g,MN,16));ms.count=0;ms.frustumCulled=false;ms.castShadow=ms.receiveShadow=true;G.add(ms);return ms;};
  const log=(x,y,z,r,l,a)=>at(x,y,z,a,()=>{D(0x7a4b2e,0,0,0,r,r,l,0,PI/2,9);for(const s of[-1,1]){D(0xe2b67c,s*(l/2+.004),0,0,r*.86,r*.86,.012,0,PI/2,9);D(0xb98250,s*(l/2+.011),0,0,r*.4,r*.4,.012,0,PI/2,8);}});
  const M=[mk(()=>{log(0,.13,-.15,.13,.95,.06);log(.04,.13,.14,.13,.88,-.08);log(0,.35,0,.12,.8,.1);blob(0x5f9c47,.3,.42,.02,.09,.05,.08);}),mk(()=>{blob(0x9c968a,-.2,.02,.05,.26,.24,.22);blob(0x8b857a,.2,.02,-.06,.22,.19,.2);blob(0xb3ac9e,.02,.02,.22,.17,.13,.15);blob(0xa49d90,0,.2,-.02,.18,.15,.16);})];
  /* 閃亮的小星星，提醒玩家這裡有東西可以撿（2027/1/2 主委）：每一堆上面一顆會眨眼的大星、旁邊幾顆慢慢往上飄。木頭金色、石頭淡藍。全部一次畫完 */
  const PER=11,SPN=(GWOOD+GSTONE)*PER,SG=new T.BufferGeometry(),sp=new Float32Array(SPN*3),sa=new Float32Array(SPN*4),su={t:{value:0},h:{value:800}};SG.setAttribute('position',new T.BufferAttribute(sp,3));SG.setAttribute('k',new T.BufferAttribute(sa,4));
  const SM=new T.ShaderMaterial({uniforms:su,transparent:true,depthWrite:false,toneMapped:false,
    vertexShader:`attribute vec4 k;uniform float t,h;varying float vA,vS;varying vec3 vC;void main(){vec3 p=position;float a;float sz;if(k.x<.5){a=.55+.45*sin(t*2.6+k.y*6.28);a=.35+.65*a*a;sz=1.25*(.75+.35*a);p.y+=.05*sin(t*1.7+k.y*9.);}else{float u=fract(t*.32+k.y);a=sin(u*3.1416);a*=.55+.45*sin(t*9.+k.y*40.);sz=.3+.2*k.z;p.y+=u*1.25;p.x+=.07*sin(t*1.9+k.y*20.);}
vec4 m=modelViewMatrix*vec4(p,1.);float d=-m.z;vS=k.x;vA=clamp(a,0.,1.)*(1.-smoothstep(60.,85.,d));vC=mix(vec3(1.,.70,.10),vec3(.30,.76,1.),k.w);gl_Position=projectionMatrix*m;gl_PointSize=clamp(sz*h*projectionMatrix[1][1]*.5/max(d,.1),k.x<.5?20.:5.,190.);if(vA<.01)gl_Position=vec4(2.,2.,2.,1.);}`,
    fragmentShader:`varying float vA,vS;varying vec3 vC;void main(){vec2 q=abs(gl_PointCoord-.5)*2.;float r=length(q);float s=max(0.,1.-pow(q.x,.55)-pow(q.y,.55)*1.)+.0;float core=smoothstep(.26,0.,r);float ray=max(smoothstep(.07,0.,q.x)*(1.-q.y),smoothstep(.07,0.,q.y)*(1.-q.x));float glow=pow(max(0.,1.-r),1.8)*(vS<.5?.62:.45);float a=clamp(max(max(core,ray),s*1.6)+glow,0.,1.)*vA;vec3 c=mix(vC,vec3(1.),clamp(core*.95+ray*.4,0.,1.));gl_FragColor=vec4(c,a);if(a<.01)discard;}`});SM.userData.noSnow=1;
  const SP=tagM(new T.Points(SG,SM)),sv=new T.Vector2();SP.name='木頭石頭的亮光';SP.frustumCulled=false;SP.renderOrder=4;SP.raycast=()=>{};SP.onBeforeRender=R=>{su.t.value=performance.now()/1000%3600;const q=R.getRenderTarget&&R.getRenderTarget();su.h.value=q?q.height:R.getDrawingBufferSize(sv).y;};G.add(SP);
  let list=[],day='',got=null;
  function build(d1,taken){ day=d1;got=taken;let q=7;for(const c of d1)q=(q*131+c.charCodeAt(0))%2147483647;const r=()=>((q=q*16807%2147483647)/2147483647);const seg=[];let sum=0;
    for(const P of h.paths||[])for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i];if(!a||!b)continue;const z0=Math.min(a[1],b[1]);if(z0>-146)continue;const l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.4)continue;seg.push([a,b,l]);sum+=l;}
    list=[];for(let n=0;n<4000&&list.length<GWOOD+GSTONE&&sum;n++){let v=r()*sum,s=seg[0];for(const e of seg){if((v-=e[2])<0){s=e;break;}}const u=r(),k=(r()<.5?-1:1)*(1.3+r()*1.6),nx=(s[1][1]-s[0][1])/s[2],nz=-(s[1][0]-s[0][0])/s[2],x=s[0][0]+(s[1][0]-s[0][0])*u+nx*k,z=s[0][1]+(s[1][1]-s[0][1])*u+nz*k;
      if(z>-147||list.some(e=>(e.x-x)**2+(e.z-z)**2<81)||!h.walk(x,z)||!h.walk(x+.7,z)||!h.walk(x-.7,z)||!h.walk(x,z+.7)||!h.walk(x,z-.7))continue;const y=h.ground(x,z);if(!Number.isFinite(y)||Math.abs(h.ground(x+.5,z)-y)>.3||Math.abs(h.ground(x,z+.5)-y)>.3)continue;list.push({x,z,y,r:r()*6.28,k:list.length%2,i:list.length,n:GAMT[r()*6|0]});}
    draw();return list.length; }
  let sn=0;const star=t=>{for(let i=0;i<PER;i++){const a=t.i*1.7+i*2.4,q=i?.18+.3*((i*.618+t.i*.37)%1):0;sp.set([t.x+Math.cos(a)*q,t.y+(i?.12:.92),t.z+Math.sin(a)*q],sn*3);sa.set([i?1:0,(t.i*.317+i*.143)%1,(i*.41)%1,t.k],sn*4);sn++;}};
  function draw(){ sn=0;const n=[0,0],m1=new T.Matrix4(),e=new T.Euler(),qn=new T.Quaternion(),s=new T.Vector3(1.15,1.15,1.15);for(const t of list){if(got>>>t.i&1)continue;e.set(0,t.r,0);m1.compose(new T.Vector3(t.x,t.y+.01,t.z),qn.setFromEuler(e),s);M[t.k].setMatrixAt(n[t.k]++,m1);star(t);}SG.setDrawRange(0,sn);SP.visible=sn>0;SG.attributes.position.needsUpdate=SG.attributes.k.needsUpdate=true;M.forEach((ms,i)=>{ms.count=n[i];ms.visible=n[i]>0;ms.instanceMatrix.needsUpdate=true;}); }
  return{group:G,build,get list(){return list;},get day(){return day;},near(x,z){for(const t of list)if(!(got>>>t.i&1)&&(t.x-x)**2+(t.z-z)**2<1.7)return t;return null;},take(t){got=(got|(1<<t.i))>>>0;draw();return got;},left:()=>list.filter(t=>!(got>>>t.i&1)).length}; }

/* ===== 改造畫面：借遊戲的畫布，只畫自己這塊地和隔壁幾戶 ===== */
const CSS=".hme{--bg:#2a1512;--panel:#3a1d17;--tile:#4d2a20;--line:#7a4a35;--ink:#fff0d6;--dim:#e2c3a0;--gold:#f0c25e;--red:#b42b1f;color:var(--ink);font-size:16px;line-height:1.5;display:grid;grid-template-rows:minmax(0,1fr) minmax(270px,47%);touch-action:auto;-webkit-tap-highlight-color:transparent}\n.hme *{box-sizing:border-box;min-width:0}.hme .shx-touch{display:none}.hme button,.hme input{font:inherit;color:inherit}.hme button{cursor:pointer;touch-action:manipulation}.hme :focus-visible{outline:3px solid var(--gold);outline-offset:2px}.hme button:disabled{opacity:.4;cursor:default}\n.hme #hm_out{border:0;background:var(--red);border-radius:14px;min-height:50px;padding:0 14px;color:#fff6e4}\n@media (prefers-reduced-motion:reduce){.hme *{animation:none!important;transition:none!important}}\n.hme #hm_stage{position:relative;overflow:hidden;background:none}\n.hme #hm_view{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;user-select:none;-webkit-user-select:none}\n.hme #hm_top{position:absolute;inset:0 0 auto;padding:calc(10px + env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) 0 max(10px,env(safe-area-inset-left));display:flex;gap:8px;align-items:flex-start;justify-content:space-between;pointer-events:none}\n.hme #hm_top>*{pointer-events:auto}\n.hme #hm_modes{display:flex;background:var(--panel);border-radius:14px;padding:3px}\n.hme #hm_modes button{border:0;background:none;min-height:44px;padding:0 10px;border-radius:11px;white-space:nowrap}\n.hme #hm_modes button[aria-pressed=true]{background:var(--gold);color:#3a1d17}\n.hme #hm_stock{display:flex;gap:9px;align-items:center;background:var(--panel);border-radius:14px;padding:0 11px;min-height:50px;margin:0;white-space:nowrap}\n.hme #hm_stock b{font-weight:400;font-size:16px;font-variant-numeric:tabular-nums}\n.hme i.hm-wd,.hme i.hm-st,.hme i.hm-cn{display:inline-block;width:.85em;height:.85em;margin-right:.3em;vertical-align:-.08em}\n.hme i.hm-wd{background:repeating-linear-gradient(#d9955a 0 33%,#8a5230 33% 40%);border-radius:3px}\n.hme i.hm-cn{border-radius:50%;background:radial-gradient(circle,#c98a1e 0 22%,#f6cf5e 26% 62%,#c98a1e 66%)}\n.hme i.hm-st{background:linear-gradient(150deg,#e6dfd0,#9b9384);border-radius:46% 54% 40% 60%}\n.hme #hm_undo{position:absolute;right:max(10px,env(safe-area-inset-right));top:calc(68px + env(safe-area-inset-top));border:0;background:var(--panel);border-radius:14px;min-height:44px;padding:0 14px}\n.hme #hm_undo:disabled{opacity:0;pointer-events:none}\n.hme #hm_cart{position:absolute;inset:auto 10px 10px;margin:auto;max-width:460px;display:flex;gap:8px;align-items:center;background:var(--panel);border:2px solid var(--gold);border-radius:16px;padding:7px 8px 7px 14px}\n.hme #hm_cart[hidden],.hme #hm_dlg[hidden]{display:none}\n.hme #hm_cart p{flex:1;margin:0;font-size:14px;color:var(--dim);line-height:1.3}\n.hme #hm_cart b{display:block;font-weight:400;font-size:19px;color:var(--ink)}\n.hme #hm_cart button,.hme #hm_dlg button{min-height:44px;border-radius:12px;border:1px solid var(--line);background:var(--tile);padding:0 14px}\n.hme #hm_cart .hm-ok,.hme #hm_dlg .hm-ok{background:var(--gold);border-color:var(--gold);color:#3a1d17}\n.hme #hm_dlg .hm-no{opacity:.6}\n.hme #hm_dlg{position:fixed;inset:0;z-index:9;background:#1a0b08c0;display:grid;place-items:center;padding:16px}\n.hme #hm_dlg>div{background:var(--panel);border:2px solid var(--gold);border-radius:20px;padding:20px;max-width:400px;width:100%}\n.hme #hm_dlg h2{margin:0 0 8px;font-size:22px;font-weight:400;line-height:1.3}\n.hme #hm_dlg p{margin:8px 0;color:var(--dim)}\n.hme #hm_dlg p b{font-weight:400;color:var(--gold)}\n.hme #hm_dlg .hm-big{font-size:28px;color:var(--ink)}\n.hme #hm_dlg .hm-acts{margin-top:16px;display:flex;flex-wrap:wrap;gap:8px}\n.hme #hm_dlg .hm-acts button{flex:1 1 auto}\n.hme #hm_toast{position:absolute;left:50%;bottom:78px;transform:translate(-50%,16px);background:var(--red);color:#fff6e4;padding:9px 16px;border-radius:12px;opacity:0;transition:.18s;pointer-events:none;width:max-content;max-width:90%}\n.hme #hm_toast.on{opacity:1;transform:translate(-50%,0)}\n.hme #hm_panel{background:var(--panel);display:flex;flex-direction:column;border-top:3px solid var(--gold);padding:0 env(safe-area-inset-right) 0 env(safe-area-inset-left)}\n.hme #hm_bar{display:flex;align-items:stretch;border-bottom:1px solid var(--line)}\n.hme #hm_tabs{flex:1;display:flex;overflow-x:auto;scrollbar-width:none}\n.hme #hm_tabs button{flex:1 0 auto;border:0;background:none;min-height:48px;padding:0 7px;color:var(--dim);border-bottom:3px solid transparent}\n.hme #hm_tabs button[aria-selected=true]{color:var(--gold);border-color:var(--gold)}\n.hme #hm_body{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:12px 14px calc(18px + env(safe-area-inset-bottom))}\n.hme #hm_body h3{margin:14px 0 8px;font-size:15px;font-weight:400;color:var(--dim)}\n.hme #hm_body>h3:first-child,.hme .hm-seg h3,.hme .lot h3,.hme .hm-item h3{margin-top:0!important}\n.hme #hm_body h3 em{float:right;font-style:normal}\n.hme #hm_body p{margin:6px 0;font-size:15px;color:var(--dim)}\n.hme #hm_body p b{font-weight:400;color:var(--ink)}\n.hme .hm-tiles{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px}\n.hme .hm-tile{background:var(--tile);border:2px solid transparent;border-radius:14px;padding:5px 5px 7px;text-align:center}\n.hme .hm-tile[aria-pressed=true]{border-color:var(--gold)}\n.hme .hm-tile[data-off]{opacity:.45}\n.hme .hm-tile b{display:block;font-weight:400;font-size:13.5px;line-height:1.25;margin-top:5px}\n.hme .hm-tile small{font-size:13px;color:var(--dim);display:flex;gap:8px;justify-content:center}\n.hme .hm-pic{display:block;aspect-ratio:1;border-radius:10px;overflow:hidden;background:#f4e3c3}\n.hme .hm-pic canvas{width:100%;height:100%;display:block}\n.hme .hm-pic:empty{background:linear-gradient(135deg,#f4e3c3 48%,#c79a72 48% 52%,#f4e3c3 52%)}\n.hme .hm-sw{display:flex;gap:6px;overflow-x:auto;margin:0 -14px;padding:2px 14px;scrollbar-width:none}\n.hme .hm-sw>*{flex:none}\n.hme .hm-item .hm-sw{flex-wrap:wrap}\n.hme .hm-sw button{width:44px;height:44px;border-radius:12px;border:2px solid #0004;background:var(--c)}\n.hme .hm-sw button[aria-pressed=true]{border-color:var(--gold);box-shadow:inset 0 0 0 3px var(--panel)}\n.hme .hm-own{position:relative;display:flex;align-items:center;min-height:44px;padding:0 12px 0 40px;border-radius:12px;background:var(--tile);font-size:14px;cursor:pointer}\n.hme .hm-own::before{content:\"\";position:absolute;left:9px;width:24px;height:24px;border-radius:50%;background:var(--c);border:2px solid var(--ink)}\n.hme .hm-own input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}\n.hme .hm-own:focus-within{outline:3px solid var(--gold)}\n.hme .hm-floor{position:sticky;top:-12px;z-index:2;background:var(--panel);margin:-12px -14px 0;padding:10px 14px 8px;display:flex;flex-wrap:wrap;gap:4px 14px;align-items:center;border-bottom:1px solid var(--line)}\n.hme .hm-floor .hm-seg{margin:0}\n.hme .hm-chk{display:flex;align-items:center;gap:7px;min-height:44px;cursor:pointer;font-size:15px}\n.hme .hm-chk input{appearance:none;width:22px;height:22px;margin:0;border:2px solid var(--dim);border-radius:7px;display:grid;place-content:center}\n.hme .hm-chk input:checked{background:var(--gold);border-color:var(--gold)}\n.hme .hm-chk input:checked::after{content:\"\";width:6px;height:11px;border:solid #3a1d17;border-width:0 3px 3px 0;transform:translateY(-1px) rotate(45deg)}\n.hme .hm-sw .hm-leaf{width:auto;padding:0 12px 0 34px;position:relative;background:var(--tile);font-size:14px}\n.hme .hm-sw .hm-leaf::before{content:\"\";position:absolute;left:8px;top:11px;width:20px;height:20px;border-radius:50%;background:linear-gradient(135deg,var(--b) 40%,var(--a) 60%)}\n.hme #hm_modes button{padding:0 9px!important}\n.hme #hm_top{flex-wrap:wrap}\n.hme .hm-tobuy{background:var(--tile);border:1px solid var(--gold);color:var(--gold);border-radius:12px;min-height:46px;padding:0 14px}\n.hme .hm-own1{color:var(--gold)}\n.hme .hm-tile small{flex-wrap:wrap;gap:0 7px!important}\n.hme .hm-tile small span{white-space:nowrap}\n.hme .hm-pair{display:flex;flex-wrap:wrap;gap:0 18px}\n.hme .hm-seg{margin-top:12px}\n.hme .hm-pair .hm-seg{margin-top:0}\n.hme .hm-seg>div{display:inline-flex;flex-wrap:wrap;background:var(--tile);border-radius:12px;padding:3px}\n.hme .hm-seg button{border:0;background:none;min-height:42px;padding:0 15px;border-radius:9px}\n.hme .hm-seg button[aria-pressed=true]{background:var(--gold);color:#3a1d17}\n.hme .hm-acts,.hme .hm-move,.hme .hm-code{display:flex;flex-wrap:wrap;gap:8px;align-items:center}\n.hme .hm-acts button,.hme .hm-move button,.hme .hm-code button,.hme .hm-go{background:var(--tile);border:1px solid var(--line);border-radius:12px;min-height:44px;padding:0 14px}\n.hme .hm-acts button[aria-pressed=true]{border-color:var(--gold);color:var(--gold)}\n.hme .hm-go{background:var(--red);border-color:var(--gold);width:100%;margin:6px 0}\n.hme .hm-code input{flex:1 1 150px;min-height:44px;border-radius:12px;border:1px solid var(--line);background:var(--bg);padding:0 12px;font-size:16px}\n@media(min-width:900px){.hme{grid-template:minmax(0,1fr)/minmax(0,1fr) 420px}\n.hme #hm_panel{border-top:0;border-left:3px solid var(--gold)}\n}@media(max-width:380px){.hme #hm_modes button{padding:0 7px}\n.hme #hm_stock{padding:0 8px;gap:7px}\n.hme #hm_stock b{font-size:15px}\n}@media(max-height:480px) and (max-width:899px){.hme{grid-template:minmax(0,1fr)/minmax(0,1fr) 340px}\n.hme #hm_panel{border-top:0;border-left:3px solid var(--gold)}\n}@media(max-width:400px){.hme #hm_stock{order:3;margin-left:auto}.hme #hm_undo{top:calc(124px + env(safe-area-inset-top))}}\n.hme .hm-words{background:#0002;border:1px solid var(--line);border-radius:14px;padding:4px 14px 12px;margin:10px 0}\n.hme .hm-code .hm-word{font-size:20px;letter-spacing:.2em;font-weight:700}\n";
const HTML='<div id="hm_stage"><div id="hm_view" tabindex="0" aria-label="房子的 3D 畫面，方向鍵可以轉動"></div><div id="hm_top"><div id="hm_modes"><button data-k="view" data-v="house">房子</button><button data-k="view" data-v="yard">院子</button></div><p id="hm_stock"><span aria-label="剩下的木頭"><i class="hm-wd"></i><b id="hm_wd">0</b></span><span aria-label="剩下的石頭"><i class="hm-st"></i><b id="hm_st">0</b></span><span aria-label="平安幣"><i class="hm-cn"></i><b id="hm_cn">0</b></span></p><button id="hm_out" data-k="out">離開</button></div><button id="hm_undo" data-k="undo">上一步</button><div id="hm_cart" hidden></div><div id="hm_toast" role="status"></div></div><section id="hm_panel" aria-label="改造選單"><div id="hm_bar"><div id="hm_tabs" role="tablist"></div></div><div id="hm_body"></div></section><div id="hm_dlg" hidden></div>';
const css=h=>'#'+h.toString(16).padStart(6,'0'),FN=['一樓','二樓','三樓'],fmt=n=>Math.round(n).toLocaleString('en-US');
let EDENV=null,EDMN=null,EDMF=null,EDMT=null;const THUMBS=new Map();
let RW=[]; /* 拿到的任務獎勵設計 */
function Editor(h){ const R=h.renderer,root=h.el,me=AT.get(h.lot),P0=PLOTS[me],bk=h.bk,sp=!!h.sp;RW=h.rw||[];if(!EDENV){EDENV=ENV();EDENV.band.value.set(-2,-1);EDMN=patMat(false,EDENV);EDMF=patMat(true,EDENV);EDMT=GLYPH.mat(EDENV);}
  if(!document.getElementById('hmCss')){const s=document.createElement('style');s.id='hmCss';s.textContent=CSS;document.head.appendChild(s);}
  root.classList.add('hme');root.insertAdjacentHTML('beforeend',HTML);const $=s=>root.querySelector(s.replace('#','#hm_'));const cv=$('#view');
  let my=null,paid='',view='house',tab={house:'wall',yard:'tree'},cf=0,wside=0,tool=-1,sel=-1,dirty=true,shadowDue=1,still=0,off=false,saveT=0;const hist=[];
  { let o=null;try{o=h.code?decode(h.code,P0):null;}catch(e){}if(!o)o=basic(me,h.tier);o.s=h.tier;my=fit(o,P0);paid=encode(my);if(owe(my,bk)&&!h.code)grant(my,bk); }
  const scene=new T.Scene();scene.background=new T.Color(0xbfe3ec).convertSRGBToLinear();scene.fog=new T.Fog(0xbfe3ec,60,150);scene.fog.color.convertSRGBToLinear();scene.add(new T.HemisphereLight(0xffffff,0xa9a27c,.78));
  const sun=new T.DirectionalLight(0xffefd2,.62);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0012;sun.shadow.normalBias=.03;Object.assign(sun.shadow.camera,{near:1,far:90});scene.add(sun,sun.target);
  const cam=new T.PerspectiveCamera(38,1,.5,260),BK=Buckets(scene,true,EDMF),TS=TreeSet(scene,true,EDENV),mesh=tagM(new T.Mesh(new T.BufferGeometry(),EDMN));mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;mesh.position.set(P0.x,0,P0.z);mesh.rotation.y=P0.back?PI:0;scene.add(mesh);
  const NB=PLOTS.map((p,i)=>i).filter(i=>i!==me&&Math.hypot(PLOTS[i].x-P0.x,PLOTS[i].z-P0.z)<30&&h.state(PLOTS[i].lot)).map(i=>{const p=PLOTS[i],o=h.state(p.lot),[x,z]=worldOf(p,0,-p.d/2);return{far:farParts(p,o),tr:treeParts(p,o,i),c:new T.Vector3(x,3.5,z)};});
  const deco=[];{const add=(x,y,z,sx,sy,sz,c)=>{const q=lin(c);deco.push({k:'box',m:Float32Array.from(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion(),new T.Vector3(sx,sy,sz)).elements),c:Float32Array.of(q.r,q.g,q.b,0,1,1,1,1,1,1,1e7,1e7)});};add(P0.x,-.2,P0.z,240,.1,240,0xb4d07f);const s=P0.back?-1:1;add(P0.x,-.12,P0.z+s*3.1,90,.08,6.1,0xe3d3b4);}
  let mine=null,mtr=null;const rebuild=()=>{mesh.geometry.dispose();mesh.geometry=bake(P0,my);setText(mesh,TXT,EDMT);mtr=treeParts(P0,my,me);dirty=true;shadowDue=1;};
  const stock=()=>h.stock(),left2=()=>{const c=cost(my),s=stock();return[Math.max(0,s[0]-c[0]),Math.max(0,s[1]-c[1])];};
  let toastT=0;function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),2400);}
  const debt=()=>sp?0:owe(my,bk);
  function keep(){ if(debt())return;if(sp)grant(my,bk);paid=encode(my);clearTimeout(saveT);saveT=setTimeout(()=>{saveT=0;h.save(paid);},1200); }
  function change(fn){ const before=encode(my),o=JSON.parse(JSON.stringify(my)),msg=fn(o);if(msg){toast(msg);return false;}
    /* 任務獎勵的設計：還沒拿到的不能擺，貼別人的代碼也一樣（原本就在房子上的不管） */
    {const u0=uses(my),u1=uses(o);if(REWARD.some(([L,M])=>L.some(q=>q.rw&&!RW.includes(q.key)&&u1[q.key]&&u1[q.key][0]>(u0[q.key]?u0[q.key][0]:0)))){toast('裡面有任務獎勵的設計，拿到以後才能用');return false;}}
    clampH(P0,o);for(const t of o.it){const why=freeCell(P0,o,t[1],t[2],t[0]);if(why){toast(`${spec(t[0]).n}擋到了，先把它移開`);return false;}}
    if(!sp){const a=cost(o),c=cost(my),s=stock(),lack=[0,1].find(i=>a[i]>s[i]&&a[i]>c[i]);if(lack!==undefined){toast(`${SNAME[lack]}不夠，還差 ${a[lack]-s[lack]}。北岸森林的路邊每天都能撿`);return false;}}
    if(before===encode(o))return true;hist.push(before);if(hist.length>60)hist.shift();my=o;rebuild();keep();return true; }
  function undo(){ const c=hist.pop();if(!c)return;my=fit(decode(c,P0),P0);my.s=h.tier;cf=Math.min(cf,my.f-1);sel=-1;rebuild();keep();guides();ui(); }
  /* 鏡頭 */
  const O={th:.55,ph:1.08,r:17,t:new T.Vector3(),gth:.55,gph:1.08,gr:17,gt:new T.Vector3()},snap=()=>{O.th=O.gth;O.ph=O.gph;O.r=O.gr;O.t.copy(O.gt);},reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  function goHome(now){ const yd=view==='yard',[x,z]=worldOf(P0,yd?0:my.hx*.55,-P0.d*.5),pt=cam.aspect<.95;O.gt.set(x,yd?1.4:1.3+my.f*1.4,z);O.gth=(P0.back?PI:0)+.5;O.gph=yd?.86:1.14;O.gr=(yd?19:13+my.f*3.7)*(pt?1.12:1);if(now)snap(); }
  function step2(dt){ const k=reduce?1:1-Math.exp(-dt*13),e=Math.abs(O.gth-O.th)+Math.abs(O.gph-O.ph)+Math.abs(O.gr-O.r)*.05+O.t.distanceTo(O.gt)*.05;if(e<.0008){if(e>0)snap();else return false;}O.th+=(O.gth-O.th)*k;O.ph+=(O.gph-O.ph)*k;O.r+=(O.gr-O.r)*k;O.t.lerp(O.gt,k);return true; }
  function place(){ cam.position.set(O.t.x+O.r*Math.sin(O.ph)*Math.sin(O.th),O.t.y+O.r*Math.cos(O.ph),O.t.z+O.r*Math.sin(O.ph)*Math.cos(O.th));cam.lookAt(O.t);cam.updateMatrixWorld();EDENV.eye.value.copy(cam.position); }
  const _v=new T.Vector3(),_w=new T.Vector3();function blocks(c){_v.copy(O.t).sub(cam.position);const L=_v.length();_v.divideScalar(L);_w.copy(c).sub(cam.position);const t=_w.dot(_v);return t<L-6&&_w.addScaledVector(_v,-t).length()<9;}
  function fill(){ BK.begin();TS.begin();for(const r of deco)BK.add(r.k,r);for(const n of NB){if(blocks(n.c))continue;for(const r of n.far)BK.add(r.k,r);for(const t of n.tr)TS.add(t.q,1,99);}for(const t of mtr)TS.add(t.q,0,Math.max(4,O.r-6));BK.end();TS.end(); }
  function shadow(){ const s=Math.min(40,Math.max(14,O.r*.85));sun.target.position.copy(O.t);sun.position.set(O.t.x-22*(s/20),34*Math.max(1,s/24),O.t.z+(P0.back?-19:19)*(s/20));sun.target.updateMatrixWorld();const c=sun.shadow.camera;c.left=-s;c.right=s;c.top=s;c.bottom=-s;c.far=60+s*3;c.updateProjectionMatrix(); }
  const marks=new T.Group();scene.add(marks);const mk=(c,o)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false});
  const cellM=new T.InstancedMesh(new T.PlaneGeometry(.92,.92).rotateX(-PI/2),mk(0xffffff,.36),160),selM=new T.Mesh(new T.RingGeometry(.52,.64,28).rotateX(-PI/2),mk(0xffd23f,1));cellM.frustumCulled=false;selM.renderOrder=2;selM.material.depthTest=false;marks.add(cellM,selM);
  const planting=()=>view==='yard'&&(tab.yard==='tree'||tab.yard==='item');
  function guides(){ const g=planting();cellM.visible=g;let n=0;if(g){const G=grid(P0);for(let i=0;i<G.nx;i++)for(let j=0;j<G.nz;j++){if(freeCell(P0,my,i,j,tool<0?0:tool)||my.it.some(t=>t[1]===i&&t[2]===j))continue;const [x,z]=worldOf(P0,...cellPos(P0,i,j));_m.makeTranslation(x,.08,z);cellM.setMatrixAt(n++,_m);}cellM.count=n;cellM.instanceMatrix.needsUpdate=true;}
    selM.visible=g&&sel>=0&&!!my.it[sel];if(selM.visible){const t=my.it[sel],[x,z]=worldOf(P0,...cellPos(P0,t[1],t[2]));selM.position.set(x,.1,z);}dirty=true; }
  let box=null;function size(){ const b=$('#stage').getBoundingClientRect();if(!b.width||!b.height)return;box=b;cam.aspect=b.width/b.height;cam.updateProjectionMatrix();dirty=true;still=0; }
  /* 借畫布：畫完把設定還回去 */
  const vp=new T.Vector4(),sc=new T.Vector4();
  function withR(f){ const k={tm:R.toneMapping,se:R.shadowMap.enabled,st:R.shadowMap.type,sa:R.shadowMap.autoUpdate,ac:R.autoClear,ts:R.getScissorTest()};R.getViewport(vp);R.getScissor(sc);try{R.toneMapping=T.NoToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;R.autoClear=true;f();}finally{R.setViewport(vp);R.setScissor(sc);R.setScissorTest(k.ts);R.toneMapping=k.tm;R.shadowMap.enabled=k.se;R.shadowMap.type=k.st;R.shadowMap.autoUpdate=k.sa;R.autoClear=k.ac;} }
  function draw(){ withR(()=>{const y=h.height()-box.bottom;R.setViewport(box.left,y,box.width,box.height);R.setScissor(box.left,y,box.width,box.height);R.setScissorTest(true);if(shadowDue){shadowDue=0;shadow();R.shadowMap.needsUpdate=true;}R.render(scene,cam);}); }
  function render(dt){ if(off||!box)return;thumbWork();const mv=step2(Math.min(.1,dt||.016));if(!h.calm())dirty=true;if(!mv&&!dirty){if(still&&performance.now()>still){still=0;shadowDue=1;draw();}return;}dirty=false;place();fill();still=performance.now()+180;draw(); }
  /* 手勢 */
  const pts=new Map();let moved=0,pd=0,pc=null;const right=new T.Vector3(),fwd=new T.Vector3();
  function pan(dx,dy){ const k=O.gr*.0016;right.set(Math.cos(O.gth),0,-Math.sin(O.gth));fwd.set(-Math.sin(O.gth),0,-Math.cos(O.gth));O.gt.addScaledVector(right,-dx*k).addScaledVector(fwd,dy*k*1.2);O.gt.x=Math.max(P0.x-7,Math.min(P0.x+7,O.gt.x));O.gt.z=Math.max(P0.z-9,Math.min(P0.z+9,O.gt.z)); }
  const turn=(dx,dy)=>{O.gth-=dx*.007;O.gph=Math.max(.25,Math.min(1.5,O.gph-dy*.006));},zoom=k=>{O.gr=Math.max(5,Math.min(36,O.gr*k));};
  cv.addEventListener('pointerdown',e=>{try{cv.setPointerCapture(e.pointerId);}catch(_){}pts.set(e.pointerId,[e.clientX,e.clientY,e.button]);if(pts.size===1)moved=0;pd=0;});
  cv.addEventListener('pointermove',e=>{const a=pts.get(e.pointerId);if(!a)return;const dx=e.clientX-a[0],dy=e.clientY-a[1];a[0]=e.clientX;a[1]=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);if(moved<7)return;
    if(pts.size===1){a[2]===2||e.shiftKey?pan(dx,dy):turn(dx,dy);}else{const [p,q]=[...pts.values()],D0=Math.hypot(p[0]-q[0],p[1]-q[1]),c=[(p[0]+q[0])/2,(p[1]+q[1])/2];if(pd){zoom(pd/D0);pan(c[0]-pc[0],c[1]-pc[1]);}pd=D0;pc=c;}});
  const up=e=>{if(!pts.has(e.pointerId))return;pts.delete(e.pointerId);pd=0;if(e.type==='pointerup'&&moved<7&&!pts.size)tap(e);};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('contextmenu',e=>e.preventDefault());
  cv.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.0012));},{passive:false});
  cv.addEventListener('keydown',e=>{const k={ArrowLeft:[-24,0],ArrowRight:[24,0],ArrowUp:[0,-24],ArrowDown:[0,24]}[e.key];if(k){e.preventDefault();turn(...k);}else if(e.key==='+'||e.key==='=')zoom(.88);else if(e.key==='-')zoom(1.14);});
  const ray=new T.Raycaster(),ndc=new T.Vector2(),gp=new T.Vector3(),gpl=new T.Plane(new T.Vector3(0,1,0),0);
  function ground(e){ const b=cv.getBoundingClientRect();ndc.set((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2);ray.setFromCamera(ndc,cam);return ray.ray.intersectPlane(gpl,gp); }
  const inPlot=(p,v)=>{const x=p.back?p.x-v.x:v.x-p.x,z=p.back?p.z-v.z:v.z-p.z;return[x,z,Math.abs(x)<p.w/2&&z<0&&z>-p.d];};
  function hitItem(p){ let best=-1,bd=1e9;const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();my.it.forEach((t,i)=>{const [x,z]=worldOf(p,...cellPos(p,t[1],t[2])),H=(isTree(t[0])&&!TREE[t[0]].pl?2.4:.5)*[.72,1,1.3][t[4]];a.set(x,.1,z);b.set(x,H,z);const q=ray.ray.distanceSqToSegment(a,b,c);if(q<.2){const e=c.distanceTo(ray.ray.origin);if(e<bd){bd=e;best=i;}}});return best; }
  function tap(e){ const g=ground(e);if(!planting()||!g)return;const p=P0,[x,z,ok]=inPlot(p,g),G=grid(p),i=Math.floor(x+G.nx/2),j=Math.floor(-z-(p.d-G.nz)/2),inG=ok&&i>=0&&j>=0&&i<G.nx&&j<G.nz;
    if(!(tool>=0&&inG&&!freeCell(p,my,i,j,tool)&&!my.it.some(t=>t[1]===i&&t[2]===j))){const hit=hitItem(p);if(hit>=0&&hit!==sel){sel=hit;tool=-1;guides();ui();return;}}
    if(!inG){sel=-1;guides();ui();return;}
    const at0=my.it.findIndex(t=>t[1]===i&&t[2]===j);if(at0>=0){sel=at0;tool=-1;guides();ui();return;}
    if(tool>=0)change(o=>{if(o.it.length>=MAXI)return`一塊地最多放 ${MAXI} 樣`;if(big(tool)&&treesOf(o)>=MAXT)return`一塊地最多種 ${MAXT} 棵大樹`;const q=freeCell(p,o,i,j,tool);if(q)return q;o.it.push([tool,i,j,0,1,0]);});
    else if(sel>=0){const s=sel;change(o=>{const q=freeCell(p,o,i,j,o.it[s][0]);if(q)return q;o.it[s][1]=i;o.it[s][2]=j;});}
    guides();ui(); }
  /* 縮圖：用真的零件現場畫，一格一格補上 */
  const ts=new T.Scene();ts.background=new T.Color(0xf4e3c3).convertSRGBToLinear();ts.add(new T.HemisphereLight(0xffffff,0xb0a080,.85));{const l=new T.DirectionalLight(0xfff0d8,.6);l.position.set(-3,6,8);ts.add(l);}
  const tmesh=new T.Mesh(new T.BufferGeometry(),EDMN),TT=TreeSet(ts,false,EDENV),tc=new T.PerspectiveCamera(26,1,.1,60),queue=[],TP=132,rt=new T.WebGLRenderTarget(TP*2,TP*2,{encoding:T.sRGBEncoding}),buf=new Uint8Array(TP*TP*16),big2=document.createElement('canvas');big2.width=big2.height=TP*2;const bx2=big2.getContext('2d'),img=bx2.createImageData(TP*2,TP*2);tmesh.frustumCulled=false;ts.add(tmesh);
  const thumbWall=()=>{B(A,0,1.4,-1.2,3.4,2.85,2.4,0,0,0,0,-1);};
const VIEWS={
 wall:i=>[()=>{ctx.A=WALL[i].def;ctx.wl=WALL[i].l;B(A,0,1,-1,2,2,2,0,0,0,0,-1);B(Bc,-1.0,1,0,.12,2,.12);},0,1,-.4,6.6],
 win:i=>[()=>{thumbWall();at(0,1.5,0,0,WIN[i].f);},0,1.28,0,6.6],
 door:i=>[()=>{thumbWall();at(0,0,0,0,DOOR[i].f);},0,1.32,0,7.2],
 bal:i=>[()=>{setSize(0);B(A,0,.9,-1,w,2.6,2);WIN[5];if(i)BAL[i-1].f();},0,.85,.4,11.5],
 awn:i=>[()=>{setSize(0);B(A,0,1.4,-1,w,2.85,2);at(-1,1.5,0,0,WIN[4].f);if(i)AWN[i-1].f();},0,1.9,.3,10.2],
 roof:i=>[()=>{setSize(0);ctx.C=ROOF[i].def;B(A,0,-.7,-d/2,w,1.4,d);ROOF[i].f();},0,.5,-d*.5,15],
 dec:i=>[()=>{setSize(0);B(A,0,1.4,-1.5,w,2.85,3);at(-1,1.5,0,0,WIN[1].f);at(1.05,0,0,0,DOOR[0].f);at(0,0,0,0,()=>DEC[i].f({fl:0,win:[-1],dx:1.05,k:1}));},...DECV[i]||[-.1,1.5,0,9]],
 top:i=>[TOPDEC[i].f,...[[0,.6,0,6],[0,.75,0,4.6],[0,.85,0,5.6],[0,.95,0,6],[0,.5,0,6.4],[0,.9,0,5.4],[0,.95,0,6.4],[0,.3,0,4.4],[0,.85,0,6],[0,.8,0,4.6],[.0,.2,0,2.1]][i]],
 item:i=>[()=>{ctx.A=ITEM[i].col||0xffffff;ITEM[i].f();},0,i===14?.9:Math.min(1.25,ITEM[i].far[2]*.5),0,i===14?6.6:2.9+ITEM[i].far[2]*2.1],
 fence:i=>[()=>{if(i)for(const x of[-.5,.5])at(x,0,0,0,FENCE[i-1].f);},0,.45,0,5.4],
 gnd:i=>[()=>B(GND[i].def,0,-.1,0,2.4,.2,2.4,0,0,0,0,GND[i].l),0,0,0,7.4,1.15]};
const SV=[2.4,1.7,.4,6.6];const DECV={0:[.17,1.8,0,3.6],3:[1.05,1.9,0,6],4:[1.9,.7,.8,5],5:SV,7:[.17,2.3,0,3.4],8:[0,2.5,0,6.4],9:[2,1.6,.4,7],10:SV,13:SV,16:[0,2.3,0,7.5],17:[0,.8,0,8],18:[0,2.4,0,6.4],19:[1.9,1.4,0,7.5],20:[.17,2.4,0,3],21:[1.9,1.85,0,3],23:[-1.9,2,.2,4.4],25:[1.05,1.7,0,4.2],29:[-.95,.86,.2,2.7]};
  function thumb(id){ const [k,n]=id.split(':'),i=+n;ctx.A=0xffe3b2;ctx.B=0x874136;ctx.C=0x3c6971;ctx.D=wood;ctx.wl=0;TT.begin();
    let cx=0,cy=1.4,cz=0,D0=8,hi;if(k==='tree'){const K0=TREE[i];TT.add(treeRecs(growTree(i,K0.leaf,1,3),0,0,0,0),0,8);D0=K0.pl==='brush'?5.4:K0.pl?3.2:K0.hero||K0.gold?10.6:K0.s===.72?7:8.6;cy=K0.pl?.35:K0.hero||K0.gold?2:1.65;tmesh.visible=false;}else{const v=VIEWS[k](i);begin();v[0]();tmesh.geometry.dispose();tmesh.geometry=finishN();setText(tmesh,TXT,EDMT);[,cx,cy,cz,D0,hi]=v;tmesh.visible=W>0;}
    TT.end();const sx=.36,sy=hi||.24;tc.position.set(cx+D0*sx,cy+D0*sy,cz+D0*Math.sqrt(Math.max(.05,1-sx*sx-sy*sy*.5)));tc.lookAt(cx,cy,cz);tc.updateMatrixWorld();EDENV.eye.value.copy(tc.position);
    withR(()=>{const r0=R.getRenderTarget();R.shadowMap.enabled=false;R.setRenderTarget(rt);R.setScissorTest(false);try{R.render(ts,tc);R.readRenderTargetPixels(rt,0,0,TP*2,TP*2,buf);}finally{R.setRenderTarget(r0);}});
    const row=TP*8;for(let y=0;y<TP*2;y++)img.data.set(buf.subarray((TP*2-1-y)*row,(TP*2-y)*row),y*row);for(let q=3;q<img.data.length;q+=4)img.data[q]=255;bx2.putImageData(img,0,0);const c=document.createElement('canvas');c.width=c.height=TP;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(big2,0,0,TP,TP);THUMBS.set(id,c);EDENV.eye.value.copy(cam.position);return c; }
  const put2=(e,c)=>{const n=document.createElement('canvas');n.width=c.width;n.height=c.height;n.getContext('2d').drawImage(c,0,0);e.replaceChildren(n);};
  function thumbWork(){ if(!queue.length||pts.size)return;const t0=performance.now();while(queue.length&&performance.now()-t0<9){const e=queue.shift();if(!e.isConnected)continue;put2(e,THUMBS.get(e.dataset.pic)||thumb(e.dataset.pic));} }
  /* 介面 */
const TABS={house:[['size','整棟'],['wall','牆面'],['win','窗戶'],['door','大門'],['bal','陽台'],['awn','雨遮'],['roof','屋頂'],['dec','裝飾']],yard:[['tree','種樹'],['item','擺設'],['fence','圍籬'],['gnd','地面']]};
const price=(c,key)=>{const h=key&&bk[key];return c[2]?`<small>${h?`<span class="hm-own1">有 ${h}</span>`:''}<span><i class="hm-cn"></i>${fmt(c[2])}</span></small>`:c[0]||c[1]?`<small>${c[0]?`<span><i class="hm-wd"></i>${c[0]}</span>`:''}${c[1]?`<span><i class="hm-st"></i>${c[1]}</span>`:''}</small>`:'<small>免費</small>';};
const GO=[FT,TW,WS,OT];
function tiles(k,pic,list,cur,none){ const t=(q,i,p)=>`<button class="hm-tile" data-k="${k}" data-v="${i}" aria-pressed="${!!cur(i)}"><span class="hm-pic" ${p?`data-pic="${p}"`:''}></span><b>${q.n}</b>${price(q.c,q.key)}</button>`,o=none?1:0;
  return(none?`<div class="hm-tiles">${t({n:none,c:[0,0]},0,'')}</div>`:'')+GO.map(g=>{const l=list.map((q,i)=>[q,i]).filter(q=>q[0].g===g&&!q[0].del&&(!q[0].rw||RW.includes(q[0].key)));return l.length?`<h3>${g}<em>${l.length} 種</em></h3><div class="hm-tiles">${l.map(([q,i])=>t(q,i+o,`${pic}:${i+o}`)).join('')}</div>`:'';}).join(''); }
const swatch=(k,list,cur,name)=>`<h3>${name}</h3><div class="hm-sw"><label class="hm-own" style="--c:${css(cur)}">自己調<input type="color" id="hm_pick-${k}" data-k="${k}" value="${css(cur)}"></label>${list.map(c=>`<button data-k="${k}" data-v="${c}" aria-pressed="${c===cur}" aria-label="顏色 ${css(c)}" style="--c:${css(c)}"></button>`).join('')}</div>`;
const seg=(k,list,cur,name)=>`<div class="hm-seg">${name?`<h3>${name}</h3>`:''}<div>${list.map((n,i)=>`<button data-k="${k}" data-v="${i}" aria-pressed="${i===cur}">${n}</button>`).join('')}</div></div>`;
/* 選樓層＋「跟幾樓一樣」 */
function floors(c,roof){ const lo=c===2?1:0,L=[];for(let i=lo;i<my.f;i++)L.push(i);if(cf<lo||(cf>=my.f&&!(roof&&cf===3)))cf=lo;const btn=L.map(i=>`<button data-k="cf" data-v="${i}" aria-pressed="${cf===i}">${FN[i]}</button>`).join('')+(roof?`<button data-k="cf" data-v="3" aria-pressed="${cf===3}">屋頂</button>`:'');
  return`<div class="hm-floor"><div class="hm-seg"><div>${btn}</div></div>${cf<3?L.filter(i=>i!==cf).map(i=>`<label class="hm-chk"><input type="checkbox" id="hm_same-${c}-${cf}-${i}" data-k="same" data-c="${c}" data-v="${i}" ${my.fl[cf].sm[c]===i?'checked':''}><span>跟${FN[i]}一樣</span></label>`).join(''):''}</div>`; }
/* 匾額、招牌：掛上去以後，最上面就有打字的地方 */
const wordIn=(k,v,name)=>`<h3>${name}<em>最多 ${TXTN[k]} 個字</em></h3><div class="hm-code"><input class="hm-word" type="text" data-w="${k}" value="${v.replace(/&/g,'&amp;')}" placeholder="${TXT0[k]}" maxlength="24" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="${name}"></div>`;
const words=r=>(r.d>>8&1?`<div class="hm-words">${wordIn(0,r.q,FN[cf]+'匾額的字')}</div>`:'')+(r.d>>9&1?`<div class="hm-words">${wordIn(1,r.s,FN[cf]+'招牌的字')}${swatch('sf',FRAMEC,r.sf>=0?r.sf:gold,'邊框的顏色')}${swatch('sc',SIGNC,r.sc>=0?r.sc:my.cc,'中間的顏色')}${swatch('st',TXTC,r.st>=0?r.st:milk,'字的顏色')}</div>`:'');
const itemPanel=t=>{const q=spec(t[0]),tr=isTree(t[0]);return`<div class="hm-item"><h3>${q.n}</h3><div class="hm-acts"><button data-k="rot">轉方向</button><button data-k="big">大小：${['小','中','大'][t[4]]}</button><button data-k="del">收起來</button><button data-k="done">好了</button></div><p>點院子裡的空格，就會搬過去。</p>${tr?`<h3>葉子的顏色（森林裡有的）</h3><div class="hm-sw">${LEAF.map((l,i)=>`<button class="hm-leaf" data-k="ic" data-v="${i+1}" aria-pressed="${(t[5]||q.leaf+1)===i+1}" style="--a:${css(l[1][0])};--b:${css(l[1][3]||l[1][1])}">${l[0]}</button>`).join('')}</div>`:q.col?swatch('ic',ITC,itemCol(t),'顏色'):''}</div>`;};
const plant=(k,list,pic,off)=>{const t=my.it[sel];return t?itemPanel(t):`<h3>${tool<0?'先挑一樣，再點院子的格子':`點格子放下「${spec(tool).n}」`}<em>${k==='tree'?`大樹 ${treesOf(my)} / ${MAXT}・`:''}全部 ${my.it.length} / ${MAXI}</em></h3>`+(k==='tree'?`<div class="hm-tiles">${list.map((q,i)=>`<button class="hm-tile" data-k="tool" data-v="${i}" aria-pressed="${tool===i}"><span class="hm-pic" data-pic="tree:${i}"></span><b>${q.n}</b>${price(q.c,q.key)}</button>`).join('')}</div>`:tiles('tool2',pic,list,i=>tool===i+off));};
const body={
 size:()=>`<div class="hm-pair">${seg('f',['一層','兩層','三層'],my.f-1,'蓋幾層')}<div class="hm-seg"><h3>現在是${TIER[my.s].n}</h3><button class="hm-tobuy" data-k="sizes">換大小、看格局</button></div></div><p>每多蓋一層：木頭 ${UPW}、石頭 ${UPS}，再加上那一層的牆和窗。拆掉的材料會全部還你。</p><h3>恢復基礎外觀</h3><div class="hm-move"><button data-k="base">換回剛買時的樣子</button></div><p>只換房子，院子的東西不動。按上一步可以改回來。</p><h3>移動房子</h3><div class="hm-move"><button data-k="mv" data-v="-1,0">往左</button><button data-k="mv" data-v="1,0">往右</button><button data-k="mv" data-v="0,1">往前</button><button data-k="mv" data-v="0,-1">往後</button></div>${swatch('cb',TRIMC,my.cb,'柱子、門框、窗框的顏色')}<h3>外觀代碼</h3><div class="hm-code"><input id="hm_codeIn" type="text" autocomplete="off" spellcheck="false" aria-label="外觀代碼" placeholder="貼上朋友的代碼"><button data-k="paste">套用</button><button data-k="copy">複製我的</button></div>`,
 wall:()=>{const f=floors(0),r=res(my,cf,0);return f+swatch('ca',WALLC,r.ca,`${FN[cf]}牆的顏色`)+tiles('m','wall',WALL,i=>r.m===i);},
 win:()=>{const f=floors(1),r=res(my,cf,1);return f+seg('wside',['正面','兩側','後面'],wside,'換哪一面的窗戶')+(wside?tiles('w','win',WIN,i=>(wside===1?r.ws:r.wk)===i,'原本的小窗').replace(/data-pic="win:(\d+)"/g,(q,n)=>`data-pic="win:${n-1}"`):tiles('w','win',WIN,i=>r.w===i));},
 door:()=>seg('mir',['右邊','左邊'],my.mir,'門開在哪一邊')+swatch('cd',DOORC,my.cd,'門板的顏色')+tiles('door','door',DOOR,i=>my.door===i),
 bal:()=>{if(my.f<2)return'<p>蓋到兩層以上，就能裝陽台。</p><div class="hm-acts"><button data-k="f" data-v="1">加蓋二樓</button></div>';const f=floors(2),r=res(my,cf,2);return f+tiles('b','bal',BAL,i=>r.b===i,'不裝陽台');},
 awn:()=>{const f=floors(3),r=res(my,cf,3);return f+tiles('a','awn',AWN,i=>r.a===i,'不裝雨遮');},
 roof:()=>swatch('cc',ROOFC,my.cc,'屋頂的顏色')+tiles('roof','roof',ROOF,i=>my.roof===i),
 dec:()=>{const f=floors(4,true);if(cf===3)return f+tiles('top','top',TOPDEC,i=>my.top>>i&1);const r=res(my,cf,4);return f+words(r)+tiles('d','dec',DEC,i=>r.d>>i&1);},
 tree:()=>plant('tree',TREE,'tree',0),item:()=>plant('item',ITEM,'item',NT),
 fence:()=>tiles('fence','fence',FENCE,i=>my.fence===i,'不圍'),gnd:()=>tiles('gnd','gnd',GND,i=>my.gnd===i)};
  function ui(){ root.dataset.view=view;left2().forEach((v,i)=>{$(['#wd','#st'][i]).textContent=sp?'不限':fmt(v);});$('#cn').textContent=sp?'不限':fmt(h.coins());cart();$('#undo').disabled=!hist.length;$('#modes').querySelectorAll('button').forEach(e=>e.setAttribute('aria-pressed',e.dataset.v===view));
    const tl=$('#tabs').scrollLeft;$('#tabs').innerHTML=TABS[view].map(t=>`<button role="tab" data-k="tab" data-v="${t[0]}" aria-selected="${t[0]===tab[view]}">${t[1]}</button>`).join('');$('#tabs').scrollLeft=tl;
    const el=$('#body'),key=view+tab[view]+(view==='house'?cf:'')+(sel>=0),html=body[tab[view]](),same=el.dataset.is===key,top=el.scrollTop;queue.length=0;el.innerHTML=html;el.dataset.is=key;el.scrollTop=same?top:0;
    el.querySelectorAll('.hm-pic[data-pic]').forEach(e=>{const c=THUMBS.get(e.dataset.pic);if(c)put2(e,c);else queue.push(e);});dirty=true; }
  const setF=(c,fn)=>change(o=>{fn(own(o,cf,c));});
  function cart(){ const n=debt(),e=$('#cart');e.hidden=!n;if(!n)return;const lack=n-h.coins();e.innerHTML=`<p>試裝中，還沒買<b><i class="hm-cn"></i>${fmt(n)}</b></p><button data-k="revert">不要了</button><button class="hm-ok" data-k="pay" ${lack>0?'disabled':''}>${lack>0?`還差 ${fmt(lack)}`:'買下'}</button>`; }
  function ask(title,html,btns){ $('#dlg').innerHTML=`<div role="dialog" aria-modal="true" aria-label="${title}"><h2>${title}</h2>${html}<div class="hm-acts">${btns.map(([t,k,c])=>`<button data-k="${k}" class="${c||''}">${t}</button>`).join('')}</div></div>`;$('#dlg').hidden=false;$('#dlg button').focus({preventScroll:true}); }
  const shut=()=>{$('#dlg').hidden=true;$('#dlg').innerHTML='';};
  const revert=()=>{my=fit(decode(paid,P0),P0);my.s=h.tier;sel=tool=-1;hist.length=0;cf=Math.min(cf,my.f-1);rebuild();guides();ui();};
  const bye=then=>{if(debt()){const n=debt(),can=h.coins()>=n;ask('還有試裝沒買',`<p>現在這個樣子還要 <b>${fmt(n)}</b> 平安幣。${can?'':'身上的平安幣不夠，'}不買的話，會換回原本買過的樣子。</p>`,[['再改一下','shut'],['不要了，離開','drop'],...(can?[['買下再離開','payout','hm-ok']]:[])]);bye.then=then;return;}off=true;if(saveT){clearTimeout(saveT);saveT=0;}h.save(paid,true);h.close(then);};
  function pay(){ const n=debt();if(!n)return true;if(!h.pay(n))return false;grant(my,bk);keep();return true; }
  /* 掛上匾額或招牌時，鏡頭轉過去看得到字的那一面 */
  let close9=0;const lookAt9=n=>{const k0=my.mir?-1:1,k=n===9?signK({fl:cf,k:k0,F:res(my,cf,4)}):k0,[x,z]=worldOf(P0,my.hx+(n===8?0:k*SIZES[my.s][0]*.42),my.hz+.4);close9=1;O.gt.set(x,(cf?GH+FH*(cf-1):0)+(n===8?1.9:1.05),z);O.gth=(P0.back?PI:0)+(n===8?.12*k:k*.95);O.gph=1.38;O.gr=n===8?8.5:7.5;};
  /* 邊打邊換：注音還在選字的時候先不動 */
  function word(e){ const t=e.target;if(!t.dataset||t.dataset.w===undefined)return;const k=+t.dataset.w,end=e.type==='change',f=['q','s'][k],now=()=>res(my,cf,4)[f];if(e.type==='input'&&e.isComposing)return;const s=cleanT(t.value,TXTN[k]);
    if(badT(s)){toast('這幾個字不能用，換別的字');if(end)t.value=now();return;}
    if(s!==now()){change(o=>{own(o,cf,4)[f]=s;});cart();$('#undo').disabled=!hist.length;}
    if((end||e.type==='compositionend')&&t.value!==s)t.value=s; }
  function act(k,v,el){ const n=+v;
    if(k==='out'){bye();return;}if(k==='sizes'){bye('sizes');return;}if(k==='shut'){shut();return;}if(k==='drop'){shut();revert();bye(bye.then);return;}if(k==='payout'){shut();if(pay())bye(bye.then);return;}if(k==='undo'){undo();return;}if(k==='base'){if(change(o=>{const b=basic(me,o.s);for(const q of['f','fl','roof','cc','door','cd','cb','top'])o[q]=b[q];cf=0;})){sel=-1;goHome();guides();ui();toast('換回基礎外觀了');}return;}
    if(k==='pay'){if(pay()){ui();toast('買好了！以後收起來再裝都不用錢');}return;}if(k==='revert'){revert();return;}
    if(k==='tab'||k==='cf'||k==='view')if(close9){close9=0;goHome();}
    if(k==='tab'){if(wside&&v!=='win'){wside=0;O.gth=(P0.back?PI:0)+.5;}tab[view]=v;sel=tool=-1;ui();$('#tabs').querySelector('[aria-selected=true]')?.scrollIntoView({inline:'center',block:'nearest'});guides();return;}
    if(k==='view'){view=v;sel=tool=-1;goHome();}
  else if(k==='cf')cf=n;
  else if(k==='same'){const c=+el.dataset.c,on=el.checked;change(o=>{on?link(o,cf,c,n):own(o,cf,c);});}
  else if(k==='mir')change(o=>{o.mir=n;});
  else if(k==='f'){if(change(o=>{o.f=n+1;})){if(tab.house==='bal')cf=1;cf=Math.min(cf,n);goHome();}}
  else if(k==='m')setF(0,F=>{F.m=n;F.ca=WALL[n].def;});
  else if(k==='ca')setF(0,F=>{F.ca=n;});
  else if(k==='w')setF(1,F=>{if(wside===1)F.ws=n;else if(wside)F.wk=n;else F.w=n;});
  else if(k==='wside'){wside=n;O.gth=(P0.back?PI:0)+[.5,1.2,PI-.5][n];}
  else if(k==='b')setF(2,F=>{F.b=n;});
  else if(k==='a')setF(3,F=>{F.a=n;});
  else if(k==='d'){if(n===4&&cf)toast('信箱只能放一樓');else if(setF(4,F=>{F.d^=1<<n;})&&(n===8||n===9)&&res(my,cf,4).d>>n&1){lookAt9(n);ui();$('#body').scrollTop=0;guides();return;}}
  else if(k==='sc'||k==='st'||k==='sf')setF(4,F=>{F[k]=n;});
  else if(k==='top')TOPDEC[n].flat&&!FLAT(my.roof)&&!(my.top>>n&1)?toast('這個要放在平屋頂上'):change(o=>{o.top^=1<<n;});
  else if(k==='roof')change(o=>{o.roof=n;o.cc=ROOF[n].def;if(!FLAT(n))TOPDEC.forEach((q,i)=>{if(q.flat)o.top&=~(1<<i);});});
  else if(k==='tool')tool=tool===n?-1:n;
  else if(k==='tool2')tool=tool===n+NT?-1:n+NT;
  else if(k==='ic'){const s=sel;change(o=>{o.it[s][5]=n;});}
  else if(k==='rot'){const s=sel;change(o=>{o.it[s][3]=(o.it[s][3]+1)%8;});}
  else if(k==='big'){const s=sel;change(o=>{o.it[s][4]=(o.it[s][4]+1)%3;});}
  else if(k==='del'){const s=sel;change(o=>{o.it.splice(s,1);});sel=-1;}
  else if(k==='done')sel=-1;
  else if(k==='mv'){const [x,z]=v.split(',').map(Number),b=[my.hx,my.hz],ok=change(o=>{o.hx+=x*.5;o.hz+=z*.5;});if(ok&&b[0]===my.hx&&b[1]===my.hz)toast('已經到地的邊邊了');}
  else if(k==='copy'){const c=encode(my);$('#codeIn').value=c;const f=()=>{$('#codeIn').select();toast('請長按代碼來複製');};navigator.clipboard?navigator.clipboard.writeText(c).then(()=>toast('代碼複製好了')).catch(f):f();return;}
  else if(k==='paste'){const o=decode($('#codeIn').value,P0);if(!o){toast('代碼不對，請整串貼上');return;}if(change(q=>{Object.assign(q,{...o,s:h.tier});}))toast('換好了');}
  else if(['cb','cc','cd','door','fence','gnd'].includes(k))change(o=>{o[k]=n;});
    guides();ui(); }
  const onC=e=>{const b=e.target.closest('button[data-k]');if(b&&root.contains(b)){e.stopPropagation();act(b.dataset.k,b.dataset.v,b);}},onX=e=>{const t=e.target;if(t.type==='color')act(t.dataset.k,parseInt(t.value.slice(1),16),t);else if(t.type==='checkbox')act(t.dataset.k,t.dataset.v,t);};
  root.addEventListener('click',onC);root.addEventListener('change',onX);for(const q of['input','compositionend','change'])root.addEventListener(q,word);root.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&e.target.dataset.w!==undefined)e.target.blur();});
  GLYPH.on=()=>{dirty=true;for(const id of['dec:8','dec:9'])THUMBS.delete(id);if(!off)root.querySelectorAll('.hm-pic[data-pic="dec:8"],.hm-pic[data-pic="dec:9"]').forEach(e=>queue.push(e));};addEventListener('resize',size);
  rebuild();size();goHome(true);guides();ui();
  function dispose(){ off=true;GLYPH.on=()=>{};setText(mesh,null);setText(tmesh,null);removeEventListener('resize',size);if(saveT){clearTimeout(saveT);h.save(paid,true);}root.classList.remove('hme');mesh.geometry.dispose();tmesh.geometry.dispose();rt.dispose();sun.shadow.map&&sun.shadow.map.dispose();for(const b of BK.map.values()){b.mesh.geometry.dispose();b.mesh.dispose();}for(const S0 of [TS,TT]){for(const b of S0.map.values()){b.mesh.geometry.dispose();b.mesh.dispose();}for(const l of S0.leaves){l.g.dispose();l.mat.dispose();}}cellM.geometry.dispose();cellM.dispose();selM.geometry.dispose(); }
  return{render,dispose,out:()=>bye(),act,scenes:[scene,ts],get my(){return my;},get queue(){return queue.length;},O,snap,code:()=>encode(my),debt}; }

return{cleanT,badT,Town,Gather,Editor,ENV,PLOTS,TIER,SIZES,plan,roomParts,roomBlocks,roomRects,LAYR,layOf,roomArea,priceOf,LOAN_DAYS,WARN,GWOOD,GSTONE,rewards:()=>[WALL,WIN,DOOR,BAL,AWN,ROOF,TOPDEC,DEC,FENCE,GND,ITEM].flatMap(L=>L.filter(q=>q.rw).map(q=>[q.key,q.n])),has:l=>AT.has(l),starter:(l,t)=>encode(starter(AT.get(l),t)),basic:(l,t)=>encode(basic(AT.get(l),t)),norm:(c,l)=>{const o=decode(c,PLOTS[AT.get(l)]);return o?encode(o):'';},valid:(c,l)=>{try{return!!decode(c,PLOTS[AT.get(l)]);}catch(e){return false;}},cost:(c,l)=>cost(decode(c,PLOTS[AT.get(l)])),owe:(c,l,bk)=>owe(decode(c,PLOTS[AT.get(l)]),bk),grant:(c,l,bk)=>grant(decode(c,PLOTS[AT.get(l)]),bk),raised:(c,l,t)=>{const p=PLOTS[AT.get(l)],o=decode(c,p);return o&&t>0&&o.f===t?encode(raise(o,t+1)):null;},refit:(c,l,t)=>{const p=PLOTS[AT.get(l)],o=decode(c,p);if(!o)return null;const n=o.it.length,up=t>o.s&&o.f===o.s+1;if(up)raise(o,t+1);o.s=t;fit(o,p);return{code:encode(o),lost:n-o.it.length,up};}};
};
