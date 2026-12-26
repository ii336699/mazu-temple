#!/usr/bin/env python3
"""雲湖片尾《還沒畫完的畫》：畫裡面玩的那三格（找人、補顏色、小鴨上架），背景是到那三幅畫裡面真的拍的。
畫裡面的東西改了（例如人物重做），重跑一次就好，再把 lakefilm.js 裡 pic() 的 ?v= 加一：
  python3 tools/yunhu/filmshot.py [bian qianli taiye]
輸出 public/three-maps/film/*.webp（千里江山圖拍兩張：qianli0 是亭子和山還沒上色的，qianli 是補好的）。站的位置、看的方向寫在 SHOT；高度、視角要跟 lakefilm.js 的 AT0 一樣（眼睛 1.55 公尺、看 5 公尺外 1.15 公尺高、視角 46）。"""
import sys, os, time, math, base64, threading, functools, http.server, io
from playwright.sync_api import sync_playwright
from PIL import Image
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public'); W, H = 1536, 1024
SHOT = {'bian': ((1.5, 5.8), (-8, 14.1), 27), 'qianli': ((76, 51), (66, 44), 27), 'qianli0': ((76, 51), (66, 44), 0), 'taiye': ((-18, 16), (-6, 8), 27)}  # 站哪裡、看哪裡、任務做到哪
WAIT = int(os.environ.get('WAIT', '9000'))  # 人會走動，想換一個時間點就改這個
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'])
    for z in sys.argv[1:] or SHOT:
        (x, zz), (tx, tz), main = SHOT[z]; d = math.hypot(tx - x, tz - zz); g = b.new_page(viewport={'width': 640, 'height': 420}); g.set_default_timeout(240000); g.add_init_script("localStorage.setItem('yunhu.story.v2',JSON.stringify({main:%d,part:{},side:{},got:[],seed:12345,track:'main',v:4,shadow:1}))" % main); g.goto(f'http://127.0.0.1:{srv.server_port}/three-maps/?zone={z.rstrip("0")}', wait_until='domcontentloaded')
        g.wait_for_function('()=>window.Lake&&Lake.state&&Lake.state().ready'); g.evaluate('()=>Lake.state().viewing58&&Lake.ctx.into()'); g.wait_for_timeout(WAIT)
        u = g.evaluate("""([x,z,lx,lz,W,H])=>{const X=Lake.ctx,R=X.renderer,y=X.zone.ground(x,z),c=new THREE.PerspectiveCamera(46,W/H,.1,900);c.position.set(x,y+1.55,z);c.lookAt(lx,y+1.15,lz);c.updateMatrixWorld();R.setPixelRatio(1);R.setSize(W,H,false);R.render(X.scene,c);return R.domElement.toDataURL('image/png')}""", [x, zz, x + (tx - x) / d * 5, zz + (tz - zz) / d * 5, W, H])
        f = os.path.join(ROOT, 'three-maps', 'film', z + '.webp'); Image.open(io.BytesIO(base64.b64decode(u.split(',', 1)[1]))).convert('RGB').save(f, 'WEBP', quality=82, method=6); print(z, os.path.getsize(f) // 1024, 'KB'); g.close()
    b.close()
srv.shutdown()
