// cozy-v1. Append only, keeping existing saves and furniture indices intact.
const cozyStart=FURN.length,cozyKeys={f:{},w:{},r:{}},cozyNames={},cozyRows=CATALOG;
let cozyReceipts=null;
const cozyLocked=(k,i)=>!!cozyKeys[k][i]&&!cozyReceipts?.[cozyKeys[k][i]];
const cozyClip=[[35,19,236,230],[51,40,233,220],[2,56,380,278],[2,62,380,247],null,[111,76,230,218],[2,38,380,315],null,[65,20,276,249],[2,48,380,311]];
function cozySurface(code,j,type,n){
 const url='room/f/'+code+type+'.webp',clip=type==='wall'||(j===5&&type==='floor')?null:cozyClip[j];
 let img;
 return {n,p:0,url,j,type,vr:1,d(x){
 if(!img){img=new Image();img.onload=()=>{if(R&&V&&(FLOORS[V.f]===this||WALLS[V.w]===this))apply()};img.onerror=()=>{img=null};img.src=url}
 if(img?.naturalWidth)x.drawImage(img,...(clip||[0,0,img.width,img.height]),0,0,x.canvas.width,x.canvas.height);
 else{x.fillStyle='#f4e9d9';x.fillRect(0,0,512,512)}
 }};
}
RM.cozyCats=cozyRows.map((rows,j)=>{
 const name=rows.split('|')[1].split('・')[0],code='cozy'+'abcdefghij'[j],keys=[];
 function add(n){const key=code+keys.length;cozyNames[key]=n;keys.push([key,n]);return key}
 add(name+'整套（'+(j===5?14:13)+' 件）');
 for(const f of PARSEME){
  f.gift=add(f.n);f.theme=j;
  if(f.id==='cozyb10')Object.assign(f,{wall:true,h:.837,d:.233});
  FURN.push(f);
 }
 cozyKeys.f[FLOORS.length]=add(name+'・地板');FLOORS.push(cozySurface(code,j,'floor',cozyNames[code+11]));
 cozyKeys.w[WALLS.length]=add(name+'・壁紙');WALLS.push(cozySurface(code,j,'wall',cozyNames[code+12]));
 cozyKeys.r[RUGS.length]=add(name+'・地毯');RUGS.push([101+j,name+'・地毯',3.34,0]);
 if(j===5){cozyKeys.f[FLOORS.length]=add(name+'・花磚地板');FLOORS.push(cozySurface(code,j,'tiles',name+'・花磚地板'))}
 return [code,'🏡 '+name,()=>keys];
});
RM.cozyNames=cozyNames;
RM.teaChairItems=()=>({...cozyReceipts});
RM.syncCozy=data=>{
 if(!data||typeof data!=='object')return;
 if(!bag.room&&!Object.keys(data).length){cozyReceipts={};return}
 const visit=RM.visit;RM.visit=null;
 try{
 const s=ST(),next={};
 for(const f of FURN.slice(cozyStart)){
 if(!f.gift)continue; /* (12/26: the 神秘昆蟲 pieces stand after these and are not gifts) */
 const i=FURN.indexOf(f),n=Math.min(MAXOWN,Math.max(0,data[f.gift]|0));
 if(n)s.inv[i]=next[f.gift]=n;else delete s.inv[i];
 }
 for(const k of ['f','w','r'])for(const id of Object.values(cozyKeys[k]))if(data[id]>0)next[id]=1;
 cozyReceipts=next;
 const clean=list=>{const seen={};return list.filter(t=>{const f=FURN[t[0]];if(!f?.gift)return true;const key=f.gift;seen[key]=(seen[key]||0)+1;return seen[key]<=(next[key]||0)})};
 s.it=clean(s.it);if(Array.isArray(s.prev))s.prev=clean(s.prev);
 for(const k of ['f','w','r'])if(cozyLocked(k,s[k]))s[k]=k==='r'?-1:0;
 if(Array.isArray(s.ru))s.ru=s.ru.filter(o=>!cozyLocked('r',o.r));
 }finally{RM.visit=visit}
};
function cozyUV(D,P,W){
 const j=P.j,period=[[1.26,1.26],[1.23,1.18],[2.25,1.57],[2.18,1.45],[2.29,1.77],[1.26,1.26],[2,1.62],[1.14,1.14],[1.5,1.5],[2.46,2.02]][j];
 const [u,v]=!P.url?[RW/2,RD/2]:j===4?[2,1.67]:j===7||j===5&&P.type==='floor'?[1,1]:[RW/period[0],RD/period[1]];
 const uv=D.floor.geometry.attributes.uv;[[0,v],[u,v],[0,0],[u,0]].forEach((p,i)=>uv.setXY(i,...p));uv.needsUpdate=true;
 D.ft.wrapS=P.url?T.MirroredRepeatWrapping:T.RepeatWrapping;D.ft.wrapT=j===1?T.RepeatWrapping:D.ft.wrapS;
 const M=D.floor.material;M.roughnessMap=M.bumpMap=P.url?null:D.rt;M.roughness=P.url?[.45,.36,.54,.65,.94,.93,.5,.19,.5,.59][j]:1;M.needsUpdate=true;
 D.wt.wrapS=W.url?T.MirroredRepeatWrapping:T.RepeatWrapping;
 if(W.url)for(const m of D.walls){
 const a=m.geometry.attributes.uv,wide=[1,4,5,7].includes(W.j),flip=wide&&m.rotation.y<0;
 for(let i=0;i<4;i++)a.setXY(i,((i%2)^Number(flip))*(wide?1:2),i<2?1:0);a.needsUpdate=true;
 }
}
// No grass on the bathroom tiles or through the inside walls, the counter and the fridge.
function turfCut(D){
 const a=D.turf?.geometry.attributes.tuftRoot;if(!a)return;
 const kx=RW/6,kz=RD/5,bath=RK>=0?window.MZ_HM.roomRects(RK,RPL).filter(r=>r[4]==='廁所').concat(RBLK):[];
 for(let i=0;i<a.count;i++){const x=a.getX(i)*kx,z=a.getZ(i)*kz,w=Math.abs(a.getW(i))||.001;a.setW(i,bath.some(r=>x>r[0]-.06&&x<r[1]+.06&&z>r[2]-.06&&z<r[3]+.06)?-w:w)}
 a.needsUpdate=true;
}
function meadow(T,D){
 const tips=new T.InstancedBufferGeometry(),root=[],slope=[];let seed=141;
 const rnd=()=> (seed=seed*16807%2147483647)/2147483647;
 for(let i=0;i<51;i++)for(let j=0;j<42;j++){
 let x=(i+.1+.8*rnd())*5.83/51-2.915,z=(j+.1+.8*rnd())*4.83/42-2.415;
 root.push(x,-.006,z,rnd());slope.push(0,0,rnd(),10)}
 tips.instanceCount=root.length/4;
 tips.setAttribute('tuftRoot',new T.InstancedBufferAttribute(new Float32Array(root),4));
 tips.setAttribute('tuftSlope',new T.InstancedBufferAttribute(new Float32Array(slope),4));
 tips.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,-1,1,0,1,1,0],3));
 tips.setAttribute('normal',new T.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0],3));
 tips.setIndex([0,1,2,2,1,3]);
 const tipMat=new T.MeshStandardMaterial({roughness:1,envMapIntensity:.11,side:T.DoubleSide});
 tipMat.customProgramCacheKey=()=>'anchored-tips-15';
 tipMat.onBeforeCompile=(h,renderer)=>{
  const vary='varying vec3 tuftTint;varying vec3 leafCoord;varying float keepLeaves;\n';
 h.vertexShader=vary+'attribute vec4 tuftRoot,tuftSlope;\n'+h.vertexShader.replace('#include <beginnormal_vertex>',`
   vec3 objectNormal=normalize(vec3(-tuftSlope.x,1.,-tuftSlope.y));
  `).replace('#include <begin_vertex>',`
   vec3 foot=tuftRoot.xyz;
   float seed=abs(tuftRoot.w);
   float yaw=6.2831853*fract(seed*11.791+tuftSlope.z*5.643);
   vec2 right=vec2(cos(yaw),sin(yaw));
   float reach=tuftSlope.w;
   float farBand=smoothstep(11.,42.,reach);
   keepLeaves=1.;
   float growth=1.;
   #ifdef PILE_VERTEX_MASK
    vec2 coord=(foot.xz-pileBounds.xz)/(pileBounds.yw-pileBounds.xz);
    vec3 zoneTag=texture2D(pileMask,vec2(coord.x,1.-coord.y)).rgb;
    growth*=1.-smoothstep(.34,.54,max(zoneTag.r,zoneTag.b));
   #else
    if(tuftRoot.w<0.)growth=0.;
   #endif
   float width=mix(.159,.239,farBand)*(.81+.25*tuftSlope.z);
   float grade=dot(right,tuftSlope.xy);
   width*=inversesqrt(1.+.90*grade*grade);
   vec2 across=right*position.x*width;
   float height=(.119+.049*seed+.034*farBand)*growth;
   // Downward pitch is the camera backward axis projected onto world up.
   // Root vertices have y=0, so neither pitch nor yaw can dislodge them.
   float fold=smoothstep(.25,.985,viewMatrix[1][2]);
   float lean=mix(.13+.13*tuftSlope.z,.86+.055*tuftSlope.z,fold);
   float rise=height*position.y*sqrt(1.-lean*lean);
   vec2 sweep=vec2(-right.y,right.x)*(height*position.y*lean);
   vec3 transformed=foot+vec3(across.x+sweep.x,rise+dot(across+sweep,tuftSlope.xy),across.y+sweep.y);
   transformed.xz+=objectNormal.xz*rise*.52;
   if(growth<.025)transformed=foot;
   leafCoord=vec3(position.xy,seed);
   tuftTint=mix(vec3(.043,.172,.051),vec3(.203,.421,.092),.48+.14*sin(foot.x*4.+foot.z*2.)+.28*(seed-.5))*(.91+.128*tuftSlope.z);
  `);
  h.fragmentShader=vary+h.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float y=leafCoord.y,seed=leafCoord.z;
   float x=leafCoord.x-.19*(seed-.5)*y*y;
   float u=x*5.3+seed*31.;
   float arch=sqrt(max(0.,1.-x*x*x*x));
   float crown=-1.,shade=0.;
   for(int i=-1;i<=1;i++){
    float id=floor(u)+float(i);
    float a=fract((id+seed)*.75488+seed*11.);
    float b=fract(id*.38196+seed*83.);
    // Dissolve whole leaves in a stable shuffled order, never shrink a row.
    if(fract(id*.56984+seed*97.1)>=keepLeaves)continue;
    float side=(u-id-.5)+(a-.5)*.88*y*y;
    float r=side/(.385+.205*a+.14*(1.-y));
    float top=(.43+.405*b)*arch+.122*sqrt(max(0.,1.-r*r));
    if(abs(r)<1.&&top>crown){crown=top;shade=a;}
   }
   // Resolve a grazing leaf to its base colour as it becomes subpixel.
   vec2 span=fwidth(leafCoord.xy);
   float clarity=1.-smoothstep(.095,.49,max(span.x,span.y));
   if(abs(x)>.997||y>crown||y<.05*abs(x))discard;
   float tip=smoothstep(.14,1.,y/max(.04,crown));
   float depth=smoothstep(.17,.52,y);
   vec3 blade=mix(vec3(.73,.76,.74),vec3(1.23,1.19,1.105),tip)*(.915+.17*shade);
   diffuseColor.rgb*=tuftTint*mix(vec3(1.),blade,depth*clarity);
  `).replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal*=faceDirection;');
 };
 D.turf=new T.Mesh(tips,tipMat);D.turf.frustumCulled=false;D.S.add(D.turf);
}
function pearlGlass(o,T){
 const m=o.material;
 if(!['SeaGlass','OpalRim','AuroraSilk'].includes(m.name))return;
 const dome=m.name==='SeaGlass',rim=m.name==='OpalRim';
 o.renderOrder=dome?4:rim?5:3;
 m.transparent=true;m.depthWrite=false;m.side=dome?T.FrontSide:T.DoubleSide;
 m.envMapIntensity=dome?.84:.95;
 m.customProgramCacheKey=()=>m.name;
 m.onBeforeCompile=sh=>{
  sh.fragmentShader=sh.fragmentShader.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );',`
   vec3 eye=normalize(vViewPosition);
   float facing=clamp(abs(dot(eye,normal)),0.,1.);
   float edge=pow(1.-facing,2.);
   float film=.91*(1.-facing)+.36*normal.x-.19*normal.y+.044*sin(normal.x*4.+normal.y*3.);
   vec3 tint=.56+.44*cos(6.2831853*(film+vec3(.32,.03,.70)));
   float sheen=pow(max(0.,dot(reflect(-eye,normal),normalize(vec3(.44,.75,.46)))),12.);
   outgoingLight=outgoingLight*(.127+.27*tint)+pow(tint,vec3(1.55))*(.37+.36*edge)+vec3(.08,.24,.32)*edge+sheen*.38;
   gl_FragColor=vec4(outgoingLight, min(.96,diffuseColor.a+.35*edge+.19*sheen));
  `);
 };
}
