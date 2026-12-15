import base64, subprocess, math, json, os
OUT='/home/claude/work/vid/out'; os.makedirs(OUT,exist_ok=True)
def setup(start_tw):  # start_tw: 'YYYY-MM-DDTHH:MM' Taiwan time
  E(r'''(()=>{ if(window.__FILM) return; window.__FILM=1; window.__CAM=new T.PerspectiveCamera(50,16/9,.25,900);
    const R0=renderer.render.bind(renderer); window.__R0=R0;
    renderer.render=(s,c)=>{ if(renderer.getRenderTarget()===null&&window.__CAMON&&s!==__FX.s){ if(s!==scene){ (window.__SL=window.__SL||[]).push({s,c}); if(__SL.length>12) __SL.shift(); const b=__SL.reduce((m,e)=>e.s.children.length>m.s.children.length?e:m,__SL[0]); window.__LASTS=b; } return; } return R0(s,c); };
    const W=1920,H=1080; window.__RT=new T.WebGLRenderTarget(W,H); __RT.texture.encoding=T.sRGBEncoding;
    const m=new T.ShaderMaterial({uniforms:{t:{value:__RT.texture},res:{value:new T.Vector2(W,H)}},depthTest:false,depthWrite:false,toneMapped:false,
      vertexShader:"varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }",
      fragmentShader:`uniform sampler2D t; uniform vec2 res; varying vec2 vUv;
        void main(){ vec2 iv=1.0/res; vec3 nw=texture2D(t,vUv+vec2(-1.,1.)*iv).rgb, ne=texture2D(t,vUv+vec2(1.,1.)*iv).rgb, sw=texture2D(t,vUv+vec2(-1.,-1.)*iv).rgb, se=texture2D(t,vUv+vec2(1.,-1.)*iv).rgb; vec4 c4=texture2D(t,vUv); vec3 m=c4.rgb;
          vec3 L=vec3(.299,.587,.114); float lnw=dot(nw,L), lne=dot(ne,L), lsw=dot(sw,L), lse=dot(se,L), lm=dot(m,L); float mn=min(lm,min(min(lnw,lne),min(lsw,lse))), mx=max(lm,max(max(lnw,lne),max(lsw,lse)));
          vec2 dir=vec2(-((lnw+lne)-(lsw+lse)),((lnw+lsw)-(lne+lse))); float red=max((lnw+lne+lsw+lse)*(.25/8.),1./128.); float rc=1./(min(abs(dir.x),abs(dir.y))+red); dir=clamp(dir*rc,vec2(-8.),vec2(8.))*iv;
          vec3 a=.5*(texture2D(t,vUv+dir*(1./3.-.5)).rgb+texture2D(t,vUv+dir*(2./3.-.5)).rgb); vec3 b=a*.5+.25*(texture2D(t,vUv+dir*-.5).rgb+texture2D(t,vUv+dir*.5).rgb); float lb=dot(b,L);
          gl_FragColor=vec4((lb<mn||lb>mx)?a:b,1.); }`});
    window.__FX={s:new T.Scene(),c:new T.OrthographicCamera(-1,1,1,-1,0,1)}; const q=new T.Mesh(new T.PlaneGeometry(2,2),m); q.frustumCulled=false; __FX.s.add(q);
    window.__GRAB=()=>{ const SHOP=document.body.classList.contains("shopmode")&&window.__LASTS; const S=SHOP?__LASTS.s:(window.MZ_VIEW&&MZ_VIEW.scene&&MZ_VIEW.scene!==scene)?MZ_VIEW.scene:scene; const ex0=renderer.toneMappingExposure; if(SHOP) renderer.toneMappingExposure=1; S.traverse(o=>{ if(o.isSprite&&((o.userData&&o.userData.txt)||(o.renderOrder===6&&!window.__SHOWQ))) o.visible=false; }); try{ sky.position.copy(__CAM.position); MZ_FARCROWD.amt.value=0; }catch(e){} try{ tapMark.visible=false; }catch(e){}
      const tm=renderer.toneMapping; renderer.setRenderTarget(__RT); R0(S,__CAM); renderer.setRenderTarget(null); renderer.toneMapping=T.NoToneMapping; R0(__FX.s,__FX.c); renderer.toneMapping=tm; renderer.toneMappingExposure=ex0; return renderer.domElement.toDataURL("image/jpeg",.92); };
    try{ PACE.smooth=true; }catch(e){} window.MZ_VIEW={scene,cam:__CAM}; })()''')
  E('__V.on(Date.parse("%s:00+08:00"))'%start_tw)
def settime(start_tw): E('__V.on(Date.parse("%s:00+08:00"))'%start_tw)
def step(n=1,ms=1000/30):
  for i in range(n): E('__V.step(%f)'%ms)
def frame(cp,ct,fov=50,js=''):
  return E(r'''(()=>{ %s; const C=__CAM; C.fov=%f; C.updateProjectionMatrix(); C.position.set(%f,%f,%f); C.lookAt(%f,%f,%f); C.updateMatrixWorld(); window.__CAMON=1; __V.step(1000/30); return __GRAB(); })()'''%(js,fov,cp[0],cp[1],cp[2],ct[0],ct[1],ct[2]))
def still(name,cp,ct,fov=50,js=''):
  d=frame(cp,ct,fov,js); open(OUT+'/'+name+'.jpg','wb').write(base64.b64decode(d.split(',')[1])); print('still',name,flush=True)
def lerp(a,b,t): return [a[i]+(b[i]-a[i])*t for i in range(3)]
def ease(t): return t*t*(3-2*t)
class Enc:
  def __init__(s,name): s.name=name; s.tmp=OUT+'/'+name+'.tmp.mp4'; s.p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-crf','18','-preset','veryfast','-pix_fmt','yuv420p','-r','30',s.tmp],stdin=subprocess.PIPE)
  def add(s,d): s.p.stdin.write(base64.b64decode(d.split(',')[1]))
  def close(s):
    s.p.stdin.close(); rc=s.p.wait()
    if rc==0: os.replace(s.tmp,OUT+'/'+s.name+'.mp4')
    print('scene',s.name,rc,flush=True)
def shot(name,secs,cam,js_per=None,pre=''):
  # cam(t)->(pos,target,fov); js_per(t,i)->js string run before each frame
  if pre: E(pre)
  e=Enc(name); n=int(round(secs*30)); t0=time.time()
  for i in range(n):
    t=i/(n-1) if n>1 else 0; cp,ct,fov=cam(t); e.add(frame(cp,ct,fov,js_per(t,i) if js_per else ''))
  e.close(); print(name,'%.1fs/frame'%((time.time()-t0)/n),flush=True)
