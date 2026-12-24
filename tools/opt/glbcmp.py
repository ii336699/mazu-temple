import http.server,threading,functools,time,base64,sys,json,numpy as np,cv2,shutil,os
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
  def __init__(s,*a,**k): super().__init__(*a,directory='/root/mz-sim',**k)
  def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8793),H); threading.Thread(target=srv.serve_forever,daemon=True).start()
OUT='/home/claude/work/opt/glbab/'; os.makedirs(OUT,exist_ok=True)
with sync_playwright() as p:
  b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']); pg=b.new_page(); pg.set_default_timeout(400000)
  for n in sys.argv[1:]:
    src=n; n=n.replace('/','__'); shutil.copy(f'/tmp/awt/public/{src}.glb',f'/root/mz-sim/ga/{n}.glb'); shutil.copy(f'/home/claude/work/opt/glb/{n}.glb',f'/root/mz-sim/gb/{n}.glb')
    pg.goto('http://127.0.0.1:8793/cmp2.html'); time.sleep(1)
    R=pg.evaluate('([a,b])=>'+('runAll' if os.environ.get('WHOLE') else 'run')+'(a,b,'+os.environ.get('CW','300')+')',[f'ga/{n}.glb',f'gb/{n}.glb'])
    for i,r in enumerate(R):
      im=[cv2.imdecode(np.frombuffer(base64.b64decode(x),np.uint8),1) for x in r.pop('sh')]; cv2.imwrite(f'{OUT}{n}_{i}{"w" if os.environ.get("WHOLE") else ""}.jpg',np.vstack([np.hstack(im[0:5]),np.hstack(im[5:10])])); print(n,i,r['nm'],int(r['a']),'->',int(r['b']),'worst %.2f%% avg %.2f%%'%(r['worst']*100,r['avg']*100))
    json.dump(R,open(f'{OUT}{n}.json','w'))
  b.close()
