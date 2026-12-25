# 櫻枝鹿角 floating pose: every outfit (0-75) from four sides, to look at after changing clothes or Caps61.pose.
# First build the offline page the way the live site is built: copy the repo to a temp folder, run atelier-v2/build.cjs, cozy/build.cjs, then MZ_SIM=/root/mz-phv python3 tools/test/sim/mkrun.py
# python3 tools/test/antler.py OUTDIR [all|3,20,28] [me|other]   (other = the way other players are drawn: one skinned piece)
# Bare hands look purple here (the town's light is missing in this little scene); in the game they are right.
import time,threading,http.server,sys,json,cv2,base64,os,numpy as np
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
  def __init__(s,*a,**k): super().__init__(*a,directory='/root/mz-phv',**k)
  def log_message(s,*a): pass
port=int(os.environ.get('PORT','8821')); srv=http.server.ThreadingHTTPServer(('127.0.0.1',port),Q); threading.Thread(target=srv.serve_forever,daemon=True).start()
out=sys.argv[1]; ids=[int(v) for v in sys.argv[2].split(',')] if len(sys.argv)>2 and sys.argv[2]!='all' else list(range(76)); who=sys.argv[3] if len(sys.argv)>3 else 'me'; os.makedirs(out,exist_ok=True)
JS='''
window.antShot=async(k,who,size)=>{ const T=THREE; const S=window.antS||(window.antS=(()=>{ const s=new T.Scene(); s.background=new T.Color('#cfd6dc'); s.add(new T.HemisphereLight(0xffffff,0x9a938a,.75)); const d=new T.DirectionalLight(0xffffff,.75); d.position.set(2,4,5); s.add(d); const e=new T.DirectionalLight(0xffffff,.45); e.position.set(-3,2,-4); s.add(e); return s; })());
 const l=window.antL?(()=>{const q=window.antL.slice();q[3]=k;return q})():[0,0,1,k,3,2,0,0,0,0,0,0,0,0,0]; const av=new Avatar(l,{isMe:who==='me',x:0,o:0}); av._shopTry=1; if(who!=='me'){ av.autoBake=true; } av.setLook(l); av.setAcc([window.antNo?0:"cap61_antler",0,0,0,0]); scene.remove(av.root); S.add(av.root); av.rotY=0; av.t=window.antT||.4;
 for(let i=0;i<3;i++) av.update(.016); av.rotY=0; av.root.rotation.y=0; av.root.position.set(0,0,0); await new Promise(r=>setTimeout(r,60)); av.update(.016); av.root.rotation.y=0; av.root.position.set(0,0,0); av.root.updateMatrixWorld(true); if(window.antP) av.root.traverse(o=>{ if(o.isMesh&&!o.isSkinnedMesh&&!Array.isArray(o.material)&&!o.material.map&&o.material.color&&!o.material.transparent) o.material=new T.MeshStandardMaterial({color:o.material.color,roughness:.6,side:o.material.side}); });
 const R=window.antR||(window.antR=(()=>{ const c=document.createElement('canvas'); const r=new T.WebGLRenderer({canvas:c,antialias:true,preserveDrawingBuffer:true}); r.outputEncoding=T.sRGBEncoding; return r; })()); const W=size,H=Math.round(size*(window.antP?1.45:1.25)); R.setSize(W*4,H,false); R.setScissorTest(true); const cam=new T.PerspectiveCamera(22,W/H,.1,50); let n=0; for(const a of (window.antA||[0,-Math.PI/2,Math.PI,-2.5])){ cam.fov=window.antZ?19:22; cam.updateProjectionMatrix(); if(window.antP){ cam.fov=26; cam.updateProjectionMatrix(); cam.position.set(Math.sin(a)*3.75,1.0,Math.cos(a)*3.75); cam.lookAt(0,.93,0); }else cam.position.set(Math.sin(a)*(window.antZ?2.6:3.1),window.antZ?.62:.85,Math.cos(a)*(window.antZ?2.6:3.1)); if(!window.antP) cam.lookAt(0,window.antZ?.47:.62,0); R.setViewport(n*W,0,W,H); R.setScissor(n*W,0,W,H); R.render(S,cam); n++; }
 const u=R.domElement.toDataURL('image/jpeg',.92); S.remove(av.root); try{ av.dispose(); }catch(e){} AV_ALL.delete(av); return u; };1'''
with sync_playwright() as p:
  b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']); er=[]
  pg=b.new_page(viewport={'width':500,'height':400}); pg.set_default_timeout(280000); pg.on('pageerror',lambda e:er.append(str(e)[:300])); pg.on('dialog',lambda d:d.accept())
  E=lambda c: pg.evaluate('c=>window.__ev(c)',c)
  pg.goto(f'http://127.0.0.1:{port}/index.html',wait_until='commit'); pg.wait_for_selector('.arrival-map[data-map="0"]'); time.sleep(1); pg.click('.arrival-map[data-map="0"]')
  for i in range(80):
    try:
      if E('typeof Avatar==="function"&&typeof meAv==="object"&&!!meAv&&!!meAv.head&&typeof SilkV2==="object"'): break
    except Exception: pass
    time.sleep(3)
  time.sleep(5); pg.evaluate('window.requestAnimationFrame=()=>0'); time.sleep(3); E(JS); E('window.antZ='+os.environ.get('Z','0')+';window.antT='+os.environ.get('AT','.4')+';1'); E(os.environ.get('PRE','1'))
  names=E('STYLES'); json.dump(names,open('/tmp/styles.json','w'),ensure_ascii=False); print(len(names))
  for k in ids:
    try: u=E(f'antShot({k},"{who}",{os.environ.get("SZ","300")})'); open(f'{out}/{k:02d}.jpg','wb').write(base64.b64decode(u.split(',')[1]))
    except Exception as e: print(k,str(e)[:300])
  if len(sys.argv)>4: print(E(open(sys.argv[4]).read()))
  print('errors',er[:5]); b.close()
