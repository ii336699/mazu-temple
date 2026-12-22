// 鏡湖。Grid-space mirrors, the same cells for walking and reflected rays.
window.moonMirror31=function({T,stop,finish,play}){
 // 75 walkable cells, 36 steps by the shortest route (previously 50 and 24).
 const grid=[
  '#############',
  '#.#.......#.#',
  '#.###.###.#.#',
  '#.....#.#...#',
  '#######.###.#',
  '#...........#',
  '#.#.#.#.#.#.#',
  '#.#...#.....#',
  '#.#####.#####',
  '#...#...#...#',
  '###.#.#.#.#.#',
  '#.....#...#.#',
  '#############'
 ];
 const side=grid.length,goal=side-2,finishCell=goal*(side+1);
 const data=new Uint8Array(side*side*4);
 for(let i=0;i<side*side;i++)data[4*i]=grid[Math.floor(i/side)][i%side]==='#'?255:0;
 const cells=new T.DataTexture(data,side,side,T.RGBAFormat);cells.needsUpdate=true;
 const pos=new T.Vector2(1.5,1.49);
 let yaw=0,pitch=-.05,steps=0,lastCell=-1,ended=false,won=false,warm=0;
 const scene=new T.Scene(),camera=new T.Camera();
 const uniforms={cells:{value:cells},eye:{value:pos},look:{value:new T.Vector2()},ratio:{value:1},tm:{value:0},pulse:{value:0}};
 const m=new T.ShaderMaterial({depthWrite:false,depthTest:false,uniforms,
 vertexShader:`varying vec2 screen;void main(){screen=uv*2.-1.;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`
 varying vec2 screen;
 uniform sampler2D cells;
 uniform vec2 eye,look;
 uniform float stepClock,ratio,tm,pulse;
 const vec3 gold=vec3(1.,.73,.38),blue=vec3(.44,.91,1.),dark=vec3(.034,.068,.174);
 float hash(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float line(float d,float w){return 1.-smoothstep(w*.42,w,abs(d));}
 vec3 sky(vec2 p){
   float v=sin(2.3*p.x+.47*tm)+sin(p.y*1.7-.26*tm+p.x*.7);
   vec3 s=mix(vec3(.027,.061,.17),vec3(.26,.18,.44),.48+.27*v);
   s+=vec3(.04,.28,.34)*exp(-2.7*abs(v-.52));
   vec2 star=p*21.;float b=hash(floor(star));
   s+=step(.9,b)*(.58+.3*sin(b*310.+tm))*line(length(fract(star)-.5),.064+.135*b*b)*vec3(.9,.92,1.);
   return s;
 }
 // Drifting pollen is evaluated in gate space, so reflections see the same motes.
 vec3 dust47(vec2 p,float layer){
   vec2 uv=p*vec2(13.,16.)*layer;
   uv.y-=tm*1.7*layer;
   vec2 tile=floor(uv);
   float seed=hash(tile+layer*6.7);
   vec2 q=fract(uv)-.5-.30*vec2(sin(seed*60.+tm),cos(31.*seed));
   float r=length(q);
   float w=.45+.55*pow(sin(tm*2.+30.*seed)*.5+.5,2.);
   return mix(blue,gold,seed)*w*step(.63,seed)*(.49*exp(-9.*r)*(1.-smoothstep(.12,.20,r))+line(r,.082));
 }
 // Recessed diorama. Intersect the frame, paper layers, water and sky at separate depths.
 vec3 gate(vec2 p,vec3 ray){
   vec2 slope=clamp(ray.xz/max(.18,abs(ray.y)),vec2(-1.25),vec2(1.25));
   vec2 edge=min(p-vec2(.038,.055),vec2(.962,1.17)-p);
   float e=min(edge.x,edge.y);
   if(e<0.)return vec3(.044,.035,.097);
   if(e<.053){
     float grain=.09*sin(285.*e+sin(18.*p.x))+ .07*cos(140.*(p.y+p.x));
     vec3 wood=vec3(.33,.105,.075)+grain;
     float trim=line(e-.011,.006)+line(e-.039,.003)+line(e-.049,.004);
     return wood+gold*(trim+.53*line(length(edge-.026)-.016,.004));
   }
   for(int i=0;i<3;i++){
     vec2 f=p+slope*(.04+.045*float(i));
     if(f.x<.09||f.x>.91||f.y<.108||f.y>1.117)return mix(vec3(.08,.038,.067),gold,.12+float(i)*.135);
   }
   vec2 uv=p+slope*.39;
   float moon=length(uv-vec2(.56,.82));
   vec3 c=mix(vec3(1.,.565,.298),vec3(.105,.085,.263),smoothstep(.44,1.14,uv.y));
   c+=gold*exp(-7.*moon)+vec3(1.,.92,.72)*line(moon,.132);
   for(int i=0;i<4;i++){
    float j=float(i); vec2 q=p+slope*(.31-.055*j);
    float h=.66-.075*j+.091*sin(9.*q.x+j*3.)+.033*cos(23.*q.x-j*4.)+.008*sin(89.*q.x+j);
    c=mix(c,mix(vec3(.65,.39,.49),vec3(.088,.12,.235),j*.31),1.-smoothstep(h-.003,h,q.y));
    c+=gold*.21*line(q.y-h,.004);
   }
   vec2 w=p+slope*.108;
   if(w.y<.313){
     float k=cos(284.*w.y+tm*1.4+5.*sin(w.x*17.));
     c=mix(vec3(.043,.24,.39),vec3(.995,.75,.5),.19+.54*exp(-12.*abs(w.x-.56+.06*k))+.105*k);
   }
   // A boat in front of the ranges, behind the overhanging spring branch.
   vec2 boat=w-vec2(.63+.018*sin(tm*.32),.239+.003*cos(tm*.81));
   if(abs(boat.x)<.105&&boat.y>-.03&&boat.y<.17){
     if(boat.y>-.012&&boat.y<.007+.014*pow(abs(boat.x)*9.,4.)&&abs(boat.x)<.089+boat.y)c=vec3(.13,.048,.092);
     if(abs(boat.x)<.003&&boat.y>0.&&boat.y<.154)c=gold;
     if(boat.y>.025&&boat.y<.147&&boat.x>.006&&boat.x<(.152-boat.y)*.49+.006*sin(boat.y*26.))c=mix(vec3(1.,.67,.42),gold,line(sin(boat.y*91.),.27));
     if(boat.y>.025&&boat.y<.115&&boat.x<-.006&&boat.x>-(.119-boat.y)*.56)c=vec3(.93,.38,.285);
     c+=gold*exp(-105.*length(boat-vec2(-.072,.032)));
   }
   vec2 f=p+slope*.036;
   float branch=f.y-.61-.26*sin(f.x*4.)-.016*sin(29.*f.x);
   if(f.x<.46&&abs(branch)<.16){
    if(abs(branch)<.024*(1.-2.3*f.x)||abs(branch-.07*sin(26.*f.x))<.009*(1.-2.1*f.x))c=vec3(.12,.034,.086);
    for(int j=0;j<2;j++){
      vec2 q=f*(j==0?19.:27.)+float(j);
      float v=hash(floor(q));vec2 a=fract(q)-.5+.42*(vec2(v,hash(floor(q)+13.))-.5);
      float r=length(a);
      if(v>.15&&r<.54&&abs(branch-.061*sin(24.*f.x))<.066+.052*v){
       float petal=.33+.10*cos(5.*atan(a.y,a.x+.0001)+v*6.);
       vec3 color=mix(vec3(.83,.13,.33),vec3(1.,.875,.77),v);
       c=mix(c,color,1.-smoothstep(petal-.07,petal,r));c+=gold*.59*line(r,.091);
      }
    }
   }
   return c+dust47(f,1.)+dust47(w,1.62);
 }
 vec3 trace(vec3 d){
   vec3 p=vec3(eye,.488+.009*sin(stepClock));
   vec2 tile=floor(eye);
   vec3 outC=vec3(0.),atten=vec3(1.);
   float run=0.,bounce=0.;
   for(int i=0;i<22;i++){
    vec3 travel=(vec3(tile,0.)+step(vec3(0.),d)*vec3(1.,1.,1.26)-p)/d;
    float s=min(travel.x,min(travel.y,travel.z));
    vec3 end=p+d*s;
    // A floating brass pendant and its luminous rice paper, visible in the glass too.
    vec2 mid=tile+.5;
    float rnd=hash(tile);
    if(rnd>.51||tile.x==1.){
      vec3 lamp=vec3(mid+.18*vec2(cos(6.*rnd),sin(6.*rnd)),1.014+.016*sin(tm+rnd*11.));
      vec3 off=p+d*clamp(dot(lamp-p,d),0.,s)-lamp;
      float rr=length(off.xy),a=length(vec3(off.xy,off.z*.68));
      outC+=atten*gold*.37*exp(-8.8*a);
      if(a<.061){
        vec3 c=mix(vec3(.99,.28,.14),vec3(1.,.95,.62),.27+.69*(1.-a/.061));
        c*=.84+.16*cos(off.z*320.);
        if(abs(off.z)>.073)c=vec3(.58,.31,.14);
        return outC+atten*c;
      }
      if(rr<.005&&off.z>.08)return outC+atten*gold*.57;
      if(rr<.009&&off.z<-.08&&off.z>-.176)return outC+atten*vec3(1.,.34,.18);
    }
    p=end;run+=s;
    atten*=exp(-s*.067);
    if(travel.z<=s){
      vec2 u=fract(p.xy)-.5,au=abs(u);
      float edge=max(au.x,au.y),r=length(u),a=atan(u.y,u.x);
      vec3 c;
      if(d.z>0.){
        c=sky(p.xy*.41);
        c+=gold*(line(edge-.49,.008)+.31*line(edge-.444,.004));
        c+=line(r-.12,.004)*gold*.85;
      }else{
        c=mix(vec3(.037,.094,.188),vec3(.105,.235,.35),.33+.31*cos(3.*a+4.*r)+.4*rnd);
        c+=blue*(.52*line(edge-.486,.005)+.32*line(edge-.447,.003));
        c+=gold*.6*line(au.x+au.y-.81,.006)*step(.38,edge);
        float petal=.115+.045*cos(a*5.);
        float mark=texture2D(cells,(tile+.5)/${side}.).g;
        c+=mix(vec3(.12,.32,.54),gold,mark)*(.83*line(r-petal,.01)+.28*line(r-.207,.006)+.55*line(r,.047));
        c+=gold*.23*exp(-8.*r);
        outC+=atten*c;atten*=vec3(.28,.4,.5);
        d.z=abs(d.z);p.z=.0001;continue;
      }
      return outC+atten*c;
    }
    vec2 n=travel.x<=travel.y?vec2(1.,0.):vec2(0.,1.);
    vec2 next=tile+n*sign(d.xy);
    bool wall=texture2D(cells,(next+.5)/${side}.).r>.5;
    if(!wall){tile=next;continue;}
    vec2 uv=vec2(fract(dot(p.xy,1.-n)),p.z);
    if(next.y>${goal}.5&&abs(next.x-${goal}.)<.5)return outC+atten*gate(uv,d);
    vec2 e=vec2(.5-abs(uv.x-.5),.63-abs(uv.y-.63));
    float f=min(e.x,e.y);
    float deco=abs(e.x+e.y-.191);
    vec3 brass=mix(vec3(.21,.118,.204),gold,.46+.34*sin(31.*f+e.y*11.+e.x*7.));
    if(f<.035||e.y<.062){
      vec3 c=brass*(.45+line(f-.026,.004)+line(e.y-.057,.007));
      if(e.y<.016)c=blue*.86;
      return outC+atten*c;
    }
    if(min(e.x,e.y)<.19){
      float filigree=line(deco,.005)+line(e.x-.055,.003)+line(e.y-.086,.003);
      filigree+=line(length(e-vec2(.096,.127))-.028,.005);
      outC+=atten*gold*.74*filigree;
    }
    outC+=atten*(vec3(.023,.07,.113)+blue*.24*exp(-11.*f)+vec3(.27,.23,.45)*line(uv.x+.44*uv.y-.83,.084)*.28);
    if(bounce<.5&&run<.38)outC+=gold*pulse*line(f-.055,.024);
    atten*=vec3(.71,.84,.934);
    bounce+=1.;
    if(bounce>3.5)break;
    d.xy*=1.-2.*n;
   }
   return outC+atten*vec3(.12,.18,.36);
 }
 void main(){
   vec2 uv=screen*vec2(ratio,1.)*.72/max(1.,ratio*.57);
   uv*=max(1.,min(1.45,.87/ratio));
   float c=cos(look.x),s=sin(look.x),h=cos(look.y)-uv.y*sin(look.y);
   vec3 d=normalize(vec3(c*uv.x+s*h,-s*uv.x+c*h,sin(look.y)+uv.y*cos(look.y)));
   d=sign(d+vec3(.0000001))*max(abs(d),vec3(.000012));
   vec3 col=trace(d);
   col*=1.04-.16*dot(screen,screen);
   gl_FragColor=vec4(col,1.);
 }`});
 uniforms.stepClock={value:0};
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),m);quad.frustumCulled=false;scene.add(quad);
 // One small additive batch, only rendered for the final two seconds.
 const seeds=new Float32Array(3*144);
 for(let i=0;i<seeds.length;i++)seeds[i]=Math.random();
 const dust=new T.BufferGeometry();dust.setAttribute('position',new T.BufferAttribute(seeds,3));
 const bloom=new T.ShaderMaterial({
   transparent:true,blending:T.AdditiveBlending,depthTest:false,depthWrite:false,
   uniforms:{age:{value:0},aspect:uniforms.ratio},
   vertexShader:`uniform float age,aspect;varying float light,tint;
   void main(){
     float t=max(0.,age-.48*position.z),a=6.283*position.x+.86*t;
     float r=(.16+pow(t,1.53))*(.23+.98*position.y);
     vec2 p=vec2(cos(a)*r/aspect,sin(a)*r+.14*t);
     gl_Position=vec4(p,0.,1.);
     gl_PointSize=(4.+17.*position.z)*min(1.,t*6.);
     light=smoothstep(0.,.25,t)*(1.-smoothstep(1.1,1.91,age));tint=position.y;
   }`,
   fragmentShader:`varying float light,tint;void main(){
     vec2 q=gl_PointCoord-.5;float r=length(q);
     float glow=exp(-8.*r)+.62*exp(-120.*abs(q.x*q.y))*(1.-smoothstep(.03,.46,r));
     gl_FragColor=vec4(mix(vec3(.55,.89,1.),vec3(1.,.8,.41),tint),glow*light);
   }`});
 const sparks=new T.Points(dust,bloom);sparks.frustumCulled=false;sparks.visible=false;sparks.renderOrder=2;scene.add(sparks);
 let exitAge=0;

 const overlay=document.createElement('div');
 overlay.id='mirror31';
 overlay.innerHTML=`<style>
 body.mirrorDive31>*:not(#c):not(#mirror31){visibility:hidden!important}
 #mirror31{position:fixed;inset:0;z-index:6200;touch-action:none;user-select:none;color:#ffe7ad;text-shadow:0 2px 5px #11152c;font:600 15px/1.6 "Microsoft JhengHei",sans-serif}
 #mirror31 header{position:absolute;inset:max(15px,env(safe-area-inset-top)) 14px auto;display:flex;align-items:center;justify-content:space-between}
 #mirror31 strong{letter-spacing:4px;font-size:17px}#mirror31 button,#mirror31 aside{background:#11182dc9;border:1px solid #edc98890;border-radius:22px;color:inherit;padding:9px 16px;font:inherit;cursor:pointer}
 #mirror31 aside{pointer-events:none;position:absolute;left:50%;top:15%;transform:translateX(-50%);text-align:center;width:max-content;max-width:88%;transition:opacity 1s}
 #mirror31 .stick{position:absolute;left:6%;bottom:max(7%,env(safe-area-inset-bottom));width:108px;height:108px;border-radius:50%;background:#09152e44;border:1px solid #ffecd388}
 #mirror31 .stick div{position:absolute;inset:31px;border:1px solid #ffe4b1;border-radius:50%;background:#ede2c646}
 #mirror31 footer{position:absolute;bottom:max(6%,env(safe-area-inset-bottom));right:6%;font-size:13px;color:#f2edff}
 #mirror31 b{font-size:14px;position:absolute;left:50%;transform:translateX(-50%);letter-spacing:2px}
 </style><header><strong>鏡中世界</strong><b></b><button>回湖畔</button></header><aside>穿過鏡廊，走入金框裡的立體山水畫<br>走過的地磚會綻放金花</aside><div class="stick"><div></div></div><footer></footer>`;
 document.body.appendChild(overlay);document.body.classList.add('mirrorDive31');
 const stick=overlay.querySelector('.stick'),nub=stick.firstChild,tip=overlay.querySelector('aside'),compass=overlay.querySelector('b');
 overlay.querySelector('footer').textContent=matchMedia('(pointer:coarse)').matches?'左側移動　右側滑動轉身':'WASD 移動　拖曳或 ← → 轉身';
 const keys=new Set(),pad=new T.Vector2();let drag=null,joy=null,origin,prevX,prevY;
 function reset(){keys.clear();pad.set(0,0);nub.style.transform='';drag=joy=null;}
 function close(ok){
  if(ended)return;
  ended=true;won=ok||exitAge>0;reset();
  window.removeEventListener('keydown',key,true);window.removeEventListener('keyup',key,true);
  window.removeEventListener('blur',reset);document.removeEventListener('visibilitychange',reset);
  overlay.remove();document.body.classList.remove('mirrorDive31');
  bloom.dispose();dust.dispose();cells.dispose();quad.geometry.dispose();m.dispose();stop();finish(ok||exitAge>0);
 }
 function key(e){
   if(e.ctrlKey||e.metaKey||e.altKey)return;
   e.stopImmediatePropagation();
   if(e.code==='Escape'){close(false);return}
   if(!/^(Key[WASD]|Arrow.*)$/.test(e.code))return;
   e.preventDefault();
   if(e.type==='keydown')keys.add(e.code);else keys.delete(e.code);
 }
 window.addEventListener('keydown',key,true);window.addEventListener('keyup',key,true);
 window.addEventListener('blur',reset);document.addEventListener('visibilitychange',reset);
 overlay.querySelector('button').onclick=()=>close(false);
 function move(e){
   if(e.pointerId===joy){
    pad.set((e.clientX-origin.x)/41,(origin.y-e.clientY)/41).clampLength(0,1);
    nub.style.transform='translate('+pad.x*34+'px,'+(-pad.y*34)+'px)';
   }else if(e.pointerId===drag){
    yaw-=(e.clientX-prevX)*3.45/Math.max(395,Math.min(innerWidth,920));
    pitch=Math.min(.52,Math.max(-.58,pitch+(e.clientY-prevY)*2.1/Math.max(490,innerHeight)));
    prevX=e.clientX;prevY=e.clientY;
   }
 }
 overlay.onpointerdown=e=>{
   if(e.target.closest('button'))return;
   if(stick.contains(e.target)&&joy===null){
     joy=e.pointerId;const r=stick.getBoundingClientRect();origin={x:r.left+r.width/2,y:r.top+r.height/2};
   }else if(drag===null){drag=e.pointerId;prevX=e.clientX;prevY=e.clientY}else return;
   overlay.setPointerCapture(e.pointerId);move(e);
 };
 overlay.onpointermove=move;
 overlay.onpointercancel=overlay.onlostpointercapture=overlay.onpointerup=e=>{
  if(e.pointerId===drag)drag=null;
  if(e.pointerId===joy){joy=null;pad.set(0,0);nub.style.transform='';}
 };
 const free=(x,y)=>{
  for(const dx of [-.145,.145])for(const dy of [-.145,.145])
   if(grid[Math.floor(y+dy)]?.[Math.floor(x+dx)]!=='.')return false;
  return true;
 };
 const dir=['北','東北','東','東南','南','西南','西','西北'];
 const held=s=>Number(keys.has('Key'+s)||keys.has('Arrow'+(s==='W'?'Up':s==='S'?'Down':s)));
 return {get won(){return won},draw(dt,render){
   if(ended)return;
   dt=Math.min(.07,dt);
   const t=uniforms.tm.value+=dt;
   if(exitAge>0){
     exitAge+=dt;
     if(exitAge>=1.93){close(true);return}
     bloom.uniforms.age.value=exitAge;uniforms.ratio.value=innerWidth/innerHeight;
     render(scene,camera);return;
   }
   yaw+=(keys.has('ArrowRight')-keys.has('ArrowLeft'))*dt*1.97;
   const sx=held('D')-held('A')+pad.x,sy=held('W')-held('S')+pad.y;
   const v=dt*1.37/Math.max(1,Math.hypot(sx,sy));
   const dx=(Math.sin(yaw)*sy+Math.cos(yaw)*sx)*v,dy=(Math.cos(yaw)*sy-Math.sin(yaw)*sx)*v;
   const x=pos.x,y=pos.y;
   if(free(x+dx,y))pos.x+=dx;
   if(free(pos.x,y+dy))pos.y+=dy;
   const dist=Math.hypot(pos.x-x,pos.y-y);
   steps+=dist*8;
   if(dist<.0005&&Math.abs(dx)+Math.abs(dy)>.008)warm=1;
   warm=Math.max(0,warm-dt*2.1);uniforms.pulse.value=warm;
   if(pos.y>goal+.68&&pos.x>goal+.09){
     exitAge=.001;sparks.visible=true;play('A');reset();
     tip.textContent='穿過畫框，湖岸就在前方。';tip.style.opacity='1';
   }
   const k=Math.floor(pos.x)+side*Math.floor(pos.y);
   if(k!==lastCell){
    data[4*k+1]=255;cells.needsUpdate=true;
    if(lastCell!==-1&&k===finishCell)play('G');
    lastCell=k;
   }
   const word='◇ '+dir[(Math.round(yaw*4/Math.PI)%8+8)%8]+' ◇';
   if(compass.textContent!==word)compass.textContent=word;
   if(!exitAge&&t>5.6&&tip.style.opacity!=='0')tip.style.opacity='0';
   uniforms.stepClock.value=steps;uniforms.look.value.set(yaw,pitch);uniforms.ratio.value=innerWidth/innerHeight;
   render(scene,camera);
 }};
};
