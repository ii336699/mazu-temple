/* 雲湖：替畫裡真的山、樹、房子上色。把原本的顏色藏成白描，玩家刷過的地方暈開，露出畫本來的樣子。
   不加任何假模型；只在原本的著色器後面接一段（scrolls.js 的 finish 之前）。 */
window.LakePaint=(()=>{
const T=THREE,N=160,{hypot,min,max,floor,random,PI,sin,asin,tan,atan}=Math,clamp=x=>min(1,max(0,x));
/* 畫裡的位置。k：0 東岸的青綠山、1 松樹、2 房子、3 楓樹、4 江心亭的屋頂、5 西岸的青山。c 中心、R 半徑、dir 看過去的方向 */
const THING={山:{k:0,c:[107,11.5,8],R:22,V:15.5,dir:[-.80,-.17,.56]},樹:{k:1,c:[91.63,3.3,40.68],R:2.5,dir:[.42,.02,-.90]},房子:{k:2,c:[86,3.2,31.05],R:3.3,dir:[.30,.06,.95]},楓樹:{k:3,c:[83.4,3.9,-6.3],R:2.75,dir:[.42,.04,.90]},亭子:{k:4,c:[52,8.0,48],R:6.6,V:4.6,dir:[-.72,.34,.62]},大山:{k:5,c:[7.5,6.0,18],R:16.5,V:10.5,dir:[.95,.12,.24]}};
const GROUP=[['青綠山河',0],['石青石綠',0],['雙坡長橋',1],['江村',2]];
const U={lkV:{value:[1,1,1,1,1,1]},lkSel:{value:0},lkMask:{value:null},lkVP:{value:new T.Matrix4()},lkCol:{value:new T.Color(1,1,1)},lkId:{value:0}};
const CODE=`
uniform vec3 lkCol;uniform float lkV[6];uniform sampler2D lkMask;uniform mat4 lkVP;uniform float lkId,lkKind,lkLine,lkSel;
vec3 lkBlank(vec3 c){
 float w=0.,s=1.,ix=-1.,q=0.;
 if(lkKind<.5){vec2 md=P.xz-vec2(110.,9.);q=(1.-smoothstep(.93,1.04,length(md/vec2(21.5,md.y<0.?19.:29.))))*smoothstep(1.3,3.4,P.y);if(q>w){w=q;s=lkV[0];ix=0.;}
  md=P.xz-vec2(6.5,20.);q=(1.-smoothstep(.92,1.04,length(md/vec2(md.x<0.?11.5:12.5,md.y<0.?20.:21.))))*smoothstep(1.5,3.4,P.y);if(q>w){w=q;s=lkV[5];ix=5.;}}
 else if(lkKind<1.5){float d;vec2 md=P.xz-vec2(110.,9.);q=(1.-smoothstep(.93,1.04,length(md/vec2(21.5,md.y<0.?19.:29.))))*smoothstep(1.3,3.4,P.y);if(q>w){w=q;s=lkV[0];ix=0.;}
  md=P.xz-vec2(6.5,20.);q=(1.-smoothstep(.92,1.04,length(md/vec2(md.x<0.?11.5:12.5,md.y<0.?20.:21.))))*smoothstep(1.5,3.4,P.y);if(q>w){w=q;s=lkV[5];ix=5.;}
  d=length(P.xz-vec2(91.63,40.68));q=(1.-step(3.0,d))*max(step(1.95,P.y),1.-step(.75,d));if(q>w){w=q;s=lkV[1];ix=1.;}
  d=length(P.xz-vec2(83.4,-6.3));q=(1.-step(2.75,d))*max(step(2.3,P.y),1.-step(.85,d));if(q>w){w=q;s=lkV[3];ix=3.;}}
 else{vec2 d=abs(P.xz-vec2(86.,31.05));q=(1.-step(2.85,d.x))*(1.-step(2.75,d.y));if(q>w){w=q;s=lkV[2];ix=2.;}
  d=abs(P.xz-vec2(52.,48.));q=(1.-step(7.4,d.x))*(1.-step(6.4,d.y))*step(6.35,P.y);if(q>w){w=q;s=lkV[4];ix=4.;}}
 if(lkId>0.)return w>.5&&abs(ix-lkSel)<.5?vec3(1.,0.,1.):vec3(0.);
 if(w<=0.||s==1.)return c;
 vec3 n=normalize(N+vec3(.00001)),eye=normalize(cameraPosition-P);
 float e=abs(dot(n,eye)),light=dot(n,normalize(vec3(-.52,.81,.31))),tl=dot(tone,vec3(.3,.59,.11)),big=lkKind<.5?1.:0.;
 vec2 ctr=ix>4.5?vec2(6.5,20.):vec2(110.,9.);float an=atan(P.z-ctr.y,P.x-ctr.x)*64.+5.*noise(P.xz*.13),yy=P.y*.17+1.6*noise(P.xz*.10);float rock=noise(vec2(an,yy))*.62+noise(vec2(an*2.3,yy*2.1+7.))*.38;
 float cun=big*smoothstep(.55,.82,rock)*(1.-smoothstep(.25,.95,light))*.60;
 float rim=(1.-smoothstep(.02,mix(.30,.24,big),e))*.80;
 float dark=(1.-big)*(1.-smoothstep(.10,.42,tl))*.34;
 float a=clamp(max(max(cun,rim),dark),0.,1.);
 vec3 paper=vec3(.957,.927,.850)*(.885+.115*light+.035*noise(P.xz*(big>.5?.9:5.)));
 vec3 bare=lkLine>.5?mix(paper,vec3(.20,.19,.20),.74):mix(paper,vec3(.23,.215,.22),a);
 float m=0.;
 if(s>1.5){vec4 q=lkVP*vec4(P,1.);vec2 uv=q.xy/q.w*.5+.5;if(q.w>0.&&uv.x>0.&&uv.y>0.&&uv.x<1.&&uv.y<1.)m=texture2D(lkMask,uv).r;
  vec2 g=uv*vec2(46.,46.);m+=(noise(g)*.6+noise(g*2.7)*.4-.5)*.34*smoothstep(0.,.12,m)*(1.-smoothstep(.72,1.,m));}
 float on=smoothstep(.20,.36,m),grow=smoothstep(.46,.98,m);
 vec3 wet=lkCol*(.80+.26*light)*(1.-.30*on*(1.-on)*4.*step(.001,m));
 wet=mix(wet,c,lkLine>.5?max(grow,.55):grow);
 return mix(c,mix(bare,wet,on),w);
}
`;
let sc=null,own=[],tex=null,buf=null,arr=null,act=null;
function attach(scene){if(sc===scene)return true;sc=scene;own=[];const by=new Map();scene.traverse(o=>{const m=o.material;if(!m||!m.isShaderMaterial||!m.fragmentShader.includes('void finish(vec3 c){'))return;let p=o,k=-1;while(p&&k<0){for(const [n,v] of GROUP)if((p.name||'').startsWith(n))k=v;p=p.parent}if(k<0)return;const id=m.uuid+k;let q=by.get(id);if(!q){q=m.clone();q.uniforms={...m.uniforms,...U,lkKind:{value:k},lkLine:{value:o.isLineSegments?1:0}};q.fragmentShader=m.fragmentShader.replace('void finish(vec3 c){',CODE+'void finish(vec3 c){c=lkBlank(c);if(lkId>0.){gl_FragColor=vec4(c,1.);return;}');by.set(id,q)}o.material=q;own.push(o)});
 if(!tex){buf=new Uint8Array(N*N*4);tex=new T.DataTexture(buf,N,N,T.RGBAFormat);tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true;U.lkMask.value=tex;arr=new Float32Array(N*N)}return own.length>0}
const set=(name,v)=>{U.lkV.value[THING[name].k]=v};
/* 看著目標、讓它剛好放滿畫面 */
function eye(name,cam,fit=1.0){const t=THING[name],c=new T.Vector3(...t.c),v=cam.fov*PI/360,h=atan(tan(v)*cam.aspect),d=max(t.R*fit/sin(h),(t.V||t.R)*fit/sin(v));const p=c.clone().addScaledVector(new T.Vector3(...t.dir).normalize(),d);if(name==='山'||name==='大山')p.y=max(p.y,4.6);return {p,c,d,near:name==='山'||name==='大山'?1.5:max(.15,d-t.R*1.45)}}
const lens=(name,e)=>{const c=new T.PerspectiveCamera(2*asin(min(.95,THING[name].R*1.12/e.d))*180/PI,1,e.near,900);c.position.copy(e.p);c.lookAt(e.c);c.updateMatrixWorld();c.updateProjectionMatrix();return c};
function shot(renderer,cam,n){const rt=new T.WebGLRenderTarget(n,n),old=renderer.getRenderTarget(),b=new Uint8Array(n*n*4);try{renderer.setRenderTarget(rt);renderer.clear();renderer.render(sc,cam);renderer.readRenderTargetPixels(rt,0,0,n,n,b)}finally{renderer.setRenderTarget(old);rt.dispose()}return b}
/* 原本的樣子：一張小圖，加上主要顏色 */
function sample(name,renderer,view){const e=eye(name,view),c=lens(name,e),was=U.lkV.value.slice();U.lkV.value=[1,1,1,1,1,1];U.lkSel.value=THING[name].k;const n=192,a=shot(renderer,c,n);U.lkId.value=1;const m=shot(renderer,c,n);U.lkId.value=0;U.lkV.value=was;const cv=document.createElement('canvas');cv.width=cv.height=n;const x=cv.getContext('2d'),im=x.createImageData(n,n);let s=[0,0,0],k=0;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const o=((n-1-j)*n+i)*4,p=(j*n+i)*4;for(let q=0;q<3;q++)im.data[p+q]=a[o+q];im.data[p+3]=255;if(m[o]>200&&m[o+1]<60){k++;for(let q=0;q<3;q++)s[q]+=a[o+q]}}x.putImageData(im,0,0);return {canvas:cv,mean:s.map(v=>v/max(1,k)/255),area:k/n/n}}
/* 開始刷。回傳控制器：stroke(ndcX,ndcY)、tick()、done */
function begin(name,color,renderer,view){const e=eye(name,view),c=lens(name,e);arr.fill(1e9);buf.fill(0);tex.needsUpdate=true;U.lkVP.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);U.lkCol.value.setRGB(...color);set(name,2);U.lkSel.value=THING[name].k;
 U.lkId.value=1;const id=shot(renderer,c,N);U.lkId.value=0;const cell=[];for(let i=0;i<N*N;i++)if(id[i*4]>200&&id[i*4+1]<60)cell.push(i);
 const v=new T.Vector3(),t0=performance.now()/1000,now=()=>performance.now()/1000-t0;let last=null,cov=0,full=null;
 const paper=(x,y)=>{const s=sin(x*12.9898+y*78.233)*43758.5453;return s-floor(s)};
 const dab=(x,y,r)=>{const T0=now(),R=r*1.75;for(let j=max(0,floor(y-R*1.3));j<=min(N-1,y+R);j++)for(let i=max(0,floor(x-R));i<=min(N-1,x+R);i++){const dy=j-y,d=hypot(i-x,dy*(dy<0?.78:1.06))/r;if(d>1.75)continue;const t=T0+(d<.62?0:(d-.62)*1.05)+paper(i>>1,j>>1)*.16*d;const o=j*N+i;if(t<arr[o])arr[o]=t}};
 const at=(nx,ny)=>{v.set(nx,ny,.5).unproject(view).sub(view.position).normalize().multiplyScalar(e.d).add(view.position).project(c);return [(v.x*.5+.5)*N,(v.y*.5+.5)*N]};
 act={name,eye:e,cells:cell,get cover(){return cov},get full(){return full!==null},
  lift(){last=null},
  stroke(nx,ny,r=N*.062){const p=at(nx,ny);if(last){const d=hypot(p[0]-last[0],p[1]-last[1]),n=max(1,Math.ceil(d/(r*.45)));for(let i=1;i<=n;i++)dab(last[0]+(p[0]-last[0])*i/n,last[1]+(p[1]-last[1])*i/n,r*(.86+.28*random()))}else dab(...p,r);last=p},
  tick(){const t=now();let hit=0;for(let i=0;i<cell.length;i++){const o=cell[i];if(arr[o]<=t)hit++}cov=hit/max(1,cell.length);for(let o=0;o<N*N;o++){const a=arr[o];if(a>1e8)continue;const q=clamp((t-a)/1.9)*255|0,i=o*4;if(buf[i]!==q){buf[i]=q}}tex.needsUpdate=true;
   if(cov>.80&&full===null){full=t;const cx=N/2,cy=N*.62;for(let o=0;o<N*N;o++){const x=o%N,y=floor(o/N),q=t+hypot(x-cx,y-cy)/N*1.7+paper(x>>2,y>>2)*.25;if(q<arr[o])arr[o]=q}}return full!==null&&t-full>3.4},
  end(ok){set(name,ok?1:0);act=null}};return act}
return {THING,attach,set,eye,sample,begin,U,get act(){return act},drop(){sc=null}};
})();
