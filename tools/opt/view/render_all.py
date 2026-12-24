exec(open('/tmp/mvt.py').read())
import cv2,numpy as np
A,B=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (0,9999); OUT='/home/claude/work/opt/th2/'; os.makedirs(OUT,exist_ok=True)
with sync_playwright() as p:
  b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']); pg=b.new_page(viewport={'width':1000,'height':900}); pg.route('**/cdn*/**',route); er=[]; pg.on('pageerror',lambda e:er.append(str(e)[:200])); pg.set_default_timeout(120000)
  pg.goto('http://127.0.0.1:8898/models/'); time.sleep(3); N=pg.evaluate('MV.L().length'); pg.evaluate('MV.setMode("b")')
  pg.evaluate('''()=>{ window.TH=async(i)=>{ await MV.open(i,0); await new Promise(r=>setTimeout(r,250)); const R=MV.R,W=300; const out=[]; const cam=MV.cam.clone(); const e=MV.L()[i]; cam.aspect=1; cam.updateProjectionMatrix(); const gl=R.getContext(); R.setPixelRatio(1); R.setSize(W,W,false); for(const m of ["a","b","c"]){ if(m==="c"&&!(e.z&&e.z<e.y)) continue; MV.show(m); R.setScissorTest(false); R.setViewport(0,0,W,W); R.setClearColor(0xddd3cb,1); R.clear(); R.render(MV.scene,cam); const b=new Uint8Array(W*W*4); gl.readPixels(0,0,W,W,gl.RGBA,gl.UNSIGNED_BYTE,b); let s=""; for(let k=0;k<b.length;k+=8192) s+=String.fromCharCode.apply(null,b.subarray(k,k+8192)); out.push(btoa(s)); } return [e.n,document.getElementById("msg").textContent,out]; }; }''')
  bad=[]
  for i in range(A,min(B,N)):
    try: n,msg,o=pg.evaluate('i=>TH(i)',i)
    except Exception as x: bad.append((i,str(x)[:100])); continue
    if msg: bad.append((i,n,msg))
    I=[np.frombuffer(base64.b64decode(q),np.uint8).reshape(300,300,4)[::-1,:,2::-1] for q in o]
    for k,m in enumerate(I): cv2.imwrite(f'{OUT}{i}_{"abc"[k]}.png',m)
    d=(cv2.absdiff(cv2.blur(I[0],(3,3)),cv2.blur(I[1],(3,3))).max(2)>28).mean()*100; em=(np.abs(I[1].astype(int)-[0xcb,0xd3,0xdd]).max(2)>6).mean()
    if d>1.5 or em<.03: print(i,n,'diff %.2f'%d,'filled %.2f'%em,flush=True)
  print(N,'bad',bad,'errors',er[:5]); b.close()
